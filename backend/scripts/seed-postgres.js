// Seed demo friends in the configured PostgreSQL database without changing existing data.
import pg from 'pg';
import { createHash, randomUUID } from 'node:crypto';

if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL не задан');
const people = [
  { name: 'Аня', token: 'grafic-demo-anya-v2', code: 'ANYA23', pattern: [['08:00', '16:00', 'Утро'], ['08:00', '16:00', 'Утро'], null, null, ['14:00', '22:00', 'Вечер'], ['14:00', '22:00', 'Вечер'], null] },
  { name: 'Борис', token: 'grafic-demo-boris-v2', code: 'BRSA23', pattern: [null, ['10:00', '19:00', null], ['10:00', '19:00', null], ['10:00', '19:00', null], null, null, ['12:00', '20:00', 'Подработка']] },
  { name: 'Вера', token: 'grafic-demo-vera-v2', code: 'VERA23', pattern: [['22:00', '23:59', 'Ночная'], null, null, ['07:00', '15:00', null], ['07:00', '15:00', null], null, null] },
];
const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const client = new pg.Client({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false }, connectionTimeoutMillis: 10000 });

try {
  await client.connect();
  await client.query('BEGIN');
  const now = new Date();
  const first = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const last = new Date(now.getFullYear(), now.getMonth() + 2, 0);
  const summary = [];
  for (const person of people) {
    const tokenHash = createHash('sha256').update(person.token).digest('hex');
    const { rows } = await client.query('SELECT id, "tokenHash", "shareCode" FROM "user" WHERE "tokenHash" = $1 OR "shareCode" = $2', [tokenHash, person.code]);
    if (rows.some((row) => row.tokenHash !== tokenHash || row.shareCode !== person.code)) {
      throw new Error(`Код ${person.code} уже занят или изменён; данные не обновлены.`);
    }
    const id = rows[0]?.id ?? randomUUID();
    if (!rows.length) await client.query('INSERT INTO "user" (id, "tokenHash", "shareCode") VALUES ($1, $2, $3)', [id, tokenHash, person.code]);
    const shifts = [];
    for (let date = new Date(first); date <= last; date.setDate(date.getDate() + 1)) {
      const slot = person.pattern[(date.getDay() + 6) % 7];
      if (slot) shifts.push([randomUUID(), id, iso(date), ...slot]);
    }
    const values = shifts.flat();
    const placeholders = shifts.map((_, i) => `(${Array.from({ length: 6 }, (_, j) => `$${i * 6 + j + 1}`).join(', ')})`).join(', ');
    await client.query(`INSERT INTO shift (id, "userId", date, start, "end", note) VALUES ${placeholders} ON CONFLICT ("userId", date, start) DO NOTHING`, values);
    const result = await client.query('SELECT count(*)::int AS count FROM shift WHERE "userId" = $1 AND date >= $2 AND date <= $3', [id, iso(first), iso(last)]);
    summary.push(`${person.name}: ${person.code}, смен: ${result.rows[0].count}`);
  }
  await client.query('COMMIT');
  console.log(summary.join('\n'));
} catch (error) {
  await client.query('ROLLBACK').catch(() => {});
  console.error(`Не удалось заполнить PostgreSQL: ${error.message}`);
  process.exitCode = 1;
} finally {
  await client.end();
}
