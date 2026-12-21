import { Chess } from 'chess.js';
import type { Color, MoveTreeNode, OpeningFamily, OpeningVariation } from '../types/chess.js';

interface TrapDefinition {
  id: string;
  name: string;
  parentOpeningName: string;
  eco: string;
  color: Color;
  moves: string[];
}

const trapDefinitions: TrapDefinition[] = [
  {
    id: 'lasker',
    name: 'Lasker Trap',
    parentOpeningName: 'Albin Countergambit',
    eco: 'D08',
    color: 'b',
    moves: ['d4', 'd5', 'c4', 'e5', 'dxe5', 'd4', 'e3', 'Bb4+', 'Bd2', 'dxe3', 'Bxb4', 'exf2+', 'Ke2', 'fxg1=N+'],
  },
  {
    id: 'halosar',
    name: 'Halosar Trap',
    parentOpeningName: 'Blackmar-Diemer Gambit',
    eco: 'D00',
    color: 'w',
    moves: ['d4', 'd5', 'e4', 'dxe4', 'Nc3', 'Nf6', 'f3', 'exf3', 'Qxf3'],
  },
  {
    id: 'monticelli',
    name: 'Monticelli Trap',
    parentOpeningName: 'Bogo-Indian Defense',
    eco: 'E11',
    color: 'w',
    moves: ['d4', 'Nf6', 'c4', 'e6', 'Nf3', 'Bb4+', 'Bd2', 'Bxd2+', 'Qxd2', 'b6', 'g3', 'Bb7', 'Bg2', 'O-O', 'Nc3', 'Ne4', 'Qc2', 'Nxc3', 'Ng5'],
  },
  {
    id: 'kieninger',
    name: 'Kieninger Trap',
    parentOpeningName: 'Budapest Gambit',
    eco: 'A52',
    color: 'b',
    moves: ['d4', 'Nf6', 'c4', 'e5', 'dxe5', 'Ng4', 'Bf4', 'Nc6', 'Nf3', 'Bb4+', 'Nbd2', 'Qe7', 'a3', 'Ngxe5', 'axb4', 'Nd3#'],
  },
  {
    id: 'blackburne-shilling',
    name: 'Blackburne Shilling Trap',
    parentOpeningName: 'Italian Game',
    eco: 'C50',
    color: 'b',
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nd4', 'Nxe5', 'Qg5', 'Nxf7', 'Qxg2', 'Rf1', 'Qxe4+', 'Be2', 'Nf3#'],
  },
  {
    id: 'marshall',
    name: 'Marshall Trap',
    parentOpeningName: "Petrov's Defense",
    eco: 'C42',
    color: 'b',
    moves: ['e4', 'e5', 'Nf3', 'Nf6', 'Nxe5', 'd6', 'Nf3', 'Nxe4', 'd4', 'd5', 'Bd3', 'Bd6', 'O-O', 'O-O', 'c4', 'Bg4', 'cxd5', 'f5', 'Re1', 'Bxh2+', 'Kxh2', 'Nxf2'],
  },
  {
    id: 'legal',
    name: 'Legal Trap',
    parentOpeningName: 'Philidor Defense',
    eco: 'C41',
    color: 'w',
    moves: ['e4', 'e5', 'Nf3', 'd6', 'Bc4', 'Bg4', 'Nc3', 'g6', 'Nxe5', 'Bxd1', 'Bxf7+', 'Ke7', 'Nd5#'],
  },
  {
    id: 'elephant',
    name: 'Declined: Elephant Trap',
    parentOpeningName: "Queen's Gambit Declined",
    eco: 'D55',
    color: 'b',
    moves: ['d4', 'd5', 'c4', 'e6', 'Nc3', 'Nf6', 'Bg5', 'Nbd7', 'e3', 'c6', 'cxd5', 'exd5', 'Nxd5', 'Nxd5', 'Bxd8', 'Bb4+'],
  },
  {
    id: 'rubinstein',
    name: 'Declined: Rubinstein Trap',
    parentOpeningName: "Queen's Gambit Declined",
    eco: 'D55',
    color: 'w',
    moves: ['d4', 'd5', 'Nf3', 'Nf6', 'c4', 'e6', 'Bg5', 'Nbd7', 'e3', 'Be7', 'Nc3', 'O-O', 'Rc1', 'Re8', 'Qc2', 'a6', 'cxd5', 'exd5', 'Bd3', 'c6', 'O-O', 'Ne4', 'Bf4', 'f5', 'Nxd5', 'cxd5', 'Bc7'],
  },
  {
    id: 'mortimer',
    name: 'Mortimer Trap',
    parentOpeningName: 'Ruy Lopez',
    eco: 'C65',
    color: 'b',
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'Nf6', 'd3', 'Ne7', 'Nxe5', 'c6'],
  },
  {
    id: 'noahs-ark',
    name: "Noah's Ark Trap",
    parentOpeningName: 'Ruy Lopez',
    eco: 'C70',
    color: 'b',
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Ba4', 'd6', 'd4', 'b5', 'Bb3', 'Nxd4', 'Nxd4', 'exd4', 'Qxd4', 'c5', 'Qd5', 'Be6', 'Qc6+', 'Bd7', 'Qd5', 'c4'],
  },
  {
    id: 'tarrasch',
    name: 'Tarrasch Trap',
    parentOpeningName: 'Ruy Lopez',
    eco: 'C80',
    color: 'b',
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Ba4', 'Nf6', 'O-O', 'Nxe4', 'd4', 'b5', 'Bb3', 'd5', 'dxe5', 'Be6', 'c3', 'Be7', 'Re1', 'O-O', 'Nd4', 'Qd7', 'Nxe6', 'fxe6', 'Rxe4'],
  },
  {
    id: 'fishing-pole',
    name: 'Fishing Pole Trap',
    parentOpeningName: 'Ruy Lopez',
    eco: 'C68',
    color: 'b',
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Bxc6', 'dxc6', 'O-O', 'Bg4', 'h3', 'h5', 'hxg4', 'hxg4', 'Nxe5', 'Qh4'],
  },
  {
    id: 'magnus-smith',
    name: 'Magnus Smith Trap',
    parentOpeningName: 'Sicilian Defense',
    eco: 'B57',
    color: 'w',
    moves: ['e4', 'c5', 'Nf3', 'd6', 'd4', 'cxd4', 'Nxd4', 'Nf6', 'Nc3', 'Nc6', 'Bc4', 'g6', 'Nxc6', 'bxc6', 'e5', 'dxe5', 'Bxf7+', 'Kxf7', 'Qxd8'],
  },
  {
    id: 'siberian',
    name: 'Siberian Trap',
    parentOpeningName: 'Sicilian Defense, Smith-Morra Gambit',
    eco: 'B21',
    color: 'b',
    moves: ['e4', 'c5', 'd4', 'cxd4', 'c3', 'dxc3', 'Nxc3', 'Nc6', 'Nf3', 'e6', 'Bc4', 'Qc7', 'O-O', 'Nf6', 'Qe2', 'Ng4', 'h3', 'Nd4'],
  },
  {
    id: 'wuerzburger',
    name: 'Würzburger Trap',
    parentOpeningName: 'Vienna Gambit',
    eco: 'C28',
    color: 'b',
    moves: ['e4', 'e5', 'Nc3', 'Nf6', 'f4', 'd5', 'fxe5', 'Nxe4', 'd3', 'Qh4+', 'g3', 'Nxg3', 'Nf3', 'Qh5', 'Nxd5', 'Bg4', 'Nf4', 'Bxf3', 'Nxh5', 'Bxd1', 'hxg3', 'Bxc2', 'b3'],
  },
  {
    id: 'englund',
    name: 'Englund Gambit Trap',
    parentOpeningName: 'Englund Gambit',
    eco: 'A40',
    color: 'b',
    moves: ['d4', 'e5', 'dxe5', 'Nc6', 'Nf3', 'Qe7', 'Bf4', 'Qb4+', 'Bd2', 'Qxb2', 'Bc3', 'Bb4', 'Qd2', 'Bxc3', 'Qxc3', 'Qc1#'],
  },
  {
    id: 'stafford',
    name: 'Stafford Gambit Trap',
    parentOpeningName: "Petrov's Defense",
    eco: 'C42',
    color: 'b',
    moves: ['e4', 'e5', 'Nf3', 'Nf6', 'Nxe5', 'Nc6', 'Nxc6', 'dxc6', 'd3', 'Bc5', 'Be2', 'h5', 'O-O', 'Ng4', 'h3', 'Qh4'],
  },
  {
    id: 'fried-liver',
    name: 'Fried Liver Trap',
    parentOpeningName: 'Two Knights Defense',
    eco: 'C57',
    color: 'w',
    moves: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4', 'Nf6', 'Ng5', 'd5', 'exd5', 'Nxd5', 'Nxf7', 'Kxf7', 'Qf3+'],
  },
  {
    id: 'scholars-mate',
    name: "Scholar's Mate Trap",
    parentOpeningName: 'Italian Game',
    eco: 'C20',
    color: 'w',
    moves: ['e4', 'e5', 'Bc4', 'Nc6', 'Qh5', 'Nf6', 'Qxf7#'],
  },
];

