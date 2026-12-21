import { Chess } from 'chess.js';
import type { OpeningFamily, MoveTreeNode } from '../types/chess.js';
import ecoRootOpenings from './eco-extended-openings.json' with { type: 'json' };
import { openingTrapGroups } from './opening-traps.js';

function line(moves: Array<[string, string, string?]>): MoveTreeNode {
  let root: MoveTreeNode | undefined;
  for (let index = moves.length - 1; index >= 0; index -= 1) {
    const [uci, san, noteKey] = moves[index];
    root = { uci, san, noteKey, children: root ? [root] : [] };
  }
  return root!;
}

const curatedOpenings: OpeningFamily[] = [
  {
    id: 'queens-gambit',
    name: "Queen's Gambit",
    eco: 'D06',
    color: 'w',
    descriptionKey: 'opening_queens_gambit',
    variations: [
      {
        id: 'qga-central',
        name: 'Accepted: Central Variation',
        eloRating: 1500,
        root: line([
          ['d2d4', 'd4', 'note_qg_center'],
          ['d7d5', 'd5'],
          ['c2c4', 'c4'],
          ['d5c4', 'dxc4'],
          ['e2e4', 'e4'],
          ['e7e5', 'e5'],
          ['g1f3', 'Nf3'],
          ['e5d4', 'exd4'],
          ['f1c4', 'Bxc4'],
          ['b8c6', 'Nc6'],
          ['e1g1', 'O-O'],
          ['c8e6', 'Be6'],
          ['c4b5', 'Bb5'],
          ['f8c5', 'Bc5'],
          ['b2b4', 'b4'],
          ['c5b6', 'Bb6'],
          ['a2a4', 'a4'],
          ['a7a6', 'a6'],
          ['b5c6', 'Bxc6+'],
          ['b7c6', 'bxc6'],
          ['a4a5', 'a5'],
          ['b6a7', 'Ba7'],
          ['c1b2', 'Bb2'],
          ['g8f6', 'Nf6'],
        ]),
      },
      {
        id: 'qg-exchange',
        name: 'Exchange Variation',
        eloRating: 1500,
        root: line([
          ['d2d4', 'd4', 'note_qg_center'],
          ['d7d5', 'd5'],
          ['c2c4', 'c4'],
          ['e7e6', 'e6'],
          ['b1c3', 'Nc3'],
          ['g8f6', 'Nf6'],
          ['c1g5', 'Bg5', 'note_qg_develop'],
        ]),
      },
    ],
  },
  {
    id: 'french-defense',
    name: 'French Defense',
    eco: 'C00',
    color: 'b',
    descriptionKey: 'opening_french',
    variations: [{
      id: 'french-advance',
      name: 'Advance Variation',
      eloRating: 1550,
      root: line([
        ['e2e4', 'e4'],
        ['e7e6', 'e6'],
        ['d2d4', 'd4'],
        ['d7d5', 'd5'],
        ['e4e5', 'e5'],
        ['c7c5', 'c5'],
        ['g1f3', 'Nf3', 'note_french_chain'],
      ]),
    }],
  },
  {
    id: 'sicilian-defense',
    name: 'Sicilian Defense',
    eco: 'B20',
    color: 'b',
    descriptionKey: 'opening_sicilian',
    variations: [{
      id: 'sicilian-najdorf',
      name: 'Najdorf Variation',
      eloRating: 1700,
      root: line([
        ['e2e4', 'e4'],
        ['c7c5', 'c5'],
        ['g1f3', 'Nf3'],
        ['d7d6', 'd6'],
        ['d2d4', 'd4'],
        ['c5d4', 'cxd4'],
        ['f3d4', 'Nxd4'],
        ['g8f6', 'Nf6'],
        ['b1c3', 'Nc3'],
        ['a7a6', 'a6', 'note_sicilian_najdorf'],
      ]),
    }],
  },
  {
    id: 'italian-game',
    name: 'Italian Game',
    eco: 'C50',
    color: 'w',
    descriptionKey: 'opening_italian',
    variations: [{
      id: 'italian-giuoco',
      name: 'Giuoco Piano',
      eloRating: 1450,
      root: line([
        ['e2e4', 'e4'],
        ['e7e5', 'e5'],
        ['g1f3', 'Nf3'],
        ['b8c6', 'Nc6'],
        ['f1c4', 'Bc4'],
        ['f8c5', 'Bc5'],
        ['c2c3', 'c3'],
        ['g8f6', 'Nf6'],
        ['d2d3', 'd3', 'note_italian_develop'],
      ]),
    }],
  },
];

