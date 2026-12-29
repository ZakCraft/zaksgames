// The game itself: walking around, making toys, running the shop, and saving.
const $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const SAVE = 'toymaker1950', DAY = 170, CRATE = 8, UPCOST = 2500;
const fresh = () => ({ v: 1, shop: '', day: 1, money: 500, pop: 0, best: 0, seed: Math.floor(Math.random() * 1e9), shelf: [], crate: [], stats: {}, made: {}, own: [], tut: 0, n: 0, told: [], sound: true, radio: true, up: false, done: false, v2: true, base: { day: 1, y: 1950, m: 0, d: 2 }, hols: [], hsaid: null, fad: null, next: null, old: null, lastFad: null, jeff: null, helper: false, truck: false, wide: false, hist: [], trophies: 0, seenCat: false, v3: true, dec: 1950, decYear: 1950, far: 1950, fresh: 0, seen: [], show: null, showNext: null, fairJ: null, fairOn: null, fairY: 0, cups: [], factory: false, fac: { toy: null, done: 0, ran: 0 }, pile: [] });
let S = fresh();
const G = { phase: 'title', t: 0, time: 0, cust: [], queue: [], plan: [], today: null, touch: matchMedia('(pointer:coarse)').matches, freed: false, noLock: 0, hold: 0, walkers: 0, place: null, folk: [] };
const P = { x: -.7, y: 0, z: -2.9, yaw: 0, pitch: -.1, bob: 0, eye: 1.6, slide: null };
const upHere = () => P.y > 2, SALE = { shelf: 1, table: 1, window: 1, up: 1, big: 1 };
const forSale = () => World.slots.filter((s, i) => S.shelf[i] && SALE[s.kind]).length;

// ---------- picture ----------
const renderer = new THREE.WebGLRenderer({ canvas: $('view'), antialias: true, powerPreference: 'high-performance' });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.toneMapping = THREE.CustomToneMapping; renderer.toneMappingExposure = 1; renderer.autoClear = false;
const cam = new THREE.PerspectiveCamera(66, 1, .05, 70); cam.rotation.order = 'YXZ';
const env = makeEnv(renderer); scene.environment = env;
const handScene = new THREE.Scene(); handScene.environment = env; handScene.add(new THREE.HemisphereLight('#fff4e0', '#a07a5a', 1.3)); const hl = new THREE.DirectionalLight('#fff0d8', 1.6); hl.position.set(1, 2, 1.4); handScene.add(hl);
const handRoot = new THREE.Group(); handScene.add(handRoot);
let ratio = Math.min(devicePixelRatio || 1, G.touch ? 1.5 : 1.75);
const off = { x: 0, y: 0 }, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
function resize() { const w = innerWidth, h = innerHeight; renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 78 : 66; cam.updateProjectionMatrix(); }
addEventListener('resize', resize);
buildShop(); navInit(); resize(); setTime(.82); setSign(false);

// Your hands, in work gloves
const hands = [-1, 1].map(s => {
  const g = new THREE.Group(), k = new THREE.Group(), glove = shiny('#e2a94f', { roughness: .85 }), cuff = shiny('#c98a34', { roughness: .85 }), shirt = shiny('#f7f1e4', { roughness: .9 }), str = shiny('#2f74cf', { roughness: .9 });
  k.add(mesh(rboxG(.092, .105, .046, .02), glove, 0, 0, 0)); for (let i = 0; i < 4; i++) { k.add(mesh(capG(.0135, .035), glove, -.034 + i * .0225, .068, -.004, -.35), mesh(capG(.013, .026), glove, -.034 + i * .0225, .093, -.03, -1.25)); } k.add(mesh(capG(.016, .038), glove, -s * .056, .022, -.012, -.4, 0, s * .6), mesh(cylG(.045, .05, .045, 18), cuff, 0, -.07, 0), mesh(cylG(.046, .064, .34, 18), shirt, 0, -.26, 0)); for (let i = 0; i < 5; i++) k.add(mesh(cylG(.0495 + i * .0034, .0505 + i * .0034, .022, 18), str, 0, -.125 - i * .062, 0));
  g.add(bake(k)); handRoot.add(g); return g;
});
const carry = new THREE.Group(); handRoot.add(carry);
// Tools you hold at the bench
const TOOLS = { hammer: [mesh(cylG(.012, .014, .3, 10), toyMat('wood'), 0, .1, 0), mesh(rboxG(.05, .05, .13, .012), CHROME, 0, .25, 0)], screw: [mesh(capG(.02, .07), MOUTH, 0, .04, 0), mesh(cylG(.007, .007, .16, 8), CHROME, 0, .16, 0)], sew: [mesh(cylG(.003, .0045, .17, 6), CHROME, 0, .11, 0), mesh(torusG(.009, .002), CHROME, 0, .03, 0)], pump: [mesh(cylG(.035, .035, .16, 18), MOUTH, 0, .1, 0), mesh(rboxG(.12, .02, .025, .01), DARK, 0, .24, 0), mesh(cylG(.007, .007, .08, 8), CHROME, 0, .2, 0)], pour: [mesh(latheG([[.02, .02], [.045, .05], [.05, .15], [.056, .16]]), CHROME)], brush: [mesh(cylG(.008, .011, .17, 10), toyMat('wood'), 0, .07, 0), mesh(cylG(.012, .012, .03, 10), CHROME, 0, .165, 0)] };
const toolG = new THREE.Group(), toolM = {}; for (const k in TOOLS) { const g = new THREE.Group(); g.add(...TOOLS[k]); g.visible = false; toolM[k] = g; toolG.add(g); } const tip = mesh(ballG(.017, 12), toyMat('plastic', 'red'), 0, .197, 0); tip.scale.y = 1.7; toolM.brush.add(tip); handRoot.add(toolG);

// A yellow frame around what you're looking at, and an arrow for what to do next
const frameL = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: '#ffd84d' })); frameL.visible = false; scene.add(frameL);
const arrow = mesh(coneG(.13, .26, 4), new THREE.MeshBasicMaterial({ color: '#ffcf33' }), 0, 0, 0, Math.PI); arrow.castShadow = false; arrow.visible = false; scene.add(arrow);

// Little pictures of toys for lists
const thumbs = {}, thS = new THREE.Scene(), thC = new THREE.PerspectiveCamera(26, 1, .1, 10), thR = new THREE.WebGLRenderTarget(168, 168, { samples: 4 }); thS.environment = env; { const a = new THREE.DirectionalLight('#fff', 2.4); a.position.set(1, 2, 2); thS.add(a, new THREE.HemisphereLight('#fff', '#caa', 1.4)); }
function thumb(spec) {
  const k = JSON.stringify(spec); if (thumbs[k]) return thumbs[k];
  const t = buildToy(spec); t.rotation.y = .6; thS.add(t); const h = t.userData.h, z = new THREE.Box3().setFromObject(t).getSize(V3()).length() * 1.95; thC.position.set(0, h * .5 + z * .22, z); thC.lookAt(0, h * .5, 0);
  renderer.setRenderTarget(thR); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(thS, thC); const n = 168, b = new Uint8Array(n * n * 4); renderer.readRenderTargetPixels(thR, 0, 0, n, n, b); renderer.setRenderTarget(null); discard(t);
  const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), im = x.createImageData(n, n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const p = (j * n + i) * 4, q = ((n - 1 - j) * n + i) * 4, a = b[q + 3] / 255; for (let e = 0; e < 3; e++) im.data[p + e] = a ? Math.pow(Math.min(1, b[q + e] / 255 / a), 1 / 2.2) * 255 : 0; im.data[p + 3] = b[q + 3]; } x.putImageData(im, 0, 0); return thumbs[k] = c.toDataURL();
}

// ---------- saving ----------
// Toys that customers are holding go back on the shelf in the saved copy, so none get lost
function saveCopy() { const d = { ...S, shelf: S.shelf.slice(), crate: S.crate.slice() }; for (const c of G.cust) if (c.toy && !c.peek && c.st !== 'leave') { const i = c.from >= 0 && !d.shelf[c.from] ? c.from : d.shelf.findIndex((t, k) => !t && fits(c.toy, k)); i >= 0 ? d.shelf[i] = c.toy : d.crate.push(c.toy); } if (G.away) d.money += G.away.o.pay; if (FAIR.entry) d.crate.push(FAIR.entry); return d; }
function save() { try { localStorage.setItem(SAVE, JSON.stringify(saveCopy())); } catch (e) { } }
function load() { try { const d = JSON.parse(localStorage.getItem(SAVE)); return d && d.v === 1 ? d : null; } catch (e) { return null; } }

// ---------- toys on shelves ----------
const makeItem = (spec, name, q, price, bpId) => ({ id: ++S.n, spec: JSON.parse(JSON.stringify(spec)), key: toyKey(spec), name, q, price, bp: bpId || null });
const LONG = { car: 1, train: 1, duck: .85 };
function showSlot(i) {
  const s = World.slots[i], t = S.shelf[i]; if (s.g) { discard(s.g); s.g = null; } if (!s.tagM) { s.tagM = mesh(new THREE.PlaneGeometry(.2, .1), tagMat(25), s.tag.x, s.tag.y, s.tag.z, 0, s.tagRy, 0); s.tagM.castShadow = false; s.tagM.translateZ(.018); scene.add(s.tagM); }
  s.tagM.visible = !!t && s.kind !== 'fav'; if (!t) return; s.tagM.material = s.kind === 'play' ? tagTry : tagMat(t.price); s.tagM.scale.setScalar(s.kind === 'big' ? 1.25 : 1); s.g = buildToy(t.spec); s.g.position.copy(s.pos); s.g.rotation.y = s.ry + (LONG[t.spec.body] || 0) * (i % 2 ? 1 : -1); scene.add(s.g); if (s.kind === 'shelf' || s.kind === 'up') s.g.traverse(o => o.castShadow = false);
}
// Giant toys go on the round stands, and everything else goes on shelves
const fits = (t, i) => { const s = World.slots[i]; return SALE[s.kind] && (S.up || !s.lv) && (S.wide || !s.w) && (s.kind === 'big') === isBig(t.spec); };
const freeSlot = t => World.slots.findIndex((s, i) => !S.shelf[i] && !s.busy && fits(t, i));
const room = t => { const big = S.crate.some(c => isBig(c.spec)); return big || t && isBig(t.spec) && S.crate.length ? 0 : CRATE - S.crate.length; };
const stat = t => S.stats[t.key] || (S.stats[t.key] = { name: t.name, spec: t.spec, love: 0, ok: 0, nope: 0, sold: 0, bp: !!t.bp });
let carryWas = '';
function showCarry() { const t = S.crate[S.crate.length - 1], k = t ? t.id : ''; if (k === carryWas) return; carryWas = k; carry.children.slice().forEach(discard); G.hold = 0; if (t) { const m = buildToy(t.spec, true); m.rotation.y = .35; carry.add(m); G.carryToy = m; } else G.carryToy = null; $('crate').hidden = !t; if (t && G.carryToy) G.carryToy.rotation.y = isBig(t.spec) ? .9 : .35; if (t) $('crate').innerHTML = `${esc(t.name)}<small>${S.crate.length > 1 ? `Carrying ${S.crate.length} · tap to switch` : money(t.price)}</small>`; }
const switchCarry = () => { if (S.crate.length > 1) { S.crate.unshift(S.crate.pop()); carryWas = '-'; Sfx.take(); showCarry(); } };

