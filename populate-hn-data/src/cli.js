if (process.env.LOAD_ENV_FILE) {
  require('dotenv').config({ path: '../.env' });
}

const { main } = require('./index');

// Without an interval, load once and exit. With one, keep running and wait
// that long between runs, so that two runs never overlap.
const intervalMs = parseFloat(process.env.POPULATE_INTERVAL_MINUTES) * 60 * 1000;

async function run() {
  await main();
  if (intervalMs > 0) {
    setTimeout(run, intervalMs);
  }
}

run();
