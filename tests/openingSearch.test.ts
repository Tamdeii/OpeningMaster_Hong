import { describe, expect, it } from 'vitest';
import { openings } from '../src/data/openings';
import { matchesOpeningSearch } from '../src/engine/openingSearch';

describe('opening search', () => {
  const queensGambit = openings.find((opening) => opening.id === 'queens-gambit')!;
  const sicilian = openings.find((opening) => opening.id === 'sicilian-defense')!;
  const ruyLopez = openings.find((opening) => opening.id === 'eco-ruy-lopez')!;

  it('filters by color and combines color with opening text', () => {
    expect(matchesOpeningSearch(queensGambit, 'WHITE')).toBe(true);
    expect(matchesOpeningSearch(queensGambit, 'black')).toBe(false);
    expect(matchesOpeningSearch(sicilian, 'black sicilian')).toBe(true);
    expect(matchesOpeningSearch(sicilian, 'white sicilian')).toBe(false);
  });

  it('finds ECO codes and variation names without regard to case', () => {
    expect(matchesOpeningSearch(queensGambit, 'd06 accepted central')).toBe(true);
    expect(matchesOpeningSearch(ruyLopez, "noah's ark trap")).toBe(true);
    expect(matchesOpeningSearch(queensGambit, 'unknown opening')).toBe(false);
  });
});
