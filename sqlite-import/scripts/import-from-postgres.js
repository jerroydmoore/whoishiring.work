const assert = require('assert');
const { Client, types } = require('pg');
const db = require('../src/models');
const BATCH_SIZE = 50;
const DATE_FIELDS = ['postedDate', 'createdAt', 'updatedAt'];
// TIMESTAMP columns have no time zone and hold UTC
types.setTypeParser(1114, (value) => new Date(`${value.replace(' ', 'T')}Z`));
const comparable = (row) => {
  const copy = { ...row };
  DATE_FIELDS.forEach((field) => (copy[field] = new Date(copy[field]).toISOString()));
  return copy;
};
async function copyTable(pg, model) {
  const table = model.getTableName();
  const { rows } = await pg.query(`SELECT * FROM "${table}" ORDER BY id`);
  if (rows.length === 0) throw new Error(`${table} is empty in Postgres. Check that PGDATABASE is right.`);
  for (let i = 0; i < rows.length; i += BATCH_SIZE) await model.bulkCreate(rows.slice(i, i + BATCH_SIZE));
  const copied = await model.findAll({ order: ['id'] });
  assert.strictEqual(copied.length, rows.length, `${table}: row counts differ`);
  rows.forEach((row, i) => {
    assert.deepStrictEqual(
      comparable(copied[i].get({ plain: true })),
      comparable(row),
      `${table}: row ${row.id} differs`
    );
  });
  console.log(`${table}: ${rows.length} rows in Postgres, ${copied.length} in SQLite, all values match`);
}
async function main() {
  await db.init();
  if ((await db.stories.count()) || (await db.posts.count()))
    throw new Error('SQLite file already has data. Import into a new file.');
  const pg = new Client();
  await pg.connect();
  try {
    await pg.query('BEGIN TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY');
    await copyTable(pg, db.stories);
    await copyTable(pg, db.posts);
  } finally {
    await pg.end();
  }
  await db.sequelize.query('PRAGMA wal_checkpoint(TRUNCATE)');
  await db.sequelize.close();
}
main().catch((err) => {
  console.error(`Import failed: ${err.message}`);
  process.exitCode = 1;
});
