import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { isValid, parseISO } from 'date-fns';
import { Between, EntityManager, In, IsNull, LessThanOrEqual, MoreThanOrEqual, Not, Repository } from 'typeorm';
import { Shift, ShiftRecurrence, ShiftRule } from '../entities/shift.entity.js';
import { User } from '../entities/user.entity.js';
import { isDayOff } from './days-off.js';
import { DATE_RE, MoveScheduleDto, SaveShiftSeriesDto, ShiftDto } from './shifts.dto.js';
import { shiftTiming, validateShiftTiming } from './shift-timing.js';

type ListedShift = Pick<Shift, 'id' | 'userId' | 'date' | 'start' | 'end' | 'note' | 'timeZone'>;
type SeriesShift = { shift: ListedShift; series: Shift; recurrence: ShiftRecurrence; cancelled: boolean };
type DateRange = { from: string; to: string };

const DAY_MS = 86_400_000;
const SERIES_DAYS = 366;
const SERIES_SHIFT_ID = /^series-[0-9a-f-]{36}-(\d{4}-\d{2}-\d{2})$/i;
const UUID = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const SINGLE = 'single';
const timestamp = (date: string) => Date.parse(`${date}T00:00:00Z`);
const dateString = (time: number) => new Date(time).toISOString().split('T')[0];
const slot = (shift: { date: string; start: string }) => `${shift.date}|${shift.start}`;
const ownerSlot = (shift: { userId: string; date: string; start: string }) => `${shift.userId}|${slot(shift)}`;

function seriesFilter(userIds: string[], range?: DateRange) {
  return {
    userId: In(userIds),
    throughDate: range ? MoreThanOrEqual(range.from) : Not(IsNull()),
    ...(range && { date: LessThanOrEqual(range.to) }),
  };
}

function matches(rule: ShiftRule, offset: number, weekday: number) {
  if (rule.type === 'weekly') return offset % 7 === 0;
  if (rule.type === 'cycle') return offset % (rule.work + rule.off) < rule.work;
  return rule.days.includes(weekday);
}

function listed({ id, userId, date, start, end, note, timeZone }: Shift): ListedShift {
  return { id, userId, date, start, end, note, timeZone };
}

function serialize({ timeZone, ...shift }: ListedShift) {
  return timeZone ? { ...shift, timing: shiftTiming(shift, timeZone) } : shift;
}

function moveRecurrence(recurrence: ShiftRecurrence, offset: number): ShiftRecurrence {
  const { rule, exceptions } = recurrence;
  const days = offset / DAY_MS;
  return {
    ...recurrence,
    rule: rule.type === 'weekdays'
      ? { ...rule, days: rule.days.map((day) => ((day + days) % 7 + 7) % 7) }
      : rule,
    exceptions: Object.fromEntries(Object.entries(exceptions).map(([date, value]) => [
      dateString(timestamp(date) + offset), value,
    ])),
  };
}

@Injectable()
export class ShiftsService {
  private sqliteWrites = Promise.resolve();

  constructor(
    @InjectRepository(Shift) private readonly shifts: Repository<Shift>,
  ) {}

  list(userId: string, from?: string, to?: string) {
    return this.listForUsers([userId], from, to);
  }

  async listSchedules(userId: string) {
    const rows = await this.shifts.find({
      where: { userId },
      order: { date: 'DESC', start: 'ASC', id: 'ASC' },
    });
    return rows.map((row) => ({
      ...serialize(listed(row)),
      rule: row.recurrence?.rule ?? null,
      presetName: row.recurrence?.presetName ?? null,
      throughDate: row.throughDate,
    }));
  }

  async moveSchedule(userId: string, id: string, { date, timing }: MoveScheduleDto) {
    this.assertDate(date);
    if (!UUID.test(id)) throw new NotFoundException();

    await this.write(userId, async (manager) => {
      const row = await manager.findOneBy(Shift, { id, userId });
      if (!row) throw new NotFoundException();
      if (timing && row.timeZone && row.timeZone !== timing.timeZone) {
        throw new BadRequestException('Cannot change the time zone of a schedule when moving it');
      }
      validateShiftTiming({ ...row, date }, timing);
      if (date === row.date) return;

      if (row.recurrence && row.throughDate) {
        const offset = timestamp(date) - timestamp(row.date);
        const throughDate = dateString(timestamp(row.throughDate) + offset);
        this.assertDate(throughDate);
        row.throughDate = throughDate;
        row.recurrence = moveRecurrence(row.recurrence, offset);
      } else {
        const target = { userId, date, start: row.start };
        const stored = await manager.existsBy(Shift, { ...target, recordKey: SINGLE });
        const recurring = await this.seriesShifts(manager, [userId], { from: date, to: date });
        const occurrence = recurring.get(ownerSlot(target));
        if (stored || (occurrence && !occurrence.cancelled)) {
          throw new ConflictException('A shift already starts at this time on the selected date');
        }
      }

      row.date = date;
      row.timeZone ??= timing?.timeZone ?? null;
      await manager.save(row);
    });
  }

