import { spawn } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createInterface } from 'node:readline';
import { Chess } from 'chess.js';
import type { TacticPuzzle } from '../src/types/chess.js';
import { ecoRootOpenings } from '../src/data/eco-root-openings.js';
import { openings } from '../src/data/openings.js';

const PUZZLES_PER_VARIATION = 20;
const MIN_RATING = 800;
const MAX_RATING = 2500;
const MIN_POPULARITY = 50;
const MIN_PLAYS = 10;
const MAX_LINE_PLIES = 14;

interface PuzzleCandidate extends TacticPuzzle {
  popularity: number;
  plays: number;
}

interface VariationOwner {
  openingId: string;
  variationId: string;
}

interface TagOwners {
  exact: Map<string, VariationOwner[]>;
  prefixes: Map<string, VariationOwner[]>;
}

function parseCsvRow(line: string): string[] {
  const fields: string[] = [];
  let field = '';
  let quoted = false;

  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];
    if (character === '"') {
      if (quoted && line[index + 1] === '"') {
        field += '"';
        index += 1;
      } else {
        quoted = !quoted;
      }
    } else if (character === ',' && !quoted) {
      fields.push(field);
      field = '';
    } else {
      field += character;
    }
  }

  if (quoted) throw new Error('Unclosed quote in Lichess puzzle CSV row.');
  fields.push(field);
  return fields;
}

