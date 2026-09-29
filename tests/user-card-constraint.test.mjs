import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
const seed = readFileSync(new URL('../src/lib/db/seed.ts', import.meta.url), 'utf8');
const match = seed.match(/sqlite\.exec\(`([\s\S]*?)`\);/);
assert.ok(match, 'seed DDL block must remain discoverable');
const ddl = match[1]; assert.equal(ddl.includes('$' + '{'), false, 'DDL must be static SQL');
const indexMatch = ddl.match(/CREATE UNIQUE INDEX IF NOT EXISTS user_cards_user_problem_unique\s+ON user_cards\(user_id, problem_id\);/);
assert.ok(indexMatch, 'production seed must declare the composite unique index');
const indexSQL = indexMatch[0];
function fixture(t, sql = ddl) {
  const db = new DatabaseSync(':memory:'); t.after(() => db.close());
  db.exec('PRAGMA foreign_keys=ON'); db.exec(sql);
  db.exec("INSERT INTO categories(id,name) VALUES ('cat','CRUD'); INSERT INTO users(id,name,email,created_at) VALUES ('u1','One','one@example.test','2026-09-21'),('u2','Two','two@example.test','2026-09-21');");
  const insert = db.prepare('INSERT INTO problems(id,title,description,starter_code,category_id,created_at,updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)');
  for(const id of ['p1','p2']) insert.run(id,id,'Practice','','cat','2026-09-21','2026-09-21');
  return { db, card: (id,user='u1',problem='p1') => db.prepare('INSERT INTO user_cards(id,user_id,problem_id,due) VALUES (?,?,?,?)').run(id,user,problem,'2026-09-22'),
    count: () => db.prepare('SELECT count(*) AS n FROM user_cards').get().n };
}
test('different card ids cannot duplicate one user-problem pair', t => {
  const f=fixture(t); f.card('a'); assert.throws(()=>f.card('b'),/UNIQUE constraint failed: user_cards.user_id, user_cards.problem_id/); assert.equal(f.count(),1);
});
test('one user may own cards for different problems', t => {
  const f=fixture(t); f.card('a'); f.card('b','u1','p2'); assert.equal(f.count(),2);
});
test('different users may review the same problem', t => {
  const f=fixture(t); f.card('a'); f.card('b','u2','p1'); assert.equal(f.count(),2);
});
test('reapplying seed DDL preserves valid cards and the unique index', t => {
  const f=fixture(t); f.card('a'); f.db.exec(ddl); assert.equal(f.count(),1);
  const index=f.db.prepare("PRAGMA index_list('user_cards')").all().find(row=>row.name==='user_cards_user_problem_unique'); assert.equal(index.unique,1);
  assert.throws(()=>f.card('b'),/UNIQUE constraint failed/);
});
test('legacy duplicates reject index creation without deleting either card', t => {
  const f=fixture(t,ddl.replace(indexSQL,'')); f.card('a'); f.card('b');
  assert.throws(()=>f.db.exec(ddl),/UNIQUE constraint failed/); assert.equal(f.count(),2);
  assert.deepEqual(f.db.prepare('SELECT id FROM user_cards ORDER BY id').all().map(row=>row.id),['a','b']);
});
test('updating a card into an occupied pair also fails without changing its pair', t => {
  const f=fixture(t); f.card('a'); f.card('b','u1','p2');
  assert.throws(()=>f.db.prepare('UPDATE user_cards SET problem_id=? WHERE id=?').run('p1','b'),/UNIQUE constraint failed/);
  assert.equal(f.db.prepare('SELECT problem_id FROM user_cards WHERE id=?').get('b').problem_id,'p2'); assert.equal(f.count(),2);
});
