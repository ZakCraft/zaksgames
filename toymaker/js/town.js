// Things around the shop: Jeff's store across the street, the building next door, the telephone and the delivery truck.
const inGroup = (G_, f) => { const before = new Set(scene.children); f(); for (const o of scene.children.slice()) if (!before.has(o)) G_.add(o); };
const signText = (x, w, h, bg, ink, lines) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle'; for (const [t, y, size, font] of lines) { fitText(x, t, w - 36, size, font); x.fillText(t, w / 2, y); } };
function flatSign(w, h, pw, ph, x, y, z, ry, basic) { const t = tex(pw, ph, () => { }), m = mesh(new THREE.PlaneGeometry(w, h), basic ? new THREE.MeshBasicMaterial({ map: t }) : L(t), x, y, z, 0, ry, 0); m.castShadow = false; m.tex = t; scene.add(m); return m; }

function buildTown() { buildJeffs(); buildNextDoor(); buildCounterThings(); buildTruck(); buildShowThings(); buildFairSign(); }

// ---------- The Best Toys and Prices ----------
const JZ = 21.3; // where Jeff's front window is
function buildJeffs() {
  const K = kit(), { B, R, C, S, g } = K, lit = (c, k = .38) => paint(c, { emissive: c, emissiveIntensity: k }), grn = lit('#34a83a'), dkg = lit('#1f7a2a'), gold = lit('#ffd23e'), hot = lit('#e0359a'), white = lit('#fffaf0', .3), back = lit('#fff0a8', .5);
  World.jeff = new THREE.Group(); scene.add(World.jeff);
  inGroup(World.jeff, () => {
    // front wall, window and door
    B(3.95, .62, .3, grn, -.95, .31, JZ); B(.32, 7.2, .3, grn, -2.86, 3.6, JZ); B(.3, 2.72, .3, dkg, 1.08, 1.36, JZ); B(.52, 7.2, .3, grn, 2.72, 3.6, JZ); B(5.9, 4.5, .3, grn, 0, 5, JZ); B(1.4, .4, .3, grn, 1.8, 2.6, JZ);
    B(3.75, .09, .42, gold, -.85, .64, JZ - .02); B(3.75, .1, .36, gold, -.85, 2.72, JZ); for (const x of [-2.68, .95]) B(.09, 2.1, .36, gold, x, 1.68, JZ); for (let i = 0; i < 9; i++) B(.2, .5, .02, i % 2 ? hot : gold, -2.55 + i * .42, .31, JZ - .165);
    for (const x of [1.24, 2.42]) B(.09, 2.42, .36, gold, x, 1.21, JZ); B(1.27, .09, .36, gold, 1.83, 2.4, JZ); B(6, .2, .6, gold, 0, 7.22, JZ); B(6.05, .1, .5, hot, 0, 7.02, JZ);
    // window display
    B(3.6, .06, 1.3, white, -.86, .62, JZ + .72); B(3.6, 2.1, .06, back, -.86, 1.7, JZ + 1.36); for (const x of [-2.66, .94]) B(.06, 2.1, 1.3, back, x, 1.7, JZ + .7); B(3.6, .06, 1.3, back, -.86, 2.74, JZ + .7); B(1.2, 2.5, .05, DARK, 1.83, 1.25, JZ + .5); for (let i = 0; i < 8; i++) starAtWall(g, -2.4 + i * .44, 2.1 + (i % 2) * .28, JZ + 1.32, i % 2 ? grn : hot);
    const gl = mesh(new THREE.PlaneGeometry(3.55, 2.05), new THREE.MeshStandardMaterial({ color: '#d7f2d9', transparent: true, opacity: .13, roughness: .05 }), -.86, 1.7, JZ - .02, 0, Math.PI); gl.castShadow = false; scene.add(gl);
    // awning, upstairs windows, bulbs
    const st = L(tex(128, 32, (x) => { for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? '#ffd23e' : '#1f7a2a'; x.fillRect(i * 32, 0, 32, 32); } }, 4, 1)); B(5.9, .04, 1, st, 0, 2.98, JZ - .6, -.36); for (let i = 0; i < 15; i++) S(.2, i % 2 ? gold : dkg, -2.75 + i * .393, 2.79, JZ - 1.05, 1, .55, .1);
    for (const x of [-1.6, 1.6]) { B(1.5, 1.4, .1, gold, x, 5.95, JZ - .16); B(1.3, 1.2, .06, World.litWin, x, 5.95, JZ - .2); B(.06, 1.2, .1, gold, x, 5.95, JZ - .21); }
    World.jBulbs = [0, 1].map(k => { const m = new THREE.MeshBasicMaterial({ color: '#ffe66a' }), q = new THREE.Group(); for (let i = k; i < 46; i += 2) { const u = i / 46 * 14.4, [x, y] = u < 5.7 ? [-2.85 + u, 4.92] : u < 7.2 ? [2.85, 4.92 - (u - 5.7)] : u < 12.9 ? [2.85 - (u - 7.2), 3.42] : [-2.85, 3.42 + (u - 12.9)]; q.add(mesh(ballG(.055, 8), m, x, y, JZ - .26)); } scene.add(bake(q, { cast: false })); return m; });
    World.jSign = flatSign(5.55, 1.4, 1024, 258, 0, 4.17, JZ - .22, Math.PI, true); R(5.8, 1.62, .1, .03, hot, 0, 4.17, JZ - .16); World.jBoard = flatSign(1.9, .62, 512, 168, -.86, 2.32, JZ + .35, Math.PI, true); R(1.98, .7, .03, .01, hot, -.86, 2.32, JZ + .38);
    K.done();
    // the door swings
    const d = new THREE.Group(); d.add(mesh(boxG(1.1, 2.32, .06), hot, -.55, 1.17, 0), mesh(extrudeG('jstar', starShape(.3), .02, .005), gold, -.55, 1.5, -.04), mesh(ballG(.045, 12), GOLD, -.98, 1.05, -.07)); World.jDoor = bake(d); World.jDoor.position.set(2.38, 0, JZ); scene.add(World.jDoor);
  });
  // paper over the windows until opening day
  World.jPaper = new THREE.Group(); scene.add(World.jPaper); inGroup(World.jPaper, () => { scene.add(mesh(boxG(3.6, 2.06, .03), paint('#c9a26c'), -.86, 1.69, JZ - .06)); const c = flatSign(2.6, .8, 512, 160, -.86, 1.8, JZ - .09, Math.PI, true); c.tex.redraw(World.comingDraw = (x, w, h) => signText(x, w, h, '#fff6e2', '#cf2f2a', [['Coming soon!', 58, 78, SCRIPT], ['A brand-new toy store', 122, 34, SANS]])); World.comingTex = c.tex; });
  World.jToys = new THREE.Group(); scene.add(World.jToys);
  // his tricks: a giant balloon, a half-price sale, and free gum
  World.jBalloon = new THREE.Group(); World.jBalloon.position.set(0, 7.3, JZ + 1.2); { const f = mesh(ballG(1.5, 36), faceMat('#f0c49c', 'fine', { hair: '#17141a', jeff: 1 }), 0, 1.75, 0, 0, Math.PI); const q = new THREE.Group(), hr = shiny('#17141a', { roughness: .3 }); q.add(mesh(cached('jhair', () => new THREE.SphereGeometry(1.54, 30, 16, 0, Math.PI * 2, 0, 1.5)), hr, 0, 1.8, .14, .32), mesh(ballG(.7, 20), hr, -.25, 2.78, -.95, -.5, 0, -.15), mesh(cylG(.4, .7, .5, 24), paint('#35b53a'), 0, .15, 0)); q.children[1].scale.set(1.4, .5, 1); for (const s of [-1, 1]) q.add(mesh(cylG(.012, .012, 1.9, 6), DARK, s * 1.5, .1, 0, 0, 0, s * .85)); World.jBalloon.add(f, bake(q)); } scene.add(World.jBalloon);
  World.jSale = new THREE.Group(); scene.add(World.jSale); inGroup(World.jSale, () => { const b = flatSign(4.2, .7, 768, 128, 0, 3.2, JZ - 1.12, Math.PI, true); World.saleDraw = (x, w, h) => signText(x, w, h, '#e0359a', '#ffef7a', [['HALF PRICE! TODAY ONLY! (every day)', h / 2 + 3, 74, SANS]]); b.tex.redraw(World.saleDraw); World.saleTex = b.tex; });
  World.jGum = new THREE.Group(); scene.add(World.jGum); inGroup(World.jGum, () => { const q = kit(); q.C(.2, .26, .06, hot, 2.75, .03, 20.6); q.C(.05, .05, .7, CHROME, 2.75, .4, 20.6); q.R(.34, .3, .34, .05, hot, 2.75, .86, 20.6); q.C(.19, .22, .06, hot, 2.75, 1.52, 20.6); for (let i = 0; i < 46; i++) { const a = rnd(6.28), y = rnd(-.2, .14), l = Math.sqrt(Math.max(0, .24 * .24 - y * y)) * Math.sqrt(rnd(.2, 1)); q.S(.042, paint(pick(Object.values(COLORS))[1]), 2.75 + Math.cos(a) * l, 1.25 + y, 20.6 + Math.sin(a) * l); } q.done(); const b = flatSign(.8, .34, 256, 108, 2.75, 1.85, 20.6, Math.PI, true); World.gumDraw = (x, w, h) => signText(x, w, h, '#ffd23e', '#1f7a2a', [['Free gum!', h / 2 + 5, 66, SCRIPT]]); b.tex.redraw(World.gumDraw); World.gumTex = b.tex; });
}
function starAtWall(g, x, y, z, m) { g.add(mesh(extrudeG('wst', starShape(.1), .015, .003), m, x, y, z)); }
// Shows what Jeff has in his window and which tricks he is using
function showJeff(j) {
  const open = !!(j && j.open); World.jPaper.visible = !open; World.jBalloon.visible = open && j.trick === 'balloon'; World.jSale.visible = open && j.trick === 'sale'; World.jGum.visible = open && j.trick === 'gum';
  World.jSign.tex.redraw((x, w, h) => { const second = j && j.shame > 0; signText(x, w, h, '#1f7a2a', '#ffe66a', second ? [['The SECOND Best', 84, 124, SCRIPT], ['Toys and Prices', 192, 112, SCRIPT]] : [['The Best', 78, 138, SCRIPT], ['Toys and Prices', 192, 122, SCRIPT]]); });
  const top = open && j.copies[j.copies.length - 1]; World.jBoard.tex.redraw((x, w, h) => signText(x, w, h, '#fff6e2', '#cf2f2a', top ? [[top.name + '!', 44, 62, SCRIPT], ['Just like the ' + top.of + ',', 100, 34, SANS], ['but CHEAPER!', 140, 40, SANS]] : [['Grand opening!', 60, 72, SCRIPT], ['Better than that other shop', 126, 34, SANS]]));
  World.jToys.children.slice().forEach(discard); if (!open) return;
  j.copies.forEach((c, i) => { const x = -2.3 + i * .72, t = buildToy(c.spec); t.position.set(x, .66, JZ + .6); t.scale.setScalar(1.45); t.rotation.set(0, Math.PI + (LONG[c.spec.body] ? .9 : .2), i % 2 ? .13 : -.11, 'YXZ'); World.jToys.add(t); t.traverse(m => m.castShadow = false); const g = mesh(new THREE.PlaneGeometry(.26, .13), tagMat(c.price), x, .72, JZ + .2, 0, Math.PI); g.castShadow = false; World.jToys.add(g); });
}

