// Customers: how they look, how they move, what they want, and what they think of your toys.
const SKINS = ['#f6cfae', '#eab98e', '#c98d62', '#9a623f', '#6d4430'], HAIRS = ['#2a1d18', '#5a3420', '#9a5a2a', '#d9a648', '#b5482a', '#1d1a1f'];
const faceTex = {};
// Faces are painted on, and change with how they feel
function faceMat(skin, mood, x = {}) {
  const key = [skin, mood, x.glasses, x.stache, x.lips, x.hair, x.jeff].join();
  return faceTex[key] || (faceTex[key] = new THREE.MeshLambertMaterial({ map: tex(512, 256, (c, w, h) => {
    c.fillStyle = skin; c.fillRect(0, 0, w, h); const X = 128, Y = 128, ink = '#2a1c1c'; c.lineCap = 'round'; c.lineJoin = 'round';
    c.fillStyle = 'rgba(226,84,76,.3)'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(X + s * 42, Y + 24, 13, 9, 0, 0, 7); c.fill(); }
    const brow = (l, r) => { c.strokeStyle = x.hair || ink; c.lineWidth = 6; c.beginPath(); c.moveTo(X - 38, Y - 26 + l); c.quadraticCurveTo(X - 25, Y - 34 + l, X - 12, Y - 27 + l * .3); c.moveTo(X + 38, Y - 26 + r); c.quadraticCurveTo(X + 25, Y - 34 + r, X + 12, Y - 27 + r * .3); c.stroke(); };
    const dot = () => { for (const s of [-1, 1]) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(X + s * 25, Y - 4, 12, 14, 0, 0, 7); c.fill(); c.fillStyle = ink; c.beginPath(); c.ellipse(X + s * 24, Y - 3, 7, 9.5, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(X + s * 24 + 3, Y - 7, 2.8, 0, 7); c.fill(); } };
    const arcs = f => { c.strokeStyle = ink; c.lineWidth = 6; for (const s of [-1, 1]) { c.beginPath(); c.arc(X + s * 25, Y + (f ? -8 : 2), 10, f ? .2 : Math.PI + .2, f ? Math.PI - .2 : -.2); c.stroke(); } };
    c.fillStyle = 'rgba(120,50,30,.35)'; c.beginPath(); c.ellipse(X, Y + 13, 6, 5, 0, 0, 7); c.fill();
    const lip = x.lips ? '#c22f38' : '#7c2f2c';
    if (mood === 'love') { brow(-6, -6); arcs(0); c.fillStyle = '#7a1f22'; c.beginPath(); c.moveTo(X - 27, Y + 27); c.quadraticCurveTo(X, Y + 32, X + 27, Y + 27); c.quadraticCurveTo(X + 20, Y + 60, X, Y + 60); c.quadraticCurveTo(X - 20, Y + 60, X - 27, Y + 27); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(X - 23, Y + 29); c.quadraticCurveTo(X, Y + 34, X + 23, Y + 29); c.lineTo(X + 21, Y + 37); c.quadraticCurveTo(X, Y + 42, X - 21, Y + 37); c.fill(); c.fillStyle = '#e9767a'; c.beginPath(); c.ellipse(X, Y + 54, 11, 6, 0, 0, 7); c.fill(); }
    else if (mood === 'ok') { brow(-9, 2); dot(); c.strokeStyle = lip; c.lineWidth = 6; c.beginPath(); c.moveTo(X - 16, Y + 40); c.lineTo(X + 16, Y + 37); c.stroke(); }
    else if (mood === 'nope') { c.strokeStyle = x.hair || ink; c.lineWidth = 7; c.beginPath(); c.moveTo(X - 38, Y - 30); c.lineTo(X - 12, Y - 18); c.moveTo(X + 38, Y - 30); c.lineTo(X + 12, Y - 18); c.stroke(); c.strokeStyle = ink; c.lineWidth = 6; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(X + s * 36, Y - 9); c.lineTo(X + s * 17, Y - 2); c.lineTo(X + s * 36, Y + 5); c.stroke(); } c.strokeStyle = lip; c.beginPath(); c.moveTo(X - 24, Y + 42); c.quadraticCurveTo(X - 12, Y + 32, X, Y + 40); c.quadraticCurveTo(X + 12, Y + 48, X + 24, Y + 38); c.stroke(); c.fillStyle = '#e9767a'; c.beginPath(); c.ellipse(X + 6, Y + 52, 10, 13, 0, 0, 7); c.fill(); }
    else if (x.jeff) { c.strokeStyle = x.hair; c.lineWidth = 7; c.beginPath(); c.moveTo(X - 40, Y - 18); c.quadraticCurveTo(X - 25, Y - 24, X - 11, Y - 17); c.moveTo(X + 40, Y - 34); c.quadraticCurveTo(X + 25, Y - 46, X + 11, Y - 30); c.stroke(); dot(); c.fillStyle = skin; c.fillRect(X - 40, Y - 19, 30, 10); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(X - 40, Y + 30); c.quadraticCurveTo(X, Y + 46, X + 40, Y + 26); c.quadraticCurveTo(X + 26, Y + 62, X, Y + 62); c.quadraticCurveTo(X - 28, Y + 62, X - 40, Y + 30); c.fill(); c.strokeStyle = '#6d2a26'; c.lineWidth = 3; c.stroke(); c.lineWidth = 2; for (let i = -3; i < 4; i++) { c.beginPath(); c.moveTo(X + i * 9, Y + 38); c.lineTo(X + i * 8, Y + 60); c.stroke(); } }
    else { brow(0, 0); dot(); c.strokeStyle = lip; c.lineWidth = x.lips ? 8 : 6; c.beginPath(); c.moveTo(X - 18, Y + 33); c.quadraticCurveTo(X, Y + 47, X + 18, Y + 33); c.stroke(); }
    if (x.glasses) { c.strokeStyle = '#4a3222'; c.lineWidth = 5; for (const s of [-1, 1]) { c.beginPath(); c.arc(X + s * 26, Y - 3, 19, 0, 7); c.stroke(); } c.beginPath(); c.moveTo(X - 7, Y - 3); c.lineTo(X + 7, Y - 3); c.moveTo(X - 45, Y - 5); c.lineTo(X - 76, Y - 10); c.moveTo(X + 45, Y - 5); c.lineTo(X + 76, Y - 10); c.stroke(); }
    if (x.jeff) { c.strokeStyle = x.hair; c.lineWidth = 8; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(X, Y + 22); c.quadraticCurveTo(X + s * 26, Y + 16, X + s * 42, Y + 24); c.quadraticCurveTo(X + s * 58, Y + 26, X + s * 56, Y + 10); c.quadraticCurveTo(X + s * 50, Y + 2, X + s * 46, Y + 11); c.stroke(); } }
    if (x.stache) { c.fillStyle = x.hair; c.beginPath(); c.moveTo(X, Y + 20); c.quadraticCurveTo(X + 26, Y + 14, X + 36, Y + 34); c.quadraticCurveTo(X + 16, Y + 34, X, Y + 28); c.quadraticCurveTo(X - 16, Y + 34, X - 36, Y + 34); c.quadraticCurveTo(X - 26, Y + 14, X, Y + 20); c.fill(); }
  }) }));
}
const KINDS = {
  boy: { kid: 1, pants: 'short', hat: 'cap' }, girl: { kid: 1, skirt: 1, hat: 'bow' }, mom: { skirt: 1, lips: 1, hat: 'pillbox' }, dad: { hat: 'fedora', tie: 1 },
  grandma: { skirt: 1, long: 1, glasses: 1, old: 1, hat: 'bun', shawl: 1 }, grandpa: { glasses: 1, stache: 1, old: 1, hat: 'flat' }, mail: { hat: 'mail', uniform: 1 },
  worker: { hat: 'hard', overalls: 1, skin: '#eab98e', hair: '#5a3420', c1: '#f0ead8', c2: '#2f6fb5', c3: '#f3bd2f' },
  jeff: { hat: 'slick', tie: 1, jeff: 1, skin: '#f0c49c', hair: '#17141a', c1: '#35b53a', c2: '#2a9230', c3: '#ffd23e' }, helper: { hat: 'paper', apron: 1, skin: '#c98d62', hair: '#2a1d18', c1: '#8fd0e6', c2: '#39465c', c3: '#d6302b' },
};
const CLOTH = ['#d6302b', '#2f74cf', '#1f9e94', '#e3a62a', '#7a4bab', '#4a7d3c', '#d9698c', '#8a4b2f'];
// What people wear changes with the decade
function dressFor(kind) {
  const K = KINDS[kind], Lk = LOOK[World.dec]; if (!Lk || K.uniform || K.overalls) return K; if (K.jeff) return { ...K, hat: World.dec === 1960 ? 'mop' : 'fro', glam: World.dec === 1970, long: 0, shaggy: 1 }; if (K.apron) return K;
  const hs = Lk.hats[K.hat], o = { ...K, c1: pick(Lk.cloth), c2: pick(Lk.pants), hat: hs ? pick(hs) : K.hat, pig: K.hat === 'bow' && World.dec === 1960 }; o.c3 = pick(Lk.cloth.filter(c => c !== o.c1)); if (!K.old) { if (World.dec === 1960 && K.skirt) o.mini = 1; if (World.dec === 1970) { if (K.skirt && Math.random() < .55) o.skirt = 0; if (!o.skirt) { o.flare = 1; o.pants = 0; } o.tie = 0; o.collar = 1; } } return o;
}
function buildPerson(kind, costume) {
  const K = dressFor(kind), skin = K.skin || pick(SKINS), hair = K.hair || (K.old ? pick(['#e8e6e2', '#c9c6c2']) : pick(HAIRS)), c1 = K.c1 || (K.uniform ? '#38587f' : pick(CLOTH)), c2 = K.c2 ? K.c2 : K.uniform ? '#2c4567' : pick(['#4a4038', '#39465c', '#6b5a45', '#54524f']), c3 = K.c3 || pick(CLOTH.filter(c => c !== c1));
  const g = new THREE.Group(), S = paint(skin), A = K.glam ? shiny('#f0c04a', { metalness: .65, roughness: .25 }) : paint(c1), B = K.glam ? shiny('#e8a8f0', { metalness: .4, roughness: .3 }) : paint(c2), C = paint(c3), H = paint(hair), shoe = paint(K.kid ? '#7a3b24' : '#33241f'), W = paint('#fff7e8');
  const body = new THREE.Group(); g.add(body); const part = (x, y, z, list) => { const p = new THREE.Group(), q = new THREE.Group(); q.add(...list); p.add(bake(q)); p.position.set(x, y, z); body.add(p); return p; };
  const hem = K.long ? .24 : K.mini ? .56 : .42, boot = paint(pick(['#ffffff', '#ffffff', c3]));
  const legs = [-1, 1].map(s => part(s * .095, .82, 0, K.flare ? [mesh(latheG([[0, 0], [.09, 0], [.08, -.36], [.15, -.74], [.15, -.76], [0, -.76]].reverse()), B), mesh(rboxG(.12, .1, .26, .035), shoe, 0, -.78, .05)] : K.mini ? [mesh(cylG(.058, .05, .5, 12), K.kid ? S : paint('#e2b896'), 0, -.25, 0), mesh(cylG(.07, .06, .36, 14), boot, 0, -.56, 0), mesh(rboxG(.11, .1, .24, .04), boot, 0, -.76, .04)] : K.skirt ? [mesh(cylG(.055, .045, .74, 12), K.kid ? S : paint('#e2b896'), 0, -.37, 0), mesh(cylG(.05, .05, .12, 12), W, 0, -.68, 0), mesh(rboxG(.1, .08, .23, .035), shoe, 0, -.78, .04)] : K.pants === 'short' ? [mesh(cylG(.095, .1, .34, 14), B, 0, -.15, 0), mesh(cylG(.06, .05, .5, 12), S, 0, -.5, 0), mesh(cylG(.058, .055, .2, 12), W, 0, -.65, 0), mesh(rboxG(.11, .09, .24, .035), shoe, 0, -.78, .04)] : [mesh(cylG(.095, .078, .76, 14), B, 0, -.38, 0), mesh(rboxG(.11, .09, .26, .035), shoe, 0, -.78, .05)]));
  const T = [];
  if (K.skirt) T.push(mesh(latheG([[.1, hem], [K.long ? .27 : .34, hem], [K.long ? .28 : .35, hem + .03], [.2, .84], [.135, 1]]), A), mesh(latheG([[.135, .98], [.17, 1.12], [.18, 1.24], [.13, 1.36], [.06, 1.4]]), A), mesh(cylG(.145, .15, .05, 24), C, 0, 1, 0), mesh(torusG(.085, .028), W, 0, 1.375, 0, Math.PI / 2));
  else { T.push(mesh(latheG([[.05, .78], [.17, .79], [.185, .95], [.2, 1.18], [.17, 1.32], [.07, 1.4]]), A), mesh(torusG(.08, .03), W, 0, 1.38, 0, Math.PI / 2)); if (K.tie) T.push(mesh(boxG(.13, .3, .02), W, 0, 1.21, .172, -.12), mesh(boxG(.05, .27, .02), C, 0, 1.2, .186, -.12)); if (kind === 'boy') T.push(...[.97, 1.08, 1.19].map(y => { const r = q => (q < 1.18 ? .185 + (q - .95) * .065 : .2 - (q - 1.18) * .214) + .005; return mesh(latheG([[r(y - .025), y - .025], [r(y), y], [r(y + .025), y + .025]]), W); })); if (K.uniform) T.push(mesh(rboxG(.3, .26, .14, .03), paint('#8a5a34'), -.24, .84, .06), mesh(boxG(.04, .75, .01), paint('#8a5a34'), 0, 1.12, .19, -.05, 0, .55)); if (K.old) for (const y of [.95, 1.07, 1.19]) T.push(mesh(ballG(.016, 8), W, 0, y, .2)); }
  if (K.collar && !K.skirt) for (const s of [-1, 1]) T.push(mesh(rboxG(.13, .06, .02, .01), C, s * .07, 1.31, .15, -.5, 0, s * .5));
  if (K.overalls) { T.push(mesh(cylG(.2, .185, .3, 26), B, 0, .92, 0), mesh(rboxG(.2, .22, .03, .02), B, 0, 1.13, .175, -.1), mesh(rboxG(.09, .07, .02, .01), C, .05, 1.15, .2, -.1)); for (const s of [-1, 1]) T.push(mesh(boxG(.035, .26, .02), B, s * .08, 1.28, .15, -.35)); }
  if (K.glam) for (const [x, y] of [[-.1, 1], [.11, 1.05], [-.05, .88], [.05, .93], [-.13, 1.14], [.13, 1.18]]) T.push(mesh(ballG(.014, 6), WHITE, x, y, .19));
  if (K.jeff) { T.push(mesh(cylG(.196, .19, .4, 26), A, 0, .98, 0), mesh(rboxG(.09, .06, .02, .01), paint('#e0359a'), .1, 1.24, .18, -.1)); for (const s of [-1, 1]) T.push(mesh(boxG(.05, .3, .02), B, s * .075, 1.21, .182, -.12, 0, s * .22)); for (const y of [.9, 1.02]) T.push(mesh(ballG(.02, 8), GOLD, 0, y, .2)); }
  if (K.apron) T.push(mesh(latheG([[.21, .62], [.205, .8], [.2, 1], [.21, 1.18]]), W, 0, 0, .012), mesh(boxG(.16, .12, .02), C, 0, .92, .215), mesh(rboxG(.1, .05, .02, .008), C, .08, 1.14, .21));
  if (K.shawl) T.push(mesh(latheG([[.29, 1.04], [.27, 1.1], [.2, 1.27], [.08, 1.38]]), C));
  const torso = part(0, 0, 0, T); if (!K.skirt) torso.scale.z = .82;
  const arms = [-1, 1].map(s => { const p = part(s * .21, 1.27, 0, [mesh(capG(.055, K.kid ? .16 : .4), A, 0, K.kid ? -.1 : -.21, 0), ...(K.kid ? [mesh(capG(.042, .26), S, 0, -.32, 0)] : []), mesh(ballG(.058, 12), S, 0, -.5, 0)]); p.rotation.z = s * .16; return p; });
  const head = new THREE.Group(); head.position.y = 1.4; body.add(head);
  const X = { glasses: K.glasses, stache: K.stache, lips: K.lips, hair, jeff: K.jeff }, face = mesh(ballG(.19, 30), faceMat(skin, 'fine', X), 0, .17, 0); face.scale.set(1, 1.08, 1); head.add(face);
  const Q = [mesh(cylG(.06, .07, .1, 12), S, 0, 0, 0), mesh(ballG(.035, 10), S, -.19, .16, 0), mesh(ballG(.035, 10), S, .19, .16, 0), mesh(cached('hairP', () => new THREE.SphereGeometry(.207, 26, 14, 0, Math.PI * 2, 0, 1.5)), H, 0, .185, -.025, -.5)];
  const h = costume || K.hat;
  if (h === 'slick') Q.push(mesh(ballG(.1, 16), H, .04, .362, .08, .45, 0, .15), mesh(ballG(.075, 14), H, -.05, .385, .07, .3), mesh(ballG(.05, 12), H, .13, .33, .12)), Q.slice(-3).forEach(o => o.scale.set(1.1, .34, 1.35));
  if (h === 'paper') Q.push(mesh(rboxG(.17, .11, .36, .02), W, 0, .4, -.02), mesh(boxG(.175, .025, .365), C, 0, .37, -.02), mesh(ballG(.075, 14), H, 0, .2, -.24), mesh(ballG(.065, 14), H, 0, .08, -.27), mesh(ballG(.05, 12), H, 0, -.02, -.26));
  if (h === 'witch') Q.push(mesh(cylG(.34, .34, .018, 28), DARK, 0, .29, 0, -.1), mesh(coneG(.19, .46, 22), DARK, 0, .52, -.03, -.1), mesh(cylG(.192, .2, .05, 24), paint('#ee7a1f'), 0, .325, -.005, -.1));
  if (h === 'santa') Q.push(mesh(torusG(.19, .045), W, 0, .27, -.01, Math.PI / 2 - .12), mesh(coneG(.19, .34, 20), paint('#d6302b'), 0, .43, -.04, -.25), mesh(ballG(.055, 14), W, 0, .59, -.11));
  if (h === 'ears') { Q.push(mesh(torusG(.205, .014, Math.PI), paint('#f28bad'), 0, .17, 0)); for (const s of [-1, 1]) Q.push(mesh(ballG(.06, 14), W, s * .09, .53, 0, 0, 0, -s * .16), mesh(ballG(.04, 12), paint('#f28bad'), s * .09, .53, .02, 0, 0, -s * .16)), Q[Q.length - 2].scale.set(.8, 2.6, .5), Q[Q.length - 1].scale.set(.7, 2.8, .5); }
  if (h === 'party') Q.push(mesh(cylG(.13, .13, .19, 24), paint('#2f74cf'), 0, .45, 0), mesh(cylG(.133, .133, .06, 24), W, 0, .41, 0), mesh(cylG(.2, .2, .018, 26), paint('#d6302b'), 0, .355, 0), mesh(extrudeG('hatst', starShape(.05), .01, .002), paint('#f9c62f'), 0, .48, .135));
  if (h === 'hearts') { Q.push(mesh(torusG(.205, .012, Math.PI), paint('#d6302b'), 0, .17, 0)); for (const s of [-1, 1]) Q.push(mesh(cylG(.006, .006, .16, 6), CHROME, s * .1, .43, 0, 0, 0, -s * .3), mesh(extrudeG('hathrt', heartShape(.065), .03, .008), paint('#e2405f'), s * .125, .55, 0)); }
  if (h === 'cap') Q.push(mesh(cached('capP', () => new THREE.SphereGeometry(.215, 24, 12, 0, Math.PI * 2, 0, 1.35)), C, 0, .2, -.01, -.12), mesh(cylG(.13, .13, .02, 24), C, 0, .255, .19, .18), mesh(ballG(.025, 8), W, 0, .42, -.03));
  if (h === 'hard') Q.push(mesh(cached('capP', () => new THREE.SphereGeometry(.215, 24, 12, 0, Math.PI * 2, 0, 1.35)), C, 0, .22, -.01, -.05), mesh(cylG(.25, .25, .02, 28), C, 0, .27, .03, .05), mesh(rboxG(.05, .05, .36, .02), C, 0, .425, -.01));
  if (h === 'mop' || K.shaggy) { Q.push(mesh(ballG(.222, 24), H, 0, .235, -.035)); Q[Q.length - 1].scale.set(1.02, .92, 1); for (let i = -2; i < 3; i++) Q.push(mesh(ballG(.062, 12), H, i * .065, .3 - Math.abs(i) * .012, .165 - Math.abs(i) * .02)), Q[Q.length - 1].scale.set(1, .9, .6); for (const s of [-1, 1]) Q.push(mesh(ballG(.075, 12), H, s * .19, .13, -.01)), Q[Q.length - 1].scale.set(.6, 1.5, 1.1); }
  if (h === 'fro') Q.push(mesh(ballG(.3, 26), H, 0, .29, -.07), mesh(ballG(.17, 18), H, .16, .3, .02), mesh(ballG(.17, 18), H, -.16, .3, .02), mesh(ballG(.15, 18), H, 0, .42, .05));
  if (h === 'longh') { Q.push(mesh(rboxG(.38, .52, .15, .07), H, 0, -.02, -.13)); for (const s of [-1, 1]) Q.push(mesh(capG(.05, .34), H, s * .19, .04, -.02)); Q.push(mesh(torusG(.208, .016), C, 0, .28, -.005, Math.PI / 2 - .12)); }
  if (h === 'band') { Q.push(mesh(ballG(.215, 22), H, 0, .23, -.04), mesh(torusG(.206, .02), C, 0, .265, -.005, Math.PI / 2 - .1)); }
  if (h === 'daisy') { Q.push(mesh(torusG(.206, .014), C, 0, .28, -.005, Math.PI / 2 - .15)); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; Q.push(mesh(ballG(.032, 8), W, .13 + Math.cos(a) * .042, .33 + Math.sin(a) * .042, .15)); } Q.push(mesh(ballG(.026, 8), paint('#ffc93c'), .13, .33, .175)); if (!K.kid) Q.push(mesh(rboxG(.36, .4, .13, .06), H, 0, .02, -.12)); }
  if (h === 'bouf') { Q.push(mesh(ballG(.225, 24), H, 0, .33, -.06), mesh(torusG(.2, .018), C, 0, .29, .0, Math.PI / 2 - .5)); for (const s of [-1, 1]) Q.push(mesh(ballG(.08, 14), H, s * .2, .04, -.03), mesh(ballG(.05, 12), H, s * .25, -.02, 0)); }
  if (h === 'cowhat') Q.push(mesh(cylG(.36, .35, .025, 30), paint('#fbf4e2'), 0, .31, 0, -.06), mesh(latheG([[.19, 0], [.18, .16], [.14, .22], [.05, .19], [0, .185]]), paint('#fbf4e2'), 0, .31, -.01, -.06), mesh(cylG(.194, .196, .04, 26), paint('#7a4a26'), 0, .335, -.01, -.06));
  if (h === 'zakcap' || h === 'jcap') { const m = paint(h === 'zakcap' ? '#7d421d' : '#46594c'); Q.push(mesh(cached('capP', () => new THREE.SphereGeometry(.215, 24, 12, 0, Math.PI * 2, 0, 1.35)), m, 0, .2, -.01, -.12), mesh(cylG(.13, .13, .02, 24), m, 0, .255, .19, .18)); if (h === 'zakcap') Q.push(mesh(torusG(.12, .045), W, 0, -.02, 0, Math.PI / 2 - .1), mesh(rboxG(.09, .3, .04, .02), W, -.1, -.13, -.16, .5, 0, .3)); }
  if (KINDS[kind].hat === 'bow' && (K.skirt || World.dec === 1950)) for (const s of [-1, 1]) Q.push(mesh(ballG(.08, 14), H, s * .22, .1, -.04), mesh(ballG(.06, 14), H, s * .24, 0, -.04));
  if (h === 'bow') { for (const s of [-1, 1]) Q.push(mesh(coneG(.06, .12, 12), C, s * .06, .4, .02, 0, 0, s * Math.PI / 2)); Q.push(mesh(ballG(.028, 10), C, 0, .4, .02)); }
  if (h === 'pillbox') { Q.push(mesh(cylG(.14, .15, .09, 26), C, .03, .37, -.03, -.2, 0, -.15), mesh(ballG(.035, 10), W, .15, .39, .03)); for (let i = 0; i < 9; i++) { const a = Math.PI * (.95 + i / 8 * 1.1); Q.push(mesh(ballG(.062, 12), H, Math.cos(a) * .19, .06, Math.sin(a) * .17)); } }
  if (h === 'fedora') Q.push(mesh(cylG(.3, .3, .016, 30), B, 0, .29, 0, -.08), mesh(latheG([[.185, 0], [.18, .1], [.15, .16], [.05, .14], [0, .13]]), B, 0, .29, -.01, -.08), mesh(cylG(.189, .19, .04, 28), C, 0, .315, -.01, -.08));
  if (h === 'bun') Q.push(mesh(ballG(.1, 16), H, 0, .38, -.09));
  if (h === 'flat') Q.push(mesh(ballG(.215, 22), B, 0, .29, .01, .15)), Q[Q.length - 1].scale.set(1, .42, 1.12);
  if (h === 'mail') Q.push(mesh(latheG([[.19, 0], [.2, .07], [.24, .12], [.2, .16], [0, .17]]), A, 0, .26, -.01, -.1), mesh(cylG(.12, .12, .018, 22), DARK, 0, .28, .17, .25), mesh(ballG(.03, 10), GOLD, 0, .335, .2));
  if (!K.kid && !K.uniform && !K.jeff && !K.apron && !K.overalls && World.cold !== false && Math.random() < .5 && !K.shawl) Q.push(mesh(torusG(.1, .045), C, 0, -.02, 0, Math.PI / 2 - .1), mesh(rboxG(.09, .3, .04, .02), C, .07, -.17, .16, -.15));
  const hq = new THREE.Group(); hq.add(...Q); head.add(bake(hq)); face.castShadow = true;
  const k = K.kid ? rnd(.68, .76) : rnd(.96, 1.05); g.scale.setScalar(k); if (K.kid) head.scale.setScalar(1.3);
  if (costume === 'ghost') { head.visible = false; const sh = paint('#f7f7f4', { side: THREE.DoubleSide }), q = new THREE.Group(); q.add(mesh(latheG([[0, 1.9], [.13, 1.87], [.21, 1.76], [.24, 1.6], [.25, 1.3], [.33, .7], [.4, .28], [.37, .27]]), sh)); for (const s of [-1, 1]) q.add(mesh(ballG(.035, 12), DARK, s * .075, 1.66, .222)); q.add(mesh(ballG(.03, 12), DARK, 0, 1.55, .235)); q.children.slice(1).forEach(o => o.scale.z = .5); body.add(bake(q)); arms.forEach(a => a.visible = false); }
  // Only the biggest piece of each part makes a shadow, which is much faster and looks the same
  g.traverse(o => { const c = o.children; if (c.length > 1 && c.every(m => m.isMesh)) { const big = c.reduce((a, b) => b.geometry.attributes.position.count > a.geometry.attributes.position.count ? b : a); for (const m of c) m.castShadow = m === big; } });
  const hold = new THREE.Group(); hold.position.set(0, 1, .36); hold.scale.setScalar(1 / k); body.add(hold);
  const blob = mesh(new THREE.CircleGeometry(.3, 20), World.blob || (World.blob = new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .2, depthWrite: false })), 0, .012, 0, -Math.PI / 2); blob.castShadow = false; g.add(blob);
  return { g, body, legs, arms, head, hold, k, kid: !!K.kid, kind, height: k * (K.kid ? 1.95 : 1.95), mood(m) { face.material = faceMat(skin, m, X); } };
}
function posePerson(p, dt, moving, holding, time) {
  p.ph = (p.ph || Math.random() * 9) + dt * (moving ? (p.kid ? 10.5 : 7.6) : 1.6); const s = Math.sin(p.ph), amp = p.amp = lerp(p.amp || 0, moving ? 1 : 0, Math.min(1, dt * 8));
  p.legs[0].rotation.x = s * .6 * amp; p.legs[1].rotation.x = -s * .6 * amp; p.body.position.y = Math.abs(Math.cos(p.ph)) * .035 * amp + (1 - amp) * Math.sin(p.ph) * .004;
  const h = p.hh = lerp(p.hh || 0, holding ? 1 : 0, Math.min(1, dt * 7)); p.arms.forEach((a, i) => { a.rotation.x = lerp((i ? s : -s) * .55 * amp, -1.05, h); a.rotation.z = (i ? 1 : -1) * lerp(.16, -.22, h); });
  if (p.sit) { p.legs.forEach((l, i) => l.rotation.x = -1.35 + Math.sin(time * 9 + i * 2) * .08); p.body.position.y = -.5; p.arms.forEach((q, i) => { if (!holding) { q.rotation.x = -2.7; q.rotation.z = (i ? 1 : -1) * .35; } }); }
  p.jump = Math.max(0, (p.jump || 0) - dt); if (p.jump) { p.body.position.y += Math.abs(Math.sin(p.jump * 9)) * .14; }
  p.head.rotation.x = lerp(p.head.rotation.x, p.lookDown ? .38 : 0, Math.min(1, dt * 6)); p.head.rotation.z = Math.sin(time * .9) * .03;
  p.head.rotation.y = p.shake > 0 ? Math.sin(time * 13) * .35 : lerp(p.head.rotation.y, 0, dt * 6); p.shake = Math.max(0, (p.shake || 0) - dt);
}