// ---------- messages ----------
function toast(m, hit) { const d = document.createElement('div'); d.className = 'toast' + (hit ? ' hit' : ''); d.textContent = m; $('toasts').append(d); while ($('toasts').children.length > 3) $('toasts').firstChild.remove(); setTimeout(() => d.remove(), hit ? 4800 : 3200); }
const FACES = { love: '<svg viewBox="0 0 24 24"><path fill="#d6302b" d="M12 21S2 14.6 2 8.4C2 5 4.6 3 7.2 3 9.300 3 11 4.200 12 6c1-1.800 2.700-3 4.800-3C19.400 3 22 5 22 8.400 22 14.600 12 21 12 21z"/></svg>', ok: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#f9c62f"/><circle cx="8.500" cy="10" r="1.500"/><circle cx="15.500" cy="10" r="1.500"/><path d="M8 16h8" stroke="#2b2326" stroke-width="2" stroke-linecap="round"/></svg>', nope: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#86b04a"/><path d="M6.500 8l3.500 2-3.500 2M17.500 8L14 10l3.500 2M7.500 17c1.500-2.500 3-.5 4.500-1.500s3-.5 4.500 1" stroke="#2b2326" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>' };
function say(c, text, dur = 3.2, face, pay) { if (!c.bub) { c.bub = document.createElement('div'); $('bubs').append(c.bub); } c.bub.className = 'bub' + (pay ? ' pay' : ''); c.bub.innerHTML = (face ? FACES[face] : '') + esc(text); c.sayT = dur; c.bw = c.bub.offsetWidth; c.bh = c.bub.offsetHeight; }
const hush = c => { if (c.bub) { c.bub.remove(); c.bub = null; } c.sayT = 0; };
const v0 = V3();
function onScreen(x, y, z) { v0.set(x, y, z).project(cam); return v0.z < 1 && v0.z > -1 ? [(v0.x * .5 + .5) * innerWidth, (-v0.y * .5 + .5) * innerHeight] : null; }
const sees = c => { if (Math.abs(c.y - P.y) > 1.5 && !(P.z > 8.1)) return false; if (upHere()) return P.z > 0 || Math.abs(P.x + 2.1) < .8; const a = P.z < 0, b = c.z < 0, out = P.z > 8.1, cout = c.z > 8.1; if (a !== b) { const t = (0 - P.z) / (c.z - P.z), x = lerp(P.x, c.x, t); if (x < 1.7 || x > 3) return false; } return !(cout && a) && !(out && !cout && Math.abs(c.x) > 4.8); };
function placeBubbles(dt) { for (const c of G.folk.length ? [...G.cust, ...G.folk] : G.cust) { if (!c.bub) continue; c.sayT -= dt; if (c.sayT <= 0) { hush(c); continue; } const d = Math.hypot(c.x - P.x, c.z - P.z), p = d < 13 && (G.folk.includes(c) || sees(c)) && !Bench.on ? onScreen(c.x, c.y + c.p.height + .16, c.z) : null; c.bub.style.visibility = p ? '' : 'hidden'; if (p) { const k = clamp(1.25 - d * .055, .72, 1.05); c.bub.style.transform = `translate(${clamp(p[0] - c.bw / 2, 6, innerWidth - c.bw - 6)}px,${clamp(p[1] - c.bh - 12, 6, innerHeight - c.bh - 6)}px) scale(${k})`; c.bub.style.transformOrigin = '50% 100%'; c.bub.style.zIndex = 100 - Math.round(d * 5); } } }
function coinPop(n) { const p = onScreen(-.75, 1.9, 1.8) || [innerWidth / 2, innerHeight * .4], d = document.createElement('div'); d.className = 'coin'; d.textContent = '+' + money(n); $('hud').append(d); let t = 0; const f = () => { t += 1 / 60; d.style.transform = `translate(${p[0] - 30}px,${p[1] - t * 70}px)`; d.style.opacity = 1 - Math.max(0, t - .7) * 1.6; t < 1.3 ? requestAnimationFrame(f) : d.remove(); }; f(); }

const theDate = () => dateFor(S.day);
const need = () => BLUEPRINTS.find(b => b.pop > S.best), canBuildUp = () => !S.up && S.money >= UPCOST;
let hudWas = '';
function hud() {
  const hr = G.phase === 'open' || G.phase === 'closing' ? 9 + 8 * Math.min(1, G.t / DAY) : G.phase === 'morning' ? 8 : G.phase === 'night' ? 20 : G.phase === 'party' ? 23.92 : 17.2; setClock(hr);
  const h = Math.floor(hr), m = Math.floor((hr - h) * 12) * 5, clock = `${(h + 11) % 12 + 1}:${String(m).padStart(2, '0')}`, task = todo(), nx = need(), k = [S.money, clock, task, S.pop, S.day, G.phase, G.race && G.race.jeff, G.today && G.today.sold, S.jeff && S.jeff.stars, G.count > 0].join('|'); if (k === hudWas) return; hudWas = k;
  $('cashN').textContent = dollars(S.money); $('cashD').textContent = G.phase === 'party' ? G.count > 0 ? 'New Year\'s Eve, 11:59' : 'New Year\'s Day!' : G.phase === 'zoom' ? 'Zoom!' : `${theDate().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}, ${clock}`;
  $('todo').textContent = task[0]; $('todo').className = task[1] ? 'hot' : ''; const lo = Math.max(...BLUEPRINTS.map(b => b.pop <= S.best ? b.pop : 0)), fd = fadNow(), fnx = S.next && fadOf(S.next.id), hh = G.hol; $('talkF').textContent = [S.show ? `On TV: ${SHOWS[S.show.id].short}` : '', fairToday() && !S.fairOn.went ? 'The Big Toy Fair is today!' : '', fd ? `Fad: ${fd.name}` : fnx ? `Tomorrow's fad: ${fnx.name}` : '', hh ? hh.left < 2 ? `It's ${hh.name}!` : `${Cap(hh.name)} in ${hh.left} days` : ''].filter(Boolean).join(' · '); $('talkR').textContent = G.race && G.today ? `You ${G.today.sold}, Jeff ${G.race.jeff}` : S.jeff && S.jeff.open ? `Stars: ${S.jeff.stars} of 5` : ''; $('talkT').textContent = nx ? `Town talk ${Math.floor(S.pop)}. New blueprint at ${nx.pop}.` : `Town talk ${Math.floor(S.pop)}. The talk of the town!`; $('talkB').style.width = (nx ? clamp((S.pop - lo) / (nx.pop - lo), 0, 1) : 1) * 100 + '%';
}
// What to do next, and where the arrow points
function todo() {
  const stock = forSale(), q = payable(), giant = World.slots.filter((s, i) => s.kind === 'big' && S.shelf[i]).length; let at = null, r;
  const o = G.order;
  if (G.phase === 'party') return [G.count > 10 ? 'It\'s almost midnight! Watch the big sign.' : G.count > 0 ? 'Count down with everybody!' : 'Happy New Year!', 1]; if (G.phase === 'zoom') return ['Hold on tight!', 1];
  if (G.place === 'factory') return FAC.jam ? ['A machine is jammed! Run over and bonk it three times.', 1] : [FAC.on ? 'The machines are running. Watch for a red light!' : !S.fac.toy ? 'Pick a toy for your factory to make.' : S.fac.ran === S.day ? 'All done for today! Drive back to your shop.' : 'Push the big green button to start the machines.', 0];
  if (G.place === 'fair') return [{ idle: 'Put your best toy on your table.', wait: FAIR.jeff && FAIR.jeff.sneak ? 'Jeff is trying to peek! Stop him!' : 'The judges are coming soon. Keep an eye on Jeff!', judge: 'The judges are looking at the toys…', done: 'Enjoy the fair! Go home when you\'re ready.' }[FAIR.st], FAIR.st === 'wait' ? 1 : 0];
  if (q && !S.helper) { r = [S.tut < 5 ? 'Someone wants to buy! Go to the cash register and ring them up.' : upHere() ? 'Ding ding! Someone is at the register. Take the slide!' : 'A customer is waiting at the register!', 1]; at = [-.75, 1.95, 1.8]; }
  else if (o && o.st === 'ring') { r = ['The telephone is ringing! Go answer it.', 1]; at = [.12, 1.6, 1.72]; }
  else if (o && o.st === 'wait') { const has = S.crate.some(t => t.key === o.key), on = World.slots.findIndex((s, i) => S.shelf[i] && S.shelf[i].key === o.key); r = [`Order: ${o.name} for ${o.who}. ${has ? 'Load it in the truck out front!' : on >= 0 ? 'Get one from the shelf and take it to the truck.' : 'Make one and take it to the truck, quick!'}`, 1]; at = has || on < 0 ? has ? [TRUCK.x - .7, 2.7, TRUCK.z - .4] : [-.7, 1.75, -5.2] : [World.slots[on].pos.x, World.slots[on].pos.y + .75, World.slots[on].pos.z]; }
  else if (G.cust.some(c => c.jeff === 'spy' && c.step)) { const c = G.cust.find(c => c.jeff === 'spy'); r = ['Jeff is spying on your toys! Go shoo him away from the window.', 1]; at = [c.x, 2.35, c.z]; }
  else if (S.tut === 0) { r = ['Go to your workbench and make a toy.']; at = [-.7, 1.75, -5.2]; }
  else if (S.tut === 1) { r = ['Carry your toy out front and put it on a shelf.']; at = [4.6, 2.55, 4.6]; }
  else if ((G.phase === 'morning' || G.phase === 'night') && fairToday() && !S.fairOn.went) { r = ['Today is the Big Toy Fair! Take your best toy to the fair sign out front.', 1]; at = [-2.35, 3.3, 10.75]; }
  else if (canBuildUp()) { r = ['You have enough money to open the second floor! Go cut the ribbon on the stairs.', 1]; at = [3.55, 1.75, 2.7]; }
  else if (S.tut > 4 && !S.seenCat && S.money >= 4000 && G.phase !== 'open') { r = ['You have enough money to buy something big! Use the telephone on the counter.']; at = [.12, 1.6, 1.72]; }
  else if (S.factory && !S.fac.toy && (G.phase === 'morning' || G.phase === 'night')) { r = ['Get in your truck and ride to your new toy factory!', 1]; at = [TRUCK.x - .7, 2.7, TRUCK.z - .4]; }
  else if (S.pile.length && G.phase === 'morning' && stock < 40) { r = ['Your factory toys are here! Put them on the shelves.']; at = [PILE.x, 1.9, PILE.z]; }
  else if (G.phase === 'night') { r = ['The shop is closed. Stay up and make toys, or go upstairs to bed.']; at = [4.15, FL + 1.35, -4.6]; }
  else if (G.phase === 'morning') { r = [stock < 4 ? `You have ${stock} ${stock === 1 ? 'toy' : 'toys'} for sale. Make a few more, or flip the sign on the front door to open.` : S.up && !giant ? 'Try making a giant toy for the round stands upstairs. Then flip the sign to open.' : 'The shelves look good. Flip the sign on the front door to open up!']; at = S.tut < 3 ? [0, 2.05, 7.8] : null; }
  else if (G.phase === 'open') { if (S.tut < 4) { const c = G.cust.find(c => !c.walker && c.z < 7.5 && c.st !== 'queue'); r = [c ? 'Talk to a customer to find out what they want.' : 'Listen for the bell. A customer is on the way!']; if (c) at = [c.x, c.y + c.p.height + .75, c.z]; } else r = [stock ? 'You\'re open! Hand toys to people, fill the shelves, and watch the register.' : 'The shelves are empty! Make more toys, quick!', stock ? 0 : 1]; }
  else r = ['Closing time. Say goodbye to your last customers.'];
  // On the wrong floor? Point at the stairs or the slide instead.
  if (at && at[1] > FL !== upHere()) at = upHere() ? [-4.6, FL + 2.3, 1.8] : [3.55, 2.1, 2.7];
  G.at = at; return r;
}

// ---------- customers ----------
const QUE = [[-.75, 2.78], [-1.65, 2.95], [-2.5, 2.98], [-3.3, 2.7], [.3, 3], [1.2, 2.9]];
const payable = () => { const c = G.queue[0]; return c && c.ready ? c : null; };
function addPerson(walker, kind) {
  const side = Math.random() < .5 ? -1 : 1, k = kind || pick(['boy', 'girl', 'boy', 'girl', 'mom', 'dad', 'mom', 'dad', 'grandma', 'grandpa', 'mail']), p = buildPerson(k, costumeFor(KINDS[k].kid)), c = { p, x: side * 10.5, y: 0, z: rnd(9.3, 10.1), ry: -side * Math.PI / 2, st: 'street', walker, taste: makeTaste(k), seen: new Set(), n: 0, t: 0, talk: 0, slot: -1, from: -1, sp: p.kid ? 1.5 : KINDS[k].old ? .95 : 1.25, path: walker ? [[-side * 11, rnd(9.3, 10)]] : [[rnd(-.3, .3), 9.8], [0, 8.7], [0, 7.1]] };
  if (S.up) c.sp *= 1.2; if (!walker) townWish(c); if (G.hol && G.hol.id === 'xmas') c.taste.budget = Math.round(c.taste.budget * 1.4);
  // Some grown-ups come in looking for a giant present
  if (S.up && !p.kid && !walker && Math.random() < .42) { c.taste.big = true; c.taste.budget = pick([900, 1200, 1600]); c.taste.lines.unshift(pick(['I need something BIG for a birthday!', 'Do you have any giant toys?', 'I want to give the best present ever.'])); }
  if (walker && Math.random() < .6 && World.slots.some((s, i) => s.kind === 'window' && S.shelf[i])) { const w = side * rnd(1.5, 4); c.path.unshift([w, 8.75]); c.gawk = 1; } p.g.position.set(c.x, 0, c.z); scene.add(p.g); G.cust.push(c); return c;
}
function removePerson(c) { hush(c); discard(c.p.g); G.cust.splice(G.cust.indexOf(c), 1); }
const turnTo = (c, x, z) => c.face = Math.atan2(x - c.x, z - c.z);
function step(c, dt) {
  if (!c.path.length) return true;
  if (c.path[0] === 'slide') { c.sl = (c.sl || 0) + dt / 2; const u = Math.min(1, c.sl * (.55 + c.sl * .45)), q = World.slideCurve.getPointAt(u), t = World.slideCurve.getTangentAt(u); c.x = q.x; c.z = q.z; c.y = q.y - .12; c.face = Math.atan2(t.x, t.z); if (u >= 1) { c.sl = null; c.y = 0; c.x = -3.05; c.z = .6; c.path.shift(); return !c.path.length; } return false; }
  const [tx, tz] = c.path[0], dx = tx - c.x, dz = tz - c.z, d = Math.hypot(dx, dz), m = c.sp * dt; c.face = Math.atan2(dx, dz); if (d <= m + .02) { c.x = tx; c.z = tz; c.path.shift(); return !c.path.length; } c.x += dx / d * m; c.z += dz / d * m; return false;
}
// Plan a walk to a spot on either floor. Kids would rather take the slide down.
const behind = c => c.y < 1 && c.z < 1.45 && c.x < 1 && c.x > -5; // at the bottom of the slide, behind the counter
const BASE = [3.55, 3.1], MID1 = [3.55, .45], MID2 = [4.5, .45], TOP = [4.5, 3.1], BEHIND = [[.95, .75], [1.25, 2.6]];
function go(c, x, z, lv = 0) {
  if (onStairs(c.x, c.z, c.y)) { const left = c.x < 4.02, way = lv ? (left ? [MID1, MID2, TOP] : [TOP]) : (left ? [BASE] : [MID2, MID1, BASE]); c.path = [...way, ...findPath(...way[way.length - 1], x, z, lv)]; return; }
  const on = c.y > 2 ? 1 : 0, back = !on && behind(c) && c.z > 0 ? BEHIND : [], [sx, sz] = back.length ? back[1] : [c.x, c.z];
  if (on === lv) c.path = [...back, ...findPath(sx, sz, x, z, lv)];
  else if (lv) c.path = [...back, ...findPath(sx, sz, ...BASE, 0), MID1, MID2, TOP, ...findPath(...TOP, x, z, 1)];
  else if (c.p.kid && Math.random() < .75) c.path = [...findPath(c.x, c.z, -4.6, 2.12, 1), [-4.62, 1.8], 'slide', [-2.6, .7], ...BEHIND, ...findPath(...BEHIND[1], x, z, 0)];
  else c.path = [...findPath(c.x, c.z, ...TOP, 1), MID2, MID1, BASE, ...findPath(...BASE, x, z, 0)];
}
function giveBack(c) { if (!c.toy) return; if (c.peek) { c.peek = false; c.toy = null; return; } if (c.from >= 0 && !S.shelf[c.from]) S.shelf[c.from] = c.toy; else if (c.from < 0 && room(c.toy)) { S.crate.push(c.toy); showCarry(); } else { const i = freeSlot(c.toy); if (i >= 0) { S.shelf[i] = c.toy; showSlot(i); } else S.crate.push(c.toy); } if (c.from >= 0) { World.slots[c.from].busy = null; showSlot(c.from); } dropModel(c); c.toy = null; }
const dropModel = c => c.p.hold.children.slice().forEach(discard);
function takeToy(c, toy, from) { c.toy = toy; c.from = from; c.peek = false; dropModel(c); const m = buildToy(toy.spec); m.rotation.y = isBig(toy.spec) ? 1.2 : .4; if (isBig(toy.spec)) { m.scale.setScalar(.6); m.position.y = -.25; m.position.z = .1; } c.p.hold.add(m); }
const leaveSlot = c => { if (c.slot >= 0 && World.slots[c.slot].busy === c) World.slots[c.slot].busy = null; c.slot = -1; };
function leave(c, line, face) { leaveSlot(c); c.st = 'leave'; c.play = false; c.p.lookDown = false; go(c, 0, 7.1); const s = Math.random() < .5 ? -1 : 1; c.path.push([0, 8.7], [s * .6, 9.7], [s * 11, rnd(9.4, 10)]); if (line) say(c, line, 3.4, face); }
const visit = (c, o, st = 'go') => { c.slot = o.i; o.s.busy = c; c.st = st; go(c, ...o.s.stand, o.s.lv || 0); };
function think(c) {
  const all = World.slots.map((s, i) => ({ s, i, t: S.shelf[i] })).filter(o => o.t && !o.s.busy && (S.up || !o.s.lv)), shut = G.phase === 'closing';
  // Fans pretend to be somebody from the show
  if (showNow() && c.p.kid && !c.fanned && !shut && !c.want && G.cust.filter(o => o.st === 'fan').length < 3) { c.fanned = true; if (Math.random() < (c.taste.fan ? .6 : .25)) { startFan(c); return; } }
  // Kids can't resist the Play Room
  if (S.up && c.p.kid && !c.played && !shut && Math.random() < .7) { const P_ = all.filter(o => o.s.kind === 'play'); if (P_.length) { c.played = c.play = true; visit(c, pick(P_)); return; } }
  if (S.wide && !c.watched && !shut && !c.want && Math.random() < (c.p.kid ? .4 : .18)) { c.watched = true; c.st = 'watch'; c.wt = 0; const a = pick([[-8.9, 5.75], [-7.9, 5.75], [-6.5, 4], [-8.4, 2.6], [-7.6, 2.6]]); go(c, a[0], a[1]); return; }
  let opts = all.filter(o => SALE[o.s.kind] && !c.seen.has(o.t.id) && (!c.p.kid || o.s.kid));
  if (c.want) { const w = opts.filter(o => o.t.key === c.want); if (w.length) opts = w; else { say(c, 'I want one too! Where are they?', 3.2, 'ok'); c.want = null; c.t = 1.8; G.today.wish++; if (G.today.wish === 2) toast(`Kids want a ${c.wantName}, but there are none on the shelves!`); return; } }
  else if (c.taste.big && !c.lookedBig) { const b = opts.filter(o => o.s.kind === 'big'); if (b.length) { opts = b; if (c.n) c.lookedBig = true; } }
  if (c.n >= 3 || !opts.length || shut && c.n) { if (!c.n && !opts.length) { G.today.empty++; say(c, forSale() ? 'I can\'t reach the ones I like.' : 'There\'s nothing left!', 3, 'ok'); S.pop = Math.max(0, S.pop - .5); leave(c); } else leave(c, pick(['Maybe next time.', 'I\'ll keep looking.', 'Bye now!']) + ' ' + (Math.random() < .6 ? pick(['I wanted something ', 'I was hoping for something ']) + (c.taste.big ? 'big' : ADJ[c.taste.a]) + '.' : '')); return; }
  let best = null, bv = -9; const here = c.y > 2 ? 1 : 0; for (const o of opts) { const v = judge(c, o.t).s * .55 + Math.random() + (o.s.kind === 'window' ? .15 : 0) + ((o.s.lv || 0) === here ? .2 : 0) - (o.s.kind === 'big' && !c.taste.big && !c.p.kid ? .3 : 0); if (v > bv) { bv = v; best = o; } }
  visit(c, best);
}
const ADJ = { fast: 'fast', loud: 'loud', cute: 'cute', soft: 'soft', tough: 'tough', silly: 'silly', space: 'from the future', classic: 'old-fashioned' };
function react(c) {
  const t = c.toy, big = isBig(t.spec), r = judge(c, c.play ? { ...t, price: 0 } : t, (c.from < 0 ? .12 : 0) + (c.play ? .3 : 0) + (c.want === t.key ? .65 : 0) + (big && (c.taste.big || c.p.kid) ? .4 : 0)), s = stat(t), f = ['nope', 'ok', 'love'][r.level]; if (c.want === t.key) c.want = null;
  if (big && c.p.kid) { r.buys = false; if (r.level) { r.line = pick(['I LOVE it! I\'m asking for one for my birthday!', 'I\'m telling my mom and dad about this!', 'It\'s bigger than me!']); S.pop = Math.min(100, S.pop + .5); } }
  s[f]++; G.today[f]++; c.p.mood(f); c.p.lookDown = false; say(c, r.line, 3.4, f); if (r.level === 2) { c.p.jump = 1.05; Sfx.love(); } else if (r.level === 0) { c.p.shake = 1; Sfx.bad(); } else Sfx.meh();
  if (r.level === 0) S.pop = Math.max(0, S.pop - .25); if (!c.play) { c.seen.add(t.id); c.n++; } c.buys = r.buys && !c.play; c.love = r.level === 2; c.st = 'react'; c.t = 2.1; G.today.quotes.push([r.level, r.line, t.name]);
  if (!t.bp && s.love >= 3 && s.love > s.nope && !S.own.some(o => o.key === t.key)) { S.own.push({ id: 'own-' + t.key, key: t.key, name: t.name, spec: t.spec }); S.made['own-' + t.key] = 5; toast(`${t.name} is a HIT! It's your own blueprint now.`, 1); Sfx.hit(); S.pop += 3; }
  if (c.play && r.level === 2) craze(c, t);
}
// One kid loves a toy in the Play Room, and everybody comes running
function craze(c, t) {
  c.want = t.key; c.wantName = t.name; const near = G.cust.filter(o => o !== c && !o.walker && o.sl == null && o.z < 7.6 && !o.toy && !o.play && !o.want && ['think', 'go', 'look'].includes(o.st) && (o.p.kid || Math.random() < .55)).slice(0, 4);
  near.forEach((o, i) => { leaveSlot(o); o.want = t.key; o.wantName = t.name; o.st = 'run'; o.t = 9; const a = i * 1.4 + .4; go(o, -3.1 + Math.cos(a) * .5, 4.75 + Math.sin(a) * .4, 1); say(o, pick(['Ooh! What\'s that?', 'Wait for me!', 'I want to see!']), 2.6); }); if (near.length) { G.today.craze = t.name; S.pop = Math.min(100, S.pop + near.length * .5); toast(`Everybody wants to see the ${t.name}!`); }
}
function sell(c) { const t = c.toy; G.queue.shift(); S.money += t.price; G.today.sold++; G.today.income += t.price; stat(t).sold++; S.pop = Math.min(100, S.pop + (c.love ? 2.3 : 1) * (isBig(t.spec) ? 1.6 : 1)); S.best = Math.max(S.best, S.pop); World.drawerOut = .9; Sfx.cash(); if (P.y < 1 && P.z > -.3 && P.z < 8) coinPop(t.price); c.p.mood('love'); say(c, pick(['Thank you!', 'Thanks a million!', 'Swell! Thank you!', isBig(t.spec) ? 'This is going to be the best birthday!' : 'I can\'t wait to play with it!']), 3); leave(c); if (S.tut < 5) S.tut = 5; checkUnlock(); hud(); save(); }
function checkUnlock() { for (const b of BLUEPRINTS) if (b.pop && b.pop <= S.best && !S.told.includes(b.id)) { S.told.push(b.id); toast(`New blueprint: ${b.name}!`, 1); Sfx.hit(); G.today && G.today.news.push(b.name); } }
function handOver(c) { const t = S.crate.pop(); leaveSlot(c); c.path = []; c.wait = 0; takeToy(c, t, -1); showCarry(); c.st = 'hold'; c.t = 1.7; c.p.lookDown = true; turnTo(c, P.x, P.z); Sfx.take(); hush(c); }
function chat(c) { const L = c.taste.lines; say(c, L[c.talk % L.length], 4.2); c.talk++; turnTo(c, P.x, P.z); c.wait = 2.6; Sfx.click(); if (S.tut === 3) { S.tut = 4; } }
function customers(dt) {
  let doorNear = P.y < 1 && Math.hypot(P.x, P.z - 8.1) < 1.35;
  for (const c of G.cust.slice()) { // (nobody gets left on the slide)
    let moving = false; c.t -= dt; if (c.sl != null && c.path[0] !== 'slide') { c.sl = null; Object.assign(c, { x: -3.05, z: .6, y: 0 }); } const inside = c.z < 8; if (Math.abs(c.x) < 1 && Math.abs(c.z - 8.1) < 1.3 && c.y < 1) doorNear = true;
    if (c.st === 'jeff') { const mv = jeffStep(c, dt); if (mv === null) { removePerson(c); continue; } moving = mv; }
    else if (c.wait > 0 && c.sl == null) { c.wait -= dt; turnTo(c, P.x, P.z); }
    else if (c.st === 'street') { moving = c.path.length > 0; const was = c.z; if (c.gawk === 2) { moving = false; turnTo(c, c.x, 7); c.gt -= dt; if (c.gt < 0) c.gawk = 0; } else if (step(c, dt)) { if (c.walker) { removePerson(c); continue; } if (G.phase === 'closing' && !forSale()) leave(c); else { c.st = 'think'; c.t = 1.5; c.talk = 1; say(c, c.taste.lines[0], 4.6); } } else if (c.gawk === 1 && c.path.length === 1) { c.gawk = 2; c.gt = rnd(4, 8); c.p.mood('love'); } if (was >= 8.05 && c.z < 8.05) { World.ring = 1.2; Sfx.bell(); } }
    else if (c.st === 'think') { if (c.t <= 0) think(c); }
    else if (c.st === 'fan') moving = fanStep(c, dt);
    else if (c.st === 'go') { moving = true; if (step(c, dt)) { const s = World.slots[c.slot]; if (!S.shelf[c.slot]) { leaveSlot(c); c.play = false; c.st = 'think'; c.t = .3; } else { turnTo(c, s.pos.x, s.pos.z); c.st = 'look'; c.t = .8; } } }
    else if (c.st === 'look') { if (c.t <= 0) { const t = S.shelf[c.slot]; if (!t) { leaveSlot(c); c.play = false; c.st = 'think'; c.t = .3; } else if (c.play || isBig(t.spec)) { c.toy = t; c.from = c.slot; c.peek = true; c.st = 'hold'; c.t = c.play ? 4 : 2.6; if (c.play) c.p.lookDown = true; playShelf(c.slot, c.t); } else { S.shelf[c.slot] = null; showSlot(c.slot); takeToy(c, t, c.slot); c.st = 'hold'; c.t = 1.7; c.p.lookDown = true; Sfx.take(); } } }
    else if (c.st === 'hold') { if (c.peek && S.shelf[c.from] !== c.toy) { c.toy = null; c.peek = c.play = false; leaveSlot(c); c.p.lookDown = false; c.st = 'think'; c.t = .4; } else { if (c.play && c.p.jump <= 0 && Math.random() < dt * .5) c.p.jump = .7; if (c.t <= 0) react(c); } }
    else if (c.st === 'react') { if (c.t <= 0) { if (c.buys && c.peek) { if (S.shelf[c.from] === c.toy) { const i = c.from, t = c.toy; S.shelf[i] = null; showSlot(i); takeToy(c, t, i); } else { c.buys = false; } } if (c.buys) { leaveSlot(c); if (c.from >= 0) World.slots[c.from].busy = null; c.st = 'queue'; c.t = S.up ? 95 : 75; c.ready = false; c.qi = -1; G.queue.push(c); c.p.mood('fine'); } else { giveBack(c); leaveSlot(c); c.play = false; c.p.mood('fine'); c.st = 'think'; c.t = .5; } } }
    else if (c.st === 'watch') { moving = c.path.length > 0; if (step(c, dt)) { turnTo(c, -8.3, 4.2); if (!c.wt) { c.wt = 1; c.t = 4; c.p.mood('love'); c.p.jump = .6; say(c, pick(['Look at the little train!', 'Choo choo!', 'Wow! It has a tunnel!', 'I could watch this all day.']), 3.4); } if (c.t <= 0) { c.happy = .15; c.p.mood('fine'); c.st = 'think'; c.t = .3; } } }
    else if (c.st === 'run') { moving = c.path.length > 0; if (step(c, dt)) { turnTo(c, -3.1, 4.75); if (!c.arrived) { c.arrived = true; c.t = 1.5; c.p.jump = .7; } if (c.t <= 0) { c.arrived = false; if (Math.random() < .75) say(c, pick(['I want one!', 'I need one too!', 'Can I have one? Please?']), 2.8, 'love'); else c.want = null; c.st = 'think'; c.t = .8; } } }
    else if (c.st === 'queue') { const i = Math.min(G.queue.indexOf(c), QUE.length - 1), busy = c.sl != null || c.path.includes('slide') || behind(c); if (i !== c.qi && !busy) { c.qi = i; go(c, ...QUE[i]); c.ready = false; } moving = c.path.length > 0; if (step(c, dt)) { turnTo(c, -.75, 1.2); if (i === 0 && c.qi === 0 && !c.ready) { c.ready = true; c.bell = 9; say(c, 'I\'ll take it!', 999, null, 1); Sfx.ding(); } if (c.ready && (c.bell -= dt) < 0) { c.bell = 9; Sfx.ding(); } } if (c.t <= 0 && c.sl == null) { G.queue.splice(G.queue.indexOf(c), 1); giveBack(c); S.pop = Math.max(0, S.pop - 2); G.today.left++; c.p.mood('nope'); leave(c, 'I can\'t wait any longer!', 'nope'); } }
    else if (c.st === 'leave') { moving = true; if (step(c, dt)) { removePerson(c); continue; } }
    if (c.sl == null) c.y = groundAt(c.x, c.z, c.y); const lv = c.y > 2 ? 1 : 0, climbing = c.sl != null || onStairs(c.x, c.z, c.y);
    // don't walk through each other
    if (moving && inside && !climbing) for (const o of G.cust) if (o !== c && o.z < 8 && Math.abs(o.y - c.y) < .5) { const dx = c.x - o.x, dz = c.z - o.z, d = Math.hypot(dx, dz); if (d < .5 && d > .01) { const k = (.5 - d) * dt * 3, nx = c.x + dx / d * k, nz = c.z + dz / d * k; if (!navCellBlocked(nx, nz, lv)) { c.x = nx; c.z = nz; } } }
    const near = moving && !climbing && Math.abs(c.y - P.y) < .5 && Math.hypot(c.x - P.x, c.z - P.z) < .6; if (near) { const a = Math.atan2(c.x - P.x, c.z - P.z), nx = c.x + Math.sin(a) * dt, nz = c.z + Math.cos(a) * dt; if (!navCellBlocked(nx, nz, lv) || c.z > 8) { c.x = nx; c.z = nz; } }
    let da = ((c.face ?? c.ry) - c.ry + Math.PI * 3) % (Math.PI * 2) - Math.PI; c.ry += da * Math.min(1, dt * 9); c.p.g.position.set(c.x, c.y, c.z); c.p.g.rotation.y = c.ry; c.p.sit = c.sl != null; posePerson(c.p, dt, moving && c.sl == null, !!c.toy && !c.peek, G.time);
  }
  World.doorWant = doorNear ? 1.35 : 0; World.jWant = S.jeff && S.jeff.open && G.cust.some(c => Math.hypot(c.x - 1.83, c.z - 21) < 1.15);
}

// ---------- the day ----------
// Kids bring their friends when there are toys out in the Play Room
const toysOut = () => S.up && World.slots.some((s, i) => s.kind === 'play' && S.shelf[i]);
const blankDay = () => ({ wish: 0, sold: 0, income: 0, love: 0, ok: 0, nope: 0, left: 0, empty: 0, came: 0, quotes: [], news: [] });
function openShop() { if (!forSale()) { toast('Put at least one toy on a shelf first.'); Sfx.meh(); return; } G.phase = 'open'; G.t = 0; G.today = blankDay(); setSign(true); Sfx.bell(); World.ring = 1; if (S.tut < 3) S.tut = 3; const win = World.slots.filter((s, i) => s.kind === 'window' && S.shelf[i]).length, n = Math.min(34, 5 + Math.floor(S.pop / 8) + Math.floor(win / 2) + (S.up ? 4 : 0) + (S.wide ? 5 : 0) + (G.hol ? G.hol.crowd : 0) + (S.fad ? 2 : 0) + (S.show ? 4 : 0)); startRace(); G.order = null; G.callIn = rnd(12, 24); G.plan = [1.5]; for (let i = 1; i < n; i++) G.plan.push((i + rnd(-.25, .25)) / n * DAY * .86); toast('You\'re open for business!'); save(); }
function closeShop() { if (G.phase !== 'open') return; G.phase = 'closing'; setSign(false); Sfx.bell(); G.plan = []; toast('The shop is closed. Finish up with your customers.'); }
const rent = () => Math.min(150, 20 + S.day * 5);
function endDay() {
  G.phase = 'report'; const race = endRace(), d = G.today, r = rent(); S.money = Math.max(0, S.money - r); S.done = true; unlock(); const best = d.quotes.filter(q => q[0] === 2).pop(), bad = d.quotes.filter(q => q[0] === 0).pop(); Sfx.page();
  const say2 = (q, m) => q ? `<li><span style="width:40px;margin:auto">${FACES[m]}</span><span>“${esc(q[1])}”<small>about the ${esc(q[2])}</small></span></li>` : '';
  card(`<h2>Day ${S.day} is done</h2>${raceHtml(race)}<div class="sum"><div><strong>${d.sold}</strong>${d.sold === 1 ? 'toy sold' : 'toys sold'}</div><div><strong>${dollars(d.income)}</strong>earned</div><div><strong>${dollars(r)}</strong>paid for rent</div></div><div class="sum"><div><strong style="color:var(--red)">${d.love}</strong>loved it</div><div><strong>${d.ok}</strong>it's okay</div><div><strong>${d.nope}</strong>no thanks</div></div>${best || bad ? `<ul class="list">${say2(best, 'love')}${say2(bad, 'nope')}</ul>` : ''}${d.news.length ? `<p><b>New ${d.news.length > 1 ? 'blueprints' : 'blueprint'}:</b> ${d.news.map(esc).join(', ')}. ${d.news.length > 1 ? 'They\'re' : 'It\'s'} waiting on your workbench.</p>` : ''}${d.left ? `<p>${d.left === 1 ? 'One customer' : d.left + ' customers'} got tired of waiting at the register.</p>` : ''}${d.empty ? `<p>${d.empty === 1 ? 'One customer' : d.empty + ' customers'} found nothing to look at. Try stocking more toys.</p>` : ''}${d.craze ? `<p>All the kids went crazy for the ${esc(d.craze)}!</p>` : ''}<p class="note">You have ${dollars(S.money)}.${S.up ? '' : S.money >= UPCOST ? ' That\'s enough to open the second floor!' : ` The second floor costs ${dollars(UPCOST)}.`}</p><div class="end"><button class="big" data-a="${S.up ? 'night' : 'next'}">${S.up ? 'Close up for the night' : 'Start the next day'}</button></div>`); save();
}
function night() { G.phase = 'night'; slow = 1; setTime(1); setSign(false); uncard(); save(); hud(); }
function sleep() { if (G.asleep) return; G.asleep = true; Sfx.sleep(); $('fade').className = 'on'; setTimeout(() => { if (!nextDay(1500)) Object.assign(P, { x: 2.9, y: FL, z: -4.3, yaw: 2.28, pitch: -.05, slide: null }); setTimeout(() => { $('fade').className = ''; G.asleep = false; Sfx.wake(); }, 500); }, 1500); }
function buyUpstairs() { if (S.up || S.money < UPCOST) return; S.money -= UPCOST; S.up = true; World.cut = .001; Sfx.snip(); setTimeout(() => Sfx.hit(), 350); setUpstairs(true); toast('The second floor is open!', 1); setTimeout(() => toast('You got three giant blueprints: a rocking horse, a pedal car, and a dollhouse.'), 1400); confetti(); save(); }
const bits = []; function confetti(X = 3.55, Y = 1.3, Z = 2.7) { for (let i = 0; i < 70; i++) { const m = mesh(boxG(.05, .05, .006), paint(pick(Object.values(COLORS))[1], { side: THREE.DoubleSide }), X + rnd(-.4, .4), Y, Z); m.castShadow = false; m.v = V3(rnd(-1.6, 1.6), rnd(2, 4.4), rnd(-.4, 2.6)); m.life = rnd(1.6, 3); scene.add(m); bits.push(m); } }
function flutter(dt) { for (let i = bits.length - 1; i >= 0; i--) { const m = bits[i]; m.life -= dt; m.v.y -= dt * 5; m.v.multiplyScalar(1 - dt * .9); m.position.addScaledVector(m.v, dt); m.rotation.x += dt * 9; m.rotation.y += dt * 7; if (m.position.y < .02) { m.position.y = .02; m.v.set(0, 0, 0); } if (m.life < 0) { scene.remove(m); bits.splice(i, 1); } } }
// The next day begins, or if it's New Year's Eve, the party does
function nextDay(wait = 0) { S.day++; S.done = false; if (newYear()) { startParty(); return true; } morning(wait); }
function morning(wait = 0) { slow = 0; G.phase = 'morning'; G.today = null; setTime(0); setCalendar(theDate()); uncard(); G.race = null; const N = townMorning(); save(); setTimeout(() => newsCard(N), wait); if (!N.length) toast(theDate().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) + ', ' + theDate().getFullYear()); hud(); }
function runDay(dt) {
  G.walkers -= dt; if (G.walkers < 0) { G.walkers = rnd(9, 20); if (G.cust.filter(c => c.walker && !c.jeff && !c.goer).length < 2) addPerson(true); if (G.mad && G.phase === 'morning') { G.mad = false; sendJeff('mad'); } }
  runRace(dt); runOrders(dt); runHelper(dt);
  if (G.phase === 'open') { G.t += dt; while (G.plan.length && G.plan[0] <= G.t) { if (G.cust.filter(c => !c.walker).length > (S.up ? 10 : 7) + (S.wide ? 3 : 0) + (S.helper ? 1 : 0)) { G.plan[0] = G.t + 4; break; } G.plan.shift(); const c = addPerson(false); G.today.came++; if (c.p.kid && Math.random() < (toysOut() ? .5 : 0)) { const f = addPerson(false, pick(['boy', 'girl'])); f.x = c.x + Math.sign(c.x) * .7; f.z = c.z + .3; G.today.came++; } } setTimeSlow(G.t / DAY); if (G.t >= DAY) closeShop(); }
  if (G.phase === 'closing' && !G.cust.some(c => !c.walker && (c.st !== 'leave' || c.z < 8)) && !Bench.on && !G.card && !G.away) endDay();
}
let slow = 0; const setTimeSlow = t => { if (Math.abs(t - slow) > .006) { slow = t; setTime(t); } };