function normalizeTag(value: string): string {
  return value
    .replace(/['’`]/g, '')
    .replace(/_/g, ' ')
    .normalize('NFKD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .replace(/\s+/g, ' ');
}

function getTagOwners(): TagOwners {
  const ownersByVariation = new Map<string, VariationOwner>();
  const familyById = new Map(openings.map((family) => [family.id, family]));

  for (const family of openings) {
    for (const variation of family.variations) {
      if (!variation.id.startsWith('eco-')) continue;
      const owner = { openingId: family.id, variationId: variation.id };
      const previous = ownersByVariation.get(variation.id);
      if (previous && previous.openingId !== owner.openingId) {
        throw new Error(`Variation "${variation.id}" belongs to multiple openings.`);
      }
      ownersByVariation.set(variation.id, owner);
    }
  }

  const exactTagOwners = new Map<string, Map<string, VariationOwner>>();
  const prefixTagOwners = new Map<string, Map<string, VariationOwner>>();
  const addTagOwner = (tag: string, owner: VariationOwner): void => {
    const key = normalizeTag(tag);
    const choices = exactTagOwners.get(key) ?? new Map<string, VariationOwner>();
    choices.set(`${owner.openingId}:${owner.variationId}`, owner);
    exactTagOwners.set(key, choices);

    const words = key.split(' ');
    for (let length = 1; length < words.length; length += 1) {
      const prefix = words.slice(0, length).join(' ');
      const prefixChoices = prefixTagOwners.get(prefix) ?? new Map<string, VariationOwner>();
      prefixChoices.set(`${owner.openingId}:${owner.variationId}`, owner);
      prefixTagOwners.set(prefix, prefixChoices);
    }
  };

  for (const record of ecoRootOpenings) {
    const ecoOwner = ownersByVariation.get(`eco-${record.eco.toLowerCase()}`);
    if (!ecoOwner) continue;
    const family = familyById.get(ecoOwner.openingId);
    if (!family) throw new Error(`Missing opening "${ecoOwner.openingId}".`);

    const label = record.name.startsWith(family.name)
      ? record.name.slice(family.name.length).replace(/^[\s,:-]+/, '').trim()
      : record.name;
    const normalizedLabel = normalizeTag(label).replace(/^(accepted|declined)\s+/, '');
    const curated = family.variations.find((variation) => {
      if (variation.id.startsWith('eco-')) return false;
      const variationName = normalizeTag(variation.name);
      return normalizedLabel === variationName || normalizedLabel.startsWith(`${variationName} `);
    });
    const owner = curated
      ? { openingId: family.id, variationId: curated.id }
      : ecoOwner;
    addTagOwner(record.name, owner);
  }

  addTagOwner("Queen's Gambit Accepted: Central Variation", {
    openingId: 'queens-gambit',
    variationId: 'qga-central',
  });
  for (const family of openings) {
    for (const variation of family.variations) {
      if (!variation.id.startsWith('trap-')) continue;
      const owner = { openingId: family.id, variationId: variation.id };
      addTagOwner(variation.name, owner);
      addTagOwner(`${family.name} ${variation.name}`, owner);
    }
  }

  const toOwnerMap = (source: Map<string, Map<string, VariationOwner>>): Map<string, VariationOwner[]> => {
    const owners = new Map<string, VariationOwner[]>();
    for (const [tag, choices] of source) owners.set(tag, [...choices.values()]);
    return owners;
  };
  return { exact: toOwnerMap(exactTagOwners), prefixes: toOwnerMap(prefixTagOwners) };
}

function resolveOwner(tags: string[], tagOwners: TagOwners): VariationOwner | undefined {
  const matches = tags.flatMap((tag) => {
    const normalized = normalizeTag(tag);
    const owners = tagOwners.exact.get(normalized) ?? tagOwners.prefixes.get(normalized) ?? [];
    return owners.map((owner) => ({ owner, specificity: normalized.length }));
  });
  if (!matches.length) return undefined;

  const longest = Math.max(...matches.map((match) => match.specificity));
  const owners = new Map(
    matches
      .filter((match) => match.specificity === longest)
      .map(({ owner }) => [`${owner.openingId}:${owner.variationId}`, owner]),
  );
  return owners.size === 1 ? [...owners.values()][0] : undefined;
}

function isLegalPuzzle(fen: string, moves: string[], solverColor?: 'w' | 'b'): boolean {
  try {
    const game = new Chess(fen);
    for (const [index, uci] of moves.entries()) {
      const move = game.move({
        from: uci.slice(0, 2),
        to: uci.slice(2, 4),
        promotion: uci.length === 5 ? uci[4] as 'q' | 'r' | 'b' | 'n' : undefined,
      });
      if (!move) return false;
      if (index === 0 && solverColor && game.turn() !== solverColor) return false;
    }
    return true;
  } catch {
    return false;
  }
}

function compareCandidates(left: PuzzleCandidate, right: PuzzleCandidate): number {
  return right.popularity - left.popularity ||
    right.plays - left.plays ||
    Math.abs(left.rating - 1500) - Math.abs(right.rating - 1500) ||
    left.id.localeCompare(right.id);
}

async function main(): Promise<void> {
  const archivePath = process.argv[2];
  if (!archivePath) {
    throw new Error('Usage: npm run generate:tactics -- <lichess_db_puzzle.csv.zst> [output.json]');
  }
  const outputPath = resolve(process.argv[3] ?? 'src/data/lichess-tactics.ts');
  const tagOwners = getTagOwners();
  const candidates = new Map<string, PuzzleCandidate[]>();
  const decompressor = spawn('zstd', ['-dc', resolve(archivePath)]);
  const lines = createInterface({ input: decompressor.stdout, crlfDelay: Infinity });
  const exitPromise = new Promise<number | null>((resolveExit, reject) => {
    decompressor.once('error', reject);
    decompressor.once('close', resolveExit);
  });
  let rowNumber = 0;
  let header: string[] = [];
  let invalidRows = 0;

  for await (const line of lines) {
    rowNumber += 1;
    if (rowNumber % 1_000_000 === 0) console.log(`Scanned ${rowNumber - 1} Lichess puzzles.`);
    if (rowNumber === 1) {
      header = parseCsvRow(line);
      continue;
    }

    const values = parseCsvRow(line);
    if (values.length !== header.length) {
      invalidRows += 1;
      continue;
    }
    const row = Object.fromEntries(header.map((name, index) => [name, values[index]]));
    const moves = (row.Moves ?? '').split(/\s+/).filter(Boolean);
    const rating = Number(row.Rating);
    const popularity = Number(row.Popularity);
    const plays = Number(row.NbPlays);

    if (
      !row.OpeningTags ||
      !row.PuzzleId ||
      !row.FEN ||
      moves.length < 2 ||
      moves.length > MAX_LINE_PLIES ||
      moves.some((move: string) => !/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(move)) ||
      rating < MIN_RATING ||
      rating > MAX_RATING ||
      popularity < MIN_POPULARITY ||
      plays < MIN_PLAYS
    ) continue;

    const owner = resolveOwner(row.OpeningTags.split(/\s+/).filter(Boolean), tagOwners);
    if (!owner) continue;
    const positionKey = `${row.FEN}|${moves.join(' ')}`;
    const themes = (row.Themes ?? '').split(/\s+/).filter(Boolean);
    const puzzle: PuzzleCandidate = {
      id: row.PuzzleId,
      openingId: owner.openingId,
      variationId: owner.variationId,
      fen: row.FEN,
      opponentBlunderUci: moves[0],
      solutionUci: moves.slice(1),
      rating,
      themes,
      explanationKey: 'tactic_lichess',
      popularity,
      plays,
    };
    const key = `${owner.openingId}:${owner.variationId}`;
    const variationCandidates = candidates.get(key) ?? [];
    const puzzleLimit = PUZZLES_PER_VARIATION;
    if (variationCandidates.some((candidate) => `${candidate.fen}|${candidate.opponentBlunderUci} ${candidate.solutionUci.join(' ')}` === positionKey)) {
      continue;
    }
    if (
      variationCandidates.length === puzzleLimit &&
      compareCandidates(puzzle, variationCandidates[variationCandidates.length - 1]) >= 0
    ) continue;
    const solverColor = key === 'queens-gambit:qga-central' ? 'w' : undefined;
    if (!isLegalPuzzle(row.FEN, moves, solverColor)) {
      invalidRows += 1;
      continue;
    }

    variationCandidates.push(puzzle);
    variationCandidates.sort(compareCandidates);
    if (variationCandidates.length > puzzleLimit) variationCandidates.length = puzzleLimit;
    candidates.set(key, variationCandidates);
  }

  const exitCode = await exitPromise;
  if (exitCode !== 0) throw new Error(`zstd failed with exit code ${exitCode}.`);

  const selected: TacticPuzzle[] = [];
  const selectedIds = new Set<string>();
  const selectedPositions = new Set<string>();
  for (const variationCandidates of candidates.values()) variationCandidates.sort(compareCandidates);
  for (const family of openings) {
    for (const variation of family.variations) {
      const key = `${family.id}:${variation.id}`;
      for (const { popularity: _popularity, plays: _plays, ...puzzle } of candidates.get(key) ?? []) {
        const positionKey = `${puzzle.fen}|${puzzle.opponentBlunderUci} ${puzzle.solutionUci.join(' ')}`;
        if (selectedIds.has(puzzle.id) || selectedPositions.has(positionKey)) continue;
        selectedIds.add(puzzle.id);
        selectedPositions.add(positionKey);
        selected.push(puzzle);
      }
    }
  }

  if (!selected.length) throw new Error('No matching Lichess puzzles were found.');
  const output = [
    "import type { TacticPuzzle } from '../types/chess.js';",
    '',
    `export const tactics: TacticPuzzle[] = ${JSON.stringify(selected, null, 2)};`,
    '',
  ].join('\n');
  await writeFile(outputPath, output, 'utf8');

  const coverage = new Set(selected.map((puzzle) => `${puzzle.openingId}:${puzzle.variationId}`));
  console.log(`Scanned ${rowNumber - 1} Lichess puzzles.`);
  console.log(`Selected ${selected.length} puzzles across ${coverage.size} variations.`);
  console.log(`${invalidRows} illegal puzzle rows skipped.`);
  console.log(`Wrote ${outputPath}.`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
