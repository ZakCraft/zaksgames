// Badges, daily quests, stars and explorer names. Works for guests too, and follows the player's account once they log in.
'use strict';
const WHO_A = ['Brave', 'Mossy', 'Sunny', 'Speedy', 'Clever', 'Snowy', 'Lucky', 'Mighty', 'Sleepy', 'Golden', 'Stormy', 'Bouncy', 'Quiet', 'Curious', 'Cosmic', 'Rusty', 'Jolly', 'Hidden', 'Glowing', 'Frosty', 'Sandy', 'Daring', 'Gentle', 'Wandering', 'Crystal', 'Thunder', 'Copper', 'Silver', 'Merry', 'Nimble', 'Ancient', 'Starry'];
const WHO_C = ['Puffbird', 'Woolback', 'Mossback', 'Lamplighter', 'Miner', 'Builder', 'Digger', 'Sailor', 'Farmer', 'Smith', 'Knight', 'Explorer', 'Fox', 'Owl', 'Badger', 'Otter', 'Turtle', 'Falcon', 'Bear', 'Rabbit', 'Beetle', 'Dragon', 'Wizard', 'Captain', 'Pickaxe', 'Lantern', 'Compass', 'Pebble', 'Comet', 'Acorn', 'Boulder', 'Mapmaker'];
const explorerName = p => p ? `${WHO_A[p.a] || 'Brave'} ${WHO_C[p.c] || 'Explorer'} ${p.n}` : 'Explorer';

