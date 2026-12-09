import {readFileSync} from 'node:fs';
import worker from './worker.mjs';

const [stage] = process.argv.slice(2);
if (stage === 'check-token') {
  await worker.scheduled({cron: '*/5 * * * *'}, process.env);
  process.exit(0);
}
const {CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_API_TOKEN, JAY_ACTIONS_TOKEN} = process.env;
if (!['verify', 'activate'].includes(stage) || !/^[a-f0-9]{32}$/.test(CLOUDFLARE_ACCOUNT_ID ?? '') ||
    !CLOUDFLARE_API_TOKEN || (stage === 'verify' && !JAY_ACTIONS_TOKEN)) {
  throw new Error('Cloudflare account, deployment token and a valid setup stage are required. The verify stage also needs the GitHub Actions token.');
}

const workerUrl = `https://api.cloudflare.com/client/v4/accounts/${CLOUDFLARE_ACCOUNT_ID}/workers/scripts/jay-table-scheduler`;

async function cloudflare(path, method, body) {
  const headers = {Authorization: `Bearer ${CLOUDFLARE_API_TOKEN}`};
  if (typeof body === 'string') headers['Content-Type'] = 'application/json';
  const response = await fetch(workerUrl + path, {
    method, headers, body, redirect: 'error', signal: AbortSignal.timeout(20000)
  });
  const data = await response.json();
  if (!response.ok || !data.success) {
    const codes = (data.errors ?? []).map(error => error.code).filter(Number.isInteger);
    throw new Error(`Cloudflare ${method} ${path || 'script'} failed (HTTP ${response.status}, codes ${codes.join(', ') || 'none'}).`);
  }
  return data.result;
}

if (stage === 'verify') {
  const form = new FormData();
  form.append('metadata', JSON.stringify({
    main_module: 'worker.mjs',
    compatibility_date: '2026-12-04',
    observability: {enabled: true},
    bindings: [{type: 'secret_text', name: 'JAY_ACTIONS_TOKEN', text: JAY_ACTIONS_TOKEN}]
  }));
  const code = readFileSync(new URL('./worker.mjs', import.meta.url));
  form.append('worker.mjs', new Blob([code], {type: 'application/javascript+module'}), 'worker.mjs');
  await cloudflare('', 'PUT', form);
  await cloudflare('/subdomain', 'POST', JSON.stringify({enabled: false, previews_enabled: false}));
}

const crons = stage === 'verify' ? ['*/5 * * * *'] : ['30 22 * * *', '30 6 * * *'];
await cloudflare('/schedules', 'PUT', JSON.stringify(crons.map(cron => ({cron}))));
const {schedules} = await cloudflare('/schedules', 'GET');
if (JSON.stringify(schedules.map(({cron}) => cron).sort()) !== JSON.stringify(crons.sort())) {
  throw new Error('Cloudflare returned unexpected schedules.');
}
console.log(`Cloudflare schedules verified: ${crons.join(', ')} UTC.`);