// ---------- taste ----------
const LIKE_LINES = {
  fast: ['Got anything that goes zoom?', 'I want something fast!', 'Does it race? It has to race.'], loud: ['The louder the better!', 'I want to wake up the whole block!', 'Something that makes a racket!'],
  cute: ['I need something adorable.', 'Something with a sweet little face.', 'The cuter, the better.'], soft: ['Something soft to hug at bedtime.', 'Is there anything nice and squishy?', 'I want something cuddly.'],
  tough: ['My brother breaks everything!', 'It has to last. We play rough.', 'Something a dog can\'t chew up.'], silly: ['Make me laugh!', 'I want something really goofy.', 'Got anything wacky?'],
  space: ['I\'m going to live on the Moon someday.', 'Anything from the future?', 'I like robots and rockets!'], classic: ['They don\'t make toys like they used to.', 'I want a good old-fashioned toy.', 'Something like Grandpa had.'],
};
const HATE_LINES = { fast: 'Nothing too fast, please.', loud: 'Nothing noisy. I get headaches.', cute: 'Nothing cutesy, okay?', soft: 'No baby stuff!', tough: 'Nothing big and clunky.', silly: 'Nothing silly. I\'m very serious.', space: 'No space stuff. What nonsense!', classic: 'Not the same old boring stuff.' };
const TOO_LINES = { fast: 'Whoa, too fast for me!', loud: 'Too noisy! My ears!', cute: 'Too cutesy. Yuck!', soft: 'That\'s for babies!', tough: 'Too clunky for me.', silly: 'That\'s just ridiculous.', space: 'Space toys? No, thank you.', classic: 'Boring! I\'ve seen it before.' };
const NEED_LINES = { fast: 'It\'s not fast enough.', loud: 'It\'s too quiet for me.', cute: 'It\'s not very cute.', soft: 'It\'s not soft at all.', tough: 'That would break in a day.', silly: 'It\'s not funny enough.', space: 'It\'s not very space-age.', classic: 'It\'s too newfangled.' };
const LOVE_LINES = { fast: ['Look at it go!', 'It\'s so fast!'], loud: ['Listen to that! Ha!', 'It\'s so loud! I love it!'], cute: ['Aww! Look at that face!', 'It\'s adorable!'], soft: ['It\'s so soft!', 'I\'m never letting go!'], tough: ['Now that\'s built to last!', 'Not even my brother could break it!'], silly: ['Ha ha ha! What IS it?', 'That\'s the goofiest thing ever!'], space: ['It\'s out of this world!', 'It\'s from the future!'], classic: ['Now that\'s a real toy.', 'It\'s just like the good old days!'] };
const POOL = { kid: ['fast', 'loud', 'cute', 'soft', 'silly', 'space', 'tough'], adult: TAGS, old: ['classic', 'soft', 'cute', 'tough', 'classic'], mail: ['tough', 'silly', 'fast', 'classic'] };
const HATES = { kid: ['classic', 'soft', 'cute', 'fast'], adult: ['loud', 'silly', 'space', 'fast'], old: ['loud', 'space', 'fast'], mail: ['loud', 'cute'] };
function makeTaste(kind) {
  const K = KINDS[kind], pool = K.kid ? 'kid' : K.old ? 'old' : K.uniform ? 'mail' : 'adult', a = pick(POOL[pool]), b = pick(POOL[pool].filter(t => t !== a)), d = pick(HATES[pool].filter(t => t !== a && t !== b));
  const fav = pick(Object.keys(COLORS));
  return { a, b, d, fav, gen: rnd(.85, 1.18), budget: K.kid ? pick([60, 85, 100, 150, 200]) : pick([250, 350, 500, 700]), lines: [pick(LIKE_LINES[a]), pick(LIKE_LINES[b]), HATE_LINES[d], `My favorite color is ${fav}.`] };
}
// How much luck an invention has. Nobody knows until people try it!
function magicOf(toy) { if (toy.bp) return .1; const r = hash(toy.key + S.seed); return r < .16 ? .8 : r < .34 ? .4 : r < .74 ? .08 : -.22; }
function judge(c, toy, bonus = 0) {
  const TT = townTaste(c, toy); TT.add += toy.fac ? -.13 : .07;
  const v = toyTags(toy.spec), f = x => clamp(x / 3, 0, 1.2), t = c.taste, colors = Object.values(toy.spec.colors || {});
  const s = .9 * f(v[t.a]) + .7 * f(v[t.b]) - .9 * f(v[t.d]) + .5 * (toy.q - .6) + (colors.includes(t.fav) ? .22 : 0) + (colors.length ? 0 : -.12) + magicOf(toy) + bonus + (c.happy || 0) + TT.add;
  const level = s > .95 ? 2 : s > .45 ? 1 : 0, worth = toyWorth(toy.spec, toy.q); let line;
  if (level === 2) line = colors.includes(t.fav) && Math.random() < .3 ? `It's ${t.fav}! My favorite!` : pick(LOVE_LINES[v[t.a] * 1.1 >= v[t.b] ? t.a : t.b]);
  else if (toy.q < .5) line = pick(['It\'s a little crooked.', 'Is it supposed to wobble like that?']);
  else if (level === 0 && f(v[t.d]) > .6) line = TOO_LINES[t.d]; else if (f(v[t.a]) < .5) line = NEED_LINES[t.a]; else line = level ? pick(['It\'s all right, I guess.', 'Hmm. Maybe.', 'Not bad.']) : pick(['Hmm. Not for me.', 'I don\'t think so.']);
  if (level < 2 && toy.fac && Math.random() < .3) line = pick(['It\'s from a factory, isn\'t it? I like your handmade ones best.', 'It\'s nice, but it\'s not handmade.']); if (level === 2 && TT.love && Math.random() < .75) line = TT.love; if (level < 2 && TT.bad) line = TT.bad;
  const limit = Math.min(t.budget, worth * (level === 2 ? 1.75 : 1) * t.gen * TT.mult); let buys = level === 2 || (level === 1 && Math.random() < .65);
  if (buys && toy.price > limit) { buys = false; line = toy.price > t.budget ? (level === 2 ? 'I love it! But I only have ' : 'I only have ') + money(t.budget) + '.' : (level === 2 ? 'I love it! But ' : 'It\'s okay, but ') + money(toy.price) + ' is too much.'; }
  if (buys && TT.cheap) { buys = false; line = TT.cheap; }
  return { s, level, line, buys };
}
