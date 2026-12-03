// A separate, directly served URL lets link crawlers fetch fresh metadata.
// Generate from the app entry on every deployment to prevent duplicate-page drift.
const fs = require('node:fs');
const source = fs.readFileSync('dist/index.html', 'utf8');
const root = 'https://colinjeong.github.io/jay-table/';
const share = root + 'today.html';
const html = source
  .replace(`<link rel="canonical" href="${root}">`, `<link rel="canonical" href="${share}">`)
  .replace(`<meta property="og:url" content="${root}">`, `<meta property="og:url" content="${share}">`);
if (!html.includes(`property="og:url" content="${share}"`)) {
  throw new Error('Share URL metadata was not generated');
}
fs.writeFileSync('dist/today.html', html);
// Older cache-first workers pass this install entry through to the network.
fs.writeFileSync('dist/install.html', html);
console.log('Generated today.html with its own OG URL and current app content.');
