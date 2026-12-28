// Moves a ParaBank date text (MM-DD-YYYY) by a number of days.
export function shiftDate(date: string, days: number): string {
  const [month, day, year] = date.split('-').map(Number);
  const moved = new Date(year, month - 1, day + days); // handles month and year ends
  const mm = String(moved.getMonth() + 1).padStart(2, '0');
  const dd = String(moved.getDate()).padStart(2, '0');
  return `${mm}-${dd}-${moved.getFullYear()}`;
}
