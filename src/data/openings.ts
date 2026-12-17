import type { OpeningFamily, MoveTreeNode } from '../types/chess.js';

function line(moves: Array<[string, string, string?]>): MoveTreeNode {
  let root: MoveTreeNode | undefined;
  for (let index = moves.length - 1; index >= 0; index -= 1) {
    const [uci, san, noteKey] = moves[index];
    root = { uci, san, noteKey, children: root ? [root] : [] };
  }
  return root!;
}

export const openings: OpeningFamily[] = [
  {
    id: 'queens-gambit',
    name: "Queen's Gambit",
    eco: 'D06',
    color: 'w',
    descriptionKey: 'opening_queens_gambit',
    variations: [{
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
    }],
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
