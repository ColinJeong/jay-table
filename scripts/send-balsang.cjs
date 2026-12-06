const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {sign} = require('node:crypto');

const dist = path.join(__dirname, '../dist');
const config = require('../dist/push-config.json');
const read = name => fs.readFileSync(path.join(dist, name), 'utf8');
const context = vm.createContext({module: {exports: {}}});
vm.runInContext(read('menu.js') + '\n' + read('model.js'), context);
const model = context.module.exports;
const tokenEndpoint = 'https://oauth2.googleapis.com/token';
const encode = value => Buffer.from(JSON.stringify(value)).toString('base64url');

async function getAccessToken(projectId) {
  const credentials = JSON.parse(process.env.FCM_CREDENTIALS || 'null');
  if (credentials?.type !== 'service_account' || credentials.project_id !== projectId ||
      credentials.client_email !== `jay-push-sender@${projectId}.iam.gserviceaccount.com` || !credentials.private_key) {
    throw new Error('The dedicated Jay Table sender credentials are required.');
  }
  const now = Math.floor(Date.now() / 1000);
  const claims = {iss: credentials.client_email, aud: tokenEndpoint,
    scope: 'https://www.googleapis.com/auth/firebase.messaging', iat: now, exp: now + 300};
  const message = `${encode({alg: 'RS256', typ: 'JWT'})}.${encode(claims)}`;
  const signature = sign('RSA-SHA256', Buffer.from(message), credentials.private_key).toString('base64url');
  const response = await fetch(tokenEndpoint, {
    method: 'POST', signal: AbortSignal.timeout(15000),
    body: new URLSearchParams({grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: `${message}.${signature}`})
  });
  if (!response.ok) throw new Error(`Google OAuth returned HTTP ${response.status}.`);
  const {access_token: token} = await response.json();
  if (typeof token !== 'string' || !token) throw new Error('Google OAuth did not return an access token.');
  return token;
}

function mealNotification(menu, prediction, period) {
  const [, soup, main] = menu.lunch;
  const mainName = main?.replace(/스팸/g, '네모햄');
  const dishes = [mainName && `🍱 ${mainName}`, soup && `🥣 ${soup}`].filter(Boolean).join(' · ');
  let title;
  let message;
  if (period === 'morning') {
    if (prediction.score < 45) {
      title = '🍳 엄마, 오늘 아침 챙겨줘!';
      message = '점심엔 내가 좋아하는 메뉴가 별로 없어. 아침 든든히 먹고 갈래!';
    } else if (prediction.score >= 70) {
      title = '☀️ 엄마, 오늘 점심 기대돼!';
      message = '내가 좋아하는 메뉴가 있어서 점심이 기대돼!';
    } else {
      title = '☀️ 엄마, 나 아침 먹고 갈게!';
      message = '아침은 평소처럼 먹고 갈래.';
    }
  } else {
    switch (model.appetiteLevel(prediction.hunger)) {
      case 'high':
        title = '🍚 엄마, 나 오늘 밥 많이 먹고 싶을 것 같아!';
        message = '나 곧 집에 가. 오늘은 도착하면 바로 밥 먹고 싶을 것 같아!';
        break;
      case 'medium':
        title = '🏠 엄마, 나 곧 집에 가!';
        message = '집에 가면 평소처럼 밥 먹고 싶을 것 같아.';
        break;
      case 'low':
        title = '👋 엄마, 이따 집에서 봐!';
        message = '오늘은 집에 가서 조금 쉬었다 밥 먹고 싶을 것 같아.';
        break;
    }
  }
  return {title, body: [message, dishes].filter(Boolean).join('\n')};
}

