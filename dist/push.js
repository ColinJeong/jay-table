(() => {
  const section = document.querySelector('#push-settings');
  const enable = document.querySelector('#push-enable');
  const disable = document.querySelector('#push-disable');
  const device = document.querySelector('#push-device');
  const code = document.querySelector('#push-code');
  const status = document.querySelector('#push-status');
  const key = 'jay-table-push-device';
  const sdkUrl = 'https://www.gstatic.com/firebasejs/13.4.0/';
  let config, connection;
  let fid = '';
  try { fid = localStorage.getItem(key) || ''; } catch { /* storage may be disabled in embedded browsers */ }

  const render = () => {
    enable.hidden = Boolean(fid);
    disable.hidden = !fid;
    device.hidden = !fid;
    code.value = fid;
  };

  const connect = () => {
    if (!connection) {
      connection = Promise.all([import(sdkUrl + 'firebase-app.js'), import(sdkUrl + 'firebase-messaging.js')])
        .then(async ([app, sdk]) => {
          if (!await sdk.isSupported()) throw new Error('unsupported');
          const messaging = sdk.getMessaging(app.initializeApp(config.firebase));
          sdk.onRegistered(messaging, id => {
            if (fid !== id) {
              status.textContent = '이 기기가 등록됐어요. 기기 코드를 발송 설정에 추가하면 알림을 받을 수 있어요.';
            }
            fid = id;
            try { localStorage.setItem(key, id); } catch { /* code remains available for this session */ }
            render();
          });
          return {sdk, messaging};
        }).catch(error => { connection = null; throw error; });
    }
    return connection;
  };

  enable.onclick = async () => {
    if (!('Notification' in window) || !('serviceWorker' in navigator)) {
      status.textContent = '아이폰에서는 Safari에서 홈 화면에 추가한 뒤, 밥상 아이콘으로 열어 주세요.';
      return;
    }
    enable.disabled = true;
    try {
      // Safari requires this call to start directly from the tap, before network work.
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        status.textContent = '알림이 꺼져 있어요. 기기의 알림 설정에서 허용할 수 있어요.';
        return;
      }
      const serviceWorkerRegistration = await navigator.serviceWorker.getRegistration();
      if (!serviceWorkerRegistration?.active || !serviceWorkerRegistration.pushManager) {
        status.textContent = '밥상을 홈 화면에서 다시 연 뒤 등록해 주세요.';
        return;
      }
      status.textContent = '이 기기를 등록하고 있어요.';
      const {sdk, messaging} = await connect();
      await sdk.register(messaging, {vapidKey: config.vapidKey, serviceWorkerRegistration});
    } catch (error) {
      status.textContent = error.message === 'unsupported'
        ? '이 브라우저는 알림을 지원하지 않아요. 홈 화면의 밥상 아이콘으로 열어 주세요.'
        : '기기를 등록하지 못했어요. 인터넷 연결을 확인하고 다시 시도해 주세요.';
    } finally {
      enable.disabled = false;
    }
  };

  disable.onclick = async () => {
    disable.disabled = true;
    try {
      const {sdk, messaging} = await connect();
      await sdk.unregister(messaging);
      fid = '';
      try { localStorage.removeItem(key); } catch { /* keep UI usable without storage */ }
      status.textContent = '이 기기의 알림 등록을 해제했어요.';
      render();
    } catch {
      status.textContent = '등록을 해제하지 못했어요. 연결을 확인하고 다시 시도해 주세요.';
    } finally {
      disable.disabled = false;
    }
  };

  document.querySelector('#push-copy').onclick = async () => {
    try { await navigator.clipboard.writeText(fid); status.textContent = '기기 코드를 복사했어요.'; }
    catch { code.focus(); code.select(); status.textContent = '선택한 기기 코드를 복사해 주세요.'; }
  };

  const refresh = async () => {
    const serviceWorkerRegistration = await navigator.serviceWorker.getRegistration();
    if (!serviceWorkerRegistration?.active || !serviceWorkerRegistration.pushManager) return;
    const {sdk, messaging} = await connect();
    await sdk.register(messaging, {vapidKey: config.vapidKey, serviceWorkerRegistration});
  };

  fetch('push-config.json').then(response => response.json()).then(settings => {
    if (!settings) return;
    config = settings;
    section.hidden = false;
    render();
    if (fid && navigator.onLine && window.Notification?.permission === 'granted') refresh().catch(() => {});
  }).catch(() => {});
})();
