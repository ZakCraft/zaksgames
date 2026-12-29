// Lets Zak's Games live on a tablet, phone or computer like an app.
(() => {
  const inApp = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const apple = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const btn = document.getElementById('getApp'), box = document.getElementById('appSteps');
  let ask = null;
  if (!inApp && (apple || matchMedia('(pointer: coarse)').matches)) btn.hidden = false;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; if (!inApp) btn.hidden = false; });
  addEventListener('appinstalled', () => { btn.hidden = true; });
  btn.addEventListener('click', async () => {
    if (ask) { const e = ask; ask = null; e.prompt(); await e.userChoice; return; }
    const steps = apple
      ? ['Tap the <strong>Share</strong> button. It\'s a square with an arrow pointing up.', 'Tap <strong>Add to Home Screen</strong>. You may need to scroll down.', 'Tap <strong>Add</strong>.']
      : ['Open your browser\'s <strong>menu</strong>. It\'s usually three dots.', 'Tap <strong>Add to Home screen</strong> or <strong>Install app</strong>.', 'Tap <strong>Install</strong> or <strong>Add</strong>.'];
    box.querySelector('ol').innerHTML = steps.map(s => `<li>${s}</li>`).join('');
    box.showModal();
  });
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => { });
    addEventListener('load', async () => {
      const reg = await navigator.serviceWorker.ready;
      await document.fonts.ready;
      reg.active.postMessage(performance.getEntriesByType('resource').map(r => r.name).filter(n => n.startsWith('https:') && !n.startsWith(location.origin)));
    });
  }
})();