// ---------- what you can do with what you're looking at ----------
const benchBox = new THREE.Box3(V3(-2.7, .6, -6), V3(1.3, 2.1, -4.85)), regBox = new THREE.Box3(V3(-1.1, 1, 1.5), V3(-.4, 1.65, 2.1)), radBox = new THREE.Box3(V3(-3.25, 1, 1.55), V3(-2.75, 1.4, 1.9)), scrapBox = new THREE.Box3(V3(3.95, 0, -3.95), V3(4.85, .6, -3.25)), doorBox = new THREE.Box3(V3(-.55, .8, 7.95), V3(.55, 2.1, 8.25)), gumBox = new THREE.Box3(V3(2.5, .5, 2.16), V3(3, 1.45, 2.68)), ribBox = new THREE.Box3(V3(3.1, .3, 2.6), V3(4, 2.1, 2.78)), slideBox = new THREE.Box3(V3(-4.95, FL, 1.2), V3(-4.25, FL + 1.3, 1.85)), bedBox = new THREE.Box3(V3(3.4, FL + .1, -5.95), V3(4.95, FL + 1, -3.8)), phoneBox = new THREE.Box3(V3(-.05, 1, 1.55), V3(.3, 1.3, 2.18)), truckBox = new THREE.Box3(V3(TRUCK.x - 2.1, .3, TRUCK.z - .95), V3(TRUCK.x + 2.2, 2.3, TRUCK.z + .95)), jDoorBox = new THREE.Box3(V3(1.2, .3, 21.1), V3(2.45, 2.4, 21.4)), jWinBox = [0, 1, 2, 3, 4].map(i => new THREE.Box3(V3(-2.62 + i * .72, .6, 21.25), V3(-1.96 + i * .72, 1.3, 22))), rad2Box = new THREE.Box3(V3(-4.95, FL + .85, -4.5), V3(-4.45, FL + 1.25, -4));
const calBox = new THREE.Box3(V3(.42, 1.36, -.16), V3(1.08, 2.14, -.09)), pileBox = new THREE.Box3(V3(PILE.x - .95, 0, -1.12), V3(PILE.x + .95, 1.25, -.14)), theaterBox = new THREE.Box3(V3(THX - 2.45, .3, 21), V3(THX + 2.45, 2.75, 21.4)), tvBox = new THREE.Box3(V3(4.34, FL + .28, -2.2), V3(4.7, FL + .92, -1.3));
const slotBox = World.slots.map(s => { const w = s.kind === 'big' ? .52 : .22; return new THREE.Box3(V3(s.pos.x - w, s.pos.y - .04, s.pos.z - w - .02), V3(s.pos.x + w, s.pos.y + (s.kind === 'big' ? 1.12 : .46), s.pos.z + w + .02)); });
// An empty spot is easy to hit while you're carrying something
const slotWide = World.slots.map((s, i) => { const b = slotBox[i].clone(); b.min.y -= .06; b.max.y += .1; const k = s.kind === 'table' ? .08 : .2; s.kind === 'shelf' && s.ax !== 'x' ? b.expandByVector(V3(.05, 0, k)) : s.ax === 'x' || s.kind === 'up' || s.kind === 'fav' ? b.expandByVector(V3(.15, 0, .05)) : s.kind === 'play' || s.kind === 'big' ? b.expandByVector(V3(.08, 0, .08)) : b.expandByVector(V3(s.kind === 'window' ? .3 : k, 0, k)); return b; });
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), hitV = V3(), cb = new THREE.Box3();
function aimAt(nx, ny) {
  ndc.set(nx, ny); ray.setFromCamera(ndc, cam); let best = null, bd = 2.9; const tryBox = (b, o, reach = 2.9) => { if (ray.ray.intersectBox(b, hitV)) { const d = hitV.distanceTo(cam.position); if (d < bd && d < reach) { bd = d; best = { ...o, box: b }; } } };
  if (G.phase === 'party' || G.phase === 'zoom' || G.ride) return null; if (G.place) { placeAim(tryBox); return best; }
  tryBox(benchBox, { id: 'bench' }); tryBox(regBox, { id: 'reg' }); tryBox(radBox, { id: 'radio' }); tryBox(scrapBox, { id: 'scrap' }); tryBox(doorBox, { id: 'door' }); tryBox(gumBox, { id: 'gum' }); tryBox(phoneBox, { id: 'phone' }); tryBox(calBox, { id: 'cal' }, 2.3); if (S.pile.length) tryBox(pileBox, { id: 'pile' }); if (P.z > 8.2) { tryBox(theaterBox, { id: 'theater' }); if (fairToday()) tryBox(World.fairSignBox, { id: 'fairsign' }); if (S.truck && !G.away) tryBox(truckBox, { id: 'truck' }, 2.4); if (S.jeff && S.jeff.open) { tryBox(jDoorBox, { id: 'jdoor' }); S.jeff.copies.forEach((c, i) => tryBox(jWinBox[i], { id: 'jwin', i }, 3.2)); } }
  if (!S.up) tryBox(ribBox, { id: 'ribbon' }); else { tryBox(slideBox, { id: 'slide' }, 2.2); tryBox(bedBox, { id: 'bed' }); tryBox(tvBox, { id: 'tv' }); tryBox(rad2Box, { id: 'radio' }); }
  slotBox.forEach((b, i) => { if (S.shelf[i]) tryBox(b, { id: 'slot', i }); else if (S.crate.length && !World.slots[i].busy && (S.wide || !World.slots[i].w)) tryBox(slotWide[i], { id: 'slot', i }); }); if (best && best.id === 'slot') best.box = slotBox[best.i];
  for (const c of G.cust) { if (c.walker && !c.jeff || c.jeff === 'home' || c.jeff === 'mad' && P.z < 14 || c.st === 'leave' && c.z > 8) continue; cb.min.set(c.x - .28, c.y + .2, c.z - .28); cb.max.set(c.x + .28, c.y + c.p.height, c.z + .28); if (ray.ray.intersectBox(cb, hitV)) { const d = hitV.distanceTo(cam.position); if (d < bd + .1) { bd = d; best = { id: 'cust', c, box: cb.clone() }; } } }
  if (best) for (const w of World.walls) if (ray.ray.intersectBox(w, hitV) && hitV.distanceTo(cam.position) < bd - .05) return null;
  return best;
}
const canShow = c => c.z < 8 && !c.toy && !c.play && c.sl == null && ['think', 'go', 'look', 'leave'].includes(c.st);
function actionsFor(t) {
  const A = [], top = S.crate[S.crate.length - 1]; let tipT = '', sub = '';
  if (t && (t.id === 'spot' || t.id === 'folk')) { const r = placeActions(t); if (top && !r.A.some(a => a[0] === 'F')) r.A.push(['F', `Play with ${top.name}`, () => { G.hold = 2.6; toySound(top.spec); }]); return { tipT: '', sub: '', ...r }; }
  if (t) {
    if (t.id === 'cal') { tipT = `${theDate().toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}, ${theDate().getFullYear()}`; if (G.phase === 'morning' && S.tut > 4) A.push(['E', 'Skip ahead to something fun', calendarCard]); else sub = 'You can skip ahead in the morning, before you open.'; }
    if (t.id === 'pile') { const g = S.pile[0]; tipT = 'Toys from your factory'; sub = S.pile.map(p => `${p.n} ${p.t.name}${p.n > 1 && !/s$/.test(p.t.name) ? 's' : ''}`).join(', '); A.push(['E', 'Put them on the empty shelves', fillShelves]); if (room(g.t)) A.push(['F', 'Pick up as many as you can', takePile]); }
    if (t.id === 'theater') { const id = tvShow(); tipT = 'The Theater'; if (id) A.push(['E', 'Buy a ticket (10¢)', () => { if (S.money < 10) return; S.money -= 10; watchShow(id, 'movie'); }]); else sub = 'Nothing is playing yet. Come back soon!'; }
    if (t.id === 'tv') { const id = tvShow(); tipT = 'Your television'; if (id) A.push(['E', 'Watch TV', () => watchShow(id, 'tv')]); else sub = 'Nothing good is on yet.'; }
    if (t.id === 'fairsign') { const r = fairSignUse(); tipT = r.tipT; sub = r.sub; A.push(...r.A); }
    if (t.id === 'bench') A.push(['E', 'Make a toy', () => Bench.open()]);
    if (t.id === 'reg') { const c = payable(); if (c) { tipT = `${c.toy.name}, ${money(c.toy.price)}`; A.push(['E', 'Ring them up', () => sell(c)]); } else { tipT = 'Cash register'; sub = G.queue.length ? 'They\'re on their way over.' : 'Nobody is waiting to pay.'; } }
    if (t.id === 'radio') { const f = fadNow(), n = S.next && fadOf(S.next.id); sub = f ? `"Everybody wants ${f.name}!"` : n ? `"Get ready for ${n.name}!"` : ''; }
    if (t.id === 'radio') A.push(['E', S.radio ? 'Turn the radio off' : 'Turn the radio on', () => { S.radio = Snd.radio = !S.radio; Sfx.click(); save(); }]);
    if (t.id === 'gum') A.push(['E', 'Get a gumball (1¢)', () => { if (S.money < 1) return; S.money--; Sfx.pop(); toast(`You got a ${pick(['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink'])} gumball!`); }]);
    if (t.id === 'scrap') { tipT = 'Scrap box'; if (top) A.push(['E', `Take apart ${top.name} (+${money(toyCost(top.spec) * .6)})`, () => { S.crate.pop(); S.money += Math.round(toyCost(top.spec) * .6); showCarry(); Sfx.pop(); save(); }]); else sub = 'Bring a toy here to take it apart for parts.'; }
    if (t.id === 'ribbon') { tipT = 'The second floor'; sub = S.money >= UPCOST ? 'Giant toys, a play room, a slide, and your own apartment!' : `Save up ${dollars(UPCOST)} to open it. You have ${dollars(S.money)}.`; if (S.money >= UPCOST) A.push(['E', `Cut the ribbon (${dollars(UPCOST)})`, buyUpstairs]); }
    if (t.id === 'slide') A.push(['E', 'Slide down!', () => { P.slide = 0; Sfx.slide(); }]);
    if (t.id === 'bed') { if (G.phase === 'night') A.push(['E', 'Go to sleep', sleep]); else { tipT = 'Your bed'; sub = 'No time for a nap. There are toys to sell!'; } }
    if (t.id === 'door') { if (G.phase === 'morning') A.push(['E', 'Open the shop', openShop]); else if (G.phase === 'open') A.push(['E', 'Close early', closeShop]); else tipT = G.phase === 'night' ? 'Closed for the night' : 'Closed'; }
    if (t.id === 'slot') { const toy = S.shelf[t.i], s = World.slots[t.i]; if (toy) { const st = S.stats[toy.key]; tipT = `${toy.name}, ${money(toy.price)}`; sub = (toy.fac ? 'Factory-made. ' : '') + (st ? `Loved ${st.love} · Okay ${st.ok} · No thanks ${st.nope}` : 'Nobody has tried it yet.'); if (s.kind === 'play') { tipT = toy.name; sub = 'Left out for kids to try.'; } if (s.kind === 'fav') { tipT = toy.name; sub = 'One of your favorites. Not for sale!'; } if (room(toy)) A.push(['E', 'Pick up', () => { if (!S.shelf[t.i]) return; S.crate.push(toy); S.shelf[t.i] = null; if (s.busy) { leaveSlot(s.busy); } showSlot(t.i); showCarry(); Sfx.take(); save(); }]); A.push(['F', 'Play', () => playShelf(t.i)]); if (SALE[s.kind]) A.push(['R', 'Change price', () => priceCard(t.i)]); }
      else if (top && (s.kind === 'big') !== isBig(top.spec)) { tipT = isBig(top.spec) ? 'Too big for this spot' : 'This stand is for giant toys'; sub = isBig(top.spec) ? 'Giant toys go on the round stands upstairs.' : 'Make one at your workbench.'; }
      else if (top && s.kind === 'play') { tipT = 'Play Room'; sub = 'Kids can try toys here, but not buy them.'; A.push(['E', `Leave ${top.name} out to play with`, () => place(t.i)]); }
      else if (top && s.kind === 'fav') A.push(['E', `Keep ${top.name} here`, () => place(t.i)]); else if (top) { tipT = s.kid ? '' : 'Top shelf'; sub = s.kid ? '' : 'Kids can\'t reach up here.'; A.push(['E', `Put ${top.name} here`, () => place(t.i)]); } }
    if (t.id === 'phone') { if (G.order && G.order.st === 'ring') A.push(['E', 'Answer the telephone', answerPhone]); else { tipT = 'Telephone and catalog'; A.push(['E', 'See what you can buy', catalog]); } }
    if (t.id === 'truck') { const o = G.order; if (o && o.st === 'wait') { if (S.crate.some(t => t.key === o.key)) A.push(['E', `Send the ${o.name} to ${o.who}`, loadTruck]); else { tipT = `${Cap(o.who)} wants a ${o.name}`; sub = 'Bring one here to send it.'; } } else { tipT = 'Your delivery truck'; if (S.factory && (G.phase === 'morning' || G.phase === 'night')) A.push(['E', 'Ride to the toy factory', () => goPlace('factory')]); else sub = 'Listen for the telephone while you\'re open.'; } }
    if (t.id === 'jwin') { const c = S.jeff.copies[t.i]; tipT = `${c.name}, ${money(c.price)}`; sub = `It's wobbly, and it looks a lot like your ${c.of}.`; }
    if (t.id === 'jdoor') { tipT = 'The Best Toys and Prices'; A.push(['E', 'Knock on the door', () => { Sfx.hammer(false); toast(pick(['Jeff yells, "No peeking!"', 'Jeff yells, "Go make your own toys! I need new ideas!"', 'Jeff yells, "We\'re closed! To YOU!"'])); }]); }
    if (t.id === 'cust' && t.c.jeff) { const c = t.c; if (c.jeff === 'spy') A.push(['E', 'Shoo! Go away!', () => shooJeff(c)]); else { if (top && c.jeff === 'visit') A.push(['E', `Show Jeff ${top.name}`, () => jeffSees(c, top)]); A.push([A.length ? 'F' : 'E', 'Talk to Jeff', () => { say(c, pick(c.jeff === 'mad' ? JEFF_LINES.mad : c.taste.lines), 4); c.wait = 2.6; Sfx.click(); }]); } }
    else if (t.id === 'cust') { const c = t.c; if (c === payable()) { tipT = `${c.toy.name}, ${money(c.toy.price)}`; A.push(['E', 'Ring them up', () => sell(c)]); } else if (c.st === 'queue') tipT = 'Waiting in line'; else if (c.st !== 'hold' && c.st !== 'react') { if (top && canShow(c)) A.push(['E', `Show them ${top.name}`, () => handOver(c)]); A.push([top && canShow(c) ? 'F' : 'E', 'Talk', () => chat(c)]); } else tipT = 'They\'re thinking it over…'; }
  }
  if (top && !A.some(a => a[0] === 'F')) A.push(['F', `Play with ${top.name}`, () => { G.hold = 2.6; toySound(top.spec); }]);
  if (!t && !tipT && !G.touch && !locked && G.freed) sub = 'Click the shop to keep playing.';
  return { A, tipT, sub };
}
function place(i) { const t = S.crate.pop(); if (!t) return; S.shelf[i] = t; showSlot(i); showCarry(); Sfx.put(); if (S.tut === 1 && SALE[World.slots[i].kind]) S.tut = 2; save(); }
function playShelf(i, dur = 2.6) { const s = World.slots[i], t = S.shelf[i]; if (!t || s.play) return; const m = buildToy(t.spec, true); m.position.copy(s.g.position); m.rotation.copy(s.g.rotation); scene.add(m); s.g.visible = false; s.play = { m, t: 0, i, dur }; toySound(t.spec); }
let acts = { A: [] }, actKey = '';
function showActions() {
  const t = G.target; acts = actionsFor(t); const k = acts.A.map(a => a[0] + a[1]).join('|') + acts.tipT + acts.sub; if (k !== actKey) { actKey = k; $('acts').innerHTML = acts.A.map((a, i) => `<button data-i="${i}"><kbd>${a[0]}</kbd>${esc(a[1])}</button>`).join(''); $('tip').hidden = !acts.tipT && !acts.sub; $('tip').innerHTML = esc(acts.tipT) + (acts.sub ? `<small>${esc(acts.sub)}</small>` : ''); }
  $('aim').className = t ? 'on' : ''; frameL.visible = !!t && !['bench', 'door', 'cust', 'bed', 'slide', 'ribbon', 'truck', 'jdoor', 'spot', 'folk', 'theater', 'fairsign'].includes(t.id); if (t && frameL.visible) { t.box.getCenter(frameL.position); t.box.getSize(frameL.scale); }
}
const act = k => { const a = acts.A.find(a => a[0] === k); if (a) a[2](); };

