import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Subscription } from '../entities/subscription.entity.js';
import { User } from '../entities/user.entity.js';
import { ShiftsService } from '../shifts/shifts.service.js';

@Injectable()
export class SubscriptionsService {
  constructor(
    @InjectRepository(Subscription) private readonly subs: Repository<Subscription>,
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly shifts: ShiftsService,
  ) {}

  async subscribe(user: User, code: string) {
    const owner = await this.users.findOne({ where: { shareCode: code.trim().toUpperCase() } });
    if (!owner) throw new NotFoundException('Unknown code');
    if (owner.id === user.id) throw new BadRequestException('Cannot subscribe to yourself');

    const existing = await this.subs.findOne({ where: { subscriberId: user.id, ownerId: owner.id } });
    return existing ?? this.subs.save(this.subs.create({ subscriberId: user.id, ownerId: owner.id }));
  }

  list(user: User) {
    return this.subs.find({ where: { subscriberId: user.id } });
  }

  async unsubscribe(user: User, id: string) {
    const res = await this.subs.delete({ id, subscriberId: user.id });
    return { deleted: !!res.affected };
  }

  async friendShifts(user: User, from?: string, to?: string) {
    const subscriptions = await this.subs.find({ where: { subscriberId: user.id } });
    const shifts = await this.shifts.listForUsers(subscriptions.map((sub) => sub.ownerId), from, to);
    const owners = subscriptions.length ? await this.users.find({ where: { id: In(subscriptions.map((sub) => sub.ownerId)) } }) : [];
    return subscriptions.map((sub) => ({ ...sub, socialLinks: owners.find((owner) => owner.id === sub.ownerId)?.socialLinks ?? {}, shifts: shifts.filter((shift) => shift.userId === sub.ownerId) }));
  }
}
