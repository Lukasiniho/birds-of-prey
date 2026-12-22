/** Keeps the fixed drag preview inside the page, 8 px from its right edge. */
export const ghostLeft = (left: number, width: number) =>
  Math.min(left, document.documentElement.clientWidth - width - 8);
