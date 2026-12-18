// Fixed Russian public holidays, matching the dates the frontend calendar highlights.
const HOLIDAYS = new Set([
  '01-01', '01-02', '01-03', '01-04', '01-05', '01-06', '01-07', '01-08',
  '02-23', '03-08', '05-01', '05-09', '06-12', '11-04',
]);

export const isDayOff = (date: string, weekday: number) =>
  weekday === 0 || weekday === 6 || HOLIDAYS.has(date.slice(5));
