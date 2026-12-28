// Turns ParaBank money text such as "$1100.00" or "-$2300.00" into whole cents
// (for example "$1100.00" becomes 110000). Computers store decimals such as 0.1
// as approximations, so adding them can give 0.30000000000000004. Adding whole
// numbers of cents is exact.
export function toCents(text: string): number {
  // Keep only digits, the decimal point and the minus sign: "-$2300.00" becomes "-2300.00"
  const cleaned = text.replace(/[^0-9.-]/g, '');
  return Math.round(Number(cleaned) * 100);
}