// ---------- the building next door ----------
function buildNextDoor() {
  const frame = paint('#fdf3dc'), front = paint('#1c8178'), white = paint('#fffaf0'), red = paint(RED), teal = paint(TEAL), cream = paint(CREAMY), blue = paint('#2f74cf'), yellow = paint('#f7c531'), pink = paint('#f28bad');
  // before: an empty store with a sign out front
  World.nextOld = new THREE.Group(); scene.add(World.nextOld); inGroup(World.nextOld, () => {
    const K = kit(); sheet([[-12.2, 0, -5.15, 3.2]], 'z', 8.2, 1, World.brickOut); for (const x of [-1.7, 1.4]) { K.B(1.5, 1.6, .1, frame, -8.65 + x, 1.5, 8.24); K.B(1.3, 1.4, .06, paint('#46545c'), -8.65 + x, 1.5, 8.28); K.B(1.6, .1, .24, white, -8.65 + x, .66, 8.3); for (const s of [-1, 1]) K.B(1.7, .14, .03, paint('#a9794a'), -8.65 + x, 1.5, 8.33, 0, 0, s * .6); } K.done();
    const f = flatSign(1.3, .62, 384, 180, -8.8, 2.68, 8.25, 0); World.forSaleDraw = (x, w, h) => signText(x, w, h, '#cf2f2a', '#fff4d2', [['For sale', 66, 88, SCRIPT], ['Call for the catalog', 140, 34, SANS]]); f.tex.redraw(World.forSaleDraw); World.forSaleTex = f.tex;
  });
  // after: a whole new room
  const X0 = -12, X1 = -5.21; World.annex = new THREE.Group(); scene.add(World.annex);
  inGroup(World.annex, () => {
    const K = kit(), { B, R, C, S, g } = K, stripes = L(tex(128, 128, (x) => { for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? '#fff3dc' : '#f7b9c4'; x.fillRect(i * 32, 0, 32, 128); } }, 1.25, 1.25)), tile = tex(128, 128, (x) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? '#3f86cf' : '#f7efdc'; x.fillRect(i * 64, j * 64, 64, 64); } speckle(x, 128, 128, 200, .05); }, 1, 1.0001), side = paint('#cdbfa8'), [a, b, h] = ARCH;
    sheet([[X0, 0, X1, 8]], 'y', .004, 1, new THREE.MeshStandardMaterial({ map: tile, roughness: .4, envMapIntensity: .3 })); { const t = T_.tinCeil.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 1); t.needsUpdate = true; sheet([[X0, 0, X1, 8]], 'y', 3.19, -1, L(t)); } B(6.95, .15, 8.3, side, -8.62, 3.3, 4);
    sheet([[X0, 0, X1, 3.2]], 'z', .02, 1, stripes); sheet([[0, 0, 8, 3.2]], 'x', X0 + .01, 1, stripes); sheet(holed([0, 0, 8, 3.2], [[a, 0, b, h]]), 'x', X1 - .005, -1, stripes); B(6.9, 3.2, .2, side, -8.6, 1.6, -.1); B(.2, 3.2, 8.3, side, X0 - .1, 1.6, 4); sheet(holed([X0, 0, X1, 3.2], [[-11.6, .55, -5.6, 2.55]]), 'z', 7.96, -1, stripes);
    const low = (len, x, z, along) => { B(along ? len : .04, .9, along ? .04 : len, blue, x, .45, z); B(along ? len : .07, .06, along ? .07 : len, cream, x, .92, z); B(along ? len : .06, .12, along ? .06 : len, cream, x, .06, z); }; low(6.8, -8.6, .05, 1); low(8, X0 + .04, 4, 0); low(a, X1 - .03, a / 2, 0); low(8 - b, X1 - .03, (8 + b) / 2, 0);
    // archway trim
    for (const z of [a, b]) B(.34, h + .05, .09, cream, -5.1, h / 2, z); B(.34, .11, b - a + .18, cream, -5.1, h + .03, (a + b) / 2); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) S(.04, GOLD, -5.1 + s * .19, h + .03, a + .1 + i * (b - a - .2) / 4);
    // storefront
    B(6.95, .55, .24, front, -8.65, .275, 8.1); B(.55, 2.1, .24, front, -11.88, 1.6, 8.1); B(.42, 2.1, .24, front, -5.38, 1.6, 8.1); B(6.95, .7, .24, front, -8.65, 2.9, 8.1); B(6.05, .08, .4, frame, -8.6, .57, 8.1); B(6.1, .08, .28, frame, -8.6, 2.55, 8.1); for (const x of [-11.58, -8.6, -5.62]) B(.07, 1.95, .16, frame, x, 1.56, 8.1); for (const x of [-10.9, -9.4, -7.9, -6.4]) B(1.25, .32, .05, paint('#17706a'), x, .28, 8.23);
    const gl = mesh(new THREE.PlaneGeometry(5.95, 1.95), new THREE.MeshStandardMaterial({ color: '#cfeaf2', transparent: true, opacity: .13, roughness: .05 }), -8.6, 1.57, 8.1); gl.castShadow = false; scene.add(gl); B(6.5, .04, 1.1, L(cloneTex(T_.stripe, 6.6, 1)), -8.6, 2.72, 8.72, .42); for (let i = 0; i < 17; i++) R(.38, .16, .02, .01, i % 2 ? red : cream, -11.72 + i * .39, 2.44, 9.24);
    R(5.2, .5, .14, .05, red, -8.6, 3.43, 8.34); const sg = flatSign(4.6, .44, 900, 86, -8.6, 3.43, 8.42, 0, true); World.moreDraw = (x, w, h) => signText(x, w, h, RED, '#fff4d2', [['More toys! More fun!', h / 2 + 5, 78, SCRIPT]]); sg.tex.redraw(World.moreDraw); World.moreTex = sg.tex;
    // window stage
    R(6.05, .55, .85, .03, red, -8.6, .275, 7.5); B(6.05, .03, .85, white, -8.6, .56, 7.5);
    // shelves on the back wall, and against the old wall
    const unit = (cx, cz, along) => { // along: runs left to right
      const P_ = (u, d) => along ? [cx + u, cz + d] : [cx - d, cz + u], Bx = (l, h_, d, m, u, y, o) => { const [x, z] = P_(u, o); B(along ? l : d, h_, along ? d : l, m, x, y, z); }; Bx(3.5, 2.2, .04, yellow, 0, 1.1, -.23); for (const u of [-1.75, 1.75]) Bx(.06, 2.25, .5, white, u, 1.12, 0); Bx(3.62, .1, .54, pink, 0, 2.27, 0); Bx(3.5, .2, .48, pink, 0, .1, 0);
      [.3, .95, 1.6].forEach((y, row) => { Bx(3.46, .05, .5, white, 0, y - .025, 0); Bx(3.46, .07, .03, pink, 0, y - .03, .25); for (let i = 0; i < 4; i++) { const u = (i - 1.5) * .86, [x, z] = P_(u, 0), [tx, tz] = P_(u, .27), [sx, sz] = P_(u, .95); World.slots.push({ pos: V3(x, y, z), ry: along ? 0 : -Math.PI / 2, tag: V3(tx, y - .03, tz), tagRy: along ? 0 : -Math.PI / 2, kid: row < 2, stand: [sx, sz], kind: 'shelf', ax: along ? 'x' : 'z', w: true, row }); } });
    };
    unit(-8.9, .34, true); unit(-5.5, 5, false);
    for (const x of [-10.95, -9.4, -7.8, -6.25]) World.slots.push({ pos: V3(x, .575, 7.52), ry: 0, tag: V3(x, .5, 7.06), tagRy: Math.PI, kid: true, stand: [x, 6.42], kind: 'window', w: true });
    [[-11.15, 2.1], [-11.15, 3.95], [-11.15, 5.8]].forEach(([x, z], i) => { C(.68, .72, .12, [red, blue, teal][i], x, .06, z); C(.7, .7, .02, white, x, .125, z); for (let k = 0; k < 14; k++) { const q = k / 14 * 6.283; S(.024, GOLD, x + Math.cos(q) * .71, .06, z + Math.sin(q) * .71); } World.slots.push({ pos: V3(x, .135, z), ry: 1.1 + i * .3, tag: V3(x + .735, .085, z), tagRy: Math.PI / 2, kid: true, stand: [-9.98, z], kind: 'big', w: true }); });
    // the train table: a tiny town with a train that never stops
    B(2.7, .1, 2.1, paint('#7c4d2a'), -8.3, .72, 4.2); B(2.56, .02, 1.96, paint('#6fae54'), -8.3, .78, 4.2); for (const x of [-9.5, -7.1]) for (const z of [3.3, 5.1]) B(.1, .7, .1, paint('#7c4d2a'), x, .35, z); B(2.74, .16, .05, blue, -8.3, .72, 5.24); B(2.74, .16, .05, blue, -8.3, .72, 3.16); B(.05, .16, 2.1, blue, -9.64, .72, 4.2); B(.05, .16, 2.1, blue, -6.96, .72, 4.2);
    C(.34, .34, .012, paint('#5db4dc'), -8.05, .795, 4.35).scale.set(1.3, 1, .8); S(.42, paint('#5c9a47'), -9.15, .74, 3.72, 1.05, 1, 1); S(.17, paint('#e9e2cf'), -9.15, 1.13, 3.72, 1.2, .5, 1.1); for (const [x, z, c, s] of [[-8.7, 4.55, '#d6302b', 1], [-8.42, 4.72, '#f7c531', .8], [-8.55, 4.1, '#2f74cf', .9], [-7.6, 3.9, '#fff4dc', 1.1], [-7.75, 4.65, '#f28bad', .85], [-7.35, 4.3, '#1f9e94', .7]]) { B(.17 * s, .15 * s, .15 * s, paint(c), x, .79 + .075 * s, z); g.add(mesh(coneG(.15 * s, .12 * s, 4), paint('#7a3b24'), x, .79 + .21 * s, z, 0, Math.PI / 4)); B(.03, .06 * s, .01, DARK, x, .82, z + .076 * s); } B(.05, .2, .05, white, -7.6, .95, 3.86); g.add(mesh(coneG(.05, .16, 4), red, -7.6, 1.13, 3.86));
    for (let i = 0; i < 16; i++) { const q = i * 2.4, x = -8.3 + Math.cos(q) * (.35 + (i % 5) * .13), z = 4.2 + Math.sin(q) * (.25 + (i % 4) * .12); g.add(mesh(coneG(.06, .17, 8), paint(i % 3 ? '#3f7f3a' : '#57963f'), x, .9, z)); }
    const oval = []; for (let i = 0; i < 28; i++) { const q = i / 28 * 6.283; oval.push(V3(-8.3 + Math.cos(q) * 1.1, .815, 4.2 + Math.sin(q) * .8)); } World.oval = new THREE.CatmullRomCurve3(oval, true); scene.add(mesh(new THREE.TubeGeometry(World.oval, 120, .012, 5, true), shiny('#8c9499', { metalness: .8 }))); for (let i = 0; i < 46; i++) { const p = World.oval.getPointAt(i / 46), t = World.oval.getTangentAt(i / 46); B(.11, .012, .03, paint('#5a3620'), p.x, .795, p.z, 0, Math.atan2(t.x, t.z)); }
    World.train2 = ['blue', 'red', 'yellow'].map((c, i) => { const t = buildToy({ mat: 'tin', body: i ? 'box' : 'train', head: 'none', bottom: 'wheels', sides: 'none', special: 'none', colors: { body: c, trim: 'cream', bottom: 'black' } }); t.scale.setScalar(i ? .42 : .62); scene.add(t); return t; });
    for (const [x, z] of [[-8.4, 4.2], [-10.6, 6]]) { C(.01, .01, .75, DARK, x, 2.82, z); g.add(mesh(latheG([[.05, .16], [.09, .12], [.27, -.02], [.28, -.04], [.26, -.03], [.08, .1]]), blue, x, 2.45, z)); const q = mesh(ballG(.075, 14), new THREE.MeshBasicMaterial({ color: '#fff0c4' }), x, 2.44, z); q.castShadow = false; scene.add(q); }
    K.done(); World.annexLamp = new THREE.PointLight('#ffe4bd', 15, 11, 1.4); World.annexLamp.position.set(-8.7, 2.5, 4.4);
  }); World.annexLamp.visible = false; scene.add(World.annexLamp);
  World.wideCols = []; const c = (x0, x1, z0, z1) => World.wideCols.push({ x0, x1, z0, z1, lo: -1, hi: 1.2 }); c(X0 - .4, X0 + .04, -.3, 8.3); c(X0, X1, -.3, .1); c(-10.7, -7.1, 0, .6); c(-5.76, -5, 3.2, 6.8); c(-11.7, -5.5, 7.08, 8.25); c(-9.68, -6.92, 3.12, 5.28); for (const z of [2.1, 3.95, 5.8]) c(-11.65, -10.65, z - .5, z + .5);
}
function setWide(on) {
  World.wide = on; World.annex.visible = World.annexLamp.visible = on; World.nextOld.visible = !on; World.plug.visible = !on; World.posters[1].visible = !on; World.plugCol.hi = on ? -2 : 1.2; World.plugWall.min.y = on ? -9 : 0; World.plugWall.max.y = on ? -8 : ARCH[2];
  World.colliders = World.colliders.filter(c => !World.wideCols.includes(c)); if (on) World.colliders.push(...World.wideCols); World.plugCol.lo = on ? 5 : -1; navInit();
}

