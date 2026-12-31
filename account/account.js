// One player login for all of Zak's Games.
// Players only pick a player name and a password. We never ask for an email or a real name.
//
// How it works
// - Firebase needs an email, so "ZakTheGreat" becomes zakthegreat@players.zaksgames.com. No mail is ever sent there.
// - The password is scrambled on this device first (see stretch), so the real one never leaves it.
// - The secret code locks a copy of that scrambled password. Forgot your password? The code opens it, then you pick a new one.
'use strict';
const ZaksAccount = (() => {
  const EMAIL_END = '@players.zaksgames.com', LAST = 'zaksgames_player';
  const here = document.currentScript ? new URL('.', document.currentScript.src).href : '/account/';
  const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const emulator = local && new URLSearchParams(location.search).has('emulator'); // for testing on your own computer
  const config = emulator ? { apiKey: 'demo', projectId: 'demo-zaksgames' } : window.ZAKS_FIREBASE;
  const enabled = !!(config && config.apiKey && window.crypto && crypto.subtle && window.isSecureContext);
  const fail = message => Object.assign(new Error(message), { friendly: true });

  let F = null, auth = null, db = null, user = null, listeners = [], quiet = false;
  try { user = enabled ? JSON.parse(localStorage.getItem(LAST)) : null; } catch (e) { } // who was playing last time, so it works offline too

  // ---------- secrets ----------
  const text = s => new TextEncoder().encode(s);
  const to64 = b => btoa(String.fromCharCode(...new Uint8Array(b)));
  const from64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  async function derive(secret, salt, rounds) {
    const key = await crypto.subtle.importKey('raw', text(secret), 'PBKDF2', false, ['deriveBits']);
    return crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: text(salt), iterations: rounds }, key, 256);
  }
  const stretch = async (id, password) => to64(await derive(password.normalize('NFKC'), 'zaksgames:password:' + id, 310000));
  const ABC = 'ABCDEFGHJKMNPQRSTVWXYZ23456789'; // no letters or numbers that look alike
  function randomCode(n) {
    let out = ''; while (out.length < n) for (const b of crypto.getRandomValues(new Uint8Array(n))) if (b < 240 && out.length < n) out += ABC[b % 30];
    return out;
  }
  const tidyCode = c => c.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const prettyCode = c => c.match(/.{1,4}/g).join('-');
  async function codeKey(id, code) { return crypto.subtle.importKey('raw', await derive(tidyCode(code), 'zaksgames:code:' + id, 100000), 'AES-GCM', false, ['encrypt', 'decrypt']); }
  async function lock(id, code, secret) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    return { iv: to64(iv), box: to64(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await codeKey(id, code), text(secret))) };
  }

  // ---------- checking what players type ----------
  const idOf = name => name.trim().toLowerCase();
  function checkName(name) {
    if (!/^[a-z0-9_]{3,16}$/.test(idOf(name))) throw fail('Player names are 3 to 16 letters and numbers, with no spaces.');
  }
  function checkPassword(name, password) {
    if (password.length < 8) throw fail('Make your password at least 8 letters or numbers long.');
    const p = password.toLowerCase();
    if (p.includes(idOf(name)) || /^(.)\1+$/.test(p) || /^(password|12345678|qwerty|abcdefgh|minecraft|cubeworks|zaksgames)/.test(p)) throw fail('That password is too easy to guess. Try three words, like "purple boat soup".');
  }
  function friendly(e) {
    if (e.friendly) return e;
    const c = String(e.code || '');
    if (/email-already-in-use/.test(c)) return fail('That player name is taken. Try another one!');
    if (/invalid-credential|wrong-password|user-not-found|invalid-login/.test(c)) return fail('That player name and password don\'t match. Try again!');
    if (/too-many-requests|quota|resource-exhausted/.test(c)) return fail('Too many tries. Wait a few minutes and try again.');
    if (/network|unavailable|deadline/.test(c) || /failed to fetch|load failed|networkerror/i.test(e.message || '') || !navigator.onLine) return fail('Can\'t reach the internet right now. You can still play, and try again later.');
    console.error(e);
    return fail('Something went wrong. Please try again in a minute.');
  }
  const guard = fn => async (...a) => { try { await start(); return await fn(...a); } catch (e) { throw friendly(e); } };

  // ---------- connecting ----------
  let starting = null;
  function start() {
    if (!enabled) return Promise.reject(fail('Logging in isn\'t switched on yet.'));
    return starting || (starting = (async () => {
      if (!window.ZaksFirebase) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = here + 'firebase.min.js'; s.onload = ok; s.onerror = () => { s.remove(); no(Object.assign(new Error('offline'), { code: 'network' })); }; document.head.append(s); });
      F = window.ZaksFirebase;
      const app = F.initializeApp(config);
      auth = F.initializeAuth(app, { persistence: [F.indexedDBLocalPersistence, F.browserLocalPersistence] });
      db = F.getFirestore(app);
      if (emulator) { F.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); F.connectFirestoreEmulator(db, '127.0.0.1', 8080); }
      await new Promise(ok => F.onAuthStateChanged(auth, u => { setUser(u); ok(); }));
    })().catch(e => { starting = null; throw e; }));
  }
  function setUser(u) {
    if (quiet) return;
    const next = u ? { uid: u.uid, name: u.email.replace(EMAIL_END, '') } : null;
    const changed = (user && user.uid) !== (next && next.uid); user = next;
    try { next ? localStorage.setItem(LAST, JSON.stringify(next)) : localStorage.removeItem(LAST); } catch (e) { }
    if (changed) listeners.forEach(f => f(user));
  }
  // Changes are only announced once everything is finished, so games never see a half-made account.
  async function quietly(fn) { quiet = true; try { return await fn(); } finally { quiet = false; setUser(auth.currentUser); } }

  const online = () => !!(auth && auth.currentUser);
  const playerRef = uid => F.doc(db, 'players', uid), recoveryRef = id => F.doc(db, 'recovery', id);
  async function saveCode(id, secret) { const code = randomCode(16); await F.setDoc(recoveryRef(id), await lock(id, code, secret)); return prettyCode(code); }
  async function unlock(password) {
    const u = auth.currentUser; if (!u) throw fail('Please log in first.');
    const id = u.email.replace(EMAIL_END, ''), secret = await stretch(id, password);
    try { await F.reauthenticateWithCredential(u, F.EmailAuthProvider.credential(u.email, secret)); }
    catch (e) { throw /invalid-credential|wrong-password/.test(e.code || '') ? fail('That\'s not your password. Try again!') : e; }
    return { u, id, secret };
  }

  // ---------- what games can use ----------
  const signUp = guard(async (name, password) => {
    checkName(name); checkPassword(name, password);
    const id = idOf(name), secret = await stretch(id, password);
    return quietly(async () => {
      await F.createUserWithEmailAndPassword(auth, id + EMAIL_END, secret);
      await player();
      try { return await saveCode(id, secret); } catch (e) { console.error(e); return null; } // the account works, and a code can be made later
    });
  });
  const logIn = guard(async (name, password) => { checkName(name); const id = idOf(name), secret = await stretch(id, password); await quietly(() => F.signInWithEmailAndPassword(auth, id + EMAIL_END, secret)); });
  const logOut = guard(() => quietly(() => F.signOut(auth)));
  const recover = guard(async (name, code, password) => {
    checkName(name); checkPassword(name, password);
    const id = idOf(name), wrong = () => fail('That player name and secret code don\'t match. Check each letter!');
    if (tidyCode(code).length !== 16) throw fail('Secret codes have 16 letters and numbers.');
    const snap = await F.getDoc(recoveryRef(id)); if (!snap.exists()) throw wrong();
    let old; try { old = new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: from64(snap.data().iv) }, await codeKey(id, code), from64(snap.data().box))); } catch (e) { throw wrong(); }
    const secret = await stretch(id, password);
    return quietly(async () => {
      const { user: u } = await F.signInWithEmailAndPassword(auth, id + EMAIL_END, old);
      await F.updatePassword(u, secret);
      try { return await saveCode(id, secret); } catch (e) { console.error(e); return null; }
    });
  });
  const changePassword = guard(async (password, next) => {
    const { u, id } = await unlock(password); checkPassword(id, next);
    const secret = await stretch(id, next); await F.updatePassword(u, secret);
    try { return await saveCode(id, secret); } catch (e) { console.error(e); return null; }
  });
  const newCode = guard(async password => { const { id, secret } = await unlock(password); return saveCode(id, secret); });

  // The explorer name other players can see. It is made of three numbers that pick words from a list,
  // so nobody can type a real name or a rude word into it.
  const roll = () => { const [a, c, n] = crypto.getRandomValues(new Uint32Array(3)); return { a: a % 32, c: c % 32, n: n % 99 + 1 }; };
  async function player() {
    const ref = playerRef(auth.currentUser.uid), snap = await F.getDoc(ref);
    if (snap.exists()) return snap.data();
    const p = roll(); await F.setDoc(ref, { ...p, createdAt: F.serverTimestamp() }); return p;
  }

  // Deleting an account must delete everything. A new game that saves data adds its own clean-up here.
  const SMALL = ['lavasurvival', 'stormchaser']; // games that use save.js
  const cleaners = [cleanCubeworks, uid => wipe(SMALL.map(g => F.doc(db, 'games/' + g + '/players/' + uid)))];
  async function wipe(refs) { for (let i = 0; i < refs.length; i += 200) { const b = F.writeBatch(db); refs.slice(i, i + 200).forEach(r => b.delete(r)); await b.commit(); } }
  async function cleanCubeworks(uid) {
    const base = 'games/cubeworks/players/' + uid, worlds = await F.getDocs(F.collection(db, base + '/worlds'));
    for (const w of worlds.docs) {
      const refs = [];
      for (let i = 0; i < 4; i++) { refs.push(F.doc(db, w.ref.path + '/parts/' + i)); if (w.data().share) refs.push(F.doc(db, 'games/cubeworks/shares/' + w.data().share + '/parts/' + i)); }
      if (w.data().share) refs.push(F.doc(db, 'games/cubeworks/shares/' + w.data().share));
      await wipe([...refs, w.ref]);
    }
    await wipe([F.doc(db, 'games/cubeworks/board/' + uid), F.doc(db, base)]);
  }
  // Clears what this browser kept for a deleted account. Cubeworks keeps its worlds in its own place, so it tidies up next time it opens.
  function forget(uid) {
    try {
      for (const k of Object.keys(localStorage)) if (k.endsWith(':' + uid)) localStorage.removeItem(k);
      localStorage.setItem('zaksgames_gone', JSON.stringify([...JSON.parse(localStorage.getItem('zaksgames_gone') || '[]'), uid]));
    } catch (e) { }
  }
  const remove = guard(async password => {
    const { u, id } = await unlock(password);
    for (const clean of cleaners) await clean(u.uid);
    await wipe([playerRef(u.uid), recoveryRef(id)]);
    const uid = u.uid; await quietly(() => F.deleteUser(u)); forget(uid);
  });

  return {
    enabled, start: guard(async () => user), signUp, logIn, logOut, recover, changePassword, newCode, remove, randomCode, friendly,
    player: guard(player),
    setPlayer: guard(async p => { const u = auth.currentUser; await F.setDoc(playerRef(u.uid), { a: p.a, c: p.c, n: p.n, createdAt: (await player()).createdAt || F.serverTimestamp() }); }), roll,
    onChange: f => listeners.push(f),
    get user() { return user; },         // { uid, name } or null. Remembered while offline.
    get online() { return online(); },   // logged in and connected
    get db() { return db; }, get F() { return F; }
  };
})();
