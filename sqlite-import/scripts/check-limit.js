// Compares each recent thread's comment count with the API's 1,000-result limit.
const fetch = require('node-fetch');
const ids = process.argv.slice(2);
Promise.all(
  ids.map(async (id) => {
    const r = await fetch(`http://hn.algolia.com/api/v1/search_by_date?tags=comment,story_${id}&hitsPerPage=0`);
    if (!r.ok) throw new Error(`HTTP ${r.status} for ${id}`);
    const { nbHits } = await r.json();
    if (!Number.isInteger(nbHits)) throw new Error(`no nbHits for ${id}`);
    return `${id} ${nbHits}${nbHits > 1000 ? ' OVER' : ''}`;
  })
)
  .then((l) => console.log(l.join('\n')))
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  });
