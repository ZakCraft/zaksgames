// Lets the game live on a tablet like an app: an icon on the home screen, and it plays without the internet.
{
  const app = matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone === true;
  const ipad = /iPad|iPhone|iPod/.test(navigator.userAgent) || navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  const btn = $('install'), ready = $('ready'); let ask = null;
  if (!app && (ipad || matchMedia('(pointer: coarse)').matches)) btn.hidden = false;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; if (!app) btn.hidden = false; });
  addEventListener('appinstalled', () => { btn.hidden = true; ready.hidden = false; ready.textContent = 'All done! Look for the bear on your home screen.'; });
  btn.onclick = async () => {
    if (ask) { const e = ask; ask = null; e.prompt(); await e.userChoice; return; }
    const steps = ipad ? ['Tap the <b>Share</b> button. It\'s a square with an arrow pointing up.', 'Tap <b>Add to Home Screen</b>. You may need to scroll down to find it.', 'Tap <b>Add</b>.'] : ['Open your browser\'s <b>menu</b>. It\'s usually three dots or three lines.', 'Tap <b>Install app</b> or <b>Add to Home screen</b>.', 'Tap <b>Install</b> or <b>Add</b>.'];
    card(`<h2>Put it on your tablet</h2><ol class="steps">${steps.map(s => `<li>${s}</li>`).join('')}</ol><p class="note">Then open the game from the new bear icon. Start your shop there, because each place you play keeps its own shop.</p><div class="end"><button class="big" data-a="close">Got it</button></div>`);
  };
  // Keep a copy of the game on the tablet
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => { });
    navigator.serviceWorker.ready.then(() => { if (ready.hidden) { ready.hidden = false; ready.textContent = 'Saved on this device. You can play without the internet!'; } });
  }
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });
  // Save and go quiet when the game is put away
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (G.phase !== 'title') save(); if (Snd.ctx) Snd.ctx.suspend(); } else if (Snd.ctx) Snd.ctx.resume(); });
  document.addEventListener('gesturestart', e => e.preventDefault());
}
