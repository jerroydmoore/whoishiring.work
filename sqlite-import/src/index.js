const debug = require('debug')('app');
const api = require('./hackerNewsApi');
const transform = require('./transform');
const { stories, posts, init } = require('./models');
const HOWMANY_STORIES = parseInt(process.env.HOWMANY_STORIES, 10) || 1;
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
    if (post !== undefined && post.author && post.body) batch.push(post);
  }
  const where = { storyId: story.id };
  const before = await posts.count({ where });
  for (let i = 0; i < batch.length; i += BATCH_SIZE) {
    await posts.bulkCreate(batch.slice(i, i + BATCH_SIZE), { ignoreDuplicates: true });
  }
  const newPostCount = (await posts.count({ where })) - before;
  debug('story %d: %d posts, %d new', story.id, batch.length, newPostCount);
  return [batch.length, newPostCount, newStoryCount];
}

async function main() {
  await init();
  let totalStoryCount = 0;
  const promises = [];
  for await (const data of api.getWhoIsHiringStories()) {
    const story = transform.story(data);
    promises.push(loadStory(story));
    if (++totalStoryCount >= HOWMANY_STORIES) break;
  }
  const t = (await Promise.all(promises)).reduce((a, c) => a.map((v, i) => v + c[i]), [0, 0, 0]);
  console.log(`story count (new/total): ${t[2]}/${totalStoryCount}.`);
  console.log(`post  count (new/total): ${t[1]}/${t[0]}.`);
}
main().catch((err) => {
  console.error(`MAIN ERR ${err.stack}`);
  process.exitCode = 1;
});
