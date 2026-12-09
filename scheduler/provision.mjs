import {readFileSync} from 'node:fs';
import worker from './worker.mjs';

const [stage] = process.argv.slice(2);
if (stage === 'check-token') {
  await worker.scheduled({cron: '*/5 * * * *'}, process.env);
  process.exit(0);
}
const {CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_API_TOKEN, JAY_ACTIONS_TOKEN} = process.env;
if (!['verify', 'activate', 'inspect-run'].includes(stage) || !/^[a-f0-9]{32}$/.test(CLOUDFLARE_ACCOUNT_ID ?? '') ||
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

if (stage === 'inspect-run') {
  const tail = await cloudflare('/tails', 'POST', '{}');
  const socket = new WebSocket(tail.url, 'trace-v1');
  try {
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('No scheduled Worker event observed within 6 minutes.')), 360000);
      socket.addEventListener('open', () => console.log('Connected to Cloudflare Worker live logs.'), {once: true});
      socket.addEventListener('error', () => { clearTimeout(timeout); reject(new Error('Cloudflare live connection failed.')); }, {once: true});
      socket.addEventListener('message', async event => {
        const raw = typeof event.data === 'string' ? event.data : await event.data.text();
        const trace = JSON.parse(raw);
        const outcome = trace.outcome;
        if (!outcome) return;
        clearTimeout(timeout);
        const result = (trace.logs ?? []).flatMap(log => log.message ?? [])
          .filter(entry => typeof entry === 'string' && /^GitHub accepted Jay schedule:/.test(entry)).join(' ');
        const errors = (trace.exceptions ?? []).map(({name, message}) =>
          `${name ?? 'Error'}: ${message ?? ''}`.replace(/(?:https?|wss):\/\/\S+|[\w-]{25,}/g, '[redacted]').slice(0, 200));
        console.log('Cloudflare Worker outcome:', /^\w+$/.test(outcome) ? outcome : 'unknown', result, errors.join(' | '));
        resolve();
      });
    });
  } finally {
    socket.close();
    await cloudflare(`/tails/${tail.id}`, 'DELETE');
  }
  process.exit(0);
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