// ---------- windows ----------
function card(html, big) { G.card = true; $('card').innerHTML = html; $('over').hidden = false; $('card').scrollTop = 0; const b = $('card').querySelector('[data-focus]') || $('card').querySelector('button'); b && b.focus({ preventScroll: true }); }
function uncard() { G.card = false; $('over').hidden = true; relock(); }
let priceI = -1, priceV = 0; const stepPrice = (p, d) => { const s = p + (d > 0 ? 0 : -1) >= 500 ? 25 : p + (d > 0 ? 0 : -1) >= 100 ? 10 : p + (d > 0 ? 0 : -1) >= 30 ? 5 : 1; return clamp(p + d * s, 1, 3000); };
function priceCard(i) { unlock(); priceI = i; priceV = S.shelf[i].price; const t = S.shelf[i], w = toyWorth(t.spec, t.q); card(`<h2>${esc(t.name)}</h2><div class="row"><span>Price</span><span class="step"><button data-a="p-" aria-label="Lower">−</button><output id="pv">${money(priceV)}</output><button data-a="p+" aria-label="Higher">+</button></span></div><p class="note">Toys like this usually go for ${tidy(w * .85)} to ${tidy(w * 1.15)}. If people love it, they'll pay more.</p><div class="end"><button class="big" data-a="pok">Set the price</button></div>`); }
function book() { if (G.card) return; unlock(); const L = Object.values(S.stats).sort((a, b) => b.love - a.love || b.sold - a.sold); card(`<h2>Toy notebook</h2>${fairHtml()}${L.length ? `<ul class="list">${L.map(s => `<li><img src="${thumb(s.spec)}" alt=""><span>${esc(s.name)}<small>Loved ${s.love} · Okay ${s.ok} · No thanks ${s.nope}</small></span><span>${s.sold} sold ${S.own.some(o => o.key === toyKey(s.spec)) ? '<em>Hit!</em>' : ''}</span></li>`).join('')}</ul>` : '<p>Once customers try your toys, you\'ll see here what they thought of each one.</p>'}<div class="end"><button class="big" data-a="close">Back to the shop</button></div>`); }
function help() { if (G.card) return; unlock(); card(`<h2>How to play</h2>${G.touch ? '<p>Move with the round stick. Drag anywhere else to look around. Tap a red button to do things.</p>' : '<div class="keys"><kbd>W A S D</kbd><span>Walk (arrow keys work too)</span><kbd>Mouse</kbd><span>Look around. Press Esc to get your cursor back.</span><kbd>E</kbd><span>Do the thing on the red button (or click)</span><kbd>F</kbd><span>Play with a toy, or talk</span><kbd>R</kbd><span>Change a price</span><kbd>Q</kbd><span>Switch the toy you\'re holding</span><kbd>N</kbd><span>Toy notebook</span></div>'}<p><b>Blueprints</b> are the safe choice. <b>Inventions</b> are a gamble: some flop, and some make the whole town go crazy. If three people love one, it becomes your own blueprint.</p><p>Listen to what customers say, then hand them a toy that fits. Toys in the front window bring in more people. Kids can't reach the top shelves.</p><p>${S.up ? 'Leave toys out in the <b>Play Room</b>. When a kid loves one, the others will want one too, so keep extras on the shelves. Giant toys sell for a lot, but you can only carry one at a time.' : `Save up ${dollars(UPCOST)} to open the <b>second floor</b>.`}</p><p>Listen to the radio for <b>fads</b>, and use the <b>telephone</b> on the counter to buy big things. Watch out for <b>Jeff</b>! He copies your best toys, so shoo him away when he spies on you. Sell more than he does to win a star.</p><p>When a <b>show</b> is a hit on TV, kids want toys from it. Every September, enter your best handmade toy in the <b>Big Toy Fair</b>. After the <b>New Year's Eve</b> party, you can zoom ahead ten years! To get anywhere faster, skip ahead with the <b>calendar</b> in your workshop.</p><p class="note">Your shop saves by itself in this browser.</p><claude-share></claude-share><div class="end"><button class="big" data-a="close">Back to the shop</button></div>`); }
$('card').addEventListener('click', e => { const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return; Sfx.click(); if (a === 'next') nextDay(); if (a === 'night') night(); if (a === 'close') uncard(); if (a === 'p-' || a === 'p+') { priceV = stepPrice(priceV, a === 'p+' ? 1 : -1); $('pv').textContent = money(priceV); } if (a === 'pok') { if (S.shelf[priceI]) { S.shelf[priceI].price = priceV; showSlot(priceI); save(); } uncard(); } if (a === 'buy') buy(e.target.closest('[data-v]').dataset.v); if (a === 'wipe') { S = fresh(); begin(); } if (a === 'keep') uncard(); const v = e.target.closest('[data-a]').dataset.v; if (a === 'jump' || a === 'stay') partyChoice(a === 'jump'); if (a === 'skip') skipTo(+v); if (a === 'fpick') facPick(+v); if (a === 'fair') fairPick(+v); if (a === 'chan') nextChannel(); });