function createTrapLine(definition: TrapDefinition): MoveTreeNode {
  const game = new Chess();
  const nodes: MoveTreeNode[] = [];

  for (const san of definition.moves) {
    let move;
    try {
      move = game.move(san);
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      throw new Error(`Invalid move "${san}" in ${definition.name}: ${detail}`);
    }

    nodes.push({
      uci: `${move.from}${move.to}${move.promotion ?? ''}`,
      san: move.san,
      children: [],
    });
  }

  nodes.forEach((node, index) => {
    if (index < nodes.length - 1) node.children.push(nodes[index + 1]);
  });

  return nodes[0];
}

interface TrapParent {
  id: string;
  name: string;
  eco: string;
  color: Color;
}

const trapParents: Record<string, TrapParent> = {
  'Albin Countergambit': { id: 'albin-countergambit', name: 'Albin Countergambit', eco: 'D08', color: 'b' },
  'Blackmar-Diemer Gambit': { id: 'blackmar-diemer-gambit', name: 'Blackmar-Diemer Gambit', eco: 'D00', color: 'w' },
  'Bogo-Indian Defense': { id: 'eco-bogo-indian-defense', name: 'Bogo-Indian Defense', eco: 'E11', color: 'b' },
  'Budapest Gambit': { id: 'budapest-gambit', name: 'Budapest Gambit', eco: 'A52', color: 'b' },
  'Italian Game': { id: 'italian-game', name: 'Italian Game', eco: 'C50', color: 'w' },
  "Petrov's Defense": { id: 'eco-petrov-s-defense', name: "Petrov's Defense", eco: 'C42', color: 'b' },
  'Philidor Defense': { id: 'eco-philidor-defense', name: 'Philidor Defense', eco: 'C41', color: 'b' },
  "Queen's Gambit Declined": { id: 'queens-gambit', name: "Queen's Gambit", eco: 'D06', color: 'w' },
  'Ruy Lopez': { id: 'eco-ruy-lopez', name: 'Ruy Lopez', eco: 'C70', color: 'w' },
  'Sicilian Defense': { id: 'sicilian-defense', name: 'Sicilian Defense', eco: 'B20', color: 'b' },
  'Sicilian Defense, Smith-Morra Gambit': { id: 'sicilian-defense', name: 'Sicilian Defense', eco: 'B20', color: 'b' },
  'Vienna Gambit': { id: 'eco-vienna-game', name: 'Vienna Game', eco: 'C25', color: 'w' },
  'Englund Gambit': { id: 'englund-gambit', name: 'Englund Gambit', eco: 'A40', color: 'b' },
  'Two Knights Defense': { id: 'italian-game', name: 'Italian Game', eco: 'C50', color: 'w' },
};

const groups = new Map<string, OpeningFamily>();

for (const definition of trapDefinitions) {
  const parent = trapParents[definition.parentOpeningName];
  if (!parent) throw new Error(`Unknown parent opening "${definition.parentOpeningName}" for ${definition.name}.`);

  const group = groups.get(parent.id) ?? {
    ...parent,
    descriptionKey: 'opening_database_description',
    variations: [],
  };
  const variation: OpeningVariation = {
    id: `trap-${definition.id}-line`,
    name: definition.name,
    eloRating: 1500,
    color: definition.color,
    root: createTrapLine(definition),
  };
  group.variations.push(variation);
  groups.set(parent.id, group);
}

export const openingTrapGroups = [...groups.values()];
