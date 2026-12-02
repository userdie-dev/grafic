import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { isValid, parseISO } from 'date-fns';
import keyBy from 'lodash/keyBy.js';
import uniq from 'lodash/uniq.js';
import { Between, In, Repository } from 'typeorm';
import { Shift } from '../entities/shift.entity.js';
import { ShiftDto } from './shifts.dto.js';

const key = (s: { date: string; start: string }) => `${s.date}|${s.start}`;

@Injectable()
export class ShiftsService {
  constructor(
    @InjectRepository(Shift) private readonly shifts: Repository<Shift>,
  ) {}

  list(userId: string, from?: string, to?: string) {
    this.assertDate(from);
    this.assertDate(to);
    return this.shifts.find({
      where: { userId, ...(from && to ? { date: Between(from, to) } : {}) },
      order: { date: 'ASC', start: 'ASC' },
    });
  }

  listForUsers(userIds: string[], from?: string, to?: string) {
    this.assertDate(from);
    this.assertDate(to);
    if (!userIds.length) return Promise.resolve([]);
    return this.shifts.find({
      where: { userId: In(userIds), ...(from && to ? { date: Between(from, to) } : {}) },
      order: { date: 'ASC', start: 'ASC' },
    });
  }

  async upsert(userId: string, items: ShiftDto[]) {
    items.forEach((i) => this.assertDate(i.date));
    const dates = uniq(items.map((i) => i.date));
    const existing = keyBy(await this.shifts.find({ where: dates.map((date) => ({ userId, date })) }), key);

    const saved = await this.shifts.save(
      items.map((i) =>
        this.shifts.create({ ...existing[key(i)], userId, date: i.date, start: i.start, end: i.end, note: i.note ?? null }),
      ),
    );
    return saved;
  }

  async remove(userId: string, id: string) {
    const shift = await this.shifts.findOne({ where: { id, userId } });
    if (!shift) return { deleted: false };
    await this.shifts.remove(shift);
    return { deleted: true };
  }

  private assertDate(value?: string) {
    if (value !== undefined && !isValid(parseISO(value))) {
      throw new BadRequestException(`Invalid date: ${value}`);
    }
  }
}