// ---------- looking and walking ----------
const keys = {}, view = $('view'); let locked = false, everLocked = false;
const playing = () => G.phase !== 'title' && !G.card && !Bench.on;
// The mouse looks around, and its cursor stays hidden while you play. Best is when the browser lets the
// game hold on to the mouse. If it won't, looking still works by just moving the mouse ("free look").
// G.freed means the player pressed Esc to get the cursor back.
function relock() {
  if (G.touch || !playing()) return; G.freed = false; free.edge = 0; view.focus({ preventScroll: true });
  if (locked || G.noLock > 2 || navigator.userActivation && !navigator.userActivation.isActive) return;
  if (!view.requestPointerLock) { G.noLock = 9; return; } try { const p = view.requestPointerLock(); if (p && p.catch) p.catch(lockFail); } catch (e) { lockFail(); }
}
let failAt = 0; const lockFail = () => { if (everLocked || performance.now() - failAt < 400) return; failAt = performance.now(); G.noLock++; };
const unlock = () => { for (const k in keys) keys[k] = false; if (document.pointerLockElement) document.exitPointerLock(); };
document.addEventListener('pointerlockchange', () => { const was = locked; locked = document.pointerLockElement === view; if (locked) { everLocked = true; G.freed = false; if (!playing()) document.exitPointerLock(); } else if (was && playing()) G.freed = true; }); document.addEventListener('pointerlockerror', lockFail);
const look = (dx, dy, k) => { P.yaw -= clamp(dx, -160, 160) * k; P.pitch = clamp(P.pitch - clamp(dy, -160, 160) * k, -1.35, 1.3); };
document.addEventListener('mousemove', e => { if (locked && playing()) look(e.movementX, e.movementY, .0023); });
// Free look: moving the mouse turns your head. At the side of the screen you keep turning, and coming back doesn't turn you around again.
const free = { edge: 0, on: false }, looking = () => playing() && !G.touch && !locked && !G.freed;
function freeMove(e) { const nx = e.clientX / innerWidth * 2 - 1; let dx = e.movementX; free.on = true; free.x = nx; if (free.edge && Math.sign(dx) === -free.edge) { if (Math.abs(nx) > .3) dx = 0; else free.edge = 0; } look(dx, e.movementY, .0031); }
function freeTurn(dt) { if (!looking() || !free.on) return; const a = Math.abs(free.x || 0); if (a > .8) { free.edge = Math.sign(free.x); P.yaw -= free.edge * Math.min(1, (a - .8) / .17) * 2.7 * dt; } }
document.addEventListener('mouseleave', () => { free.on = false; });
const ptr = {}, stick = { x: 0, y: 0, id: null }, mouse = { x: 0, y: 0 };
view.addEventListener('contextmenu', e => e.preventDefault());
view.addEventListener('pointerdown', e => {
  if (e.pointerType === 'mouse' && G.touch) { G.touch = false; touchUi(); }
  soundStart(); mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = 1 - e.clientY / innerHeight * 2; if (e.pointerType === 'touch' && !G.touch) { G.touch = true; touchUi(); }
  if (Bench.on) { try { view.setPointerCapture(e.pointerId); } catch (_) { } ptr[e.pointerId] = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, d: 0 }; return; }
  if (!playing()) return; if (e.pointerType !== 'touch') { if (e.button) return; if (G.freed) { relock(); return; } act('E'); if (!locked) relock(); return; }
  try { view.setPointerCapture(e.pointerId); } catch (_) { } const st = e.pointerType === 'touch' && e.clientX < innerWidth * .42 && e.clientY > innerHeight * .5 && stick.id === null; ptr[e.pointerId] = { x: e.clientX, y: e.clientY, d: 0, st, t: G.time }; if (st) { stick.id = e.pointerId; const r = $('stick').getBoundingClientRect(); stick.cx = r.left + r.width / 2; stick.cy = r.top + r.height / 2; moveStick(e); }
});
function moveStick(e) { let x = (e.clientX - stick.cx) / 46, y = (e.clientY - stick.cy) / 46; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } stick.x = x; stick.y = y; $('stick').firstElementChild.style.transform = `translate(${x * 36}px,${y * 36}px)`; }
view.addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = 1 - e.clientY / innerHeight * 2; if (e.pointerType === 'mouse' && looking()) return freeMove(e); const p = ptr[e.pointerId]; if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; p.d += Math.abs(dx) + Math.abs(dy); if (Bench.on) { Bench.spin(dx, dy); return; } if (p.st) return moveStick(e); look(dx, dy, .0052); });
const lift = e => { const p = ptr[e.pointerId]; delete ptr[e.pointerId]; if (!p) return; if (p.st) { stick.id = null; stick.x = stick.y = 0; $('stick').firstElementChild.style.transform = ''; return; } if (e.type === 'pointercancel' || p.d > 9) return; const nx = e.clientX / innerWidth * 2 - 1, ny = 1 - e.clientY / innerHeight * 2; if (Bench.on) return Bench.tap(nx, ny); if (!playing()) return; const t = aimAt(nx, ny); if (t) { const a = actionsFor(t).A[0]; if (a) a[2](); } };
view.addEventListener('pointerup', lift); view.addEventListener('pointercancel', lift);
const KEY = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', KeyD: 'r', ArrowLeft: 'tl', ArrowRight: 'tr', ShiftLeft: 'run', ShiftRight: 'run' };
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return; if (G.phase === 'title') return;
  if (G.card) { if (e.code === 'Escape' && G.phase !== 'report') uncard(); return; }
  if (Bench.on) { if ((e.code === 'Space' || e.code === 'KeyE') && Bench.step === 'build') { e.preventDefault(); if (!e.repeat) Bench.press(); } if (e.code === 'Escape') Bench.close(); return; }
  if (e.code === 'Escape' && !G.touch) { if (locked) document.exitPointerLock(); else if (G.freed) relock(); else G.freed = true; return; }
  if (KEY[e.code]) { keys[KEY[e.code]] = true; e.preventDefault(); } if (e.repeat) return; if (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter' && e.target === view) { e.preventDefault(); act('E'); } if (e.code === 'KeyF') act('F'); if (e.code === 'KeyR') act('R'); if (e.code === 'KeyQ') switchCarry(); if (e.code === 'KeyN') book(); if (e.code === 'KeyH') help(); if (e.code === 'KeyM') toggleSound();
});
addEventListener('keyup', e => { if (KEY[e.code]) keys[KEY[e.code]] = false; if (Bench.on && (e.code === 'Space' || e.code === 'KeyE')) Bench.release(); }); addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
$('acts').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { soundStart(); const a = acts.A[b.dataset.i]; a && a[2](); if (!G.touch && !locked) relock(); } });
$('crate').onclick = switchCarry; $('bBook').onclick = book; $('bHelp').onclick = help; $('bSound').onclick = toggleSound;
function toggleSound() { soundStart(); S.sound = !S.sound; setSound(S.sound); soundIcon(); save(); }
const soundIcon = () => { $('waves').style.display = S.sound ? '' : 'none'; $('muted').style.display = S.sound ? 'none' : ''; };
function touchUi() { document.body.classList.toggle('touch', G.touch); $('stick').hidden = !G.touch; }

