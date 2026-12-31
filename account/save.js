// Saves one small thing for each player, like best scores and badges. For games with big worlds, see /cubeworks/js/worlds.js.
//
// It is kept in this browser first, so games work without the internet, and copied to the player's account when they are logged in.
// Two copies are never swapped, they are mixed together, so nothing earned on another device is lost.
//
//   const book = ZaksSave({
//     game: 'lavasurvival',        its place in the database (add it to firestore.rules and to SMALL in account.js too)
//     key: 'lavaSurvival1',        its name in this browser
//     blank: () => ({ ... }),      what a new player starts with
//     mix: (a, b) => ({ ... }),    puts two saves together
//     worth: d => true or false,   is there anything in here worth keeping?
//     device: ['mute'],            settings that stay on this device
//     busy: () => true or false,   is someone in the middle of a game?
//     changed: () => { ... }       the save is different now, so draw the menu again
//   });
//   book.data is the save. Change it, then call book.keep().
'use strict';
function ZaksSave({ game, key, blank, mix, worth, device = [], busy = () => false, changed = () => { } }) {
  const A = ZaksAccount, WAIT = 4000, GAP = 30000, MOST = 400000;
  const data = blank(), copy = d => JSON.parse(JSON.stringify(d)), nameFor = who => who === 'guest' ? key : key + ':' + who;
  let owner = A.user ? A.user.uid : 'guest', timer = null, last = 0, chain = Promise.resolve();

  let waiting = owner !== 'guest'; // true until the account has answered that it has everything

  function read(who) { try { return Object.assign(blank(), JSON.parse(localStorage.getItem(nameFor(who)) || '{}')); } catch (e) { return blank(); } }
  function write(who, d) { try { localStorage.setItem(nameFor(who), JSON.stringify(d)); } catch (e) { } }
  // The game holds on to "data", so its insides are changed instead of making a new one.
  function fill(d) { const stay = {}; for (const k of device) if (data[k] !== undefined) stay[k] = data[k]; for (const k in data) delete data[k]; Object.assign(data, d, stay); }
  Object.assign(data, read(owner)); if (owner !== 'guest') { const g = read('guest'); for (const k of device) if (g[k] !== undefined) data[k] = g[k]; }

  function keep() { write(owner, data); if (owner !== 'guest') { const g = read('guest'); if (device.some(k => g[k] !== data[k])) { for (const k of device) g[k] = data[k]; write('guest', g); } waiting = true; soon(); } }
  function soon() { if (!timer) timer = setTimeout(() => sync().catch(() => { }), Math.max(WAIT, last + GAP - Date.now())); }

  // ---------- the account copy ----------
  function forAccount(d) { d = copy(d); for (const k of device) delete d[k]; let s = JSON.stringify(d); if (s.length > MOST && d.run) { delete d.run; s = JSON.stringify(d); } return s; } // a giant unfinished game stays on this device
  function sync() {
    clearTimeout(timer); timer = null;
    return chain = chain.catch(() => { }).then(async () => {
      if (!A.online || !A.user || A.user.uid !== owner) return;
      last = Date.now(); const who = owner, { F, db } = A, ref = F.doc(db, 'games/' + game + '/players/' + who); let got = null, sent;
      try {
        await F.runTransaction(db, async t => {
          const s = await t.get(ref); got = s.exists() ? JSON.parse(s.data().save) : null;
          sent = forAccount(got ? mix(copy(data), got) : data); if (!got || sent !== s.data().save) t.set(ref, { save: sent, at: F.serverTimestamp() });
        });
      } catch (e) { waiting = true; console.warn('Not saved to the account yet:', e.code || e.message); if (!timer) timer = setTimeout(() => sync().catch(() => { }), 120000); throw e; }
      if (who !== owner) return;
      if (got) fill(mix(copy(data), got)); write(owner, data); waiting = forAccount(data) !== sent; if (waiting) soon(); changed();
    });
  }

  // ---------- who is playing ----------
  function follow() {
    const who = A.user ? A.user.uid : 'guest'; if (who === owner) return;
    if (busy()) { setTimeout(follow, 1000); return; } // never swap saves in the middle of a game
    write(owner, data); clearTimeout(timer); timer = null; owner = who; waiting = who !== 'guest'; fill(read(who)); changed(); if (who !== 'guest') sync().catch(() => { });
  }
  A.onChange(follow);
  const connect = () => { if (A.user) A.start().then(() => sync(), () => { }).catch(() => { }); }; // guests never contact the account service
  connect(); window.addEventListener('online', connect);
  window.addEventListener('pagehide', () => { if (waiting) sync().catch(() => { }); });

  // ---------- things earned before logging in ----------
  const guest = () => { if (owner === 'guest') return false; return worth(read('guest')); };
  return {
    data, keep, sync, guest,
    get ask() { try { return guest() && !localStorage.getItem('asked:' + nameFor(owner)); } catch (e) { return false; } },
    leave() { try { localStorage.setItem('asked:' + nameFor(owner), '1'); } catch (e) { } },
    bring() { fill(mix(copy(data), read('guest'))); const g = blank(); for (const k of device) g[k] = data[k]; write('guest', g); keep(); changed(); return sync(); },
    get waiting() { return waiting; }
  };
}
