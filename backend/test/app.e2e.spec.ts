import { INestApplication } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { DataSource } from 'typeorm';
import { DevicesService, hashToken } from '../src/devices/devices.service';
import { DeviceCredential } from '../src/entities/device-credential.entity';
import { Shift } from '../src/entities/shift.entity';
import { createApp } from './helpers';

const auth = (token: string) => ({ Authorization: `Bearer ${token}` });

describe('API', () => {
  let app: INestApplication;
  const http = () => request(app.getHttpServer());

  // POST /devices is throttled to 5/min, so most tests register through the service
  const register = () => app.get(DevicesService).register();

  beforeAll(async () => {
    app = await createApp();
  });
  afterAll(() => app.close());

  describe('devices & auth', () => {
    it('registers a device and issues a share code', async () => {
      const d = (await http().post('/devices').expect(201)).body;
      expect(d.token).toBeTruthy();
      expect(d.shareCode).toMatch(/^[A-HJKMNP-Z2-9]{6}$/);
    });

    it('rejects missing, malformed and unknown tokens', async () => {
      await http().get('/me/shifts').expect(401);
      await http().get('/me/shifts').set('Authorization', 'Basic abc').expect(401);
      await http().get('/me/shifts').set('Authorization', 'Bearer ').expect(401);
      await http().get('/me/shifts').set(auth('nope')).expect(401);
      await http().get('/me/shifts?token=nope').expect(401);
      await http().get('/me/shifts?token[]=a').expect(401);
    });

    it('rejects the token via ?token=', async () => {
      const d = await register();
      await http().get(`/me/shifts?token=${d.token}`).expect(401);
    });

    it('regenerates the share code', async () => {
      const d = await register();
      const res = await http().post('/me/share-code/regenerate').set(auth(d.token)).expect(201);
      expect(res.body.shareCode).toMatch(/^[A-HJKMNP-Z2-9]{6}$/);
      expect(res.body.shareCode).not.toBe(d.shareCode);
    });

    it('links only one device per code without changing the original device or its schedule', async () => {
      const original = await register();
      await http().put('/me/shifts').set(auth(original.token))
        .send({ shifts: [{ date: '2030-04-01', start: '08:00', end: '16:00' }] }).expect(200);

      await http().post('/me/device-link-code').expect(401);
      const { body: { code, expiresAt } } = await http().post('/me/device-link-code')
        .set(auth(original.token)).expect('Cache-Control', 'no-store').expect(201);
      expect(code).toMatch(/^[A-F0-9]{16}$/);
      expect(Date.parse(expiresAt)).toBeGreaterThan(Date.now());
      await http().get('/me/shifts').set(auth(code)).expect(401);
      await http().post('/devices/link').send({ code: original.shareCode }).expect(400);

      const link = () => http().post('/devices/link').send({ code: code.toLowerCase() });
      const attempts = await Promise.all([link(), link()]);
      expect(attempts.map(({ status }) => status).sort()).toEqual([201, 404]);
      const linked = attempts.find(({ status }) => status === 201)!.body;
      expect(linked).toMatchObject({ userId: original.userId, shareCode: original.shareCode });
      expect(linked.token).not.toBe(original.token);
      await link().expect(404);

      const { body } = await http().get('/me/shifts').set(auth(original.token)).expect(200);
      await http().get('/me/shifts').set(auth(linked.token)).expect(200, body);
      const updated = await http().post('/me/share-code/regenerate').set(auth(linked.token)).expect(201);
      await http().get('/me/share-code').set(auth(original.token)).expect(200, updated.body);
    });

    it('rejects an expired code', async () => {
      const original = await register();
      const { body: { code } } = await http().post('/me/device-link-code').set(auth(original.token)).expect(201);
      await app.get(DataSource).getRepository(DeviceCredential)
        .update({ tokenHash: hashToken(code) }, { expiresAt: new Date(0) });
      await http().post('/devices/link').send({ code }).expect(404);
    });
  });

  describe('shifts', () => {
    it('retains UTC dates across midnight and recalculates a moved shift across DST', async () => {
      const owner = await register();
      const timeZone = 'America/New_York';
      const timing = { timeZone, startsAt: '2026-03-08T03:00:00.000Z', endsAt: '2026-03-08T12:00:00.000Z' };
      const shift = { date: '2026-03-07', start: '22:00', end: '08:00', timing };
      const put = (item: unknown) => http().put('/me/shifts').set(auth(owner.token)).send({ shifts: [item] });
      await put({ ...shift, timing: { ...timing, startsAt: '2026-03-08T02:00:00.000Z' } }).expect(400);
      const created = await put(shift).expect(200);
      expect(created.body).toEqual([expect.objectContaining(shift)]);

      const date = '2026-03-08';
      const moved = { timeZone, startsAt: '2026-03-09T02:00:00.000Z', endsAt: '2026-03-09T12:00:00.000Z' };
      const move = (timing: object) => http().put(`/me/shifts/schedules/${created.body[0].id}`)
        .set(auth(owner.token)).send({ date, timing });
      await move({ ...moved, timeZone: 'UTC' }).expect(400);
      await move(moved).expect(204);
      const listed = await http().get('/me/shifts').set(auth(owner.token)).expect(200);
      expect(listed.body).toEqual([expect.objectContaining({ ...shift, date, timing: moved })]);

      const skippedTime = {
        date, start: '02:45', end: '03:15',
        timing: { timeZone, startsAt: '2026-03-08T07:45:00.000Z', endsAt: '2026-03-08T08:15:00.000Z' },
      };
      expect((await put(skippedTime).expect(200)).body).toEqual([expect.objectContaining(skippedTime)]);
    });

    it('expands a series on its local weekdays using the offset of each occurrence', async () => {
      const owner = await register();
      const timeZone = 'America/New_York';
      await http().put('/me/shifts/series').set(auth(owner.token)).send({
        requestId: randomUUID(), date: '2026-03-01', start: '22:00', end: '06:00',
        rule: { type: 'weekdays', days: [0] },
        timing: { timeZone, startsAt: '2026-03-02T03:00:00.000Z', endsAt: '2026-03-02T11:00:00.000Z' },
      }).expect(204);
      const listed = await http().get('/me/shifts?from=2026-03-01&to=2026-03-10').set(auth(owner.token)).expect(200);
      expect(listed.body).toEqual([
        expect.objectContaining({ date: '2026-03-01', timing: { timeZone, startsAt: '2026-03-02T03:00:00.000Z', endsAt: '2026-03-02T11:00:00.000Z' } }),
        expect.objectContaining({ date: '2026-03-08', timing: { timeZone, startsAt: '2026-03-09T02:00:00.000Z', endsAt: '2026-03-09T10:00:00.000Z' } }),
      ]);
    });

    it('keeps existing shifts when synchronizing the old SQLite schema', async () => {
      const legacy = await new DataSource({ type: 'better-sqlite3', database: ':memory:', entities: [Shift] }).initialize();
      try {
        await legacy.query('CREATE TABLE "shift" ("id" varchar PRIMARY KEY NOT NULL, "userId" varchar NOT NULL, "date" varchar NOT NULL, "start" varchar NOT NULL, "end" varchar NOT NULL, "note" varchar)');
        await legacy.query('CREATE UNIQUE INDEX "old_shift_slot" ON "shift" ("userId", "date", "start")');
        const original = { id: randomUUID(), userId: randomUUID(), date: '2030-01-02', start: '09:00', end: '18:00', note: 'original' };
        await legacy.query('INSERT INTO "shift" ("id", "userId", "date", "start", "end", "note") VALUES (?, ?, ?, ?, ?, ?)', Object.values(original));
        await legacy.synchronize();
        expect(await legacy.getRepository(Shift).find()).toEqual([
          { ...original, recordKey: 'single', throughDate: null, recurrence: null, revision: 0, timeZone: null },
        ]);
        const tables = await legacy.query('SELECT name FROM sqlite_master WHERE type = ? AND name LIKE ?', ['table', 'shift%']);
        expect(tables).toEqual([{ name: 'shift' }]);
      } finally {
        await legacy.destroy();
      }
    });

    it('upserts, lists, filters, updates and deletes', async () => {
      const d = await register();
      const put = (shifts: unknown[]) => http().put('/me/shifts').set(auth(d.token)).send({ shifts });

      const created = await put([
        { date: '2030-01-10', start: '09:00', end: '18:00', note: 'a' },
        { date: '2030-02-10', start: '09:00', end: '18:00' },
      ]).expect(200);
      expect(created.body).toHaveLength(2);
      expect(created.body[1].note).toBeNull();

      // same date+start updates in place
      const updated = await put([{ date: '2030-01-10', start: '09:00', end: '19:00' }]).expect(200);
      expect(updated.body[0].id).toBe(created.body[0].id);

      const all = await http().get('/me/shifts').set(auth(d.token)).expect(200);
      expect(all.body.map((s: { date: string }) => s.date)).toEqual(['2030-01-10', '2030-02-10']);
      expect(all.body[0].end).toBe('19:00');

      const ranged = await http().get('/me/shifts?from=2030-01-01&to=2030-01-31').set(auth(d.token)).expect(200);
      expect(ranged.body).toHaveLength(1);

      // only one bound -> no range filter
      const half = await http().get('/me/shifts?from=2030-01-01').set(auth(d.token)).expect(200);
      expect(half.body).toHaveLength(2);

      await http().delete(`/me/shifts/${created.body[0].id}`).set(auth(d.token)).expect(200, { deleted: true });
      await http().delete(`/me/shifts/${created.body[0].id}`).set(auth(d.token)).expect(200, { deleted: false });
    });

    it('stores a recurring preset, edits and cancellations in one shift row', async () => {
      const owner = await register();
      const friend = await register();
      const shifts = app.get(DataSource).getRepository(Shift);
      const payload = {
        requestId: randomUUID(), date: '2030-01-01', start: '20:00', end: '08:00',
        note: 'night', rule: { type: 'cycle', work: 2, off: 2 },
      };
      const saveSeries = () => http().put('/me/shifts/series').set(auth(owner.token)).send(payload).expect(204);
      await Promise.all([saveSeries(), saveSeries()]);
      const list = () => http().get('/me/shifts?from=2030-01-02&to=2030-01-05').set(auth(owner.token)).expect(200);
      const [first, second] = (await list()).body;
      expect(first).toMatchObject({ date: '2030-01-02', end: '08:00' });
      expect(second).toMatchObject({ date: '2030-01-05', end: '08:00' });
      const row = await shifts.findOneByOrFail({ userId: owner.userId });
      expect(row.throughDate).toBe('2031-01-01');

      await http().post('/subscriptions').set(auth(friend.token)).send({ code: owner.shareCode }).expect(201);
      const updated = await http().put('/me/shifts').set(auth(owner.token))
        .send({ shifts: [{ date: first.date, start: first.start, end: '10:00' }] }).expect(200);
      expect(updated.body[0]).toEqual({ ...first, end: '10:00', note: null });
      await http().delete(`/me/shifts/${second.id}`).set(auth(friend.token)).expect(200, { deleted: false });
      await http().delete(`/me/shifts/${second.id}`).set(auth(owner.token)).expect(200, { deleted: true });
      await http().delete(`/me/shifts/${second.id}`).set(auth(owner.token)).expect(200, { deleted: false });
      await saveSeries(); // A retry must not undo changes to the original series.

      expect((await list()).body).toEqual(updated.body);
      const schedules = await http().get('/friends/shifts?from=2030-01-02&to=2030-01-05').set(auth(friend.token)).expect(200);
      expect(schedules.body[0].shifts).toEqual(updated.body);
      expect(await shifts.countBy({ userId: owner.userId })).toBe(1);
    });

    it.each([false, true])('respects includeDaysOff=%s without shifting the cycle', async (includeDaysOff) => {
      const owner = await register();
      await http().put('/me/shifts/series').set(auth(owner.token)).send({
        requestId: randomUUID(), date: '2026-03-08', start: '09:00', end: '18:00',
        rule: { type: 'cycle', work: 3, off: 1 }, includeDaysOff,
      }).expect(204);

      const { body } = await http().get('/me/shifts?from=2026-03-08&to=2026-03-12').set(auth(owner.token)).expect(200);
      expect(body.map(({ date }: Shift) => date)).toEqual(includeDaysOff
        ? ['2026-03-08', '2026-03-09', '2026-03-10', '2026-03-12']
        : ['2026-03-10', '2026-03-12']);
    });

    it('keeps the latest value for overlapping shifts and does not reveal older series on delete', async () => {
      const owner = await register();
      const date = '2030-01-07';
      const put = (end: string) => http().put('/me/shifts').set(auth(owner.token))
        .send({ shifts: [{ date, start: '09:00', end }] }).expect(200);
      const series = (end: string, rule: object) => http().put('/me/shifts/series').set(auth(owner.token))
        .send({ requestId: randomUUID(), date, start: '09:00', end, rule }).expect(204);
      const list = () => http().get(`/me/shifts?from=${date}&to=${date}`).set(auth(owner.token)).expect(200);
      const [original] = (await put('16:00')).body;
      await series('17:00', { type: 'weekly' });
      expect((await list()).body).toEqual([{ ...original, end: '17:00' }]);
      await put('18:00');
      expect((await list()).body).toEqual([{ ...original, end: '18:00' }]);
      await series('19:00', { type: 'weekdays', days: [1] });
      expect((await list()).body).toEqual([{ ...original, end: '19:00' }]);
      await http().delete(`/me/shifts/${original.id}`).set(auth(owner.token)).expect(200, { deleted: true });
      expect((await list()).body).toEqual([]);
      await series('20:00', { type: 'weekly' });
      expect((await list()).body).toEqual([expect.objectContaining({ end: '20:00' })]);
    });

    it('lists, moves and deletes a whole series without losing occurrence edits or cancellations', async () => {
      const owner = await register();
      const friend = await register();
      const payload = {
        requestId: randomUUID(), date: '2030-01-01', start: '09:00', end: '18:00',
        rule: { type: 'weekdays', days: [2] }, presetName: 'Мой недельный график',
      };
      const save = () => http().put('/me/shifts/series').set(auth(owner.token)).send(payload).expect(204);
      const calendar = () => http().get('/me/shifts?from=2030-01-01&to=2030-01-16').set(auth(owner.token)).expect(200);
      const list = () => http().get('/me/shifts/schedules').set(auth(owner.token)).expect(200);
      await save();
      const schedules = (await list()).body;
      expect(schedules).toEqual([expect.objectContaining({ presetName: payload.presetName, rule: payload.rule })]);
      const [{ id }] = schedules;
      const [first, second] = (await calendar()).body;
      await http().put('/me/shifts').set(auth(owner.token))
        .send({ shifts: [{ date: first.date, start: first.start, end: '17:00', note: 'edited' }] }).expect(200);
      await http().delete(`/me/shifts/${second.id}`).set(auth(owner.token)).expect(200);

      const path = `/me/shifts/schedules/${id}`;
      await http().put(path).set(auth(friend.token)).send({ date: '2030-01-02' }).expect(404);
      await http().put(path).set(auth(owner.token)).send({ date: '2030-01-02' }).expect(204);
      await save();
      expect((await list()).body).toEqual([expect.objectContaining({
        id, date: '2030-01-02', throughDate: '2031-01-02', rule: { type: 'weekdays', days: [3] },
        presetName: payload.presetName,
      })]);
      expect((await calendar()).body).toEqual([
        expect.objectContaining({ date: '2030-01-02', end: '17:00', note: 'edited' }),
        expect.objectContaining({ date: '2030-01-16', end: '18:00' }),
      ]);

      await http().delete(path).set(auth(friend.token)).expect(200, { deleted: false });
      await http().delete(path).set(auth(owner.token)).expect(200, { deleted: true });
      expect((await list()).body).toEqual([]);
      expect((await calendar()).body).toEqual([]);
    });

    it('moves a single shift atomically without overwriting another shift', async () => {
      const owner = await register();
      const response = await http().put('/me/shifts').set(auth(owner.token)).send({ shifts: [
        { date: '2030-01-01', start: '09:00', end: '18:00', note: 'keep' },
        { date: '2030-01-02', start: '09:00', end: '16:00' },
      ] }).expect(200);
      const [first, second] = response.body;
      const path = `/me/shifts/schedules/${first.id}`;
      await http().put(path).set(auth(owner.token)).send({ date: '2030-01-02' }).expect(409);
      await http().put(path).set(auth(owner.token)).send({ date: '2030-01-03' }).expect(204);
      const { body } = await http().get('/me/shifts').set(auth(owner.token)).expect(200);
      expect(body).toEqual([second, { ...first, date: '2030-01-03' }]);
    });

    it('validates the recurring rule before storing it', async () => {
      const owner = await register();
      const payload = { requestId: randomUUID(), date: '2030-01-01', start: '09:00', end: '18:00' };
      for (const rule of [undefined, [], { type: 'once' }, { type: 'cycle', work: 2, off: 0 }, { type: 'weekdays', days: [7] }]) {
        await http().put('/me/shifts/series').set(auth(owner.token)).send({ ...payload, rule }).expect(400);
      }
    });

    it('validates input', async () => {
      const d = await register();
      const put = (body: unknown) => http().put('/me/shifts').set(auth(d.token)).send(body);
      await put({}).expect(400);
      await put({ shifts: [{ date: 'x', start: '09:00', end: '18:00' }] }).expect(400);
      await put({ shifts: [{ date: '2030-01-01', start: '25:00', end: '18:00' }] }).expect(400);
      // matches the regexp but is not a real date
      await put({ shifts: [{ date: '2030-13-45', start: '09:00', end: '18:00' }] }).expect(400);
      await put({ shifts: [{ date: '2030-01-01', start: '09:00', end: '18:00', note: 'x'.repeat(201) }] }).expect(400);
      await http().get('/me/shifts?from=bad&to=2030-01-01').set(auth(d.token)).expect(400);
      await http().get('/me/shifts?from=2030-01-01&to=bad').set(auth(d.token)).expect(400);
    });

    it('does not let users touch each other shifts', async () => {
      const a = await register();
      const b = await register();
      const [shift] = (
        await http().put('/me/shifts').set(auth(a.token)).send({ shifts: [{ date: '2030-03-01', start: '09:00', end: '10:00' }] })
      ).body;
      await http().delete(`/me/shifts/${shift.id}`).set(auth(b.token)).expect(200, { deleted: false });
      const mine = await http().get('/me/shifts').set(auth(a.token)).expect(200);
      expect(mine.body).toHaveLength(1);
    });
  });

  describe('subscriptions', () => {
    it('persists social links and exposes them only through subscribed schedules', async () => {
      const owner = await register();
      const subscriber = await register();
      await http().get('/me/social-links').set(auth(owner.token)).expect(200, { socialLinks: null });
      await http().put('/me/social-links').set(auth(owner.token)).send({ telegram: 'example', vk: 'https://vk.com/example' }).expect(200);
      await http().get('/me/social-links').set(auth(owner.token)).expect(200, { socialLinks: { telegram: 'example', vk: 'https://vk.com/example' } });
      await http().get('/friends/shifts').set(auth(subscriber.token)).expect(200, []);
      await http().post('/subscriptions').set(auth(subscriber.token)).send({ code: owner.shareCode }).expect(201);
      const response = await http().get('/friends/shifts').set(auth(subscriber.token)).expect(200);
      expect(response.body[0].socialLinks).toEqual({ telegram: 'example', vk: 'https://vk.com/example' });
      await http().put('/me/social-links').set(auth(owner.token)).send({}).expect(200);
      const updated = await http().get('/friends/shifts').set(auth(subscriber.token)).expect(200);
      expect(updated.body[0].socialLinks).toEqual({});
    });
    it('subscribes by code, is idempotent, lists, shows friend shifts and unsubscribes', async () => {
      const owner = await register();
      const sub = await register();
      await http()
        .put('/me/shifts')
        .set(auth(owner.token))
        .send({ shifts: [{ date: '2030-04-01', start: '08:00', end: '16:00' }] })
        .expect(200);

      // code is case-insensitive (trim is covered at service level: DTO length caps the raw input)
      const created = await http()
        .post('/subscriptions')
        .set(auth(sub.token))
        .send({ code: owner.shareCode.toLowerCase() })
        .expect(201);
      expect(created.body.ownerId).toBe(owner.userId);

      const again = await http().post('/subscriptions').set(auth(sub.token)).send({ code: owner.shareCode }).expect(201);
      expect(again.body.id).toBe(created.body.id);

      const list = await http().get('/subscriptions').set(auth(sub.token)).expect(200);
      expect(list.body).toHaveLength(1);

      const shifts = await http()
        .get('/friends/shifts?from=2030-04-01&to=2030-04-30')
        .set(auth(sub.token))
        .expect(200);
      expect(shifts.body).toHaveLength(1);
      expect(shifts.body[0].ownerId).toBe(owner.userId);
      expect(shifts.body[0].shifts).toHaveLength(1);

      await http().delete(`/subscriptions/${created.body.id}`).set(auth(sub.token)).expect(200, { deleted: true });
      await http().delete(`/subscriptions/${created.body.id}`).set(auth(sub.token)).expect(200, { deleted: false });
      await http().get('/friends/shifts').set(auth(sub.token)).expect(200, []);
    });

    it('returns only subscribed schedules, including friends with no shifts', async () => {
      const subscriber = await register();
      const owner = await register();
      const empty = await register();
      const stranger = await register();
      for (const friend of [owner, empty]) await http().post('/subscriptions').set(auth(subscriber.token)).send({ code: friend.shareCode }).expect(201);
      for (const friend of [owner, stranger]) await http().put('/me/shifts').set(auth(friend.token)).send({ shifts: [
        { date: '2031-01-01', start: '08:00', end: '16:00' },
        { date: '2031-02-01', start: '08:00', end: '16:00' },
      ] }).expect(200);
      const result = await http().get('/friends/shifts?from=2031-01-01&to=2031-01-31').set(auth(subscriber.token)).expect(200);
      expect(result.body).toHaveLength(2);
      expect(result.body.find((f: any) => f.ownerId === owner.userId).shifts).toHaveLength(1);
      expect(result.body.find((f: any) => f.ownerId === empty.userId).shifts).toEqual([]);
      expect(result.body.some((f: any) => f.ownerId === stranger.userId)).toBe(false);
      await http().get('/friends/shifts?from=bad').set(auth(subscriber.token)).expect(400);
      await http().get('/friends/shifts').expect(401);
    });

    it('rejects unknown codes, self-subscription and bad bodies', async () => {
      const u = await register();
      await http().post('/subscriptions').set(auth(u.token)).send({ code: 'ZZZZZZ' }).expect(404);
      await http().post('/subscriptions').set(auth(u.token)).send({ code: u.shareCode }).expect(400);
      await http().post('/subscriptions').set(auth(u.token)).send({ code: 'ab' }).expect(400);
    });
  });

  describe('throttling', () => {
    it('limits device registration', async () => {
      const limited = await createApp();
      try {
        const codes: number[] = [];
        for (let i = 0; i < 6; i++) codes.push((await request(limited.getHttpServer()).post('/devices')).status);
        expect(codes.slice(0, 5)).toEqual([201, 201, 201, 201, 201]);
        expect(codes[5]).toBe(429);
      } finally {
        await limited.close();
      }
    });
  });
});