let stepAt = 0;
function walk(dt) {
  freeTurn(dt);
  if (P.slide != null) { // down the slide!
    P.slide += dt / 2.3; const u = clamp(P.slide * (.55 + P.slide * .45), 0, 1), q = World.slideCurve.getPointAt(u), t = World.slideCurve.getTangentAt(u); P.x = q.x; P.z = q.z; P.y = q.y; const want = Math.atan2(-t.x, -t.z), da = ((want - P.yaw + Math.PI * 3) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; P.yaw += da * Math.min(1, dt * 9); P.pitch = lerp(P.pitch, u < .9 ? -.2 : -.05, Math.min(1, dt * 5)); P.eye = lerp(P.eye, .78, Math.min(1, dt * 7)); P.mv = 0;
    if (u >= 1) { P.slide = null; Object.assign(P, { x: -3.05, z: .62, y: 0 }); Sfx.put(); } return;
  }
  if (G.ride) { P.mv = 0; return; } P.eye = lerp(P.eye, 1.6, Math.min(1, dt * 6));
  if (keys.tl) P.yaw += dt * 2; if (keys.tr) P.yaw -= dt * 2;
  let f = (keys.f ? 1 : 0) - (keys.b ? 1 : 0) - stick.y, r = (keys.r ? 1 : 0) - (keys.l ? 1 : 0) + stick.x; const l = Math.hypot(f, r); if (l > 1) { f /= l; r /= l; }
  const sp = (keys.run ? 4.6 : 3.1) * dt, s = Math.sin(P.yaw), c = Math.cos(P.yaw), px = P.x, pz = P.z; P.x += (-s * f + c * r) * sp; P.z += (-c * f - s * r) * sp;
  const pl = placeNow(); if (pl) { P.x = clamp(P.x, pl.ox + pl.x0, pl.ox + pl.x1); P.z = clamp(P.z, pl.z0, pl.z1); } else if (G.phase === 'party' || G.phase === 'zoom') { P.x = clamp(P.x, -6, 6); P.z = clamp(P.z, 12.6, 19.6); } else {
  P.x = clamp(P.x, P.z > 8.1 ? -13.5 : S.wide && P.y < 1 && P.z > 0 ? -11.9 : -4.9, P.z > 8.1 ? 13.5 : 4.9); P.z = clamp(P.z, -5.9, upHere() ? 7.7 : 20.8); }
  for (let k = 0; k < 2; k++) for (const b of pl ? pl.cols : World.colliders) { if (b.navOnly || P.y < b.lo || P.y >= b.hi) continue; const cx = clamp(P.x, b.x0, b.x1), cz = clamp(P.z, b.z0, b.z1), dx = P.x - cx, dz = P.z - cz, d = Math.hypot(dx, dz), R = .27; if (d < R) { if (d > 1e-5) { P.x = cx + dx / d * R; P.z = cz + dz / d * R; } else { const q = [P.x - b.x0, b.x1 - P.x, P.z - b.z0, b.z1 - P.z], m = q.indexOf(Math.min(...q)); if (m === 0) P.x = b.x0 - R; if (m === 1) P.x = b.x1 + R; if (m === 2) P.z = b.z0 - R; if (m === 3) P.z = b.z1 + R; } } }
  P.y = pl ? 0 : groundAt(P.x, P.z, P.y); const mv = Math.hypot(P.x - px, P.z - pz); P.bob += mv * 4.4; P.mv = lerp(P.mv || 0, mv / dt / 3, .15); if (P.bob - stepAt > Math.PI) { stepAt = P.bob; Sfx.step(); }
}

// ---------- the workbench ----------
const Bench = {
  on: false, k: 0, step: 'pick', tab: 'bp', slot: 'body', qty: 1, color: 'red', toy: null, ry: .5, rx: 0, spec: null,
  inv: { mat: 'wood', body: 'car', head: 'duck', bottom: 'wheels', sides: 'wings', special: 'none', colors: {} }, bpId: 'top',
  open() { this.on = true; this.step = 'pick'; this.wind = 0; unlock(); $('bench').hidden = false; $('hud').style.visibility = 'hidden'; Sfx.take(); this.show(); },
  close() { if (!this.on) return; this.on = false; $('bench').hidden = true; $('hud').style.visibility = ''; discard(this.toy); this.toy = null; for (const k in toolM) toolM[k].visible = false; P.yaw = 0; P.pitch = -.12; P.x = -.7; P.z = -4.2; hudWas = ''; showCarry(); relock(); },
  blue() { return [...S.own.map(o => ({ ...o, own: true, pop: 0 })), ...BLUEPRINTS].find(b => b.id === this.bpId); },
  current() { return this.tab === 'bp' ? this.blue().spec : this.inv; },
  max() { if (isBig(this.current())) return 1; const n = S.made[this.tab === 'bp' ? this.bpId : 'inv-' + toyKey(this.inv)] || 0; return n >= 5 ? 4 : n >= 3 ? 3 : n >= 1 ? 2 : 1; },
  preview(spec, live = true) { discard(this.toy); const t = this.toy = buildToy(spec, live); t.position.set(-.7, .98, -5.3); t.scale.setScalar(isBig(spec) ? .52 : 1.25); scene.add(t); },
  show() {
    const s = this.current(), M = $('mid'), F = $('foot'), top = M.scrollTop; this.qty = clamp(this.qty, 1, Math.min(this.max(), room() || 1));
    if (this.step === 'pick') {
      $('bT').textContent = 'What will you make?'; this.preview(s);
      const tabs = `<div class="tabs"><button data-a="tab" data-v="bp" aria-pressed="${this.tab === 'bp'}">Blueprints</button><button data-a="tab" data-v="inv" aria-pressed="${this.tab === 'inv'}">Invent your own</button></div>`;
      if (this.tab === 'bp') M.innerHTML = tabs + `<div class="bps">${S.own.map(o => ({ ...o, own: 1, pop: 0 })).concat(bpList()).map(b => bpOpen(b) ? `<button data-a="bp" data-v="${esc(b.id)}" class="${b.own ? 'own' : ''}" aria-pressed="${b.id === this.bpId}"><img alt="" src="${thumb(b.spec)}">${esc(b.name)}<small>costs ${money(toyCost(b.spec))}</small></button>` : `<button disabled><span class="q">?</span>${esc(b.name)}<small>${b.hol ? `comes at ${HOLS[b.hol].name.replace('the ', '')}` : b.up ? 'needs the second floor' : `at ${b.pop} town talk`}</small></button>`).join('')}</div>`;
      else { const cur = this.slot === 'mat' ? Object.entries(MATERIALS).map(([k, m]) => [k, m.name, matOpen(k) ? 0 : m.unlock]) : Object.entries(PARTS[this.slot]).filter(([, p]) => p[4] !== 'big' && !lockHidden(p[4])).map(([k, p]) => [k, p[0], partOpen(p) ? 0 : p[4]]); M.innerHTML = tabs + `<div class="tabs slots">${[...SLOTS, 'mat'].map(k => `<button data-a="slot" data-v="${k}" aria-pressed="${this.slot === k}">${SLOT_NAMES[k]}</button>`).join('')}</div><div class="chips">${cur.map(([k, n, u]) => `<button data-a="part" data-v="${k}" ${u ? 'disabled' : ''} aria-pressed="${s[this.slot] === k}">${u ? `${n} at ${HOLS[u] ? HOLS[u].name.replace('the ', '') : u + ' town talk'}` : n}</button>`).join('')}</div>`; }
      const v = toyTags(s), T = TAGS.map(t => [t, v[t]]).filter(t => t[1] >= .8).sort((a, b) => b[1] - a[1]).slice(0, 4); M.innerHTML += `<div class="bars">${T.map(([t, n]) => `<span>${TAG_NAMES[t]}</span><i><b style="width:${clamp(n / 5, .08, 1) * 100}%"></b></i>`).join('')}</div>`; M.innerHTML += fitNote(s); if (this.tab === 'inv') M.innerHTML += '<button class="plain" data-a="dice">Surprise me</button>';
      const cost = toyCost(s) * this.qty, full = !room({ spec: s }), poor = S.money < cost; F.innerHTML = `<div class="row"><span>${MATERIALS[s.mat].name}, sells for about ${tidy(toyWorth(s, .8))}</span>${this.max() > 1 ? `<span class="step"><button data-a="q-" aria-label="Fewer">−</button><output>${this.qty}</output><button data-a="q+" aria-label="More">+</button></span>` : ''}</div><button class="big" data-a="build" ${full || poor && toyCost(s) > 9 ? 'disabled' : ''}>${full ? (isBig(s) ? 'Put down your other toys first' : 'Your hands are full') : poor && toyCost(s) > 9 ? 'Not enough money' : `Build ${this.qty > 1 ? this.qty : 'it'} for ${money(Math.min(cost, S.money))}`}</button>`;
    }
    if (this.step === 'build') { const g = Games[MATERIALS[s.mat].tool]; $('bT').textContent = g.title; M.innerHTML = `<canvas id="game"></canvas><p class="note" id="gn">${g.how}</p>`; F.innerHTML = `<button class="big alt" id="hit">${g.button}</button>`; const h = $('hit'); h.onpointerdown = e => { e.preventDefault(); soundStart(); this.press(); }; h.onpointerup = h.onpointerleave = h.onpointercancel = () => this.release(); }
    if (this.step === 'paint') { $('bT').textContent = 'Paint it'; const sp = this.spec, slots = partSlots(sp), bpC = this.tab === 'bp'; M.innerHTML = `<p class="note">Pick a color, then ${G.touch ? 'tap' : 'click'} the parts of the toy. Drag to turn it around.</p><div class="sw">${Object.entries(COLORS).map(([k, c]) => `<button data-a="color" data-v="${k}" style="background:${c[1]}" aria-label="${c[0]}" title="${c[0]}" aria-pressed="${this.color === k}"></button>`).join('')}</div><div class="chips">${slots.map(k => `<button data-a="paint" data-v="${k}"><span class="dot" style="background:${sp.colors[k] ? COLORS[sp.colors[k]][1] : MATERIALS[sp.mat].raw}"></span>${k === 'body' || k === 'trim' ? SLOT_NAMES[k] : PARTS[k][sp[k]][0]}</button>`).join('')}</div><div class="chips"><button data-a="all">Paint it all one color</button>${bpC || Object.keys(this.inv.colors).length ? `<button data-a="like">Paint it like the ${bpC ? 'blueprint' : 'picture'}</button>` : '<button data-a="mix">Surprise colors</button>'}</div>`; F.innerHTML = '<button class="big" data-a="done">Finished painting</button>'; toolM.brush.children[2].material = toyMat('plastic', this.color); }
    if (this.step === 'finish') { const it = this.item, w = toyWorth(it.spec, it.q); $('bT').textContent = it.q >= .85 ? 'A beauty!' : it.q >= .6 ? 'Nice work!' : 'It has character!'; const n = it.q >= .85 ? 3 : it.q >= .6 ? 2 : 1; M.innerHTML = `<div class="stars">${[1, 2, 3].map(i => `<svg viewBox="0 0 24 24"><path fill="${i <= n ? '#f0a91f' : '#e6d9c3'}" d="M12 2l3 6.700 7.200.7-5.400 4.800 1.600 7.100L12 17.600 5.600 21.300l1.600-7.100L1.800 9.400 9 8.700z"/></svg>`).join('')}<span>${['Wobbly', 'Good', 'Perfect'][n - 1]} work</span></div><label class="row" for="tn">Name<input id="tn" maxlength="26" autocomplete="off"></label><div class="row"><span>Price</span><span class="step"><button data-a="p-" aria-label="Lower">−</button><output>${money(it.price)}</output><button data-a="p+" aria-label="Higher">+</button></span></div><p class="note">Toys like this usually go for ${tidy(w * .85)} to ${tidy(w * 1.15)}.${it.bp ? '' : ' But nobody has ever seen one of these before!'}</p>${fitNote(it.spec)}<button class="plain" data-a="wind">${it.spec.special === 'key' ? 'Wind it up!' : 'Try it out!'}</button>`; $('tn').value = it.name; $('tn').oninput = e => it.name = e.target.value; $('tn').onkeydown = e => { if (e.key === 'Enter') this.take(); }; F.innerHTML = `<button class="big" data-a="take">${this.made > 1 ? `Pick up all ${this.made}` : 'Pick it up'}</button>`; }
    M.scrollTop = top;
  },
  click(a, v) {
    soundStart(); const inv = this.inv; Sfx.click();
    if (a === 'tab') { this.tab = v; this.qty = 1; } if (a === 'bp') { this.bpId = v; this.qty = 1; } if (a === 'slot') this.slot = v; if (a === 'part') { inv[this.slot] = v; inv.colors = {}; this.qty = 1; }
    if (a === 'dice') { do { inv.mat = pick(Object.keys(MATERIALS).filter(matOpen)); for (const k of SLOTS) inv[k] = pick(Object.keys(PARTS[k]).filter(o => partOpen(PARTS[k][o]))); } while (inv.head === 'none' && inv.bottom === 'none' || toyCost(inv) > Math.max(40, S.money)); inv.colors = {}; for (const k of partSlots(inv)) inv.colors[k] = pick(Object.keys(COLORS)); this.qty = 1; }
    if (a === 'q-') this.qty--; if (a === 'q+') this.qty++;
    if (a === 'build') { const s = this.current(); S.money = Math.max(0, S.money - toyCost(s) * this.qty); this.made = this.qty; this.spec = JSON.parse(JSON.stringify(s)); this.spec.colors = {}; this.step = 'build'; this.preview(this.spec); this.game = Games[MATERIALS[s.mat].tool].start(); this.ex = {}; for (const k in this.toy.userData.parts) this.ex[k] = k === 'body' ? 0 : 1; explode(this.toy, this.ex); this.ry = .5; }
    if (a === 'color') { this.color = v; } if (a === 'paint') { this.spec.colors[v] = this.color; Sfx.brush(); repaint(this.toy, this.spec); } if (a === 'all') { for (const k of partSlots(this.spec)) this.spec.colors[k] = this.color; Sfx.brush(); repaint(this.toy, this.spec); }
    if (a === 'like') { this.spec.colors = { ...this.current().colors }; Sfx.brush(); repaint(this.toy, this.spec); } if (a === 'mix') { for (const k of partSlots(this.spec)) this.spec.colors[k] = pick(Object.keys(COLORS)); Sfx.brush(); repaint(this.toy, this.spec); }
    if (a === 'done') { const b = this.tab === 'bp' ? this.blue() : null, sl = partSlots(this.spec), n = sl.filter(k => this.spec.colors[k]).length / sl.length, q = clamp(this.q * .88 + n * .12, .05, 1), key = toyKey(this.spec), known = S.stats[key]; const isBp = b && !b.own; this.item = makeItem(this.spec, b ? b.name : known ? known.name : sillyName(this.spec), q, 0, isBp ? b.id : null); const w = toyWorth(this.spec, q); this.item.price = Math.max(1, w > 30 ? Math.round(w / 5) * 5 : Math.round(w)); this.step = 'finish'; this.windUp(); Sfx.good(); }
    if (a === 'p-' || a === 'p+') this.item.price = stepPrice(this.item.price, a === 'p+' ? 1 : -1); if (a === 'wind') { this.windUp(); return; } if (a === 'take') return this.take();
    this.show();
  },
  windUp() { this.wind = 3.2; this.wt = 0; toySound(this.spec); },
  take() { const it = this.item; it.name = (it.name || '').trim() || 'Mystery toy'; const id = this.tab === 'bp' ? this.bpId : 'inv-' + it.key; S.made[id] = (S.made[id] || 0) + this.made; for (let i = 0; i < this.made; i++) S.crate.push({ ...JSON.parse(JSON.stringify(it)), id: ++S.n }); if (S.stats[it.key]) S.stats[it.key].name = it.name; if (S.tut === 0) S.tut = 1; this.qty = 1; this.close(); if (isBig(it.spec)) toast('It\'s huge! Carry it up to a round stand.'); P.yaw = -2.51; P.pitch = -.08; if (S.crate.length === this.made && S.day === 1 && S.tut === 1) toast(`You made ${it.name}! Take it out front.`); Sfx.take(); save(); },
  press() { if (this.game && !this.game.over) this.game.press(); }, release() { if (this.game && this.game.release && !this.game.over) this.game.release(); },
  spin(dx, dy) { this.ry += dx * .011; this.rx = clamp(this.rx + dy * .006, -.3, .75); this.idle = 0; },
  tap(nx, ny) { if (this.step === 'finish') return this.windUp(); if (this.step !== 'paint' || !this.toy) return; const s = this.hitPart(nx, ny); if (s) { this.click('paint', s); this.dab = .4; } },
  hitPart(nx, ny) { ndc.set(nx, ny); ray.setFromCamera(ndc, cam); const h = ray.intersectObject(this.toy, true)[0]; return h ? h.object.userData.slot : null; },
  scored(s, i, n) { const names = Object.keys(this.ex).filter(k => k !== 'body'); this.goal = {}; names.forEach((k, j) => { if (j < (i + 1) / n * names.length) this.goal[k] = 0; }); this.word = s > .9 ? 'Perfect!' : s > .6 ? 'Good!' : 'Oops!'; const e = $('gn'); if (e) e.textContent = this.word + (i + 1 < n ? ` ${n - i - 1} to go.` : ''); this.swing = .25; if (i + 1 === n) { this.q = this.game.scores.reduce((a, b) => a + b, 0) / n; this.game.over = true; this.after = .9; Sfx.good(); } },
  update(dt) {
    this.k = clamp(this.k + (this.on ? dt * 2.6 : -dt * 3.2), 0, 1); if (!this.on || !this.toy) return; const u = this.toy; this.idle = (this.idle || 0) + dt; if (this.step === 'pick') this.ry += dt * .5; u.rotation.set(this.rx, this.ry, 0); World.table.rotation.y = this.ry;
    if (this.step === 'build') { if (this.goal) for (const k in this.goal) this.ex[k] = Math.max(0, this.ex[k] - dt * 4); explode(u, this.ex); if (this.game) { this.game.tick(dt); this.draw(); if (this.game.over && (this.after -= dt) < 0) { this.goal = null; this.step = 'paint'; this.game = null; explode(u, 0); this.show(); } } }
    if (this.wind > 0) { this.wind -= dt; this.wt += dt; animateToy(u, this.wt, clamp(this.wind / .6, 0, 1)); } this.swing = Math.max(0, (this.swing || 0) - dt); this.dab = Math.max(0, (this.dab || 0) - dt);
  },
  draw() { const c = $('game'); if (!c) return; const r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1), w = r.width, h = r.height; if (c.width !== Math.round(w * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); } const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); this.game.draw(x, w, h); },
};
$('bench').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) Bench.click(b.dataset.a, b.dataset.v); }); $('bX').onclick = () => Bench.close();

