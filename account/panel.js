// The login window for games that save with ZaksSave. (Cubeworks has its own screens, in its own style.)
//
//   ZaksPanel({ button: document.getElementById('login'), book, what: 'best scores and badges', game: 'Lava Survival' })
//
// "button" opens the window, and shows who is logged in. It stays hidden if logging in isn't possible.
'use strict';
function ZaksPanel({ button, book, what, game }) {
  const A = ZaksAccount; if (!A.enabled) { button.hidden = true; return; }
  const box = document.createElement('dialog'), $ = s => box.querySelector(s); box.id = 'zaksPanel'; box.setAttribute('aria-labelledby', 'zpTitle'); document.body.append(box);
  // Typing in here must not move the player or open the game's menus.
  for (const t of ['keydown', 'keyup', 'keypress', 'contextmenu', 'wheel', 'mousedown', 'pointerdown', 'touchstart']) box.addEventListener(t, e => e.stopPropagation());
  let locked = false; box.addEventListener('cancel', e => { if (locked) e.preventDefault(); });

  const name = `<label>Player name<input name="name" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="16" required></label>`;
  const pass = (id, label, kind, hint = '') => `<label>${label}<input name="${id}" type="password" autocomplete="${kind}" maxlength="64" required>${hint && `<small>${hint}</small>`}</label>`;
  const code16 = `<label>Secret code<input name="code" maxlength="24" autocomplete="off" autocapitalize="characters" spellcheck="false" required><small>The 16 letters and numbers you got when you made your account.</small></label>`;
  const friendly = m => Object.assign(new Error(m), { friendly: true });

  function page(title, html, keepOpen) {
    locked = !!keepOpen; box.innerHTML = `<div><h2 id="zpTitle" tabindex="-1"></h2>${html}<p class="zp-say" role="status"></p>${keepOpen ? '' : '<button type="button" class="zp-x">Close</button>'}</div>`; $('#zpTitle').textContent = title;
    if (!keepOpen) $('.zp-x').onclick = () => box.close(); if (!box.open) box.showModal(); box.scrollTop = 0; ($('input') && !matchMedia('(pointer: coarse)').matches ? $('input') : $('#zpTitle')).focus({ preventScroll: true });
  }
  const say = (text, ok) => { const p = $('.zp-say'); p.textContent = text; p.classList.toggle('zp-ok', !!ok); };
  async function busy(b, fn) { const was = b.textContent; b.disabled = true; b.textContent = 'One moment...'; say(''); try { await fn(); } catch (e) { if (b.isConnected) say(A.friendly(e).message); } finally { b.disabled = false; b.textContent = was; } }
  const form = fn => { const f = $('form'); f.onsubmit = e => { e.preventDefault(); busy(f.querySelector('.zp-go,.zp-no'), () => fn(Object.fromEntries(new FormData(f)))); }; };
  const click = (sel, fn) => { const b = $(sel); if (b) b.onclick = () => fn(b); };
  function label() { button.hidden = false; button.textContent = A.user ? 'Player: ' + A.user.name : 'Log in'; }

  // ---------- logging in ----------
  function logIn() {
    page('Log in', `<p>Save your ${what}, and use them on any device. It's the same login for all of Zak's Games.</p><form>${name}${pass('pass', 'Password', 'current-password')}<button class="zp-go">Log in</button></form><div class="zp-row"><button type="button" class="zp-new">Make a new account</button></div><button type="button" class="zp-link zp-lost">I forgot my password</button>`);
    form(async d => { await A.logIn(d.name, d.pass); welcome(); }); click('.zp-new', signUp); click('.zp-lost', forgot);
  }
  function signUp() {
    page('Make an account', `<p>If you're a kid, ask a grown-up first!</p><form>${name.replace('</label>', '<small>Make one up. Don\'t use your real name!</small></label>')}${pass('pass', 'Password', 'new-password', 'At least 8 letters. Three words work great, like "purple boat soup".')}${pass('again', 'Type the password again', 'new-password')}<button class="zp-go">Make my account</button></form><button type="button" class="zp-link zp-what">What do we save?</button><button type="button" class="zp-link zp-have">I already have an account</button>`);
    form(async d => { if (d.pass !== d.again) throw friendly('The two passwords don\'t match. Type them again.'); showCode(await A.signUp(d.name, d.pass), welcome); }); click('.zp-have', logIn); click('.zp-what', () => privacy(signUp));
  }
  function forgot() {
    page('Forgot your password?', `<form>${name}${code16}${pass('pass', 'New password', 'new-password')}<button class="zp-go">Change my password</button></form><button type="button" class="zp-link zp-back">Back</button>`);
    form(async d => showCode(await A.recover(d.name, d.code, d.pass), welcome)); click('.zp-back', logIn);
  }
  function showCode(code, then) {
    if (!code) { then(); return; }
    page('Your secret code', `<p>If you forget your password, this code is the <b>only</b> way back in. Write it down or save the picture, and keep it somewhere safe. Don't share it!</p><div class="zp-code"></div><div class="zp-row"><button type="button" class="zp-pic">Save as a picture</button><button type="button" class="zp-copy">Copy</button></div><button type="button" class="zp-go">I saved it!</button>`, true);
    $('.zp-code').textContent = code; click('.zp-go', then); click('.zp-pic', () => picture(code));
    click('.zp-copy', async b => { try { await navigator.clipboard.writeText(code); b.textContent = 'Copied!'; } catch (e) { b.textContent = 'Write it down!'; } });
  }
  async function picture(code) {
    const c = document.createElement('canvas'); c.width = 900; c.height = 420; const g = c.getContext('2d'), font = (n, f = 'sans-serif') => g.font = `bold ${n}px ${f}`; g.fillStyle = '#101d4d'; g.fillRect(0, 0, 900, 420); g.strokeStyle = '#ffd23f'; g.lineWidth = 8; g.strokeRect(14, 14, 872, 392);
    g.textAlign = 'center'; g.fillStyle = '#fff'; font(42); g.fillText('Zak\'s Games secret code', 450, 92); font(32); g.fillText('Player name: ' + A.user.name, 450, 158); g.fillStyle = '#ffd23f'; font(62, 'monospace'); g.fillText(code, 450, 256); g.fillStyle = '#fff'; font(28); g.fillText('Keep this safe. Don\'t share it!', 450, 346);
    const blob = await new Promise(ok => c.toBlob(ok, 'image/png')), file = new File([blob], 'zaksgames-secret-code.png', { type: 'image/png' });
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  }
  function welcome() { label(); if (book.guest()) bring(); else box.close(); }
  function bring() {
    page('Bring your progress?', `<p>This device has ${what} in ${game} from before you logged in. Are they yours? You can add them to your account.</p><button type="button" class="zp-go">Yes, add them to my account</button><button type="button" class="zp-leave">No, leave them here</button>`, true);
    click('.zp-go', async b => busy(b, async () => { await book.bring().catch(() => { }); box.close(); })); click('.zp-leave', () => { book.leave(); box.close(); }); // if the internet is slow, it is sent later
  }

  // ---------- my account ----------
  function account(message) {
    page('Hi, ' + A.user.name + '!', `<p class="zp-how"></p>${book.guest() ? '<button type="button" class="zp-bring">Add progress from this device</button>' : ''}<button type="button" class="zp-out">Log out</button><button type="button" class="zp-pass">Change password</button><button type="button" class="zp-newcode">Get a new secret code</button><button type="button" class="zp-no">Delete my account</button><button type="button" class="zp-link zp-what">What do we save?</button>`);
    const how = () => { const p = $('.zp-how'); if (p) p.textContent = book.waiting || !A.online || !navigator.onLine ? 'Your progress is saved on this device. It goes to your account when you\'re online.' : 'Your progress is saved in your account.'; }; $('.zp-how').textContent = 'Checking your account...'; navigator.onLine ? book.sync().then(how, how) : how(); if (message) say(message, true);
    click('.zp-bring', bring); click('.zp-what', () => privacy(account)); click('.zp-pass', change); click('.zp-newcode', fresh); click('.zp-no', remove);
    click('.zp-out', b => busy(b, async () => { await book.sync().catch(() => { }); await A.logOut(); label(); box.close(); }));
  }
  const user = () => `<input name="name" autocomplete="username" value="${A.user.name}" hidden>`, back = '<button type="button" class="zp-link zp-back">Back</button>';
  function change() { page('Change password', `<p>You will get a new secret code too.</p><form>${user()}${pass('pass', 'Your password now', 'current-password')}${pass('next', 'New password', 'new-password')}<button class="zp-go">Change password</button></form>${back}`); form(async d => showCode(await A.changePassword(d.pass, d.next), () => account('Password changed!'))); click('.zp-back', () => account()); }
  function fresh() { page('Get a new secret code', `<p>Your old code will stop working.</p><form>${user()}${pass('pass', 'Your password', 'current-password')}<button class="zp-go">Get my new code</button></form>${back}`); form(async d => showCode(await A.newCode(d.pass), () => account())); click('.zp-back', () => account()); }
  function remove() { page('Delete your account?', `<p>This deletes your player name and everything saved in <b>all</b> of Zak's Games, including Cubeworks worlds. It can't be undone.</p><form>${user()}${pass('pass', 'Your password', 'current-password')}<button class="zp-no">Delete everything</button></form>${back}`); form(async d => { await A.remove(d.pass); label(); page('All done', '<p>Your account is deleted.</p>'); }); click('.zp-back', () => account()); }
  function privacy(from) { page('What we save', `<p>We save your player name and your progress in the games you play. Your password is scrambled before it leaves this device, so nobody can read it, not even us.</p><p>We <b>never</b> ask for your real name, email, age or photo. There are no ads and no trackers.</p><p>You can delete your account at any time. That deletes everything for good.</p>${back}`); click('.zp-back', () => from()); }

  button.onclick = () => A.user ? account() : logIn(); label();
  A.onChange(() => { label(); if (!A.user && box.open && $('.zp-out')) box.close(); });
  if (book.ask) bring(); // logged in from another game, and this device has progress from before
}
