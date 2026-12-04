const periods = {
  '30 22 * * *': 'scheduled-morning',
  '30 6 * * *': 'scheduled-afternoon'
};

export default {
  async scheduled(controller, env) {
    const mode = controller.cron === '*/5 * * * *' ? 'check' : periods[controller.cron];
    if (!mode || !env.JAY_ACTIONS_TOKEN) throw new Error('Missing Jay schedule configuration.');
    const url = 'https://api.github.com/repos/ColinJeong/jay-table/actions/workflows/balsang-notifications.yml/dispatches';
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${env.JAY_ACTIONS_TOKEN}`,
        'Content-Type': 'application/json',
        'User-Agent': 'jay-table-scheduler',
        'X-GitHub-Api-Version': '2026-03-10'
      },
      redirect: 'error',
      body: JSON.stringify({ref: 'main', inputs: {mode}})
    });
    if (!response.ok) throw new Error(`GitHub dispatch failed (HTTP ${response.status}).`);
    const run = response.status === 200 ? await response.json() : {};
    console.log('GitHub accepted Jay schedule:', mode, run.workflow_run_id ?? 'accepted');
  }
};