  async removeSchedule(userId: string, id: string) {
    if (!UUID.test(id)) return { deleted: false };
    return this.write(userId, async (manager) => {
      const result = await manager.delete(Shift, { id, userId });
      return { deleted: Boolean(result.affected) };
    });
  }

  async listForUsers(userIds: string[], from?: string, to?: string) {
    this.assertDate(from);
    this.assertDate(to);
    if (!userIds.length) return [];
    const range = from && to ? { from, to } : undefined;
    const rows = await this.shifts.find({
      where: [
        { userId: In(userIds), recordKey: SINGLE, ...(range && { date: Between(range.from, range.to) }) },
        seriesFilter(userIds, range),
      ],
      order: { revision: 'DESC' },
    });
    const stored = rows.filter((row) => row.recordKey === SINGLE);
    const recurring = this.expandSeries(rows, range);
    const shifts: ListedShift[] = stored.map((shift) => {
      const key = ownerSlot(shift);
      const occurrence = recurring.get(key);
      recurring.delete(key);
      if (occurrence && !occurrence.cancelled) {
        return { ...occurrence.shift, id: shift.id };
      }
      return listed(shift);
    });
    for (const { shift, cancelled } of recurring.values()) {
      if (!cancelled) shifts.push(shift);
    }
    return shifts.sort((a, b) => a.date.localeCompare(b.date) || a.start.localeCompare(b.start)).map(serialize);
  }

  async upsert(userId: string, items: ShiftDto[]) {
    for (const item of items) {
      this.assertDate(item.date);
      validateShiftTiming(item, item.timing);
    }
    if (!items.length) return [];
    return this.write(userId, async (manager) => {
      const shifts = manager.getRepository(Shift);
      const dates = [...new Set(items.map((item) => item.date))].sort();
      const stored = await shifts.find({ where: { userId, recordKey: SINGLE, date: In(dates) } });
      const storedBySlot = new Map(stored.map((shift) => [slot(shift), shift]));
      const recurring = await this.seriesShifts(manager, [userId], { from: dates[0], to: dates[dates.length - 1] }, new Set(dates));
      const unique = new Map(items.map((item) => [slot(item), item]));
      const changedSeries = new Set<Shift>();
      const singles: Shift[] = [];
      const bySlot = new Map<string, ListedShift>();
      for (const [key, item] of unique) {
        const stored = storedBySlot.get(key);
        const occurrence = recurring.get(ownerSlot({ userId, ...item }));
        const note = item.note ?? null;
        if (occurrence) {
          const timeZone = item.timing?.timeZone ?? occurrence.shift.timeZone;
          occurrence.recurrence.exceptions[item.date] = { end: item.end, note, ...(timeZone && { timeZone }) };
          changedSeries.add(occurrence.series);
          bySlot.set(key, { ...occurrence.shift, id: stored?.id ?? occurrence.shift.id, end: item.end, note, timeZone });
        } else {
          const { timing, ...shift } = item;
          singles.push(shifts.create({ ...stored, ...shift, userId, note, timeZone: timing?.timeZone ?? stored?.timeZone ?? null }));
        }
      }
      await shifts.save([...changedSeries]);
      for (const shift of await shifts.save(singles)) bySlot.set(slot(shift), listed(shift));
      return items.map((item) => serialize(bySlot.get(slot(item))!));
    });
  }

