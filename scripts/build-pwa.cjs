const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const dist = path.join(__dirname, '../dist');
const html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
const files = ['index.html', 'today.html', 'install.html', 'manifest.webmanifest', 'push-config.json',
  ...[...html.matchAll(/(?:src|href)="([^"#]+\.(?:js|css)(?:\?[^"#]*)?)"/g)].map(match => match[1]),
  'assets/fonts/PretendardVariable.woff2', 'assets/white-rice.png',
  'assets/jay-v2.png', 'assets/jay-hungry-v2.png', 'assets/jay-calm-v2.png',
  'assets/jay-cream-180.png', 'assets/jay-cream-192.png', 'assets/jay-cream-512.png',
  ...fs.readdirSync(path.join(dist, 'assets/icons')).filter(f => f.endsWith('.svg')).map(f => 'assets/icons/' + f)];
const template = fs.readFileSync(path.join(__dirname, 'service-worker.js'), 'utf8');
const pushConfig = JSON.parse(fs.readFileSync(path.join(dist, 'push-config.json'), 'utf8'));
if (pushConfig !== null && (!['apiKey', 'appId', 'projectId', 'messagingSenderId'].every(key =>
  typeof pushConfig.firebase?.[key] === 'string' && pushConfig.firebase[key].length > 0
) || !/^[\w-]{87}$/.test(pushConfig.vapidKey))) {
  throw new Error('Invalid public Firebase web configuration.');
}
const hash = createHash('sha256').update(template);
for (const file of [...new Set(files)].sort()) hash.update(file).update(fs.readFileSync(path.join(dist, file.split('?')[0])));
const version = hash.digest('hex').slice(0, 16);
fs.writeFileSync(path.join(dist, 'sw.js'), template.replace('__VERSION__', version)
  .replace('__PRECACHE__', JSON.stringify([...new Set(files)]))
  .replace('__FIREBASE__', () => JSON.stringify(pushConfig?.firebase ?? null)));
console.log(`Built PWA worker ${version}: ${files.length} core files; food pictures cached only as viewed.`);
