/** Most cards that fit side by side before a new row starts */
const MAX_PER_ROW = 3;

/**
 * Splits cards into rows that are as even as possible, so one card is never left alone under a full row:
 * 2 → 2, 3 → 3, 4 → 2+2, 5 → 3+2, 6 → 3+3, 7 → 3+2+2.
 * Every card keeps the same width, and shorter rows are centred. To allow that, each card covers two
 * grid tracks, which lets a row start half a card in.
 */
export function balanceRows(count: number): { tracks: number; starts: number[] } {
  const rows = Math.ceil(count / MAX_PER_ROW);
  const sizes = Array.from({ length: rows }, (_, row) => Math.floor(count / rows) + (row < count % rows ? 1 : 0));
  const columns = Math.max(2, ...sizes); // a single card stays half width instead of filling the page
  return {
    tracks: columns * 2,
    starts: sizes.flatMap((size) => Array.from({ length: size }, (_, i) => columns - size + 1 + i * 2)),
  };
}
