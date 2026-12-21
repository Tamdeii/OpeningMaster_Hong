import type { Color, OpeningFamily } from '../types/chess';

const COLOR_SEARCH_TERMS: Record<string, Color> = {
  white: 'w',
  w: 'w',
  black: 'b',
  b: 'b',
};

export function matchesOpeningSearch(opening: OpeningFamily, query: string): boolean {
  const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const colorToken = tokens.find((token) => Object.prototype.hasOwnProperty.call(COLOR_SEARCH_TERMS, token));
  if (colorToken && opening.color !== COLOR_SEARCH_TERMS[colorToken]) return false;

  const text = [opening.name, opening.eco, ...opening.variations.map((variation) => variation.name)]
    .join(' ')
    .toLowerCase();
  const textTokens = colorToken ? tokens.filter((token) => token !== colorToken) : tokens;
  return textTokens.every((token) => text.includes(token));
}
