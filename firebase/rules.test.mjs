// Checks the database rules against the Firebase emulator. See README.md for how to run it.
import { readFileSync } from 'node:fs';
import { after, before, beforeEach, test } from 'node:test';
import { assertFails as no, assertSucceeds as yes, initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { Bytes, collection, deleteDoc, doc, getDoc, getDocs, limit, orderBy, query, serverTimestamp, setDoc, Timestamp, updateDoc, writeBatch } from 'firebase/firestore';

let env; const CW = 'games/cubeworks', CODE = 'ABCD2345';
before(async () => { env = await initializeTestEnvironment({ projectId: 'demo-rules', firestore: { host: '127.0.0.1', port: 8080, rules: readFileSync(new URL('firestore.rules', import.meta.url), 'utf8') } }); });
after(() => env.cleanup());
beforeEach(async () => { await env.clearFirestore(); });
const as = name => env.authenticatedContext(name + '-id', { email: name + '@players.zaksgames.com' }).firestore(), guest = () => env.unauthenticatedContext().firestore();
const player = more => ({ a: 1, c: 2, n: 3, createdAt: serverTimestamp(), ...more });
const progress = more => ({ badges: ['wood'], quests: [2612310], counts: { mine: 5 }, stars: 15, board: false, at: serverTimestamp(), ...more });
const world = more => ({ wid: 'w', name: 'Castle', mode: 'survival', seed: 1, days: 0, goals: 0, won: false, playMs: 1, thumb: '', size: 3, parts: 1, zip: true, rev: 1, pid: 'p', share: '', savedAt: serverTimestamp(), ...more });
const mine = (db, who = 'zak') => doc(db, `${CW}/players/${who}-id`), slot = (db, s = '1', who = 'zak') => doc(db, `${CW}/players/${who}-id/worlds/${s}`), part = (db, i = '0', s = '1', who = 'zak') => doc(db, `${CW}/players/${who}-id/worlds/${s}/parts/${i}`);
const piece = (rev = 1, size = 3) => ({ d: Bytes.fromUint8Array(new Uint8Array(size)), rev });
const batch = (db, ...jobs) => { const b = writeBatch(db); jobs.forEach(([r, d]) => d ? b.set(r, d) : b.delete(r)); return b.commit(); };
const makeWorld = (db, more) => batch(db, [slot(db), world(more)], [part(db), piece()]);
const makeShare = async (db, more) => { const w = (await getDoc(slot(db))).data(); return batch(db, [slot(db), { ...w, share: CODE }], [doc(db, `${CW}/shares/${CODE}`), { uid: 'zak-id', slot: '1', mode: 'survival', parts: 1, zip: true, at: serverTimestamp(), ...more }], [doc(db, `${CW}/shares/${CODE}/parts/0`), { d: Bytes.fromUint8Array(new Uint8Array(3)) }]); };

test('players can only open their own details', async () => {
  const zak = as('zak'), zayd = as('zayd'); await yes(setDoc(doc(zak, 'players/zak-id'), player()));
  await yes(getDoc(doc(zak, 'players/zak-id'))); await no(getDoc(doc(zayd, 'players/zak-id'))); await no(getDoc(doc(guest(), 'players/zak-id'))); await no(getDocs(collection(zak, 'players')));
  await no(setDoc(doc(zayd, 'players/zak-id'), player())); await no(setDoc(doc(zayd, 'players/zayd-id'), player({ name: 'Real Name' }))); await no(setDoc(doc(zayd, 'players/zayd-id'), player({ n: 'hi' })));
  await no(setDoc(doc(zak, 'players/zak-id'), player({ createdAt: Timestamp.fromMillis(0) })));
});
test('secret code boxes can be opened by name but only changed by their owner', async () => {
  const box = { iv: 'x', box: 'y' }; await yes(setDoc(doc(as('zak'), 'recovery/zak'), box)); await yes(getDoc(doc(guest(), 'recovery/zak')));
  await no(getDocs(collection(guest(), 'recovery'))); await no(setDoc(doc(as('zayd'), 'recovery/zak'), box)); await no(deleteDoc(doc(as('zayd'), 'recovery/zak'))); await no(setDoc(doc(guest(), 'recovery/new'), box)); await no(setDoc(doc(as('zak'), 'recovery/zak'), { ...box, box: 'y'.repeat(500) }));
});
test('stars have to add up', async () => {
  const zak = as('zak'); await setDoc(doc(zak, 'players/zak-id'), player());
  await yes(setDoc(mine(zak), progress())); await no(setDoc(mine(zak), progress({ stars: 9999 }))); await no(setDoc(mine(zak), progress({ badges: ['wood', 'cheater'], stars: 25 }))); await no(setDoc(mine(zak), progress({ badges: ['wood', 'wood'], stars: 25 })));
  await no(setDoc(mine(zak), progress({ quests: [1, 2, 3, 4, 5, 6, 7], stars: 45 }))); await no(setDoc(mine(as('zayd')), progress())); await no(getDoc(mine(as('zayd'))));
});
test('Top Explorers only shows honest scores from players who joined', async () => {
  const zak = as('zak'), row = { a: 1, c: 2, n: 3, stars: 15 }, me = doc(zak, `${CW}/board/zak-id`), top = n => query(collection(zak, `${CW}/board`), orderBy('stars', 'desc'), limit(n));
  await setDoc(doc(zak, 'players/zak-id'), player()); await setDoc(mine(zak), progress()); await no(setDoc(me, row));
  await yes(batch(zak, [mine(zak), progress({ board: true })], [me, row])); await no(setDoc(me, { ...row, stars: 500 })); await no(setDoc(me, { ...row, n: 4 })); await no(setDoc(me, { ...row, name: 'rude' })); await no(setDoc(doc(as('zayd'), `${CW}/board/zak-id`), row));
  await yes(getDocs(top(20))); await no(getDocs(top(500))); await no(getDocs(collection(zak, `${CW}/board`))); await no(getDocs(query(collection(guest(), `${CW}/board`), limit(5)))); await yes(deleteDoc(me));
});
test('worlds are private, limited to five, and never skip a save', async () => {
  const zak = as('zak'), zayd = as('zayd'); await yes(makeWorld(zak)); await yes(getDocs(collection(zak, `${CW}/players/zak-id/worlds`)));
  await no(getDoc(slot(zayd))); await no(getDoc(part(zayd))); await no(getDocs(collection(zayd, `${CW}/players/zak-id/worlds`))); await no(setDoc(slot(zayd), world({ rev: 2 }))); await no(deleteDoc(slot(zayd))); await no(getDoc(slot(guest())));
  await no(setDoc(slot(zak, '6'), world())); await no(setDoc(slot(zak), world({ rev: 1 }))); await no(setDoc(slot(zak), world({ rev: 3 }))); await yes(batch(zak, [slot(zak), world({ rev: 2 })], [part(zak), piece(2)]));
  await no(setDoc(part(zak), piece(1))); await no(setDoc(part(zak, '4'), piece(2))); await no(setDoc(part(zak), piece(2, 900001))); await no(setDoc(slot(zak), world({ rev: 3, name: 'x'.repeat(25) }))); await no(setDoc(slot(zak), world({ rev: 3, extra: 1 })));
});
test('shared worlds need the code, and only the owner can change them', async () => {
  const zak = as('zak'), zayd = as('zayd'); await makeWorld(zak); await no(updateDoc(slot(zak), { share: CODE, name: 'New' }));
  await no(setDoc(doc(zak, `${CW}/shares/${CODE}`), { uid: 'zak-id', slot: '1', mode: 'survival', parts: 1, zip: true, at: serverTimestamp() })); // the world must point at it
  await no(makeShare(zak, { uid: 'zayd-id' })); await no(makeShare(zak, { note: 'hello' })); await yes(makeShare(zak));
  await yes(getDoc(doc(guest(), `${CW}/shares/${CODE}`))); await yes(getDoc(doc(zayd, `${CW}/shares/${CODE}/parts/0`))); await no(getDocs(collection(zayd, `${CW}/shares`)));
  await no(deleteDoc(doc(zayd, `${CW}/shares/${CODE}`))); await no(setDoc(doc(zayd, `${CW}/shares/${CODE}/parts/0`), { d: Bytes.fromUint8Array(new Uint8Array(3)) })); await no(deleteDoc(doc(zayd, `${CW}/shares/${CODE}/parts/0`)));
  const w = (await getDoc(slot(zak))).data(); await no(setDoc(slot(zak), { ...w, share: '' })); await no(deleteDoc(slot(zak))); // can't forget a shared copy and leave it behind
  await yes(batch(zak, [slot(zak), { ...w, rev: 2, savedAt: serverTimestamp() }], [part(zak), piece(2)])); // saving keeps the code
  await yes(batch(zak, [doc(zak, `${CW}/shares/${CODE}/parts/0`)], [doc(zak, `${CW}/shares/${CODE}/parts/1`)], [doc(zak, `${CW}/shares/${CODE}`)], [part(zak)], [slot(zak)]));
});
test('small games: one private save for each player', async () => {
  const zak = as('zak'), zayd = as('zayd'), at = (db, g = 'lavasurvival') => doc(db, `games/${g}/players/zak-id`), save = more => ({ save: '{}', at: serverTimestamp(), ...more });
  for (const g of ['lavasurvival', 'stormchaser']) { await yes(getDoc(at(zak, g))); await yes(setDoc(at(zak, g), save())); await yes(getDoc(at(zak, g))); await no(getDoc(at(zayd, g))); await no(getDoc(at(guest(), g))); await no(setDoc(at(zayd, g), save())); await no(deleteDoc(at(zayd, g))); await no(getDocs(collection(zak, `games/${g}/players`))); }
  await no(setDoc(at(zak), save({ name: 'x' }))); await no(setDoc(at(zak), save({ save: 5 }))); await no(setDoc(at(zak), save({ save: 'x'.repeat(400001) }))); await no(setDoc(at(zak, 'othergame'), save())); await no(setDoc(at(zak, 'cubeworks'), save())); await yes(deleteDoc(at(zak)));
});
test('everything else is closed', async () => { for (const p of ['anything/x', 'games/other', `${CW}/secret/x`]) { await no(getDoc(doc(as('zak'), p))); await no(setDoc(doc(as('zak'), p), { a: 1 })); } });
