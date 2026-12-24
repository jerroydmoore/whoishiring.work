const debug = require('debug')('app');
const api = require('./hackerNewsApi');
const transform = require('./transform');
const { stories, posts, init } = require('./models');

const HOWMANY_STORIES = parseInt(process.env.HOWMANY_STORIES, 10) || 1;
// Keeps each INSERT well below SQLite's limit on statement length
const BATCH_SIZE = 50;

async function loadStory(story) {
  let newStoryCount;
  try {
    const existing = await stories.count({ where: { id: story.id } });
    await stories.bulkCreate([story], { ignoreDuplicates: true });
    newStoryCount = existing ? 0 : 1;
  } catch (err) {
    console.error(`loadStory: Unable to save story "${story.label}": ${err}. stack: ${err.stack}`);
    return [0, 0, 0];
  }

  const batch = [];
  for await (const data of api.getPostsByStoryIds(story.id)) {
    const post = transform.post(data);
    // deleted comments have no author or body
    if (post !== undefined && post.author && post.body) {
      batch.push(post);
    }
  }

  const where = { storyId: story.id };
  const before = await posts.count({ where });
  for (let i = 0; i < batch.length; i += BATCH_SIZE) {
    // existing posts are left as they are
    await posts.bulkCreate(batch.slice(i, i + BATCH_SIZE), { ignoreDuplicates: true });
  }
  const newPostCount = (await posts.count({ where })) - before;
  debug('story %d: %d posts, %d new', story.id, batch.length, newPostCount);

  return [batch.length, newPostCount, newStoryCount];
}

module.exports.main = async function main() {
  try {
    await init();

    let totalStoryCount = 0;
    const promises = [];

    for await (const data of api.getWhoIsHiringStories()) {
      debug(`story: ${data.title} (ID: ${data.objectID})`);
      const story = transform.story(data);
      if (story !== undefined) {
        // validate story, then insert post
        promises.push(
          loadStory(story).catch((err) => {
            // let the other stories finish. The next run picks up what is missing.
            console.error(`loadStory: Unable to load posts for "${story.label}": ${err.stack}`);
            process.exitCode = 1;
            return [0, 0, 0];
          })
        );

        if (++totalStoryCount >= HOWMANY_STORIES) {
          break;
        }
      }
    }

    debug('Waiting for tasks to complete...');
    const results = await Promise.all(promises);
    const [totalPostCount, newPostCount, newStoryCount] = results.reduce(
      (total, current) => {
        total[0] += current[0];
        total[1] += current[1];
        total[2] += current[2];
        return total;
      },
      [0, 0, 0]
    );

    console.log(`story count (new/total): ${newStoryCount}/${totalStoryCount}.`);
    console.log(`post  count (new/total): ${newPostCount}/${totalPostCount}.`);
    debug('Done!');
  } catch (err) {
    console.error(`MAIN ERR ${err}. stack: ${err.stack}`);
    process.exitCode = 1;
  }
};