// Says so when a toy fits a fad or a holiday
const fitNote = s => { const f = fadNow(), n = S.next && fadOf(S.next.id), L = []; if (inFad(f, s)) L.push(`It's in the fad for ${f.name}!`); else if (inFad(n, s)) L.push(`It fits tomorrow's fad for ${n.name}!`); const sh = S.show || S.showNext; if (sh && fromShow(s, sh.id)) L.push('It\'s from the hit show!'); if (fitsHoliday(s, G.hol)) L.push(`It's great for ${G.hol.name}!`); return L.map(t => `<p class="fit">${t}</p>`).join(''); };

// The blueprints to show at the bench, with the ones from a hit show first
const bpList = () => { const id = (S.show || S.showNext || {}).id, now = b => id && b.show === id ? 1 : 0; return BLUEPRINTS.filter(b => !(b.dec && S.far < b.dec) && !(b.show && !S.seen.includes(b.show))).sort((a, b) => now(b) - now(a)); };
// The four ways to put a toy together, one for each kind of material
const rr = (x, X, Y, w, h, r, c) => { x.fillStyle = c; x.beginPath(); x.roundRect ? x.roundRect(X, Y, w, h, r) : x.rect(X, Y, w, h); x.fill(); };
const pips = (x, w, n, sc) => { for (let i = 0; i < n; i++) { x.fillStyle = sc[i] === undefined ? '#e6d9c3' : sc[i] > .9 ? '#3f9a45' : sc[i] > .6 ? '#f0a91f' : '#cf2f2a'; x.beginPath(); x.arc(w / 2 + (i - (n - 1) / 2) * 24, 20, 8, 0, 7); x.fill(); } };
const meter = (x, w, h, v, a, b, label) => { const X = 22, W = w - 44, Y = h * .42, H = h * .3; rr(x, X, Y, W, H, 12, '#efe4cf'); rr(x, X + W * (a - .1), Y, W * (b - a + .2), H, 6, '#fbd66b'); rr(x, X + W * a, Y, W * (b - a), H, 4, '#55ad57'); if (label === 'fill') { x.save(); x.beginPath(); x.rect(X, Y + H * .32, W * v, H * .36); x.clip(); rr(x, X + 4, Y + H * .32, W - 8, H * .36, 8, '#2b2326'); x.restore(); } else { x.fillStyle = '#2b2326'; x.beginPath(); x.moveTo(X + W * v, Y + H + 4); x.lineTo(X + W * v - 11, Y + H + 22); x.lineTo(X + W * v + 11, Y + H + 22); x.fill(); rr(x, X + W * v - 2.5, Y - 6, 5, H + 12, 2, '#2b2326'); } };
const Games = {
  hammer: { title: 'Hammer it together', how: 'Hit the nail when the marker is in the green.', button: 'Hit!', start: () => ({ t: rnd(3), scores: [], n: 3, wait: 0, tick(dt) { if (this.wait > 0) { this.wait -= dt; return; } this.t += dt * (2 + this.scores.length * .55); }, v() { return .5 + .5 * Math.sin(this.t * 1.35); }, press() { if (this.wait > 0) return; const d = Math.abs(this.v() - .5), s = d < .08 ? 1 : d < .18 ? .75 : .3; this.scores.push(s); this.wait = .45; Sfx.hammer(s > .5); Bench.scored(s, this.scores.length - 1, 3); }, draw(x, w, h) { pips(x, w, 3, this.scores); meter(x, w, h, this.v(), .42, .58); } }) },
  screw: { title: 'Screw it together', how: 'Hold the button to turn the screw. Let go in the green.', button: 'Hold to turn', start: () => holdGame(() => Sfx.ratchet()) },
  pour: { title: 'Pour the mold', how: 'Hold the button to pour the plastic. Let go in the green.', button: 'Hold to pour', start: () => holdGame(() => hiss(0, .05, 600, .1)) },
  sew: { title: 'Sew it together', how: 'Stitch each time the needle crosses a mark.', button: 'Stitch!', start: () => ({ p: -.06, scores: [], marks: [0, 1, 2, 3, 4].map(i => .12 + i * .185 + rnd(-.025, .025)), n: 5, tick(dt) { this.p += dt * .21; const m = this.marks[this.scores.length]; if (m !== undefined && this.p > m + .075) { this.scores.push(.2); Sfx.stitch(false); Bench.scored(.2, this.scores.length - 1, 5); } }, press() { const m = this.marks[this.scores.length]; if (m === undefined) return; const d = Math.abs(this.p - m); if (d > .1) return; const s = d < .024 ? 1 : d < .05 ? .75 : .4; this.scores.push(s); Sfx.stitch(s > .5); Bench.scored(s, this.scores.length - 1, 5); }, draw(x, w, h) { pips(x, w, 5, this.scores); const X = 20, W = w - 40, Y = h * .62; x.strokeStyle = '#b99f78'; x.lineWidth = 3; x.setLineDash([9, 8]); x.beginPath(); x.moveTo(X, Y); x.lineTo(X + W, Y); x.stroke(); x.setLineDash([]); this.marks.forEach((m, i) => { const s = this.scores[i]; x.lineWidth = 6; x.lineCap = 'round'; x.strokeStyle = s === undefined ? '#55ad57' : s > .6 ? '#cf2f2a' : '#c9bca6'; const a = X + W * m; if (s === undefined) rr(x, a - W * .024, Y - 22, W * .048, 44, 6, 'rgba(85,173,87,.35)'); x.beginPath(); x.moveTo(a - 8, Y - 12); x.lineTo(a + 8, Y + 12); x.stroke(); }); const a = X + W * clamp(this.p, 0, 1); x.strokeStyle = '#6d7a83'; x.lineWidth = 4; x.beginPath(); x.moveTo(a, Y + 4); x.lineTo(a, Y - 44); x.stroke(); x.lineWidth = 3; x.beginPath(); x.ellipse(a, Y - 50, 4, 8, 0, 0, 7); x.stroke(); } }) },
  pump: { title: 'Pump it up', how: 'Keep pumping so the air stays in the green.', button: 'Pump!', start: () => ({ v: .1, ok: 0, t: 0, pops: 0, scores: [], tick(dt) { this.t += dt; this.v = Math.max(0, this.v - dt * .17); if (this.v > .62 && this.v < .84) this.ok += dt; const u = Bench.toy; if (u) u.scale.setScalar(1.25 * (.8 + this.v * .26)); const k = Math.floor(this.ok / .65); if (k > this.scores.length && this.scores.length < 3) { const s = clamp(1.05 - this.pops * .3 - Math.max(0, this.t - 6) * .06, .2, 1); this.scores.push(s); Bench.scored(s, this.scores.length - 1, 3); if (this.over && u) u.scale.setScalar(1.25); } }, press() { this.v += .13; Sfx.pump(); Bench.swing = .2; if (this.v > 1) { this.v = .3; this.pops++; Sfx.pop(); $('gn').textContent = 'Pop! Too much air.'; } }, draw(x, w, h) { pips(x, w, 3, this.scores); meter(x, w, h, this.v, .62, .84, 'fill'); } }) },
};
function holdGame(noise) { const band = () => { const a = rnd(.5, .78); return [a, a + .15]; }; return { v: 0, on: false, scores: [], b: band(), wait: 0, nt: 0, tick(dt) { if (this.wait > 0) { this.wait -= dt; if (this.wait <= 0) { this.v = 0; this.b = band(); } return; } if (this.on) { this.v += dt * (.34 + this.v * .5 + this.scores.length * .06); this.nt -= dt; if (this.nt < 0) { this.nt = .07; noise(); } if (this.v >= 1) { this.v = 1; this.release(); } } }, press() { if (this.wait > 0) return; this.on = true; }, release() { if (!this.on) return; this.on = false; if (this.v < .06) { this.v = 0; return; } const m = (this.b[0] + this.b[1]) / 2, d = Math.abs(this.v - m), s = d < .08 ? 1 : d < .16 ? .72 : .3; this.scores.push(s); this.wait = .5; s > .5 ? Sfx.put() : Sfx.meh(); Bench.scored(s, this.scores.length - 1, 3); }, draw(x, w, h) { pips(x, w, 3, this.scores); meter(x, w, h, this.v, this.b[0], this.b[1], 'fill'); } }; }

