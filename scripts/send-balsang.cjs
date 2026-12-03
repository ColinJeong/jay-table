const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const dist = path.join(__dirname, '../dist');
const config = require('../dist/push-config.json');
const read = name => fs.readFileSync(path.join(dist, name), 'utf8');
const context = vm.createContext({module: {exports: {}}});
vm.runInContext(read('menu.js') + '\n' + read('model.js'), context);
const model = context.module.exports;

async function main() {
  const [mode = 'preview', exampleDate] = process.argv.slice(2);
  if (!['preview', 'forecast', 'test'].includes(mode)) throw new Error('Unknown notification mode.');
  if (exampleDate && (mode !== 'preview' || !model.validDate(exampleDate))) throw new Error('Example date is only available in preview mode.');
  const date = exampleDate || new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit'
  }).format(new Date());
  const menu = model.getMenu(date);
  if (!menu && mode !== 'test') {
    console.log(`${date}: no listed meal. Skipped.`);
    return;
  }

  const prediction = menu && model.predict(menu);
  const body = mode === 'test' ? '밥상 알림이 잘 도착했어요.'
    : `${model.appetiteLabel(prediction.hunger)}. 오늘의 급식을 확인해 보세요.`;
  if (mode === 'preview') {
    console.log(`${date}: ${body}`);
    return;
  }

  const token = process.env.FCM_ACCESS_TOKEN;
  const fids = [...new Set((process.env.FCM_DEVICE_IDS || '').split(/[\s,]+/).filter(Boolean))];
  if (!token || !/^[a-z0-9-]+$/.test(config?.firebase?.projectId || '') ||
      fids.length < 1 || fids.length > 2 || fids.some(fid => !/^[\w-]{22}$/.test(fid))) {
    throw new Error('A configured Firebase project and one or two enrolled device codes are required.');
  }

  const endpoint = `https://fcm.googleapis.com/v1/projects/${config.firebase.projectId}/messages:send`;
  const sent = await Promise.allSettled(fids.map(async fid => {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {Authorization: `Bearer ${token}`, 'Content-Type': 'application/json'},
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify({message: {
        fid,
        data: {kind: 'jay-balsang', body, tag: mode === 'test' ? 'jay-test' : `jay-${date}`},
        webpush: {headers: {TTL: mode === 'test' ? '300' : '7200'}}
      }})
    });
    if (!response.ok) throw new Error(`FCM returned HTTP ${response.status}.`);
  }));
  console.log(`FCM accepted ${sent.filter(result => result.status === 'fulfilled').length}/${fids.length} messages.`);
  for (const [index, result] of sent.entries()) {
    if (result.status === 'rejected') {
      console.error(`Delivery request for device ${index + 1} failed.`, result.reason.message);
      process.exitCode = 1;
    }
  }
}

main().catch(error => { console.error(error.message); process.exitCode = 1; });
