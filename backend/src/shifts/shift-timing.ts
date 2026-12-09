import { parseDateTime } from '@internationalized/date';
import { BadRequestException } from '@nestjs/common';
import type { ShiftTimingDto } from './shifts.dto.js';

type ShiftClock = { date: string; start: string; end: string };

export function shiftTiming(shift: ShiftClock, timeZone: string) {
  const start = parseDateTime(`${shift.date}T${shift.start}`);
  const endTime = parseDateTime(`${shift.date}T${shift.end}`);
  const end = shift.end <= shift.start ? endTime.add({ days: 1 }) : endTime;
  const startsAt = start.toDate(timeZone);
  let endsAt = end.toDate(timeZone);
  if (endsAt <= startsAt) {
    // A jump forward can push a nonexistent start time past the requested end.
    endsAt = new Date(+startsAt + (+end.toDate('UTC') - +start.toDate('UTC')));
  }
  return { timeZone, startsAt: startsAt.toISOString(), endsAt: endsAt.toISOString() };
}

export function validateShiftTiming(shift: ShiftClock, timing?: ShiftTimingDto) {
  if (!timing) return;
  const expected = shiftTiming(shift, timing.timeZone);
  if (Date.parse(timing.startsAt) !== Date.parse(expected.startsAt) || Date.parse(timing.endsAt) !== Date.parse(expected.endsAt)) {
    throw new BadRequestException('UTC timestamps do not match the shift in its time zone');
  }
}
