(() => {
  const button = document.querySelector('#open-install');
  const dialog = document.querySelector('#install-dialog');
  const install = document.querySelector('#install-app');
  const standalone = matchMedia('(display-mode: standalone)');
  let promptEvent;
  const updateDisplay = () => { button.hidden = standalone.matches || navigator.standalone === true; };
  updateDisplay();
  standalone.addEventListener('change', updateDisplay);
  button.onclick = () => dialog.showModal();
  if (location.hash === '#install') {
    history.replaceState(history.state, '', location.pathname + location.search);
    dialog.showModal();
  }
  const url = document.querySelector('#install-url');
  url.value = new URL('install.html#install', location.href).href;
  document.querySelector('#copy-install-url').onclick = async () => {
    try { await navigator.clipboard.writeText(url.value); toast('주소를 복사했어요. Safari에서 열어 주세요.'); }
    catch { url.focus(); url.select(); toast('선택된 주소를 길게 눌러 복사해 주세요.'); }
  };
  addEventListener('beforeinstallprompt', event => {
    event.preventDefault(); promptEvent = event; install.hidden = false;
  });
  install.onclick = async () => {
    if (!promptEvent) return;
    const event = promptEvent; promptEvent = null; install.hidden = true;
    try { await event.prompt(); if ((await event.userChoice).outcome === 'accepted') dialog.close(); }
    catch { toast('브라우저 메뉴에서 홈 화면에 추가해 주세요.'); }
  };
  addEventListener('appinstalled', () => { button.hidden = true; install.hidden = true; dialog.close(); });
  const updateConnection = () => { document.querySelector('#offline-status').hidden = navigator.onLine; };
  addEventListener('online', updateConnection); addEventListener('offline', updateConnection); updateConnection();
  if ('serviceWorker' in navigator) {
    addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js', {scope:'./', updateViaCache:'none'})
        .catch(error => console.warn('Offline setup unavailable:', error.message));
    });
  }
})();
