// The screens around the game: My Worlds, logging in, badges, Top Explorers, and photos.
'use strict';
(() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const plural = (n, w) => n + ' ' + w + (n === 1 ? '' : 's');
  const played = ms => { const m = Math.round(ms / 60000); return m >= 60 ? Math.floor(m / 60) + ' h ' + (m % 60) + ' min' : m + ' min'; };
  function ago(t) { const m = Math.max(0, Math.round((Date.now() - t) / 60000)); return m < 1 ? 'just now' : m < 60 ? plural(m, 'minute') + ' ago' : m < 1440 ? plural(Math.round(m / 60), 'hour') + ' ago' : new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }); }
  const PASSWORD = (id, label, kind) => `<label class="lbl t" for="${id}">${label}</label><input class="seed" id="${id}" type="password" autocomplete="${kind}" maxlength="64" required>`;
  const NAME = id => `<label class="lbl t" for="${id}">Player name</label><input class="seed" id="${id}" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" maxlength="16" required>`;

  // ---------- building the screens ----------
  function screen(id, html) { const d = document.createElement('div'); d.id = id; d.className = 'screen dirtbg tall'; d.innerHTML = html; document.body.insertBefore(d, $('title')); }
  screen('worlds', `<h2 class="t">My Worlds</h2><div id="worldList"></div>
    <div class="row wide"><button class="btn go" id="bNew">Create New World</button><button class="btn" id="bVisit">Visit a Friend's World</button></div>
    <div class="say oops" id="worldsMsg" role="status"></div><button class="btn" data-to="title">Back</button>`);
  screen('worldmenu', `<h2 class="t" id="wmTitle"></h2>
    <form class="form" id="wmForm"><label class="lbl t" for="wmName">World name</label><input class="seed" id="wmName" maxlength="24" autocomplete="off" required><button class="btn">Save Name</button></form>
    <div class="say" id="wmShareText" style="margin-top:14px"></div><div class="code" id="wmCode" hidden></div>
    <button class="btn" id="wmShare"></button><button class="btn" id="wmUnshare">Stop Sharing</button>
    <button class="btn danger" id="wmDelete" style="margin-top:14px">Delete World</button>
    <div class="say oops" id="wmMsg" role="status"></div><button class="btn" data-to="worlds">Back</button>`);
  screen('two', `<h2 class="t">Two versions of this world</h2><div class="say">You played this world on two devices. Which one do you want to keep?</div><div class="pair" id="twoPair"></div>
    <button class="btn" id="twoBoth">Keep Both</button><div class="say oops" id="twoMsg" role="status"></div><button class="btn" data-to="worlds">Back</button>`);
  screen('visit', `<h2 class="t">Visit a Friend's World</h2><div class="say">Type the world code your friend gave you. You get your own copy to explore, so you can't break theirs.</div>
    <form class="form" id="visitForm"><label class="lbl t" for="visitCode">World code</label><input class="seed" id="visitCode" maxlength="12" autocomplete="off" autocapitalize="characters" spellcheck="false" required><button class="btn go">Visit</button></form>
    <div class="say oops" id="visitMsg" role="status"></div><button class="btn" data-to="worlds">Back</button>`);
  screen('login', `<h2 class="t">Log In</h2><form class="form" id="loginForm">${NAME('liName')}${PASSWORD('liPass', 'Password', 'current-password')}<button class="btn go">Log In</button></form>
    <div class="say oops" id="loginMsg" role="status"></div><button class="btn" data-to="signup">Make a New Account</button><button class="link" data-to="forgot">I forgot my password</button><button class="btn" data-to="title">Back</button>`);
  screen('signup', `<h2 class="t">Make an Account</h2><div class="say">Save your worlds and badges, and play them on any computer or tablet. If you're a kid, ask a grown-up first!</div>
    <form class="form" id="signupForm">${NAME('suName')}<div class="hint t">Make one up. Don't use your real name!</div>${PASSWORD('suPass', 'Password', 'new-password')}<div class="hint t">At least 8 letters. Three words work great, like "purple boat soup".</div>${PASSWORD('suPass2', 'Type the password again', 'new-password')}<button class="btn go">Make My Account</button></form>
    <div class="say oops" id="signupMsg" role="status"></div><button class="link" data-to="privacy">What do we save?</button><button class="btn" data-to="login">Back</button>`);
  screen('forgot', `<h2 class="t">Forgot Your Password?</h2><div class="say">Use the secret code you got when you made your account.</div>
    <form class="form" id="forgotForm">${NAME('foName')}<label class="lbl t" for="foCode">Secret code (16 letters and numbers)</label><input class="seed" id="foCode" maxlength="24" autocomplete="off" autocapitalize="characters" spellcheck="false" required>${PASSWORD('foPass', 'New password', 'new-password')}<button class="btn go">Change My Password</button></form>
    <div class="say oops" id="forgotMsg" role="status"></div><button class="btn" data-to="login">Back</button>`);
  screen('code', `<h2 class="t">Your Secret Code</h2><div class="say">If you forget your password, this code is the <b>only</b> way back in. Write it down or save the picture, and keep it somewhere safe. Don't share it!</div>
    <div class="code" id="codeText"></div><div class="row"><button class="btn" id="codePic">Save as a Picture</button><button class="btn" id="codeCopy">Copy</button></div><button class="btn go" id="codeDone">I Saved It!</button>`);
  screen('bring', `<h2 class="t">Bring your worlds?</h2><div class="say" id="bringText"></div><button class="btn go" id="bringYes">Yes, Bring Them</button><button class="btn" id="bringNo">No, Leave Them Here</button><div class="say oops" id="bringMsg" role="status"></div>`);
  screen('me', `<h2 class="t" id="meName"></h2><div class="say">Other players only ever see your explorer name:</div><div class="code" id="meExplorer" style="font-size:28px">...</div><button class="btn" id="meRoll">Pick a Different One</button>
    <button class="btn" id="mePass" style="margin-top:14px">Change Password</button><button class="btn" id="meCode">Get a New Secret Code</button><button class="btn" id="meOut">Log Out</button>
    <button class="btn danger" id="meDelete" style="margin-top:14px">Delete My Account</button><div class="say oops" id="meMsg" role="status"></div><button class="link" data-to="privacy">What do we save?</button><button class="btn" data-to="title">Back</button>`);
  screen('privacy', `<h2 class="t">What We Save</h2><div class="say left boxed">
    We save your player name, your worlds, your badges and your explorer name. Your password is scrambled before it leaves this device, so nobody can read it, not even us.<br><br>
    We <b>never</b> ask for your real name, email, age or photo. There are no ads and no trackers.<br><br>
    Other players can see your explorer name and stars, only if you join Top Explorers. A friend can visit a world only if you give them its code, and the writing on your signs is left out.<br><br>
    You can delete your account at any time. That deletes everything for good.</div><button class="btn" id="privBack">Back</button>`);
  screen('secret', `<h2 class="t" id="seTitle"></h2><div class="say" id="seText"></div><form class="form" id="secretForm"><input autocomplete="username" id="seUser" hidden>${PASSWORD('sePass', 'Your password', 'current-password')}<div id="seNewBox" class="form">${PASSWORD('seNew', 'New password', 'new-password')}</div><button class="btn go" id="seGo"></button></form>
    <div class="say oops" id="secretMsg" role="status"></div><button class="btn" data-to="me">Back</button>`);
  screen('badges', `<h2 class="t">Badges &amp; Quests</h2><div id="badgeBox"><div class="boxed"><div class="stars"><span id="rankName"></span><b id="starCount"></b></div><div class="meter"><i id="rankBar"></i></div><div id="rankNext" style="font-size:19px;color:#b8b8b8;margin-top:4px"></div></div>
    <div class="boxed"><h3>Today's quests</h3><div id="questList"></div></div><div class="boxed"><h3 id="badgeCount"></h3><div id="badgeGrid"></div></div></div><button class="btn" id="badgesBack">Back</button>`);
  screen('top', `<h2 class="t">Top Explorers</h2><div class="say" id="topText"></div><div id="topList"></div><button class="btn" id="topJoin"></button><div class="say oops" id="topMsg" role="status"></div><button class="btn" data-to="title">Back</button>`);
  screen('ask', `<h2 class="t" id="askTitle"></h2><div class="say" id="askText"></div><button class="btn danger" id="askYes"></button><button class="btn" id="askNo">No, Go Back</button>`);
  $('signedit').after(Object.assign(document.createElement('div'), { id: 'award', className: '', innerHTML: '<img alt=""><div><b></b><span></span></div>' })); $('award').setAttribute('role', 'status');

  // ---------- moving around ----------
  const enter = { worlds: drawWorlds, me: drawMe, top: drawTop, badges: drawBadges };
  let at = 'title';
  function go(id) {
    if (id === 'privacy') $('privBack').onclick = (from => () => go(from))(at);
    at = id; document.querySelectorAll('.oops').forEach(o => say(o.id, '')); document.querySelectorAll('.screen input[type=password]').forEach(i => i.value = '');
    if (enter[id]) enter[id](); show(id); $(id).scrollTop = 0; if (id === 'title') refreshTitle();
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-to]'); if (b) { snd('click'); go(b.dataset.to); } });
  document.addEventListener('keydown', e => { if (e.code !== 'Escape' || state !== 'title') return; const b = $(at) && $(at).querySelector(':scope > button[data-to]:last-of-type, #askNo, #privBack, #badgesBack'); if (b) b.click(); else if (at === 'newworld') go('worlds'); });
  function say(id, text, good) { const el = $(id); el.textContent = text || ''; el.classList.toggle('good', !!good); }
  // Runs a job from a button or form: shows that it's busy, and shows any problem in plain words.
  async function busy(btn, msg, fn) {
    if (btn.disabled) return; const was = btn.textContent; btn.disabled = true; btn.textContent = 'One moment...'; say(msg, '');
    try { await fn(); } catch (e) { say(msg, ZaksAccount.friendly(e).message); } finally { btn.disabled = false; if (btn.textContent === 'One moment...') btn.textContent = was; }
  }
  function onForm(id, msg, fn) { $(id).addEventListener('submit', e => { e.preventDefault(); busy($(id).querySelector('button'), msg, fn); }); }
  function ask(title, text, yes) {
    const from = at; $('askTitle').textContent = title; $('askText').textContent = text; $('askYes').textContent = yes; at = 'ask'; show('ask');
    return new Promise(ok => { const end = v => { at = from; show(from); ok(v); }; $('askYes').onclick = () => end(true); $('askNo').onclick = () => end(false); });
  }

  // ---------- who is playing ----------
  let switching = Promise.resolve(), later = false;
  function follow() {
    if (state !== 'title') { later = true; return; } // never swap worlds in the middle of a game
    later = false; const who = ZaksAccount.user ? ZaksAccount.user.uid : 'guest';
    switching = switching.catch(() => { }).then(async () => { await Worlds.use(who); await Progress.use(who); refreshTitle(); });
    switching.then(catchUp);
  }
  async function catchUp() {
    if (!ZaksAccount.online) return;
    try { await Worlds.refresh(); } catch (e) { console.warn('Could not look at the account:', e.code || e.message); }
    Progress.sync().catch(() => { }); refreshTitle(); if (at === 'worlds') drawWorlds();
  }
  async function refreshTitle() {
    const w = await Worlds.last(), b = $('bContinue'), u = ZaksAccount.user;
    b.style.display = w ? '' : 'none'; if (w) { b.textContent = 'Continue: ' + w.name; b.onclick = () => playWorld(w.slot, 'title'); }
    $('bAccount').hidden = !ZaksAccount.enabled; $('bAccount').textContent = u ? 'Player: ' + u.name : 'Log In / Sign Up';
  }

  // ---------- My Worlds ----------
  const WHERE = { device: ['Saved on this device', 'wait'], waiting: ['On this device. Your account will catch up.', 'wait'], account: ['Saved in your account', ''], two: ['Played on two devices. Tap to choose.', 'two'] };
  function drawWorlds() {
    const all = Worlds.list(), box = $('worldList'); box.innerHTML = '';
    for (const w of all.filter(x => !x.empty)) {
      const d = document.createElement('div'); d.className = 'world';
      d.innerHTML = `<img class="pic" alt=""><div class="what"><b></b><span></span><br><i class="${WHERE[w.where][1]}">${WHERE[w.where][0]}</i></div><button class="mini go">Play</button><button class="mini more" aria-label="More">...</button>`;
      const pic = d.querySelector('.pic'); if (/^data:image\/jpeg;base64,/.test(w.thumb)) pic.src = w.thumb; else pic.src = blockIcon(1);
      d.querySelector('b').textContent = w.name; d.querySelector('.what span').textContent = `${w.mode === 'creative' ? 'Creative' : 'Survival'}, day ${(w.days || 0) + 1}, played ${played(w.playMs)}, ${ago(w.savedAt)}`;
      d.querySelector('.go').onclick = () => playWorld(w.slot, 'worlds'); d.querySelector('.more').onclick = () => w.two ? playWorld(w.slot, 'worlds') : openMenu(w.slot); box.append(d);
    }
    if (!box.children.length) box.innerHTML = '<div class="say" style="margin:10px auto">No worlds yet. Make your first one!</div>';
    if (ZaksAccount.enabled && !ZaksAccount.user) { const n = document.createElement('div'); n.className = 'say'; n.style.margin = '4px auto'; n.innerHTML = 'Want to play your worlds on any device? <button class="link" data-to="signup">Make a free account</button>'; box.append(n); }
    const full = !Worlds.freeSlot(); $('bNew').disabled = full; $('bNew').textContent = full ? 'Five Worlds is the Most' : 'Create New World'; $('bVisit').style.display = ZaksAccount.enabled ? '' : 'none';
    if (Store.broken) say('worldsMsg', 'This browser won\'t save on this device. ' + (ZaksAccount.user ? 'Your worlds are still saved in your account.' : 'Log in, or try a different browser.'));
  }
  async function playWorld(slot, from) {
    audio(); snd('click'); const w = Worlds.list().find(x => x.slot === slot); if (!w || w.empty) return;
    if (w.two) { if (!ZaksAccount.online || !Worlds.versions(slot).account) { go('worlds'); say('worldsMsg', 'This world was also played on another device. Connect to the internet to choose which one to keep.'); return; } openTwo(slot); return; }
    if (w.download) { show('loading'); $('loadtitle').textContent = 'Getting your world'; $('loadsub').textContent = 'From your account'; $('bar').style.width = '20%'; }
    try { const d = await Worlds.open(slot); startWorld(d.seed, d); }
    catch (e) { go(from === 'title' ? 'worlds' : from); say('worldsMsg', ZaksAccount.friendly(e).message); }
  }
  $('bPlay').onclick = async () => { audio(); startTitleMusic(); snd('click'); await switching; if (Worlds.list().every(w => w.empty)) newWorld(); else go('worlds'); catchUp(); };
  function newWorld() { at = 'newworld'; show('newworld'); $('seedIn').value = $('nameIn').value = ''; refreshNewMode(); }
  $('bNew').onclick = () => { snd('click'); newWorld(); };
  $('bNewBack').onclick = () => go(Worlds.list().every(w => w.empty) ? 'title' : 'worlds');
  $('bCreate').onclick = () => { try { Worlds.create($('nameIn').value, newMode); startWorld(seedFromText($('seedIn').value), null, newMode); } catch (e) { go('worlds'); say('worldsMsg', ZaksAccount.friendly(e).message); } };
  for (const id of ['nameIn', 'seedIn']) $(id).addEventListener('keydown', e => { if (e.key === 'Enter') $('bCreate').click(); });
  $('bVisit').onclick = () => { snd('click'); go('visit'); $('visitCode').value = ''; };
  onForm('visitForm', 'visitMsg', async () => { const d = await Worlds.visit($('visitCode').value); startWorld(d.seed, d); setTimeout(() => toast('A copy of your friend\'s world. Badges and quests don\'t count here.'), 1500); });

  // ---------- one world: name, sharing, deleting ----------
  let menuSlot = null;
  function openMenu(slot) {
    snd('click'); menuSlot = slot; go('worldmenu'); const w = Worlds.list().find(x => x.slot === slot);
    $('wmTitle').textContent = w.name; $('wmName').value = w.name; const on = !!ZaksAccount.user, code = w.share;
    $('wmShareText').textContent = !on ? (ZaksAccount.enabled ? 'Log in to share this world with a friend.' : '') : code ? 'Friends can visit a copy with this code. If you change your world, press Update to share the new version.' : 'Get a code so a friend can visit a copy of this world. The writing on signs is left out. Only give it to people you know!';
    $('wmCode').hidden = !code; $('wmCode').textContent = code ? code.slice(0, 4) + '-' + code.slice(4) : '';
    $('wmShare').style.display = on ? '' : 'none'; $('wmShare').textContent = code ? 'Update Shared Copy' : 'Share With a Friend'; $('wmUnshare').style.display = code ? '' : 'none';
  }
  onForm('wmForm', 'wmMsg', async () => { await Worlds.rename(menuSlot, $('wmName').value); openMenu(menuSlot); say('wmMsg', 'Name saved!', true); });
  $('wmShare').onclick = () => busy($('wmShare'), 'wmMsg', async () => { await Worlds.share(menuSlot); openMenu(menuSlot); say('wmMsg', 'Ready to visit!', true); });
  $('wmUnshare').onclick = () => busy($('wmUnshare'), 'wmMsg', async () => { await Worlds.unshare(menuSlot); openMenu(menuSlot); say('wmMsg', 'That code doesn\'t work anymore.', true); });
  $('wmDelete').onclick = async () => {
    const w = Worlds.list().find(x => x.slot === menuSlot);
    if (await ask('Delete "' + w.name + '"?', 'It will be gone forever' + (ZaksAccount.user ? ', on all your devices.' : '.'), 'Yes, Delete It')) busy($('wmDelete'), 'wmMsg', async () => { await Worlds.remove(menuSlot); go('worlds'); });
  };

  // ---------- two versions ----------
  function openTwo(slot) {
    const v = Worlds.versions(slot); go('two'); $('twoPair').innerHTML = '';
    for (const [which, title, label] of [['device', 'On this device', 'Keep This Device\'s'], ['account', 'In your account', 'Keep My Account\'s']]) {
      const x = v[which], d = document.createElement('div'); d.className = 'side';
      d.innerHTML = `<div style="font-size:24px">${title}</div><img alt=""><div>Day ${(x.days || 0) + 1}, played ${played(x.playMs)}<br>Saved ${esc(ago(x.savedAt))}</div><button class="btn"></button>`;
      if (/^data:image\/jpeg;base64,/.test(x.thumb)) d.querySelector('img').src = x.thumb; else d.querySelector('img').src = blockIcon(1);
      const b = d.querySelector('button'); b.textContent = label;
      b.onclick = async () => { if (await ask('Are you sure?', 'The other version will be gone forever.', 'Yes, ' + label)) busy(b, 'twoMsg', async () => { await Worlds.choose(slot, which); go('worlds'); }); };
      $('twoPair').append(d);
    }
    $('twoBoth').style.display = v.room ? '' : 'none'; $('twoBoth').onclick = () => busy($('twoBoth'), 'twoMsg', async () => { await Worlds.choose(slot, 'both'); go('worlds'); });
  }

  // ---------- logging in ----------
  $('bAccount').onclick = () => { audio(); snd('click'); go(ZaksAccount.user ? 'me' : 'login'); };
  let afterCode = () => { };
  function showCode(code, then) {
    afterCode = then; if (!code) { then(); return; }
    go('code'); $('codeText').textContent = code; $('codeCopy').textContent = 'Copy';
  }
  $('codeDone').onclick = () => { $('codeText').textContent = ''; afterCode(); };
  $('codeCopy').onclick = async () => { try { await navigator.clipboard.writeText($('codeText').textContent); $('codeCopy').textContent = 'Copied!'; } catch (e) { $('codeCopy').textContent = 'Write it down!'; } };
  $('codePic').onclick = () => {
    const c = document.createElement('canvas'); c.width = 900; c.height = 420; const g = c.getContext('2d'); g.fillStyle = '#3b2a1c'; g.fillRect(0, 0, 900, 420); g.strokeStyle = '#ffffa0'; g.lineWidth = 8; g.strokeRect(14, 14, 872, 392);
    g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '54px VT323, monospace'; g.fillText('Zak\'s Games secret code', 450, 92); g.font = '40px VT323, monospace'; g.fillText('Player name: ' + ZaksAccount.user.name, 450, 160);
    g.fillStyle = '#ffffa0'; g.font = '78px VT323, monospace'; g.fillText($('codeText').textContent, 450, 260); g.fillStyle = '#fff'; g.font = '34px VT323, monospace'; g.fillText('Keep this safe. Don\'t share it!', 450, 350); savePicture(c, 'zaksgames-secret-code.png');
  };
  const askedKey = () => 'asked:cubeworks:' + ZaksAccount.user.uid;
  async function welcome() { // after logging in or signing up
    await switching; const n = await Worlds.guestCount(), g = await Store.get('progress:guest'), earned = g && (g.badges.length || g.quests.length);
    if (!n && !earned) { go('title'); return; }
    go('bring'); $('bringText').textContent = n ? 'There ' + (n === 1 ? 'is 1 world' : 'are ' + n + ' worlds') + ' on this device from before you logged in. Do you want to move ' + (n === 1 ? 'it' : 'them') + ' into your account, with the badges you earned?' : 'You earned badges on this device before you logged in. Do you want to add them to your account?';
  }
  $('bringYes').onclick = () => busy($('bringYes'), 'bringMsg', async () => { try { await Worlds.refresh(); } catch (e) { } const left = await Worlds.bring(); await Progress.bring(); Progress.sync().catch(() => { }); go('worlds'); if (left) say('worldsMsg', plural(left, 'world') + ' didn\'t fit, because five is the most. Log out to see ' + (left === 1 ? 'it' : 'them') + '.'); });
  $('bringNo').onclick = () => { try { localStorage.setItem(askedKey(), '1'); } catch (e) { } go('title'); };
  onForm('loginForm', 'loginMsg', async () => { await ZaksAccount.logIn($('liName').value, $('liPass').value); await welcome(); });
  onForm('signupForm', 'signupMsg', async () => {
    if ($('suPass').value !== $('suPass2').value) throw Object.assign(new Error('The two passwords don\'t match. Type them again.'), { friendly: true });
    showCode(await ZaksAccount.signUp($('suName').value, $('suPass').value), welcome);
  });
  onForm('forgotForm', 'forgotMsg', async () => { const code = await ZaksAccount.recover($('foName').value, $('foCode').value, $('foPass').value); $('foCode').value = ''; showCode(code, welcome); });

  // ---------- my account ----------
  let who = null;
  async function drawMe() {
    if (!ZaksAccount.user) { go('login'); return; } $('meName').textContent = 'Hi, ' + ZaksAccount.user.name + '!'; $('meExplorer').textContent = who ? explorerName(who) : '...';
    try { who = await ZaksAccount.player(); $('meExplorer').textContent = explorerName(who); } catch (e) { say('meMsg', ZaksAccount.friendly(e).message); }
  }
  $('meRoll').onclick = () => busy($('meRoll'), 'meMsg', async () => { const p = ZaksAccount.roll(); await ZaksAccount.setPlayer(p); who = p; $('meExplorer').textContent = explorerName(p); Progress.sync().catch(() => { }); });
  $('meOut').onclick = () => busy($('meOut'), 'meMsg', async () => {
    await Worlds.pushAll(); await Progress.sync().catch(() => { });
    if (Worlds.list().some(w => w.where === 'waiting' || w.where === 'two') && !await ask('Log out now?', 'Some worlds aren\'t in your account yet. They will stay on this device and wait for you to log in again.', 'Yes, Log Out')) return;
    await ZaksAccount.logOut(); who = null; await switching; go('title');
  });
  let secretJob = null;
  function secret(title, text, label, wantNew, job) { go('secret'); $('seTitle').textContent = title; $('seText').textContent = text; $('seGo').textContent = label; $('seUser').value = ZaksAccount.user.name; $('seNewBox').style.display = wantNew ? '' : 'none'; $('seNew').required = wantNew; $('seGo').classList.toggle('danger', !wantNew && /Delete/.test(label)); secretJob = job; }
  onForm('secretForm', 'secretMsg', () => secretJob($('sePass').value, $('seNew').value));
  $('mePass').onclick = () => secret('Change Password', 'You will get a new secret code too.', 'Change Password', true, async (a, b) => showCode(await ZaksAccount.changePassword(a, b), () => go('me')));
  $('meCode').onclick = () => secret('Get a New Secret Code', 'Your old code will stop working.', 'Get My New Code', false, async a => showCode(await ZaksAccount.newCode(a), () => go('me')));
  $('meDelete').onclick = () => secret('Delete Your Account?', 'This deletes your player name and everything saved in all of Zak\'s Games: your worlds, your badges and anything you shared. It can\'t be undone.', 'Delete Everything', false, async a => {
    const uid = ZaksAccount.user.uid; await ZaksAccount.remove(a); who = null; await switching;
    for (const s of Object.keys(await Store.metas(uid))) await Store.drop(uid, s); await Store.set('progress:' + uid, null); go('title'); $('savedMsg').textContent = 'Your account is deleted.';
  });

  // ---------- badges and quests ----------
  function drawBadges() {
    const n = Progress.stars(), r = Progress.rank(), got = Progress.data.badges;
    $('rankName').textContent = 'Rank: ' + r.name; $('starCount').textContent = plural(n, 'star'); $('rankBar').style.width = (r.to ? (n - r.from) / (r.to - r.from) * 100 : 100) + '%'; $('rankNext').textContent = r.next ? plural(r.to - n, 'more star') + ' to become a ' + r.next : 'That\'s the highest rank there is!';
    $('questList').innerHTML = Progress.quests().map(q => `<div class="quest${q.done ? ' done' : ''}"><img alt="" src="${blockIcon(q.gift[0])}"><span>${esc(q.text)}<br><em>Gift: ${q.gift[1]} ${esc(nameOf(q.gift[0]))}, +5 stars</em></span><em>${q.done ? 'Done!' : q.have + ' / ' + q.need}</em></div>`).join('');
    $('badgeCount').textContent = `Badges: ${got.length} of ${Progress.BADGES.length}`;
    $('badgeGrid').innerHTML = Progress.BADGES.map(b => { const have = got.includes(b[0]), c = Math.floor(Progress.data.counts[b[4]] || 0); return `<div class="bdg${have ? ' got' : ''}"><img alt="" src="${Progress.picture(b)}"><div><b>${esc(b[1])}</b>${esc(b[2])}${!have && b[5] > 1 ? ` (${Math.min(c, b[5])}/${b[5]})` : ''}</div></div>`; }).join('');
  }
  $('bBadges').onclick = () => { audio(); snd('click'); go('badges'); $('badgesBack').onclick = () => go('title'); };
  $('bPauseBadges').onclick = () => { snd('click'); drawBadges(); show('badges'); $('badges').scrollTop = 0; $('badgesBack').onclick = () => show('pause'); };
  const awards = []; let showing = false;
  Progress.onAward = (title, text, pic) => { awards.push([title, text, pic]); nextAward(); };
  function nextAward() {
    if (showing || !awards.length) return; if (state !== 'playing') { setTimeout(nextAward, 600); return; } showing = true; const [title, text, pic] = awards.shift(), a = $('award');
    a.querySelector('img').src = pic; a.querySelector('b').textContent = title; a.querySelector('span').textContent = text; a.classList.add('in'); snd('orb');
    setTimeout(() => { a.classList.remove('in'); setTimeout(() => { showing = false; nextAward(); }, 450); }, 3200);
  }

  // ---------- Top Explorers ----------
  $('bTop').onclick = () => { audio(); snd('click'); go('top'); };
  async function drawTop() {
    const u = ZaksAccount.user, on = Progress.data.board, list = $('topList'); list.innerHTML = '';
    $('topJoin').style.display = u ? '' : 'none'; $('topJoin').textContent = on ? 'Leave the Board' : 'Join the Board';
    if (!u) { $('topText').innerHTML = ZaksAccount.enabled ? 'Log in to see the Top Explorers. <button class="link" data-to="login">Log in</button>' : 'Top Explorers is coming soon!'; return; }
    $('topText').textContent = 'Earn stars from badges and daily quests. ' + (on ? 'You\'re on the board!' : 'You\'re not on the board. If you join, other players see your explorer name and your stars.');
    try {
      const all = await Progress.top(); if (at !== 'top') return; list.innerHTML = '';
      all.forEach((p, i) => { const d = document.createElement('div'); d.className = 'top' + (p.id === u.uid ? ' me' : ''); d.innerHTML = `<em style="font-style:normal;width:34px">${i + 1}</em><span></span><b>${Math.floor(+p.stars) || 0} stars</b>`; d.querySelector('span').textContent = explorerName(p) + (p.id === u.uid ? ' (you)' : ''); list.append(d); });
      if (!all.length) list.innerHTML = '<div class="say" style="margin:0 auto">Nobody is on the board yet. Be the first!</div>';
    } catch (e) { say('topMsg', ZaksAccount.friendly(e).message); }
  }
  $('topJoin').onclick = () => busy($('topJoin'), 'topMsg', async () => { await Progress.setBoard(!Progress.data.board); await drawTop(); });

  // ---------- photos ----------
  async function savePicture(c, name) {
    const blob = await new Promise(ok => c.toBlob(ok, 'image/png')), file = new File([blob], name, { type: 'image/png' });
    if (isTouch && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  }
  window.takePhoto = () => { const c = snapshot(); snd('click'); savePicture(c, 'cubeworks-day-' + (stats.days + 1) + '.png'); if (state === 'playing') toast('Photo saved!'); else $('pauseSaved').textContent = 'Photo saved!'; };
  $('bPhoto').onclick = () => takePhoto();

  // ---------- saving by itself ----------
  const NOTES = { saving: ['Saving...', 0], saved: ['Saved to your account', 2500], device: ['Saved on this device. Your account will catch up.', 4000], two: ['Also played on another device. Save and exit to choose which one to keep.', 0, 1], big: ['This world is too big for your account. It is still saved on this device.', 8000, 1], full: ['This device is out of space, so your world isn\'t being saved!', 0, 1] };
  let noteT = null;
  Worlds.status = kind => {
    if (Worlds.owner === 'guest' && kind !== 'full') return; const [text, ms, bad] = NOTES[kind], el = $('saveNote'); el.textContent = text; el.classList.toggle('bad', !!bad); el.style.opacity = 1; clearTimeout(noteT); if (ms) noteT = setTimeout(() => el.style.opacity = 0, ms);
    $('pauseSaved').textContent = kind === 'saving' ? '' : text; if (at === 'worlds' && state === 'title' && $('worlds').style.display === 'flex') drawWorlds();
  };
  setInterval(() => { if (state === 'playing' || state === 'inventory') saveWorld(); }, 30000);
  const leaving = () => { if (state !== 'title' && state !== 'loading') saveWorld(true); Progress.keep(); Worlds.pushAll(); };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') leaving(); }); window.addEventListener('pagehide', leaving);
  async function leaveWorld(to, message) {
    const saved = saveWorld(true); state = 'title'; awards.length = 0; $('award').classList.remove('in'); $('hud').style.display = 'none'; touchUI(false); $('pauseSaved').textContent = ''; at = to; show(to);
    const ok = await saved; Worlds.close(); if (message) $('savedMsg').textContent = ok ? message : 'Oh no! This world could not be saved on this device.';
    Worlds.pushAll(); Progress.keep(); if (Worlds.owner !== 'guest') Progress.sync().catch(() => { }); if (later) follow(); refreshTitle();
  }
  $('bQuit').onclick = () => leaveWorld('title', 'World saved.');
  $('bExit').onclick = () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); at = 'bye'; show('bye'); };
  $('bByeBack').onclick = () => go('title');

  // ---------- starting ----------
  ZaksAccount.onChange(follow);
  (async () => {
    await Worlds.moveOldWorld(); const u = ZaksAccount.user;
    // tidy up after accounts that were deleted from another game
    try { for (const uid of JSON.parse(localStorage.getItem('zaksgames_gone') || '[]')) { for (const s of Object.keys(await Store.metas(uid))) await Store.drop(uid, s); await Store.set('progress:' + uid, null); } localStorage.removeItem('zaksgames_gone'); } catch (e) { console.warn(e); }
    switching = (async () => { await Worlds.use(u ? u.uid : 'guest'); await Progress.use(u ? u.uid : 'guest'); })(); await switching; await refreshTitle();
    if (navigator.storage && navigator.storage.persist && u) navigator.storage.persist().catch(() => { });
    if (u && state === 'title' && at === 'title' && !localStorage.getItem(askedKey())) welcome(); // logged in from another game, with worlds from before still here
    if (u) ZaksAccount.start().then(catchUp, () => { }); // guests never contact the account service unless they ask to
    window.addEventListener('online', () => { if (ZaksAccount.user) ZaksAccount.start().then(catchUp, () => { }); });
  })();
})();