const MAX_OPENING_PLIES = 30;
const DEFAULT_OPENING_ELO = 1500;
const BLACK_OPENING_IDS = new Set([
  'eco-modern-defense',
  'eco-benoni-defense',
  'eco-indian-defense',
  'eco-pseudo-queen-s-indian-defense',
  'eco-east-indian-defense',
  'eco-old-indian-defense',
  'eco-benko-gambit',
  'eco-benoni',
  'eco-dutch-defense',
  'eco-scandinavian-defense',
  'eco-alekhine-defense',
  'eco-pirc-defense',
  'eco-caro-kann-defense',
  'eco-sicilian',
  'eco-kgd',
  'eco-philidor-defense',
  'eco-petrov-s-defense',
  'eco-slav-defense',
  'eco-tarrasch-defense',
  'eco-semi-slav-defense',
  'eco-qgd',
  'eco-neo-gr-nfeld-defense',
  'eco-neo-gruenfeld',
  'eco-gr-nfeld-defense',
  'eco-gruenfeld',
  'eco-bogo-indian-defense',
  'eco-queen-s-indian-defense',
  'eco-nimzo-indian-defense',
  'eco-nimzo-indian',
  'eco-king-s-indian-defense',
  'eco-king-s-indian',
]);

function getFamilyName(name: string): string {
  return name
    .split(/[:,]/, 1)[0]
    .trim()
    .replace(/\s+(?:Accepted|Declined)$/i, '')
    .trim();
}

function getFamilyKey(name: string): string {
  return getFamilyName(name).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function getSlug(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function getMainlineKey(root: MoveTreeNode): string {
  const moves: string[] = [];
  let node: MoveTreeNode | undefined = root;
  while (node) {
    moves.push(node.uci);
    node = node.children[0];
  }
  return moves.join(' ');
}

function parseMainline(moves: string): { root: MoveTreeNode; key: string } {
  const sans = moves
    .replace(/\{[^}]*\}/g, '')
    .replace(/\d+\.(?:\.\.)?/g, '')
    .trim()
    .split(/\s+/)
    .filter((token) => token && !['1-0', '0-1', '1/2-1/2', '*'].includes(token))
    .slice(0, MAX_OPENING_PLIES);
  const game = new Chess();
  const nodes: MoveTreeNode[] = [];
  const uciMoves: string[] = [];

  for (const san of sans) {
    try {
      const move = game.move(san, { strict: false });
      const uci = `${move.from}${move.to}${move.promotion ?? ''}`;
      nodes.push({ uci, san: move.san, children: [] });
      uciMoves.push(uci);
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      throw new Error(`Invalid ECO move "${san}" in "${moves}": ${detail}`);
    }
  }

  if (nodes.length === 0) {
    throw new Error(`ECO opening line is empty: "${moves}"`);
  }

  nodes.forEach((node, index) => {
    if (index < nodes.length - 1) node.children.push(nodes[index + 1]);
  });

  return { root: nodes[0], key: uciMoves.join(' ') };
}

interface EcoFamilyGroup {
  name: string;
  eco: string;
  variations: Array<{ variation: OpeningFamily['variations'][number]; lineKey: string }>;
}

function buildOpenings(): OpeningFamily[] {
  const groups = new Map<string, EcoFamilyGroup>();

  for (const record of ecoRootOpenings) {
    const name = getFamilyName(record.name);
    const key = getFamilyKey(record.name);
    const group: EcoFamilyGroup = groups.get(key) ?? { name, eco: record.eco, variations: [] };
    const parsed = parseMainline(record.moves);
    const lineKey = parsed.key;
    const label = record.name.startsWith(name)
      ? record.name.slice(name.length).replace(/^[\s,:-]+/, '').trim()
      : record.name;
    group.variations.push({
      variation: {
        id: `eco-${record.eco.toLowerCase()}`,
        name: `${label || 'Main line'} (${record.eco})`,
        eloRating: DEFAULT_OPENING_ELO,
        root: parsed.root,
      },
      lineKey,
    });

    groups.set(key, group);
  }

  const curatedKeys = new Set(curatedOpenings.map((item) => getFamilyKey(item.name)));
  const mergedCurated = curatedOpenings.map((family) => {
    const group = groups.get(getFamilyKey(family.name));
    if (!group) return family;

    const existingLines = new Set(family.variations.map((item) => getMainlineKey(item.root)));
    const additions = group.variations
      .filter((item) => !existingLines.has(item.lineKey))
      .map((item) => item.variation);

    return { ...family, eco: group.eco, variations: [...family.variations, ...additions] };
  });

  const additionalFamilies = [...groups.entries()]
    .filter(([key]) => !curatedKeys.has(key))
    .map(([, group]): OpeningFamily => {
      const id = `eco-${getSlug(group.name)}`;
      return {
        id,
        name: group.name,
        eco: group.eco,
        color: BLACK_OPENING_IDS.has(id) ? 'b' : 'w',
        descriptionKey: 'opening_database_description',
        variations: group.variations.map((item) => item.variation),
      };
    });

  const regularFamilies = [...mergedCurated, ...additionalFamilies];
  const existingFamilyIds = new Set(regularFamilies.map((family) => family.id));
  const trapGroups = new Map(openingTrapGroups.map((family) => [family.id, family]));
  const familiesWithTraps = regularFamilies.map((family) => {
    const trapGroup = trapGroups.get(family.id);
    if (!trapGroup) return family;
    return { ...family, variations: [...family.variations, ...trapGroup.variations] };
  });
  const newParentFamilies = openingTrapGroups.filter((family) => !existingFamilyIds.has(family.id));

  return [...familiesWithTraps, ...newParentFamilies];
}

export const openings = buildOpenings();