// ---------- the counter: a telephone, and a catalog of things to buy ----------
function buildCounterThings() {
  const q = new THREE.Group(), blk = shiny('#2b2930', { roughness: .25 }); q.add(mesh(rboxG(.24, .09, .2, .04), blk, 0, .05, 0), mesh(cylG(.075, .1, .07, 24), blk, 0, .1, .01), mesh(cylG(.06, .06, .012, 24), WHITE, 0, .125, -.055, -.75), mesh(cylG(.022, .022, .016, 14), MOUTH, 0, .13, -.058, -.75)); World.phone = bake(q); World.phone.position.set(.12, 1.025, 1.72); scene.add(World.phone);
  const h = new THREE.Group(); h.add(mesh(capG(.022, .17), blk, 0, 0, 0, 0, 0, Math.PI / 2)); for (const s of [-1, 1]) h.add(mesh(cylG(.034, .038, .045, 16), blk, s * .1, -.02, 0)); World.handset = bake(h); World.handset.position.set(0, .165, .02); World.phone.add(World.handset);
  const b = mesh(rboxG(.24, .022, .31, .006), paint('#cf2f2a'), .12, 1.036, 2, 0, -.15); scene.add(b); const c = flatSign(.22, .29, 128, 168, .12, 1.0485, 2, 0); c.rotation.set(-Math.PI / 2, 0, Math.PI - .15); World.catDraw = (x, w, h2) => signText(x, w, h2, '#cf2f2a', '#fff4d2', [['Shop', 52, 46, SCRIPT], ['catalog', 98, 42, SCRIPT]]); c.tex.redraw(World.catDraw); World.catTex = c.tex;
}