  async saveSeries(userId: string, dto: SaveShiftSeriesDto) {
    this.assertDate(dto.date);
    validateShiftTiming(dto, dto.timing);
    const toDate = dateString(timestamp(dto.date) + (SERIES_DAYS - 1) * DAY_MS);
    this.assertDate(toDate);
    await this.write(userId, async (manager) => {
      // A retried request must find the series even if its start date was moved.
      if (await manager.existsBy(Shift, { userId, recordKey: dto.requestId })) return;
      const latest = await manager.findOne(Shift, { where: { userId }, select: { revision: true }, order: { revision: 'DESC' } });
      const presetName = dto.presetName?.trim();
      await manager.createQueryBuilder().insert().into(Shift).values({
        userId, date: dto.date, throughDate: toDate, recordKey: dto.requestId,
        revision: (latest?.revision ?? 0) + 1,
        recurrence: { rule: dto.rule.toRule(), exceptions: {}, includeDaysOff: dto.includeDaysOff, ...(presetName && { presetName }) },
        start: dto.start, end: dto.end, note: dto.note ?? null, timeZone: dto.timing?.timeZone ?? null,
      }).orIgnore().execute();
    });
  }

  async remove(userId: string, id: string) {
    const match = SERIES_SHIFT_ID.exec(id);
    if (!match && !UUID.test(id)) return { deleted: false };

    return this.write(userId, async (manager) => {
      const stored = match ? null : await manager.findOneBy(Shift, { id, userId, recordKey: SINGLE });
      const date = stored?.date ?? match?.[1];
      if (!date) return { deleted: false };

      const recurring = await this.seriesShifts(manager, [userId], { from: date, to: date });
      const occurrence = stored
        ? recurring.get(ownerSlot(stored))
        : [...recurring.values()].find(({ shift }) => shift.id === id);
      if (!stored) {
        if (!occurrence || occurrence.cancelled) return { deleted: false };
        if (await manager.existsBy(Shift, { userId, date, start: occurrence.shift.start, recordKey: SINGLE })) {
          return { deleted: false };
        }
      }

      if (occurrence && !occurrence.cancelled) {
        occurrence.recurrence.exceptions[date] = null;
        await manager.save(occurrence.series);
      }
      if (stored) await manager.delete(Shift, { id, userId });
      return { deleted: true };
    });
  }

  private async seriesShifts(manager: EntityManager, userIds: string[], range?: DateRange, dates?: Set<string>) {
    const series = await manager.find(Shift, {
      where: seriesFilter(userIds, range),
      order: { revision: 'DESC' },
    });
    return this.expandSeries(series, range, dates);
  }

  private expandSeries(series: Shift[], range?: DateRange, dates?: Set<string>) {
    const occurrences = new Map<string, SeriesShift>();
    for (const row of series) {
      const { recurrence, throughDate } = row;
      if (!recurrence || !throughDate) continue;
      const anchor = timestamp(row.date);
      const first = range ? Math.max(anchor, timestamp(range.from)) : anchor;
      const last = timestamp(range && range.to < throughDate ? range.to : throughDate);
      for (let time = first; time <= last; time += DAY_MS) {
        const weekday = new Date(time).getUTCDay();
        if (!matches(recurrence.rule, (time - anchor) / DAY_MS, weekday)) continue;
        const date = dateString(time);
        if (dates && !dates.has(date)) continue;
        if (recurrence.includeDaysOff === false && isDayOff(date, weekday)) continue;
        const override = recurrence.exceptions[date];
        const shift = {
          ...listed(row), id: `series-${row.id}-${date}`, date,
          end: override?.end ?? row.end, note: override ? override.note : row.note,
          timeZone: override?.timeZone ?? row.timeZone,
        };
        const key = ownerSlot(shift);
        if (!occurrences.has(key)) {
          occurrences.set(key, { shift, series: row, recurrence, cancelled: override === null });
        }
      }
    }
    return occurrences;
  }

  private write<T>(userId: string, operation: (manager: EntityManager) => Promise<T>) {
    const manager = this.shifts.manager;
    if (manager.dataSource.options.type === 'postgres') {
      return manager.transaction(async (tx) => {
        await tx.findOneOrFail(User, { where: { id: userId }, lock: { mode: 'pessimistic_write' } });
        return operation(tx);
      });
    }
    // SQLite shares one connection: overlapping transactions would be treated as nested.
    const result = this.sqliteWrites.then(() => manager.transaction(operation));
    this.sqliteWrites = result.then(() => undefined, () => undefined);
    return result;
  }

  private assertDate(value?: string) {
    if (value !== undefined && (typeof value !== 'string' || !DATE_RE.test(value) || !isValid(parseISO(value)))) {
      throw new BadRequestException(`Invalid date: ${value}`);
    }
  }
}
