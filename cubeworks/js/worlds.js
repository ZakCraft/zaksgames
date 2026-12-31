// The player's five worlds: saved on this device first, then copied to their account.
//
// Every world remembers "baseRev", the number of the account copy it grew from. When it is sent, the account copy
// must still have that number. If it doesn't, the world was also played on another device, and the player chooses.
'use strict';
const Worlds = (() => {
  const SLOTS = ['1', '2', '3', '4', '5'], PART = 900000, MAX_PARTS = 4, GAP = 90000;
  const TWO = new Error('two versions');
  const nope = message => Object.assign(new Error(message), { friendly: true });
  const newId = () => { const b = crypto.getRandomValues(new Uint8Array(9)); return btoa(String.fromCharCode(...b)).replace(/[+/]/g, '0'); };

  let owner = 'guest', mine = {}, cloud = null; // cloud: what the account has (null = not looked yet)
  let cur = null, curJson = null;                // the world being played
  let chain = Promise.resolve(), timer = null, timerAt = 0, lastPush = 0, onStatus = () => { };

  const A = () => ZaksAccount;
  const online = () => A().online && A().user && A().user.uid === owner;
  const ref = (slot, part) => A().F.doc(A().db, `games/cubeworks/players/${owner}/worlds/${slot}` + (part === undefined ? '' : '/parts/' + part));
  const shareRef = (code, part) => A().F.doc(A().db, 'games/cubeworks/shares/' + code + (part === undefined ? '' : '/parts/' + part));
  const one = fn => (chain = chain.catch(() => { }).then(fn)); // one cloud job at a time

  // ---------- whose worlds ----------
  async function use(who) { clearTimeout(timer); timer = null; owner = who; cur = null; curJson = null; cloud = null; mine = await Store.metas(owner); }

  // Before accounts, the game kept one world in localStorage. Bring it over once, and leave the old copy alone.
  async function moveOldWorld() {
    try {
      const old = localStorage.getItem('cubeworks12_world_v3');
      if (!old || localStorage.getItem('cubeworks12_moved')) return;
      const d = JSON.parse(old), guest = await Store.metas('guest'), slot = SLOTS.find(s => !guest[s]); if (!slot) return;
      await Store.put(factsOf(d, { owner: 'guest', slot, wid: newId(), name: 'My World', baseRev: 0, dirty: true, seq: 1, share: '', savedAt: Date.now(), thumb: '' }), old);
      if (!Store.broken) localStorage.setItem('cubeworks12_moved', '1');
    } catch (e) { console.error(e); }
  }
  const factsOf = (d, m) => Object.assign(m, { mode: d.mode === 'creative' ? 'creative' : 'survival', seed: d.seed, days: (d.stats && d.stats.days) || 0, goals: (d.goals || []).length, won: !!d.won, playMs: Math.round((d.stats && d.stats.playMs) || 0) });

  // ---------- the list ----------
  // Looks at the account and works out which copy of each world is newest.
  const refresh = () => one(async () => {
    if (!online()) { cloud = null; return; }
    const who = owner, snap = await A().F.getDocs(A().F.collection(A().db, `games/cubeworks/players/${owner}/worlds`));
    if (who !== owner) return;
    cloud = {}; snap.forEach(d => cloud[d.id] = d.data());
    for (const slot of SLOTS) {
      const m = mine[slot], c = cloud[slot]; if (!m || (cur && cur.slot === slot)) continue;
      m.two = false;
      if (!c) { if (!m.dirty && m.baseRev > 0) { delete mine[slot]; await Store.drop(owner, slot); } } // deleted on another device
      else if (c.wid !== m.wid && m.over !== c.wid) {
        if (!m.dirty && m.baseRev > 0) { delete mine[slot]; await Store.drop(owner, slot); }
        else { const to = freeSlot(); if (to) await move(slot, to); else m.two = true; } // a different world took this place
      } else if (c.rev !== m.baseRev && m.dirty && !(m.tried && m.tried === c.pid)) m.two = true;
    }
    pushAll();
  });
  const freeSlot = () => SLOTS.find(s => !mine[s] && !(cloud && cloud[s]));
  async function move(from, to) {
    const json = await Store.data(owner, from), m = mine[from];
    mine[to] = Object.assign({}, m, { slot: to, wid: newId(), baseRev: 0, dirty: true, two: false, tried: null, over: null, share: '', key: undefined });
    await Store.put(mine[to], json); delete mine[from]; await Store.drop(owner, from);
  }
  function list() {
    return SLOTS.map(slot => {
      const m = mine[slot], c = cloud && cloud[slot];
      if (!m && !c) return { slot, empty: true };
      const newer = c && (!m || (!m.dirty && c.rev > m.baseRev)), f = newer ? c : m;
      return {
        slot, name: f.name, mode: f.mode, days: f.days, playMs: f.playMs, won: f.won, thumb: f.thumb, share: (c || m).share || '',
        savedAt: newer ? c.savedAt.toMillis() : m.savedAt, two: !!(m && m.two), download: !!newer,
        where: m && m.two ? 'two' : newer ? 'account' : owner === 'guest' ? 'device' : m.dirty ? 'waiting' : 'account'
      };
    });
  }

  // ---------- opening and saving ----------
  async function download(slot) {
    if (!online()) throw nope('Connect to the internet to get this world from your account.');
    const F = A().F;
    for (let go = 0; go < 3; go++) {
      const snap = await F.getDoc(ref(slot)); if (!snap.exists()) throw nope('That world is gone from your account.');
      const c = snap.data(), parts = await Promise.all([...Array(c.parts).keys()].map(i => F.getDoc(ref(slot, i))));
      if (parts.some(p => !p.exists() || p.data().rev !== c.rev)) continue; // it was being saved just now, so look again
      const json = await Store.unpack(join(parts), c.zip); JSON.parse(json);
      const m = { owner, slot, wid: c.wid, name: c.name, mode: c.mode, seed: c.seed, days: c.days, goals: c.goals, won: c.won, playMs: c.playMs, thumb: c.thumb, savedAt: c.savedAt.toMillis(), share: c.share, baseRev: c.rev, dirty: false, two: false, seq: 1 };
      await Store.put(m, json); mine[slot] = m; if (cloud) cloud[slot] = c; return;
    }
    throw nope('That world is being saved on another device. Try again in a minute.');
  }
  function join(snaps) { const all = snaps.map(s => s.data().d.toUint8Array()), out = new Uint8Array(all.reduce((n, b) => n + b.length, 0)); let at = 0; for (const b of all) { out.set(b, at); at += b.length; } return out; }
  async function ready(slot) { const v = list().find(w => w.slot === slot); if (v.download) await download(slot); return mine[slot]; }
  async function open(slot) {
    await ready(slot); const m = mine[slot], json = await Store.data(owner, slot);
    if (!json) throw nope('Oh no, that world won\'t open on this device.');
    const d = JSON.parse(json); cur = m; curJson = json; Store.set('last:' + owner, slot).catch(() => { }); return d;
  }
  function create(name, mode, more) {
    const slot = freeSlot(); if (!slot) throw nope('You already have five worlds. Delete one to make room.');
    cur = mine[slot] = Object.assign({ owner, slot, wid: newId(), name: tidyName(name), mode, seed: 0, days: 0, goals: 0, won: false, playMs: 0, thumb: '', savedAt: Date.now(), share: '', baseRev: 0, dirty: true, seq: 0 }, more);
    curJson = null; Store.set('last:' + owner, slot).catch(() => { }); return cur;
  }
  const tidyName = n => (n || '').replace(/\s+/g, ' ').trim().slice(0, 24) || 'New World';
  // Called by the game. The device copy is written straight away; the account copy follows within a minute or two.
  function save(data, thumb) {
    if (!cur) return Promise.resolve(false);
    const m = cur, json = JSON.stringify(data); if (thumb) m.thumb = thumb;
    if (json === curJson) return Promise.resolve(true);
    curJson = json; factsOf(data, m); m.savedAt = Date.now(); m.dirty = true; m.seq++;
    pushSoon();
    return Store.put(m, json).then(() => { if (!online()) onStatus('device'); return !Store.broken; }, e => { console.error(e); onStatus('full'); return false; });
  }
  function close() { cur = null; curJson = null; }

  // ---------- sending to the account ----------
  function pushSoon(gap = GAP) {
    if (owner === 'guest') return;
    const at = Math.max(Date.now() + 1500, lastPush + gap); if (timer && timerAt <= at) return;
    clearTimeout(timer); timerAt = at; timer = setTimeout(pushAll, at - Date.now());
  }
  function pushAll() { clearTimeout(timer); timer = null; return Promise.all(SLOTS.filter(s => mine[s] && mine[s].dirty && !mine[s].two).map(s => one(() => push(s)))); }
  async function push(slot) {
    const m = mine[slot]; if (!m || !m.dirty || m.two || m.owner !== owner) return;
    if (!online()) { onStatus('device'); return; }
    const F = A().F, seq = m.seq, json = m === cur && curJson ? curJson : await Store.data(owner, slot); if (!json) return;
    onStatus('saving'); lastPush = Date.now();
    try {
      const { bytes, zip } = await Store.pack(json), parts = Math.ceil(bytes.length / PART);
      if (parts > MAX_PARTS) { onStatus('big'); return; }
      const before = m.tried, pid = newId(); let rev, share;
      m.tried = pid; await Store.put(m);
      await F.runTransaction(A().db, async t => {
        const snap = await t.get(ref(slot)), c = snap.exists() ? snap.data() : null;
        const ours = c && c.wid === m.wid && before && c.pid === before; // an earlier try did arrive, but we never heard back
        if (c && !ours && !(c.rev === m.baseRev && (c.wid === m.wid || c.wid === m.over))) throw TWO;
        rev = c ? c.rev + 1 : 1; share = c ? c.share : '';
        t.set(ref(slot), { wid: m.wid, name: m.name, mode: m.mode, seed: m.seed, days: m.days, goals: m.goals, won: m.won, playMs: m.playMs, thumb: m.thumb || '', size: bytes.length, parts, zip, rev, pid, share, savedAt: F.serverTimestamp() });
        for (let i = 0; i < parts; i++) t.set(ref(slot, i), { d: F.Bytes.fromUint8Array(bytes.slice(i * PART, (i + 1) * PART)), rev });
        for (let i = parts; c && i < c.parts; i++) t.delete(ref(slot, i));
      });
      m.baseRev = rev; m.share = share; m.over = null; m.tried = null; if (m.seq === seq) m.dirty = false;
      await Store.put(m);
      if (cloud) cloud[slot] = { ...cloudFacts(m), rev, pid, parts, zip, share, savedAt: { toMillis: () => m.savedAt } };
      onStatus('saved'); if (m.dirty) pushSoon();
    } catch (e) {
      if (e === TWO || e.message === TWO.message) { m.two = true; await Store.put(m); onStatus('two'); return; }
      console.warn('Not sent to the account yet:', e.code || e.message); onStatus('device'); pushSoon(2 * GAP);
    }
  }
  const cloudFacts = m => ({ wid: m.wid, name: m.name, mode: m.mode, seed: m.seed, days: m.days, goals: m.goals, won: m.won, playMs: m.playMs, thumb: m.thumb });

  // ---------- two versions of one world ----------
  function versions(slot) { const m = mine[slot], c = cloud && cloud[slot]; return { device: { days: m.days, playMs: m.playMs, savedAt: m.savedAt, thumb: m.thumb }, account: c && { days: c.days, playMs: c.playMs, savedAt: c.savedAt.toMillis(), thumb: c.thumb }, room: !!freeSlot() }; }
  async function choose(slot, which) {
    const m = mine[slot];
    if (which === 'both') { const to = freeSlot(); await move(slot, to); mine[to].name = tidyName(m.name.slice(0, 20) + ' (2)'); await Store.put(mine[to]); }
    if (which === 'device') { const c = cloud[slot]; m.baseRev = c.rev; m.over = c.wid; m.two = false; m.dirty = true; await Store.put(m); }
    else await download(slot);
    pushAll();
  }

  // ---------- looking after worlds ----------
  async function rename(slot, name) { const m = await ready(slot); m.name = tidyName(name); m.dirty = true; m.seq++; await Store.put(m); pushSoon(3000); }
  async function remove(slot) {
    const m = mine[slot], c = cloud && cloud[slot];
    if (owner !== 'guest' && (c || (m && m.baseRev > 0))) {
      if (!online()) throw nope('This world is saved in your account, so you need the internet to delete it.');
      await one(async () => {
        const F = A().F, snap = await F.getDoc(ref(slot)), b = F.writeBatch(A().db);
        if (snap.exists()) {
          const code = snap.data().share;
          for (let i = 0; i < MAX_PARTS; i++) { b.delete(ref(slot, i)); if (code) b.delete(shareRef(code, i)); }
          if (code) b.delete(shareRef(code)); b.delete(ref(slot)); await b.commit();
        }
      });
    }
    delete mine[slot]; if (cloud) delete cloud[slot]; await Store.drop(owner, slot);
  }
  // Moves worlds made before logging in into the player's account. Returns how many didn't fit.
  async function bring() {
    const guest = await Store.metas('guest'); let left = 0;
    for (const s of SLOTS) {
      const g = guest[s]; if (!g) continue;
      const to = freeSlot(); if (!to) { left++; continue; }
      const json = await Store.data('guest', s);
      const m = Object.assign({}, g, { owner, slot: to, baseRev: 0, dirty: true, two: false, share: '', key: undefined });
      await Store.put(m, json); mine[to] = m; await Store.drop('guest', s);
    }
    pushAll(); return left;
  }
  const guestCount = async () => Object.keys(await Store.metas('guest')).length;
  async function last() { const s = await Store.get('last:' + owner); const l = list(); return l.find(w => w.slot === s && !w.empty) || l.filter(w => !w.empty).sort((a, b) => b.savedAt - a.savedAt)[0] || null; }

  // ---------- sharing a world with a friend ----------
  async function share(slot) {
    if (!online()) throw nope('Log in and connect to the internet to share a world.');
    await ready(slot); await one(() => push(slot)); const m = mine[slot];
    if (m.dirty) throw nope('This world isn\'t in your account yet. Try again in a minute.');
    const F = A().F, copy = cleanSave(JSON.parse(await Store.data(owner, slot)));
    const { bytes, zip } = await Store.pack(JSON.stringify(copy)), parts = Math.ceil(bytes.length / PART);
    if (parts > MAX_PARTS) throw nope('This world is too big to share.');
    const code = m.share || A().randomCode(8);
    await one(() => changeShare(m, code, t => {
      t.set(shareRef(code), { uid: owner, slot, mode: m.mode, parts, zip, at: F.serverTimestamp() });
      for (let i = 0; i < MAX_PARTS; i++) i < parts ? t.set(shareRef(code, i), { d: F.Bytes.fromUint8Array(bytes.slice(i * PART, (i + 1) * PART)) }) : t.delete(shareRef(code, i));
    }));
    return code;
  }
  function unshare(slot) { const m = mine[slot], code = m.share; return one(() => changeShare(m, '', t => { for (let i = 0; i < MAX_PARTS; i++) t.delete(shareRef(code, i)); t.delete(shareRef(code)); })); }
  // Only the code changes here, not the world, so the world keeps its number.
  async function changeShare(m, code, also) {
    await A().F.runTransaction(A().db, async t => {
      const c = (await t.get(ref(m.slot))).data(); if (!c || c.rev !== m.baseRev || c.wid !== m.wid) throw nope('This world was just played on another device. Open My Worlds again.');
      t.set(ref(m.slot), { ...c, share: code }); also(t);
    });
    m.share = code; await Store.put(m); if (cloud && cloud[m.slot]) cloud[m.slot].share = code;
  }
  async function visit(code) {
    code = code.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (code.length !== 8) throw nope('World codes have 8 letters and numbers.');
    if (!freeSlot()) throw nope('You already have five worlds. Delete one to make room.');
    await A().start(); const F = A().F, snap = await F.getDoc(shareRef(code)); if (!snap.exists()) throw nope('No world has that code. Check each letter!');
    const s = snap.data(), parts = await Promise.all([...Array(Math.min(MAX_PARTS, s.parts)).keys()].map(i => F.getDoc(shareRef(code, i))));
    let d; try { d = cleanSave(JSON.parse(await Store.unpack(join(parts), s.zip))); } catch (e) { console.error(e); throw nope('That world won\'t open. Ask your friend to share it again.'); }
    d.visited = 1; const m = create('Friend\'s World', d.mode); factsOf(d, m); curJson = JSON.stringify(d); m.seq++; await Store.put(m, curJson); pushSoon(); return d;
  }

  // Makes a safe copy of a world that came from someone else: only numbers and things the game knows.
  // Writing on signs is left out, so nobody can send a message this way.
  function cleanSave(o) {
    const num = (v, lo, hi, or = 0) => typeof v === 'number' && isFinite(v) ? Math.min(hi, Math.max(lo, v)) : or;
    const int = (v, lo, hi, or) => Math.round(num(v, lo, hi, or)), arr = (v, most) => Array.isArray(v) ? v.slice(0, most) : [];
    const FAR = 5e5, xyz = p => [num(arr(p, 3)[0], -FAR, FAR), num(arr(p, 3)[1], 0, H + 60, 80), num(arr(p, 3)[2], -FAR, FAR)];
    const isKey = k => typeof k === 'string' && /^[A-Za-z]?-?\d{1,8}(,-?\d{1,8}){1,2}$/.test(k);
    const real = id => Number.isInteger(id) && id > 0 && !!(id < 100 ? BL[id] : ITEMS[id]);
    const thing = s => s && real(s.id) ? Object.assign({ id: s.id, n: int(s.n, 1, 64, 1) }, typeof s.d === 'number' ? { d: num(s.d, 0, 5000) } : {}) : null;
    const box = (v, n) => { const a = arr(v, n).map(thing); while (a.length < n) a.push(null); return a; };
    const roles = [...ROLES, 'mayor'], role = r => roles.includes(r) ? r : 'farmer', st = o.st || {}, stat = o.stats || {};
    const e = {};
    for (const k of Object.keys(o.e || {}).slice(0, 60000)) {
      if (!isFinite(+k)) continue; const a = arr(o.e[k], CVOL * 2), out = [];
      for (let i = 0; i + 1 < a.length; i += 2) { const at = a[i], v = a[i + 1]; if (Number.isInteger(at) && at >= 0 && at < CVOL && Number.isInteger(v) && v >= 0 && v < 65536 && (!(v & 255) || BL[v & 255])) out.push(at, v); }
      e[+k] = out;
    }
    const life = arr(o.life, 200).filter(l => Array.isArray(l) && isKey(l[0]) && l[1]).map(([k, L]) => [k, {
      pop: int(L.pop, 0, 64, 2), kids: arr(L.kids, 64).map(c => [num(arr(c, 2)[0], 0, 1000), role(arr(c, 2)[1])]),
      extra: arr(L.extra, 40).filter(s => s && (s.type === 'house' || s.type === 'hall')).map(s => ({ type: s.type, w: int(s.w, 3, 15, 5), d: int(s.d, 3, 15, 5), r: int(s.r, 0, 3), x: int(s.x, -FAR, FAR), y: int(s.y, 1, H - 20, 64), z: int(s.z, -FAR, FAR), seed: int(s.seed, 0, 1e9), role: role(s.role), done: s.done !== false })),
      city: L.city ? 1 : 0, cityStage: int(L.cityStage, 0, 20), cityDone: L.cityDone ? 1 : 0, jobs: [], jobKind: L.jobKind === 'city' ? 'city' : 'house', birthT: num(L.birthT, 0, 200, 60)
    }]);
    return {
      seed: int(o.seed, 0, 2147483647, 1), e, p: xyz(o.p), yaw: num(o.yaw, -1e4, 1e4), pitch: num(o.pitch, -1.57, 1.57), t: num(o.t, 0, 1, 0.03),
      inv: box(o.inv, 40), slot: int(o.slot, 0, 8), fly: !!o.fly && o.mode === 'creative', sp: xyz(o.sp), mode: o.mode === 'creative' ? 'creative' : 'survival', difficulty: o.difficulty === 'peaceful' ? 'peaceful' : 'normal',
      st: { hp: num(st.hp, 1, 20, 20), food: num(st.food, 0, 20, 20), sat: num(st.sat, 0, 20, 5) }, ver: 5,
      box: arr(o.box, 5000).filter(b => Array.isArray(b) && isKey(b[0])).map(b => [b[0], box(b[1], 27)]), crops: arr(o.crops, 20000).filter(isKey), circ: arr(o.circ, 50000).filter(isKey),
      goals: arr(o.goals, 40).filter(g => GOALS.some(q => q[0] === g)), vaults: arr(o.vaults, 500).filter(isKey), hearts: arr(o.hearts, 500).filter(isKey), thrones: arr(o.thrones, 500).filter(isKey), won: !!o.won,
      signs: [], life, weather: [['clear', 'rain', 'storm'].includes(arr(o.weather, 2)[0]) ? o.weather[0] : 'clear', num(arr(o.weather, 2)[1], 0, 900, 300)],
      pets: arr(o.pets, 40).filter(p => Array.isArray(p) && Object.hasOwn(MOBS, p[0]) && FAVE[p[0]]).map(p => [p[0], ...xyz(p.slice(1, 4)), p[4] ? 1 : 0, p[5] ? 1 : 0]),
      veh: arr(o.veh, 60).filter(v => Array.isArray(v) && (v[0] === 'boat' || v[0] === 'cart')).map(v => [v[0], ...xyz(v.slice(1, 4)), num(v[4], -1e4, 1e4)]),
      drops: arr(o.drops, 200).filter(d => Array.isArray(d) && real(d[0])).map(d => [d[0], int(d[1], 1, 64, 1), ...xyz(d.slice(2, 5)), typeof d[5] === 'number' ? num(d[5], 0, 5000) : null]),
      stats: { kills: int(stat.kills, 0, 1e6), days: int(stat.days, 0, 1e6), bosses: int(stat.bosses, 0, 1e4), towns: [], playMs: 0 }
    };
  }

  window.addEventListener('online', () => { if (online()) pushAll(); });
  return {
    use, moveOldWorld, refresh, list, open, create, save, close, pushSoon, pushAll, rename, remove, bring, guestCount, last, share, unshare, visit, versions, choose, cleanSave, freeSlot,
    set status(f) { onStatus = f; }, get current() { return cur; }, get owner() { return owner; }, get idle() { return chain; }
  };
})();
