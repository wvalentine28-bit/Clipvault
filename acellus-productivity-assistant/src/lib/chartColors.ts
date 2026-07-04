/**
 * Dark-surface categorical palette validated with the data-viz skill's
 * validate_palette.js against this app's chart surface (#0b0d12): all slots
 * pass the lightness band, chroma floor, and 3:1 contrast checks; worst
 * adjacent CVD delta sits in the 8-12 floor band, so charts with 4+ series
 * pair color with direct labels or a legend rather than color alone.
 */
export const CATEGORICAL_PALETTE = [
  '#3987e5', // blue
  '#199e70', // aqua
  '#c98500', // yellow
  '#008300', // green
  '#9085e9', // violet
  '#e66767', // red
  '#d55181', // magenta
  '#d95926', // orange
] as const;

export const SEQUENTIAL_BLUE = '#3987e5';

export const CHART_CHROME = {
  grid: '#2c2c2a',
  axis: '#383835',
  mutedInk: '#898781',
  secondaryInk: '#c3c2b7',
  primaryInk: '#ffffff',
  tooltipBg: '#12141b',
  tooltipBorder: '#242732',
} as const;

export function categoricalColor(index: number): string {
  return CATEGORICAL_PALETTE[index % CATEGORICAL_PALETTE.length];
}
