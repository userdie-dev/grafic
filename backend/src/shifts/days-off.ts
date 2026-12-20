import Holidays from 'date-holidays';

const holidays = new Holidays('RU', { types: ['public'], timezone: 'UTC' });

export const isDayOff = (date: string, weekday: number) =>
  weekday === 0 || weekday === 6 || Boolean(holidays.isHoliday(new Date(`${date}T00:00:00Z`)));
