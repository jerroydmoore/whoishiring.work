const debug = require('debug')('app:db');
const Sequelize = require('sequelize');

if (!process.env.SQLITE_PATH) {
  throw new Error('SQLITE_PATH must be set to the path of the SQLite database file');
}

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: process.env.SQLITE_PATH,

  // see: https://github.com/sequelize/sequelize/issues/8615
  // eslint-disable-next-line no-console
  logging: debug.enabled && console.log,
});

const db = {
  posts: require('./posts')(sequelize, Sequelize),
  stories: require('./stories')(sequelize, Sequelize),
  sequelize,

  // Creates the tables if they do not exist. Call once before running queries.
  async init() {
    // The API and populate-hn-data open the same file from separate processes:
    // wait for the other's lock, and let reads continue during a write.
    await sequelize.query('PRAGMA busy_timeout = 10000');
    await sequelize.query('PRAGMA journal_mode = WAL');
    await sequelize.sync();
  },
};

db.posts.belongsTo(db.stories, {
  as: 'story',
  foreignKey: { name: 'storyId', allowNull: false },
  onDelete: 'RESTRICT',
});

module.exports = db;
