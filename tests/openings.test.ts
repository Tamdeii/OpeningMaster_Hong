import { describe, expect, it } from 'vitest';
import { openings } from '../src/data/openings';
import ecoExtendedOpenings from '../src/data/eco-extended-openings.json';
import { flattenMainline } from '../src/engine/moveTree';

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

  it('assigns the training side to generated opening families', () => {
    expect(openings.every((family) => family.color === 'w' || family.color === 'b')).toBe(true);
    expect(openings.find((family) => family.id === 'sicilian-defense')?.color).toBe('b');
    expect(openings.find((family) => family.id === 'eco-king-s-indian-defense')?.color).toBe('b');
    expect(openings.find((family) => family.id === 'eco-english-opening')?.color).toBe('w');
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