async function main() {
  const [mode = 'preview', exampleDate] = process.argv.slice(2);
  if (!['preview', 'morning', 'afternoon', 'test', 'test-morning', 'check', 'scheduled-morning', 'scheduled-afternoon'].includes(mode)) throw new Error('Unknown notification mode.');
  if (exampleDate && (mode !== 'preview' || !model.validDate(exampleDate))) throw new Error('Example date is only available in preview mode.');
  const tomorrowTest = mode === 'test-morning';
  const validationOnly = mode === 'check';
  const today = model.todayKorea();
  const date = exampleDate || (tomorrowTest ? model.addDays(today, 1) : today);
  const scheduled = mode.startsWith('scheduled-');
  const period = tomorrowTest || validationOnly ? 'morning' : mode.replace(/^scheduled-/, '');
  let expiresAt;
  if (scheduled) {
    const scheduledTime = period === 'morning' ? '07:30' : '15:30';
    const startsAt = Date.parse(`${date}T${scheduledTime}:00+09:00`);
    expiresAt = startsAt + 30 * 60 * 1000;
    const now = Date.now();
    if (now < startsAt || now >= expiresAt) {
      console.log(`${date} ${scheduledTime} KST: outside the scheduled delivery window. Skipped.`);
      return;
    }
  }
  const menu = model.getMenu(date);
  if (tomorrowTest && !menu) throw new Error('Tomorrow has no listed meal to test.');
  if (!menu && mode !== 'test' && !validationOnly) {
    console.log(`${date}: no listed meal. Skipped.`);
    return;
  }

  const prediction = menu && model.predict(menu);
  if (mode === 'preview') {
    console.log(date);
    for (const period of ['morning', 'afternoon']) {
      const {title, body} = mealNotification(menu, prediction, period);
      console.log(`${title}\n${body}`);
    }
    return;
  }
  const notification = mode === 'test' || !menu ? {body: '밥상 알림이 잘 도착했어요.'}
    : mealNotification(menu, prediction, period);

  const projectId = config?.firebase?.projectId;
  const fids = [...new Set((process.env.FCM_DEVICE_IDS || '').split(/[\s,]+/).filter(Boolean))];
  if (!/^[a-z0-9-]+$/.test(projectId || '') ||
      fids.length < 1 || fids.length > 2 || fids.some(fid => !/^[\w-]{22}$/.test(fid))) {
    throw new Error('A configured Firebase project and one or two enrolled device codes are required.');
  }
  const token = await getAccessToken(projectId);
  const ttl = scheduled ? String(Math.floor((expiresAt - Date.now()) / 1000))
    : mode === 'test' || tomorrowTest ? '300' : '7200';
  if (scheduled && Number(ttl) < 1) {
    console.log(`${date}: scheduled delivery window expired before sending. Skipped.`);
    return;
  }

  const endpoint = `https://fcm.googleapis.com/v1/projects/${projectId}/messages:send`;
  const sent = await Promise.allSettled(fids.map(async fid => {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {Authorization: `Bearer ${token}`, 'Content-Type': 'application/json'},
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify({validate_only: validationOnly, message: {
        fid,
        data: {kind: 'jay-balsang', ...notification, tag: mode === 'test' ? 'jay-test' : `jay-${date}-${scheduled ? period : mode}`},
        webpush: {headers: {TTL: ttl}}
      }})
    });
    if (!response.ok) throw new Error(`FCM returned HTTP ${response.status}.`);
  }));
  const accepted = sent.filter(result => result.status === 'fulfilled').length;
  console.log(validationOnly
    ? `FCM validated ${accepted}/${fids.length} devices without delivery.`
    : `FCM accepted ${accepted}/${fids.length} messages.`);
  for (const [index, result] of sent.entries()) {
    if (result.status === 'rejected') {
      console.error(`Delivery request for device ${index + 1} failed.`, result.reason.message);
      process.exitCode = 1;
    }
  }
}

main().catch(error => {
  // JSON parser errors may include input contents. Report only the type for malformed credentials.
  console.error(error instanceof SyntaxError ? 'Invalid sender credentials JSON.' : error.message);
  process.exitCode = 1;
});
