import { describe, expect, it } from 'vitest';
import { openings } from '../src/data/openings';
import ecoExtendedOpenings from '../src/data/eco-extended-openings.json';
import { flattenMainline } from '../src/engine/moveTree';
import { applyUci, loadFen } from '../src/engine/boardEngine';

describe('opening library', () => {
  it('groups the ECO roots into searchable opening families', () => {
    expect(openings.length).toBeGreaterThanOrEqual(50);

    const queensGambit = openings.find((item) => item.id === 'queens-gambit');
    expect(queensGambit).toBeDefined();
    expect(queensGambit!.variations.length).toBeGreaterThanOrEqual(40);
    expect(queensGambit!.variations.some((item) => item.name.includes('Accepted'))).toBe(true);
  });

  it('keeps opening lines within fifteen full moves and preserves existing IDs', () => {
    const variations = openings.flatMap((family) => family.variations);
    expect(new Set(openings.map((family) => family.id)).size).toBe(openings.length);
    expect(new Set(variations.map((item) => item.id)).size).toBe(variations.length);
    expect(Math.max(...variations.map((item) => flattenMainline(item.root).length))).toBeLessThanOrEqual(30);

    expect(openings.find((item) => item.id === 'sicilian-defense')?.variations.some((item) => item.id === 'sicilian-najdorf')).toBe(true);
    expect(openings.find((item) => item.id === 'italian-game')?.variations.some((item) => item.id === 'italian-giuoco')).toBe(true);
  });

  it("includes the White-side Queen's Gambit Accepted Central Variation", () => {
    const family = openings.find((item) => item.id === 'queens-gambit');
    const variation = family?.variations.find((item) => item.id === 'qga-central');

    expect(family?.color).toBe('w');
    expect(variation?.name).toContain('Central Variation');
    expect(variation && flattenMainline(variation.root).length).toBeGreaterThanOrEqual(24);
    if (!variation) throw new Error("Missing Queen's Gambit Accepted Central Variation.");

    const moves = flattenMainline(variation.root);
    expect(moves.slice(0, 5).map((move) => move.san)).toEqual(['d4', 'd5', 'c4', 'dxc4', 'e4']);
    const game = loadFen();
    for (const move of moves) applyUci(game, move.uci);
  });

  it('assigns the training side to generated opening families', () => {
    expect(openings.every((family) => family.color === 'w' || family.color === 'b')).toBe(true);
    expect(openings.find((family) => family.id === 'sicilian-defense')?.color).toBe('b');
    expect(openings.find((family) => family.id === 'eco-king-s-indian-defense')?.color).toBe('b');
    expect(openings.find((family) => family.id === 'eco-english-opening')?.color).toBe('w');
  });

  it('adds named traps as variations beneath their parent openings', () => {
    const traps = openings.flatMap((family) =>
      family.variations
        .filter((variation) => variation.id.startsWith('trap-'))
        .map((variation) => ({ family, variation })),
    );

    expect(openings.some((family) => family.id.startsWith('trap-'))).toBe(false);
    expect(traps).toHaveLength(20);
    expect(traps.every(({ variation }) => variation.color === 'w' || variation.color === 'b')).toBe(true);
    expect(traps.some(({ family, variation }) => family.id === 'queens-gambit' && variation.color === 'b')).toBe(true);
    expect(traps.some(({ family, variation }) => family.id === 'queens-gambit' && variation.color === 'w')).toBe(true);
    expect(openings.find((family) => family.id === 'queens-gambit')?.variations.map((item) => item.name))
      .toContain('Declined: Elephant Trap');
    expect(openings.find((family) => family.id === 'queens-gambit')?.variations.map((item) => item.name))
      .toContain('Declined: Rubinstein Trap');
    expect(openings.find((family) => family.id === 'eco-ruy-lopez')?.variations.some((item) => item.name === 'Noah\'s Ark Trap'))
      .toBe(true);

    for (const family of openings) {
      for (const variation of family.variations.filter((item) => item.id.startsWith('trap-'))) {
        const game = loadFen();
        for (const move of flattenMainline(variation.root)) applyUci(game, move.uci);
      }
    }
  });

  it('bundles legal Lichess-extended ECO lines between 12 and 15 full moves', () => {
    expect(ecoExtendedOpenings).toHaveLength(499);
    for (const record of ecoExtendedOpenings) {
      const family = openings.find((item) => item.variations.some((variation) => variation.id === `eco-${record.eco.toLowerCase()}`));
      const variation = family?.variations.find((item) => item.id === `eco-${record.eco.toLowerCase()}`);
      expect(variation, `Missing generated ECO ${record.eco}`).toBeDefined();
      const plies = flattenMainline(variation!.root).length;
      expect(plies, `${record.eco} should have at least 12 full moves`).toBeGreaterThanOrEqual(24);
      expect(plies, `${record.eco} should not exceed 15 full moves`).toBeLessThanOrEqual(30);
    }
  });
});
