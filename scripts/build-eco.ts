import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ecoRootOpenings } from '../src/data/eco-root-openings.js';
import { extendEcoLines, readExplorerMove } from './eco-builder.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const defaultOutput = path.join(root, 'src', 'data', 'eco-extended-openings.json');
const cachePath = path.join(root, '.cache', 'lichess-masters-cache.json');
const endpoint = 'https://explorer.lichess.ovh/masters';

interface Args {
  output: string;
  limit: number | null;
  offline: boolean;
}

function parseArgs(args: string[]): Args {
  let output = defaultOutput;
  let limit: number | null = null;
  let offline = false;
  for (const argument of args) {
    if (argument === '--offline') offline = true;
    else if (argument.startsWith('--output=')) output = path.resolve(root, argument.slice('--output='.length));
    else if (argument.startsWith('--limit=')) {
      limit = Number(argument.slice('--limit='.length));
      if (!Number.isInteger(limit) || limit < 1) throw new Error('--limit must be a positive integer.');
    } else {
      throw new Error(`Unknown option: ${argument}`);
    }
  }
  if (limit !== null && output === defaultOutput && limit < ecoRootOpenings.length) {
    throw new Error('A partial build requires --output=<temporary-json-path>; refusing to overwrite the full dataset.');
  }
  return { output, limit, offline };
}

async function loadCache(): Promise<Record<string, string | null>> {
  try {
    return JSON.parse(await readFile(cachePath, 'utf8')) as Record<string, string | null>;
  } catch (error) {
    if (error instanceof Error && 'code' in error && error.code === 'ENOENT') return {};
    throw error;
  }
}

async function writeCache(cache: Record<string, string | null>): Promise<void> {
  await mkdir(path.dirname(cachePath), { recursive: true });
  await writeFile(cachePath, `${JSON.stringify(cache)}\n`);
}

function wait(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function queryMasters(fen: string, scheduleRequest: () => Promise<void>) {
  const url = new URL(endpoint);
  url.searchParams.set('fen', fen);
  url.searchParams.set('moves', '12');
  url.searchParams.set('topGames', '0');

  for (let attempt = 0; attempt < 5; attempt += 1) {
    await scheduleRequest();
    const response = await fetch(url, {
      headers: { 'User-Agent': 'OpeningMaster-EcoBuilder/1.0' },
      signal: AbortSignal.timeout(20_000),
    });
    if (response.ok) return readExplorerMove(await response.json());
    if (response.status !== 429 && response.status < 500) {
      throw new Error(`Lichess Masters API returned HTTP ${response.status}: ${await response.text()}`);
    }
    const retryAfter = Number(response.headers.get('retry-after'));
    await response.body?.cancel();
    await wait(Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 1000 * (attempt + 1));
  }
  throw new Error(`Lichess Masters API kept returning rate-limit or server errors for FEN "${fen}".`);
}

async function main(): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const lines = args.limit === null ? ecoRootOpenings : ecoRootOpenings.slice(0, args.limit);
  const cache = args.offline ? {} : await loadCache();
  const requestDelay = Number(process.env.LICHESS_REQUEST_DELAY_MS ?? 125);
  if (!Number.isFinite(requestDelay) || requestDelay < 0) {
    throw new Error('LICHESS_REQUEST_DELAY_MS must be a non-negative number.');
  }
  let requests = 0;
  let nextRequestAt = 0;
  let cacheWrites = 0;
  let requestQueue = Promise.resolve();
  let cacheWriteQueue = Promise.resolve();
  const pendingRequests = new Map<string, Promise<string | null>>();
  const scheduleRequest = async (): Promise<void> => {
    let release!: () => void;
    const turn = new Promise<void>((resolve) => { release = resolve; });
    const previous = requestQueue;
    requestQueue = previous.then(() => turn);
    await previous;
    const delay = Math.max(0, nextRequestAt - Date.now());
    if (delay) await wait(delay);
    nextRequestAt = Date.now() + requestDelay;
    release();
  };

  const fetchNextMove = async (fen: string): Promise<string | null> => {
    if (args.offline) return null;
    if (Object.prototype.hasOwnProperty.call(cache, fen)) return cache[fen];
    const pending = pendingRequests.get(fen);
    if (pending) return pending;
    const request = (async () => {
      const move = await queryMasters(fen, scheduleRequest);
      cache[fen] = move;
      requests += 1;
      cacheWrites += 1;
      if (cacheWrites >= 25) {
        cacheWrites = 0;
        cacheWriteQueue = cacheWriteQueue.then(() => writeCache(cache));
        await cacheWriteQueue;
      }
      return move;
    })();
    pendingRequests.set(fen, request);
    try {
      return await request;
    } finally {
      pendingRequests.delete(fen);
    }
  };

  const extended = await extendEcoLines(lines, fetchNextMove, {
    concurrency: 4,
    onProgress: (index, total) => {
      if (index % 25 === 0 || index === total) {
        console.log(`Processed ${index}/${total} ECO lines (${requests} API requests).`);
      }
    },
  });
  await mkdir(path.dirname(args.output), { recursive: true });
  await writeFile(args.output, `${JSON.stringify(extended, null, 2)}\n`);
  if (!args.offline) {
    await cacheWriteQueue;
    await writeCache(cache);
  }
  const shortLines = extended.filter((line) => {
    const gameLength = line.moves.trim().split(/\s+/).length;
    return gameLength < 24;
  });
  console.log(`Wrote ${extended.length} lines to ${args.output}. ${requests} API requests; ${shortLines.length} lines remain under 12 full moves.`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
