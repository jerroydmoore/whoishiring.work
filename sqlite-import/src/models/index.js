const Sequelize = require('sequelize');
if (!process.env.SQLITE_PATH) throw new Error('SQLITE_PATH must be set');
const sequelize = new Sequelize({ dialect: 'sqlite', storage: process.env.SQLITE_PATH, logging: false });
const db = {
  posts: require('./posts')(sequelize, Sequelize),
  stories: require('./stories')(sequelize, Sequelize),
  sequelize,
  async init() {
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