// ---------- the delivery truck ----------
const TRUCK = { x: 3.9, z: 12.75 };
function buildTruck() {
  const k = new THREE.Group(), red = shiny('#cf2f2a', { roughness: .3 }), cream = shiny('#fff4dc', { roughness: .35 }), teal = shiny('#1f8f86', { roughness: .3 });
  k.add(mesh(rboxG(2.6, 1.7, 1.8, .16, 3), cream, -.75, 1.35, 0), mesh(rboxG(2.62, .3, 1.84, .08), red, -.75, .66, 0), mesh(rboxG(1.1, 1.25, 1.7, .22, 3), red, 1, 1.1, 0), mesh(rboxG(.9, .62, 1.5, .2, 3), red, 1.72, .76, 0), mesh(rboxG(.5, .5, 1.72, .08), GLASS, 1.12, 1.4, 0), mesh(rboxG(.94, .46, 1.4, .1), GLASS, 1.12, 1.4, 0), mesh(rboxG(4.3, .16, 1.5, .05), DARK, 0, .4, 0), mesh(rboxG(.14, .16, 1.75, .06), CHROME, 2.2, .46, 0), mesh(rboxG(.1, .3, .7, .03), CHROME, 2.16, .8, 0), mesh(rboxG(.06, 1.3, 1.4, .03), teal, -2.05, 1.3, 0));
  for (const s of [-1, 1]) { k.add(mesh(ballG(.13, 14), GLOW, 2.12, .84, s * .56)); for (const x of [-1.35, 1.35]) k.add(mesh(cylG(.36, .36, .24, 24), DARK, x, .36, s * .78, Math.PI / 2), mesh(cylG(.22, .22, .25, 24), WHITE, x, .36, s * .785, Math.PI / 2), mesh(cylG(.12, .12, .26, 18), CHROME, x, .36, s * .79, Math.PI / 2)); }
  World.truck = new THREE.Group(); World.truck.add(bake(k)); World.truckTex = tex(512, 200, () => { }); for (const s of [-1, 1]) { const p = mesh(new THREE.PlaneGeometry(2.2, .86), L(World.truckTex), -.75, 1.48, s * .905, 0, s < 0 ? Math.PI : 0); p.castShadow = false; World.truck.add(p); }
  World.truck.position.set(TRUCK.x, -.06, TRUCK.z); World.truck.visible = false; scene.add(World.truck); World.truckCol = solid(TRUCK.x - 2.2, TRUCK.x + 2.3, 11.85, 13.65); World.truckCol.hi = -2;
}
const paintTruck = n => World.truckTex.redraw((x, w, h) => { const d = World.dec; signText(x, w, h, '#fff4dc', d === 1960 ? '#e83e8c' : d === 1970 ? '#c4551b' : '#cf2f2a', [[n, 78, d > 1950 ? 76 : 96, signFont()], ['We deliver!', 156, 50, SANS]]); if (d === 1960) for (const [a, b, r, c] of [[44, 158, 32, '#ff8a1f'], [468, 158, 32, '#19b2c9'], [100, 176, 18, '#7fd13b'], [412, 176, 18, '#e83e8c'], [28, 28, 20, '#ffd02e'], [486, 28, 20, '#8b5fd6']]) daisy(x, a, b, r, c, '#fff'); if (d === 1970) ['#7a4a26', '#c4551b', '#e6a92e'].forEach((c, i) => { x.fillStyle = c; x.fillRect(0, 122 + i * 9, 90 - i * 22, 9); x.fillRect(w - 90 + i * 22, 122 + i * 9, 90, 9); }); });
function redrawTown() { World.comingTex.redraw(World.comingDraw); World.saleTex.redraw(World.saleDraw); World.gumTex.redraw(World.gumDraw); World.forSaleTex.redraw(World.forSaleDraw); World.moreTex.redraw(World.moreDraw); World.catTex.redraw(World.catDraw); }
function animateTown(dt, time) {
  const k = Math.floor(time * 2.5) % 2; World.jBulbs.forEach((m, i) => m.color.set(i === k ? '#fff2a0' : '#a8791c')); World.jBalloon.rotation.z = Math.sin(time * .9) * .06; World.jBalloon.rotation.y = Math.sin(time * .5) * .2;
  World.jAng = lerp(World.jAng || 0, World.jWant ? 1.3 : 0, Math.min(1, dt * 6)); World.jDoor.rotation.y = World.jAng; if (World.wide) World.train2.forEach((t, i) => { const u = (((time * .45 - i * .27) / World.oval.getLength()) % 1 + 1) % 1, a = World.oval.getPointAt(u), b = World.oval.getTangentAt(u); t.position.copy(a); t.rotation.y = Math.atan2(b.x, b.z); });
  World.handset.rotation.z = G.order && G.order.st === 'ring' ? Math.sin(time * 45) * .12 : 0; World.handset.position.y = .165 + (World.handset.rotation.z ? Math.abs(Math.sin(time * 45)) * .012 : 0);
}