const Progress = (() => {
  // [id, name, how to get it, picture (block or item), counter, how many]. Badges with no counter come from the Journal.
  const BADGES = [
    ['wood', 'First Log', 'Punch a tree to get a Log', 6], ['table', 'Workshop', 'Make a Crafting Table', 31], ['stonepick', 'Stone Age', 'Make a Stone Pickaxe', 111],
    ['night', 'Up All Night', 'Make it to a new day', 29, 'day', 1], ['town', 'New Neighbors', 'Find a town of the Hearthfolk', 45], ['pet', 'Best Friend', 'Tame a pet', 109, 'pet', 1],
    ['iron', 'Iron Age', 'Smelt an Iron Ingot', 102], ['rider', 'All Aboard', 'Ride a Boat or a Rail Cart', 135, 'ride', 1], ['fish10', 'Gone Fishing', 'Catch 10 fish', 141, 'fish', 10],
    ['farm50', 'Green Thumb', 'Harvest 50 Wheat', 108, 'wheat', 50], ['kill50', 'Night Guard', 'Defeat 50 monsters', 124, 'kill', 50], ['mine1000', 'Deep Digger', 'Dig 1,000 blocks', 3, 'mine', 1000],
    ['place1000', 'Master Builder', 'Place 1,000 blocks', 11, 'place', 1000], ['days10', 'Settler', 'Make it to 10 new days', 44, 'day', 10], ['towns5', 'World Traveler', 'Find 5 towns', 153, 'town', 5],
    ['walk10k', 'Long Walk', 'Walk 10,000 blocks', 130, 'walk', 10000], ['glimmer', 'Shiny!', 'Find a Glimmer gem', 131], ['compass', 'This Way', 'Trade a Lamplighter for a Vault Compass', 134],
    ['city', 'City Founder', 'Help a town grow into a city', 18, 'city', 1], ['depths', 'Into the Depths', 'Visit the Crystal Depths', 137, 'depths', 1], ['megaboom', 'Stand Back!', 'Set off a MEGA BOOM', 'mega', 'megaboom', 1],
    ['vault', 'Knock Knock', 'Find a Gloom Vault', 70], ['warden', 'Gloom Breaker', 'Defeat the Gloomwarden', 134], ['dawn', 'Heart of Dawn', 'Claim the Heart of Dawn', 72], ['queen', 'Shard Royalty', 'Defeat the Shardqueen', 152]
  ];
  const picture = b => blockIcon(b[3] === 'mega' ? MEGA_BOOM : b[3]);
  const RANKS = [[0, 'Newcomer'], [20, 'Digger'], [60, 'Builder'], [120, 'Adventurer'], [200, 'Knight'], [300, 'Hero'], [450, 'Legend']];
  // One quest from each row every day. [what to do, counter, how many, gift]
  const QUESTS = [
    [['Dig 60 blocks', 'mine', 60, [29, 12]], ['Place 50 blocks', 'place', 50, [11, 16]], ['Chop 12 Logs', 'log', 12, [103, 4]], ['Walk 800 blocks', 'walk', 800, [130, 3]]],
    [['Craft 8 things', 'craft', 8, [102, 2]], ['Cook or smelt 5 things', 'smelt', 5, [101, 8]], ['Harvest 10 Wheat', 'wheat', 10, [130, 4]], ['Eat 4 meals', 'eat', 4, [105, 4]]],
    [['Defeat 5 monsters', 'kill', 5, [131, 1]], ['Catch 3 fish', 'fish', 3, [102, 3]], ['Trade 2 times in a town', 'trade', 2, [131, 1]], ['Feed 3 animals', 'feed', 3, [109, 8]]]
  ];
  const COUNTERS = ['mine', 'place', 'log', 'walk', 'craft', 'smelt', 'wheat', 'eat', 'kill', 'fish', 'trade', 'feed', 'day', 'town', 'pet', 'ride', 'city', 'depths', 'megaboom'];

  const fresh = () => ({ badges: [], quests: [], counts: {}, board: false, boardNew: false, day: 0, today: {} });
  let owner = 'guest', p = fresh(), saveT = null, syncT = null, lastSync = 0, onAward = () => { }, chain = Promise.resolve();

  const dayNumber = () => { const d = new Date(); return (d.getFullYear() % 100) * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
  function checkDay() { const d = dayNumber(); if (p.day !== d) { p.day = d; p.today = {}; } return d; }
  function quests() {
    const d = checkDay();
    return QUESTS.map((row, i) => { const q = row[Math.floor(hash2(d, i, 1912) * row.length)], id = d * 10 + i; return { id, text: q[0], kind: q[1], need: q[2], gift: q[3], have: Math.min(q[2], Math.floor(p.today[q[1]] || 0)), done: p.quests.includes(id) }; });
  }
  const stars = () => p.badges.length * 10 + p.quests.length * 5;
  function rank(n = stars()) { let i = 0; while (RANKS[i + 1] && n >= RANKS[i + 1][0]) i++; return { name: RANKS[i][1], next: RANKS[i + 1] ? RANKS[i + 1][1] : null, from: RANKS[i][0], to: RANKS[i + 1] ? RANKS[i + 1][0] : null }; }

  // ---------- playing ----------
  function award(title, text, pic) { onAward(title, text, pic); }
  function rankUp(before) { const a = rank(before), b = rank(); if (a.name !== b.name) award('New rank: ' + b.name + '!', stars() + ' stars', blockIcon(131)); }
  function badge(id) {
    if (p.badges.includes(id) || worldVisited) return; const b = BADGES.find(x => x[0] === id); if (!b) return;
    const before = stars(); p.badges.push(id); award('Badge: ' + b[1], '+10 stars', picture(b)); rankUp(before); changed();
  }
  // The game calls this when the player does something worth counting.
  function track(kind, n = 1) {
    if (worldVisited || (mode !== 'survival' && kind !== 'place')) return;
    checkDay(); p.counts[kind] = (p.counts[kind] || 0) + n; p.today[kind] = (p.today[kind] || 0) + n;
    for (const b of BADGES) if (b[4] === kind && p.counts[kind] >= b[5]) badge(b[0]);
    for (const q of quests()) if (q.kind === kind && !q.done && p.today[kind] >= q.need) {
      const before = stars(); p.quests.push(q.id); award('Quest done: ' + q.text, '+5 stars and a gift: ' + q.gift[1] + ' ' + nameOf(q.gift[0]), blockIcon(q.gift[0])); rankUp(before);
      const left = addItem(q.gift[0], q.gift[1]); if (left) spawnDrop(q.gift[0], left, P.pos.x, P.pos.y + 1, P.pos.z);
    }
    changed();
  }

  // ---------- keeping it ----------
  function changed() { if (!saveT) saveT = setTimeout(keep, 2000); if (!syncT && owner !== 'guest') syncT = setTimeout(() => sync().catch(() => { }), Math.max(3000, lastSync + 120000 - Date.now())); }
  function keep() { clearTimeout(saveT); saveT = null; return Store.set('progress:' + owner, p).catch(e => console.error(e)); }
  async function use(who) { if (saveT) await keep(); clearTimeout(syncT); syncT = null; owner = who; p = Object.assign(fresh(), await Store.get('progress:' + who)); checkDay(); }
  const union = (a, b) => [...new Set([...a, ...(b || [])])];
  function mix(o) { // adds together progress from two places without counting anything twice
    p.badges = union(p.badges, o.badges).filter(id => BADGES.some(b => b[0] === id)); p.quests = union(p.quests, o.quests);
    for (const k of COUNTERS) if (o.counts && o.counts[k]) p.counts[k] = Math.max(p.counts[k] || 0, Math.floor(o.counts[k]));
  }
  // What a guest earned before making an account comes along.
  async function bring() { const g = await Store.get('progress:guest'); if (!g) return; mix(g); if (g.day === p.day) for (const k in g.today) p.today[k] = Math.max(p.today[k] || 0, g.today[k]); await keep(); await Store.set('progress:guest', fresh()); }
  function sync() {
    clearTimeout(syncT); syncT = null;
    return (chain = chain.catch(() => { }).then(async () => {
      if (!ZaksAccount.online || !ZaksAccount.user || ZaksAccount.user.uid !== owner) return;
      lastSync = Date.now(); const who = await ZaksAccount.player(), { F, db } = ZaksAccount, uid = owner;
      const mine = F.doc(db, 'games/cubeworks/players', uid), board = F.doc(db, 'games/cubeworks/board', uid);
      await F.runTransaction(db, async t => {
        const snap = await t.get(mine), c = snap.exists() ? snap.data() : null; if (uid !== owner) return;
        if (c) { mix(c); if (!p.boardNew) p.board = c.board; }
        // The rules allow three quests for each day since the account was made (plus two spare days).
        const age = who.createdAt ? Math.floor((Date.now() - who.createdAt.toMillis()) / 86400000) : 0, most = Math.min(4000, 3 * (Math.max(0, age) + 2));
        p.quests.sort((a, b) => a - b); if (p.quests.length > most) p.quests = p.quests.slice(-most);
        const counts = {}; for (const k of COUNTERS) if (p.counts[k]) counts[k] = Math.floor(p.counts[k]);
        t.set(mine, { badges: p.badges, quests: p.quests, counts, stars: stars(), board: p.board, at: F.serverTimestamp() });
        if (p.board) t.set(board, { a: who.a, c: who.c, n: who.n, stars: stars() }); else if (c && c.board) t.delete(board);
      });
      p.boardNew = false; boardAt = 0; await keep();
    }).catch(e => { console.warn('Badges not sent to the account yet:', e.code || e.message); throw e; }));
  }
  async function setBoard(on) { p.board = on; p.boardNew = true; await keep(); await sync(); }

  // ---------- Top Explorers ----------
  let boardAt = 0, boardList = [];
  async function top() {
    if (Date.now() - boardAt > 120000) {
      await ZaksAccount.start(); const { F, db } = ZaksAccount;
      const s = await F.getDocs(F.query(F.collection(db, 'games/cubeworks/board'), F.orderBy('stars', 'desc'), F.limit(20)));
      boardList = s.docs.map(d => ({ id: d.id, ...d.data() })); boardAt = Date.now();
    }
    return boardList;
  }
  return { BADGES, picture, use, bring, track, badge, quests, stars, rank, sync, keep, setBoard, top, fresh, set onAward(f) { onAward = f; }, get data() { return p; }, get owner() { return owner; } };
})();
const track = Progress.track;
