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
      redirect: 'manual',
      body: JSON.stringify({ref: 'main', inputs: {mode}})
    });
    if (!response.ok) {
      const {message} = await response.json().catch(() => ({}));
      const cause = {
        'Resource not accessible by personal access token': 'token does not have access to dispatch this repository workflow',
        'Resource not accessible by integration': 'token does not have access to dispatch this repository workflow',
        'Bad credentials': 'token is invalid or expired',
        'Not Found': 'token cannot access the workflow',
        'You have exceeded a secondary rate limit.': 'GitHub rate limit',
        'API rate limit exceeded': 'GitHub rate limit'
      }[message];
      const required = response.headers.get('x-accepted-github-permissions');
      throw new Error(`GitHub dispatch failed (HTTP ${response.status})${cause ? ': ' + cause : ''}${required === 'actions=write' ? ' (requires Actions write)' : ''}.`);
    }
    const run = response.status === 200 ? await response.json() : {};
    console.log('GitHub accepted Jay schedule:', mode, run.workflow_run_id ?? 'accepted');
  }
};