// ---------- hands and camera ----------
const camB = { p: V3(-.7, 1.5, -4.28), look: V3(-.7, 1.16, -5.3) }, qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), mm = new THREE.Matrix4(); mm.lookAt(camB.p, camB.look, V3(0, 1, 0)); qb.setFromRotationMatrix(mm);
function camera(dt) {
  if (G.phase === 'title') { const t = calm ? 0 : G.time * .16, w = innerWidth < innerHeight; cam.position.set(Math.sin(t) * 1.5 + (w ? 0 : -1.2), 1.75 + Math.sin(t * .7) * .12, w ? 18.5 : 15.6); cam.lookAt(w ? 0 : -1.5, w ? 1.6 : 2.25, 8); handRoot.visible = false; return; }
  handRoot.visible = true; const k = ease(Bench.k), bob = calm ? 0 : Math.sin(P.bob) * .022 * clamp(P.mv || 0, 0, 1); const sh = G.shakeT > 0 && !calm ? (G.shakeT -= dt) * .09 : 0; cam.position.set(P.x + Math.sin(G.time * 71) * sh, P.y + P.eye + bob + Math.sin(G.time * 83) * sh, P.z); cam.rotation.set(P.pitch, P.yaw, 0); if (k > 0) { qa.copy(cam.quaternion); cam.position.lerp(camB.p, k); cam.quaternion.slerpQuaternions(qa, qb, k); }
  const wide = innerWidth > 700 && innerWidth > innerHeight, ox = wide ? Math.min(410, innerWidth * .44) / 2 * k : 0, oy = wide ? 0 : innerHeight * .27 * k; if (Math.abs(ox - off.x) + Math.abs(oy - off.y) > .2) { off.x = ox; off.y = oy; ox || oy ? cam.setViewOffset(innerWidth, innerHeight, ox, oy, innerWidth, innerHeight) : cam.clearViewOffset(); }
}
const toolAt = V3();
function moveHands(dt) {
  cam.updateMatrixWorld(); handRoot.position.copy(cam.position); handRoot.quaternion.copy(cam.quaternion); const has = !!S.crate.length, b = Math.sin(P.bob) * .012 * clamp(P.mv || 0, 0, 1), sway = Math.sin(G.time * 1.6) * .003, narrow = cam.aspect < 1 ? .72 : 1;
  const benchy = Bench.k > .3; carry.visible = has && !benchy; G.hold = Math.max(0, G.hold - dt); if (G.carryToy) { const big = isBig(G.carryToy.userData.spec); G.carryToy.scale.setScalar((narrow < 1 ? .52 : .62) * (big ? .62 : 1)); carry.position.set(0, (narrow < 1 ? -.36 : -.315) - (big ? .13 : 0) + b + sway, big ? -.86 : -.7); if (G.hold > 0) animateToy(G.carryToy, 2.6 - G.hold, clamp(G.hold / .4, 0, 1)); }
  hands.forEach((h, i) => { const s = i ? 1 : -1; if (benchy) { const show = i === 1 && Bench.on && (Bench.step === 'build' || Bench.step === 'paint'); h.visible = show; return; } h.visible = true; const q = has ? 1 : 0; h.pp = lerp(h.pp ?? q, q, Math.min(1, dt * 9)); const x = lerp(.35 * narrow, .145, h.pp), y = lerp(-.43, -.3, h.pp) + (i ? b : -b) * (has ? .5 : 1.6) + sway, z = lerp(-.56, -.66, h.pp); h.position.set(s * x, y, z); h.rotation.set(lerp(-.95, -.55, h.pp), s * lerp(.1, -1.1, h.pp), s * lerp(-.18, -.35, h.pp)); });
  for (const k in toolM) toolM[k].visible = false; if (Bench.on && benchy) {
    const n = Bench.step === 'build' ? MATERIALS[Bench.spec.mat].tool : Bench.step === 'paint' ? 'brush' : null; if (n) {
      const t = toolM[n]; t.visible = !(n === 'brush' && G.touch && !(Bench.dab > 0)); const sw = Bench.swing / .25; if (n === 'brush') { const ax = clamp(mouse.x, -1, 1), ay = clamp(mouse.y, G.touch ? -.1 : -.6, 1); toolAt.set(ax, ay, .5).unproject(cam).sub(cam.position).normalize(); cam.worldToLocal(toolAt.add(cam.position)); toolAt.multiplyScalar(.62 / -toolAt.z); toolG.position.set(toolAt.x + .1 + (Bench.dab > 0 ? Math.sin(Bench.dab * 40) * .02 : 0), toolAt.y - .17, toolAt.z); toolG.rotation.set(-.25, 0, .5); }
      else { const up = innerWidth > 700 && innerWidth > innerHeight ? 0 : .02; toolG.position.set(.24 - sw * .05, -.12 + up - (n === 'hammer' ? sw * .05 : 0), -.72); toolG.rotation.set(n === 'hammer' ? -.1 : -.5, 0, n === 'hammer' ? .15 + sw * 1.1 : .75); if (n === 'screw' && Bench.game?.on) toolG.rotation.x += Math.sin(G.time * 18) * .06; }
      const h = hands[1]; h.position.copy(toolG.position); h.rotation.copy(toolG.rotation); h.translateY(n === 'brush' ? .01 : .02); h.translateZ(.03); h.rotateX(-.2); h.visible = t.visible;
    }
  }
}

// ---------- every frame ----------
function update(dt) {
  G.time += dt; tvTick(dt); decadeTick(dt, G.time); if (G.phase === 'title') { animateWorld(dt, G.time); animateTown(dt, G.time); fireworks(dt); return; }
  if (!G.card) { if (!Bench.on && !G.asleep) walk(dt); if (G.place) placeTick(dt); else if (G.phase === 'party' || G.phase === 'zoom') partyTick(dt); else { runDay(dt); customers(dt); } } else if (G.phase === 'report') customers(dt);
  animateWorld(dt, G.time); animateTown(dt, G.time); fireworks(dt); Bench.update(dt); for (const s of World.slots) if (s.play) { s.play.t += dt; animateToy(s.play.m, s.play.t, clamp((s.play.dur - s.play.t) / .5, 0, 1)); if (s.play.t > s.play.dur || !S.shelf[s.play.i]) { discard(s.play.m); s.play = null; if (s.g) s.g.visible = true; } }
  radioTick(upHere() ? Math.hypot(P.x + 4.7, P.z + 4.2) + 1 : Math.hypot(P.x + 3, P.z - 1.7), upHere() ? P.z > 0 : P.z < 0); World.pWant = upHere() && Math.abs(P.x + 2.1) < .9 && Math.abs(P.z) < 1.25; flutter(dt);
}
// Lamps follow you between floors, and toys on a floor you can't see aren't drawn
const LAMPS = { base: [[-2.3, 2.2, 4.6], [2.3, 2.2, 4.6], [-.7, 2.05, -4.3], [3, 2.15, -2.4]], up: [[.2, FL + 2.2, -3], [2.3, 2.2, 4.6], [-2.6, FL + 2.2, 4.6], [2.2, FL + 2.2, 4.6]] };
function floors() {
  if (G.place) { placeFloors(); return; }
  const out = G.phase === 'title' || P.z > 8.1, hi = P.y > .9 || out && S.up, home = P.y > 2 && P.z < 2.2, F = World.lampF, dark = G.phase === 'night' && !hi ? .75 : 1;
  lamps.forEach((l, i) => { const u = i > 1 ? hi : i === 0 && home, q = LAMPS[u ? 'up' : 'base'][i]; l.position.set(q[0], q[1], q[2]); l.intensity = (u ? 9 : [9, 9, 5, 8][i]) * F * dark; });
  const showWide = S.wide && (out || P.y < 2.4 && P.z > -.5 && P.x < 2.6), street = out || P.z > -.3 && (P.y < 1 || P.z > 0); World.annex.visible = showWide; World.jeff.visible = World.jToys.visible = street; World.annexLamp.intensity = 13 * F; if (World.helper) World.helper.g.visible = !!S.helper && (out || P.y < 3); World.truck.visible = !!S.truck && !['title', 'party', 'zoom'].includes(G.phase); if (World.boomZ) [[-3.4, 3.4, 12.6], [3.4, 3.4, 12.6]].forEach((q, i) => { lamps[i + 2].position.set(...q); lamps[i + 2].intensity = 34; });
  const showUp = out ? S.up : P.y > .4, showDown = out || P.y < 3 || Math.hypot(P.x + 4.2, P.z - 1) < 2.2; for (const s of World.slots) { const v = out ? (P.z < 11.5 || s.kind === 'window' || s.kind === 'table') && (!s.lv || s.kind === 'big') && (s.w ? showWide : s.lv ? S.up : true) : s.w ? showWide : s.lv ? showUp : showDown; if (s.g) s.g.visible = v && !s.play; if (s.tagM && s.g) s.tagM.visible = v && s.kind !== 'fav'; } for (const c of G.cust) c.p.g.visible = c.y > 2.6 ? showUp : c.y < .6 ? showDown : true;
}
let shadeN = 0;
function draw() {
  document.body.classList.toggle('look', playing() && !G.touch && !G.freed); camera(G.dt || .016); floors(); if (G.phase !== 'title') { moveHands(G.dt || .016); if (playing()) { G.target = aimAt(0, 0); showActions(); } else { frameL.visible = false; } hud(); placeBubbles(G.dt || .016); arrow.visible = !!G.at && !Bench.on; if (G.at) { arrow.position.set(G.at[0], G.at[1] + Math.sin(G.time * 4) * .07, G.at[2]); arrow.rotation.y = G.time * 2; } }
  renderer.shadowMap.needsUpdate = shadeN++ % (G.touch ? 3 : 1) === 0; renderer.setClearColor(0, 1); renderer.clear(); renderer.render(scene, cam); if (handRoot.visible && !G.card) { renderer.clearDepth(); renderer.render(handScene, cam); }
}
let last = 0, slowN = 0, manual = false; renderer.shadowMap.autoUpdate = false;
function frame(t) { if (!manual) requestAnimationFrame(frame); const raw = (t - last) / 1000; last = t; const dt = G.dt = clamp(raw, .001, .05); if (raw > .036 && raw < .3) { if (++slowN > 50) { if (ratio > .8) { ratio = Math.max(.75, ratio * .8); resize(); } else sun.castShadow = false; slowN = 0; } } else slowN = Math.max(0, slowN - .3); update(dt); draw(); }

// ---------- starting ----------
const STOCK = [[{ mat: 'rubber', body: 'ball', head: 'none', bottom: 'none', sides: 'none', special: 'none', colors: { body: 'red', trim: 'yellow' } }, 'Bouncy ball', .7, 16, 16], [{ mat: 'wood', body: 'drum', head: 'none', bottom: 'none', sides: 'none', special: 'none', colors: { body: 'blue', trim: 'red' } }, 'Toy drum', .7, 38, 5], [{ mat: 'wood', body: 'top', head: 'none', bottom: 'none', sides: 'none', special: 'none', colors: { body: 'green', trim: 'yellow' } }, 'Spinning top', .75, 28, 24]];
function begin(name) {
  G.place = null; G.ride = null; World.off = 0; FAIR.entry = null; clearFolk(); if (World.yearG) World.yearG.visible = false;
  if (!S.shelf.length) { S.shelf = World.slots.map(() => null); for (const [sp, n, q, p, i] of STOCK) S.shelf[i] = makeItem(sp, n, q, p, 'old'); }
  while (S.shelf.length < World.slots.length) S.shelf.push(null); if (S.done && !S.up) { S.day++; S.done = false; const N = townMorning(); setTimeout(() => newsCard(N), 700); }
  if (name) S.shop = name; if (!S.shop) S.shop = 'Main Street Toys'; for (const c of G.cust.slice()) removePerson(c); G.queue = []; G.plan = []; World.slots.forEach((s, i) => { s.busy = null; showSlot(i); });
  setShopName(S.shop); setSign(false); setCalendar(theDate()); slow = S.done ? 1 : 0; setTime(slow); setUpstairs(S.up); setSound(S.sound); Snd.radio = S.radio; soundIcon(); G.phase = S.done ? 'night' : 'morning'; G.today = null; Object.assign(P, { x: -.7, y: 0, z: -2.9, yaw: 0, pitch: -.1, slide: null }); $('title').hidden = true; $('hud').hidden = false; $('over').hidden = true; G.card = false; touchUi(); hudWas = ''; carryWas = '-'; showCarry(); if (S.day === 1 && !S.tut) toast('January 2, 1950. Your very first day!'); townLook(); G.race = null; G.order = G.away = null; { let N = null; if (!S.v2) { S.v2 = true; if (S.day >= 3 && !S.done) N = townMorning(); } if (!S.v3) { S.v3 = true; if (S.day >= 2) { N = N || []; if (!S.done && !N.length) { fairMorning(N); showMorning(N); } N.unshift(['fun', 'Big things are coming to town!', 'There\'s a toy factory in the catalog, and a Big Toy Fair every September. After New Year\'s Eve you can zoom ahead to the 1960s! To get there faster, use the calendar in your workshop.']); townLook(); } } if (N && N.length) setTimeout(() => newsCard(N), 700); }
  save(); relock(); if (newYear() && !S.done) startParty();
}
$('start').onsubmit = e => { e.preventDefault(); soundStart(); begin($('shopName').value.trim()); }; $('again').onclick = () => { if ($('again').dataset.sure) { S = fresh(); saved(null); } else { $('again').dataset.sure = 1; $('again').textContent = 'Sure? This erases the old shop'; } };
function saved(d) { $('wait').hidden = true; $('start').hidden = false; $('nameBox').hidden = !!d; $('again').hidden = !d; if (d) { S = Object.assign(fresh(), d); if (!d.base) S.base = null; upgradeS(d); S.v2 = !!d.v2; S.v3 = !!d.v3; if (!d.decYear) S.decYear = theDate().getFullYear(); $('go').textContent = `Back to day ${S.day + (S.done && !S.up ? 1 : 0)}`; setShopName(S.shop); } else { $('go').textContent = 'Open up shop'; setShopName('Main Street Toys'); } setUpstairs(S.up); townLook(); if (d) { while (S.shelf.length < World.slots.length) S.shelf.push(null); World.slots.forEach((q, i) => showSlot(i)); } }
$('shopName').oninput = e => setShopName(e.target.value.trim() || 'Main Street Toys');
function boot(hot) { const d = hot && hot.S ? hot.S : load(); saved(d); if (hot && hot.on && d) { begin(); } if (document.fonts) { Promise.all([document.fonts.load('60px Yellowtail'), document.fonts.load('800 60px Jost'), document.fonts.load('60px Chango'), document.fonts.load('60px Shrikhand')]).then(() => { setShopName(World.shopName); setSign(G.phase === 'open'); for (const s of [-1, 1]) World['win' + s].redraw(); posterLook(); showLook(); World.fairTex.forEach(([t, f]) => t.redraw(f)); for (const k of ['privTex', 'favTex', 'slideTex', 'mural']) World[k].redraw(); setUpstairs(S.up); tagTry.map.redraw(); redrawTown(); showJeff(S.jeff); paintTruck(S.shop || 'Main Street Toys'); for (const k in TAGMAT) { const c = +k; TAGMAT[k].map.redraw(); } facadeLook(); clockWas = -1; if (G.phase !== 'title') setCalendar(theDate()); }).catch(() => { }); } requestAnimationFrame(frame); }
window.claude?.hot?.snapshot?.(() => ({ S: saveCopy(), on: G.phase !== 'title' }));
if (window.claude?.hot?.ready) window.claude.hot.ready(boot); else boot(window.claude?.hot?.data);
addEventListener('pagehide', () => { if (G.phase !== 'title') save(); });
setInterval(() => { if (G.phase !== 'title' && !G.card) save(); }, 15000);
