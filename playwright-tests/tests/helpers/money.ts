// Turns ParaBank money text such as "$1100.00" or "-$2300.00" into whole cents
// (for example "$1100.00" becomes 110000). Adding whole numbers avoids the
// small rounding errors that decimals can cause in code.
export function toCents(text: string): number {
  // Keep only digits, the decimal point and the minus sign: "-$2300.00" becomes "-2300.00"
  const cleaned = text.replace(/[^0-9.-]/g, '');
  return Math.round(Number(cleaned) * 100);
}