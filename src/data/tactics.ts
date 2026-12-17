import type { TacticPuzzle } from '../types/chess.js';

const puzzle = (id: string, openingId: string, variationId: string, fen: string, blunder: string, solution: string, rating: number, themes: string[], explanationKey: string): TacticPuzzle =>
  ({ id, openingId, variationId, fen, opponentBlunderUci: blunder, solutionUci: solution, rating, themes, explanationKey });

export const tactics: TacticPuzzle[] = [
  puzzle('qg-1','queens-gambit','qg-exchange','8/8/8/8/8/3k4/4P3/4K3 w - - 0 1','d3d2','e2e4',1250,['promotion'],'tactic_promotion'),
  puzzle('qg-2','queens-gambit','qg-exchange','r3k2r/ppp2ppp/2n1bn2/3p4/3P4/2P1PN2/PP3PPP/RNBQKB1R w KQkq - 0 8','e8g8','f1d3',1350,['development'],'tactic_development'),
  puzzle('qg-3','queens-gambit','qg-exchange','4k3/8/8/3r4/8/5Q2/8/4K2R w - - 0 1','d5d1','f3f7',1450,['mate'],'tactic_mate'),
  puzzle('fr-1','french-defense','french-advance','rnbqkbnr/pp3ppp/4p3/2pp4/3PP3/2P5/PP3PPP/RNBQKBNR w KQkq - 0 4','c5d4','e4e5',1500,['pawn chain'],'tactic_french'),
  puzzle('fr-2','french-defense','french-advance','4k3/8/8/8/3r4/8/5R2/4K3 w - - 0 1','d4d1','f2f8',1580,['rook check'],'tactic_french'),
  puzzle('fr-3','french-defense','french-advance','r3k2r/pppb1ppp/2n1pn2/3p4/3P4/2P5/PP1N1PPP/R1BQKB1R w KQkq - 0 7','e8g8','d2f3',1620,['development'],'tactic_development'),
  puzzle('si-1','sicilian-defense','sicilian-najdorf','4k3/8/8/8/3r4/8/8/R3K3 w Q - 0 1','d4d1','a1d1',1650,['file'],'tactic_sicilian'),
  puzzle('si-2','sicilian-defense','sicilian-najdorf','r3k2r/ppp2ppp/2n5/3q4/3P4/5N2/PPP2PPP/R1BQ1RK1 w kq - 0 9','d5d1','c1g5',1750,['pin'],'tactic_sicilian'),
  puzzle('si-3','sicilian-defense','sicilian-najdorf','4k3/8/8/8/8/4Q3/8/4K2R w - - 0 1','e8d7','e3e7',1800,['mate'],'tactic_mate'),
  puzzle('it-1','italian-game','italian-giuoco','r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2P2N2/PP1P1PPP/RNBQ1RK1 w kq - 5 6','g8f6','c4f7',1400,['attack'],'tactic_italian'),
  puzzle('it-2','italian-game','italian-giuoco','4k3/8/8/8/8/8/5R2/4K3 w - - 0 1','e8d7','f2f8',1480,['rook check'],'tactic_italian'),
  puzzle('it-3','italian-game','italian-giuoco','r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 2 4','g8f6','c4f7',1520,['f7 target'],'tactic_italian')
];
