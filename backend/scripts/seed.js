// Local SQLite demo friends. Run after the backend has created its tables.
import Database from 'better-sqlite3';
import { createHash, randomUUID } from 'node:crypto';

const db = new Database(process.env.DB_PATH ?? 'grafic.sqlite', { fileMustExist: true });
const hash = (token) => createHash('sha256').update(token).digest('hex');
const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const people = [
  { name: 'Аня', token: 'grafic-demo-anya-v2', code: 'ANYA23', pattern: [['08:00', '16:00', 'Утро'], ['08:00', '16:00', 'Утро'], null, null, ['14:00', '22:00', 'Вечер'], ['14:00', '22:00', 'Вечер'], null] },
  { name: 'Борис', token: 'grafic-demo-boris-v2', code: 'BRSA23', pattern: [null, ['10:00', '19:00', null], ['10:00', '19:00', null], ['10:00', '19:00', null], null, null, ['12:00', '20:00', 'Подработка']] },
  { name: 'Вера', token: 'grafic-demo-vera-v2', code: 'VERA23', pattern: [['22:00', '23:59', 'Ночная'], null, null, ['07:00', '15:00', null], ['07:00', '15:00', null], null, null] },
];
const getUser = db.prepare('SELECT id, shareCode FROM user WHERE tokenHash = ?');
const getCode = db.prepare('SELECT id FROM user WHERE shareCode = ?');
const insertUser = db.prepare('INSERT INTO user (id, tokenHash, shareCode) VALUES (?, ?, ?)');
const insertShift = db.prepare('INSERT OR IGNORE INTO shift (id, userId, date, start, "end", note) VALUES (?, ?, ?, ?, ?, ?)');
const now = new Date();
const first = new Date(now.getFullYear(), now.getMonth() - 1, 1);
const last = new Date(now.getFullYear(), now.getMonth() + 2, 0);

db.transaction(() => {
  for (const person of people) {
    const tokenHash = hash(person.token);
    const existing = getUser.get(tokenHash);
    const codeOwner = getCode.get(person.code);
    if ((existing && existing.shareCode !== person.code) || (codeOwner && codeOwner.id !== existing?.id)) {
      throw new Error(`Код ${person.code} уже занят или изменён; данные не обновлены.`);
    }
    const id = existing?.id ?? randomUUID();
    if (!existing) insertUser.run(id, tokenHash, person.code);
    for (let date = new Date(first); date <= last; date.setDate(date.getDate() + 1)) {
      const slot = person.pattern[(date.getDay() + 6) % 7];
      if (slot) insertShift.run(randomUUID(), id, iso(date), ...slot);
    }
    console.log(`${person.name}: ${person.code}`);
  }
})();
db.close();
