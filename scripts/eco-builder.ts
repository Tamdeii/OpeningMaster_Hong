import { Chess } from 'chess.js';

export interface EcoLine {
  eco: string;
  name: string;
  moves: string;
}

interface ExplorerMove {
  uci: string;
  white: number;
  draws: number;
  black: number;
}

interface ExplorerResponse {
  moves: ExplorerMove[];
}

export function selectMostPopularMove(moves: ExplorerMove[]): string | null {
  return moves
    .map((move, index) => ({
      uci: move.uci,
      games: move.white + move.draws + move.black,
      index,
    }))
    .filter((move) => Number.isFinite(move.games) && move.games > 0 && /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(move.uci))
    .sort((left, right) => right.games - left.games || left.index - right.index)[0]?.uci ?? null;
}

function createGame(moves: string, maxPlies: number): Chess {
  const game = new Chess();
  const sans = moves
    .replace(/\{[^}]*\}/g, '')
    .replace(/\d+\.(?:\.\.)?/g, '')
    .trim()
    .split(/\s+/)
    .filter((token) => token && !['1-0', '0-1', '1/2-1/2', '*'].includes(token));

  for (const san of sans) {
    if (game.history().length >= maxPlies) break;
    try {
      game.move(san, { strict: false });
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      throw new Error(`Invalid ECO move "${san}" in "${moves}": ${detail}`);
    }
  }
  return game;
}

export async function extendEcoLines(
  lines: readonly EcoLine[],
  fetchNextMove: (fen: string) => Promise<string | null>,
  options: {
    minPlies?: number;
    maxPlies?: number;
    concurrency?: number;
    onProgress?: (index: number, total: number) => void;
  } = {},
): Promise<EcoLine[]> {
  const minPlies = options.minPlies ?? 24;
  const maxPlies = options.maxPlies ?? 30;
  const concurrency = options.concurrency ?? 1;
  if (!Number.isInteger(minPlies) || !Number.isInteger(maxPlies) || minPlies < 1 || maxPlies < minPlies) {
    throw new Error('ECO ply limits must be positive integers, with maxPlies >= minPlies.');
  }
  if (!Number.isInteger(concurrency) || concurrency < 1) {
    throw new Error('ECO builder concurrency must be a positive integer.');
  }

  const result: EcoLine[] = new Array(lines.length);
  let nextIndex = 0;
  let processed = 0;
  let failure: unknown;
  const extendLine = async (line: EcoLine): Promise<EcoLine> => {
    const game = createGame(line.moves, maxPlies);
    while (game.history().length < minPlies && game.history().length < maxPlies) {
      const uci = await fetchNextMove(game.fen());
      if (!uci) break;
      if (!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(uci)) {
        throw new Error(`Invalid UCI move returned for ${line.eco} ${line.name}: "${uci}"`);
      }
      const legalMoves = game.moves({ verbose: true });
      const move = legalMoves.find((candidate) =>
        `${candidate.from}${candidate.to}${candidate.promotion ?? ''}` === uci,
      ) ?? legalMoves.find((candidate) => {
        const rookFile = candidate.flags.includes('k') ? 'h' : candidate.flags.includes('q') ? 'a' : null;
        return rookFile !== null && `${candidate.from}${rookFile}${candidate.from[1]}` === uci;
      });
      if (!move) {
        throw new Error(`Illegal Masters move "${uci}" for ${line.eco} ${line.name}.`);
      }
      game.move({
        from: move.from,
        to: move.to,
        promotion: move.promotion,
      });
    }
    return { ...line, moves: game.history().join(' ') };
  };
  const worker = async (): Promise<void> => {
    while (true) {
      if (failure) return;
      const index = nextIndex;
      nextIndex += 1;
      if (index >= lines.length) return;
      try {
        result[index] = await extendLine(lines[index]);
        processed += 1;
        options.onProgress?.(processed, lines.length);
      } catch (error) {
        failure = error;
        return;
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(concurrency, lines.length) }, () => worker()));
  if (failure) throw failure;
  return result;
}

export function readExplorerMove(payload: ExplorerResponse): string | null {
  if (!Array.isArray(payload.moves)) {
    throw new Error('Lichess Masters API returned an invalid moves list.');
  }
  return selectMostPopularMove(payload.moves);
}
