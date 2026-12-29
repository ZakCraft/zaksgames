// The shop, the workshop and the street outside. Store is z 0 to 8, workshop is z -6 to 0, street is past z 8.
const scene = new THREE.Scene();
const World = { colliders: [], walls: [], slots: [], shopName: '', tod: 0 };
const FL = 3.4; // how high the second floor is
let LV = 0; // which floor we are furnishing: 0 downstairs, 1 upstairs, 2 both
const solid = (x0, x1, z0, z1, navOnly) => { const c = { x0, x1, z0, z1, navOnly, lo: LV === 1 ? 2.9 : -1, hi: LV ? 99 : 1.2 }; World.colliders.push(c); return c; };
// Flat pieces of floor or wall whose pattern lines up, no matter how they are cut
function sheet(rects, axis, at, sign, mat, sc = 1) {
  const p = [], n = [], uv = [], ix = axis === 'x' ? [2, 1] : axis === 'y' ? [0, 2] : [0, 1], k = { x: 0, y: 1, z: 2 }[axis];
  for (const [a0, b0, a1, b1] of rects) { const c = [[a0, b0], [a1, b0], [a1, b1], [a0, b1]], flip = (axis === 'z') === (sign > 0) ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]; for (const i of flip) { const v = [0, 0, 0], m = [0, 0, 0]; v[ix[0]] = c[i][0]; v[ix[1]] = c[i][1]; v[k] = at; m[k] = sign; p.push(...v); n.push(...m); uv.push(c[i][0] / sc, c[i][1] / sc); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); const o = mesh(g, mat); o.castShadow = false; scene.add(o); return o;
}
// Cut holes out of a rectangle. Everything is [left, bottom, right, top].
function holed([x0, y0, x1, y1], holes) { const xs = [...new Set([x0, x1, ...holes.flatMap(h => [h[0], h[2]])])].filter(v => v >= x0 && v <= x1).sort((a, b) => a - b), ys = [...new Set([y0, y1, ...holes.flatMap(h => [h[1], h[3]])])].filter(v => v >= y0 && v <= y1).sort((a, b) => a - b), out = []; for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < ys.length - 1; j++) { const cx = (xs[i] + xs[i + 1]) / 2, cy = (ys[j] + ys[j + 1]) / 2; if (!holes.some(h => cx > h[0] && cx < h[2] && cy > h[1] && cy < h[3])) out.push([xs[i], ys[j], xs[i + 1], ys[j + 1]]); } return out; }
const HOLES = [[3.06, .1, 4.98, 2.65], [-4.98, .1, -3.45, 1.65]]; // the stairs, and the slide
const ARCH = [1.7, 2.76, 2.36]; // the opening to the shop next door: from z, to z, height
const UPWIN = [-3.4, 0, 3.4].map(x => [x - .6, 4.3, x + .6, 5.8]);
const wallBox = (x0, y0, z0, x1, y1, z1) => World.walls.push(new THREE.Box3(V3(x0, y0, z0), V3(x1, y1, z1)));

const INK = '#2b2326', RED = '#cf2f2a', TEAL = '#1f8f86', BUTTER = '#f7dc8c', MINT = '#bfe3d4', CREAMY = '#fff4dc';
const SCRIPT = '"Yellowtail", "Brush Script MT", cursive', SANS = '"Jost", "Futura", "Century Gothic", sans-serif';

const T_ = {
  checker: tex(256, 256, (x, w, h) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? '#c8423b' : '#f6ead2'; x.fillRect(i * 128, j * 128, 128, 128); x.strokeStyle = 'rgba(40,20,20,.18)'; x.strokeRect(i * 128 + .5, j * 128 + .5, 127, 127); } speckle(x, w, h, 900, .05); }, 10, 8),
  planks: tex(512, 512, (x, w, h) => { const c = ['#a9703f', '#b57b48', '#9c6537', '#b98350']; for (let i = 0; i < 8; i++) { x.fillStyle = c[i % 4]; x.fillRect(0, i * 64, w, 64); for (let k = 0; k < 14; k++) { x.strokeStyle = `rgba(60,30,10,${rnd(.05, .2)})`; x.beginPath(); const y = i * 64 + rnd(64); x.moveTo(0, y); x.bezierCurveTo(170, y + rnd(-6, 6), 340, y + rnd(-6, 6), 512, y); x.stroke(); } x.fillStyle = 'rgba(40,18,5,.55)'; x.fillRect(0, i * 64, w, 2.5); x.fillRect((i * 197) % 512, i * 64, 2.5, 64); } }, 4, 2.4),
  paper: tex(128, 128, (x, w, h) => { x.fillStyle = '#fbe7b4'; x.fillRect(0, 0, w, h); x.fillStyle = '#f5d998'; x.fillRect(0, 0, 32, h); x.fillRect(64, 0, 32, h); x.fillStyle = '#d9746a'; for (const [a, b] of [[48, 32], [112, 96]]) { x.save(); x.translate(a, b); x.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? 4 : 9, t = i / 10 * 6.283 - 1.57; x.lineTo(Math.cos(t) * q, Math.sin(t) * q); } x.fill(); x.restore(); } }, 1, 1),
  tinCeil: tex(128, 128, (x, w, h) => { x.fillStyle = '#f7f1e2'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(120,100,70,.35)'; x.lineWidth = 3; x.strokeRect(3, 3, 122, 122); x.strokeStyle = 'rgba(255,255,255,.9)'; x.strokeRect(9, 9, 110, 110); x.strokeStyle = 'rgba(120,100,70,.25)'; x.beginPath(); x.arc(64, 64, 34, 0, 7); x.stroke(); }, 10, 14),
  brick: tex(256, 256, (x, w, h) => { x.fillStyle = '#c9b6a4'; x.fillRect(0, 0, w, h); for (let r = 0; r < 16; r++) for (let c = -1; c < 5; c++) { x.fillStyle = pick(['#a5493a', '#9a4234', '#b05342', '#93402f']); x.fillRect(c * 64 + (r % 2 ? 32 : 0) + 1.5, r * 16 + 1.5, 61, 13); } speckle(x, w, h, 700, .1); }, 3, 3),
  board: tex(256, 64, (x, w, h) => { x.fillStyle = '#c99a63'; x.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { x.strokeStyle = `rgba(80,40,10,${rnd(.05, .2)})`; x.beginPath(); const y = rnd(h); x.moveTo(0, y); x.bezierCurveTo(90, y + rnd(-4, 4), 170, y + rnd(-4, 4), w, y); x.stroke(); } }),
  stripe: tex(128, 32, (x, w, h) => { for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? '#fff6e2' : RED; x.fillRect(i * 32, 0, 32, h); } }, 4, 1),
};
const L = (map, o) => new THREE.MeshLambertMaterial({ map, ...o });
const wallMat = L(T_.paper), brickMat = L(T_.brick.clone()), boardMat = L(T_.board), brickUp = L(T_.brick.clone()); brickUp.map.repeat.set(3.5, 2.7); brickMat.map.repeat.set(5.15, 1.3);

// Lights
const hemi = new THREE.HemisphereLight('#dfeaff', '#d9bfa2', 1.8); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff1d6', 2); sun.castShadow = true; sun.target.position.set(0, 0, 3);
sun.shadow.mapSize.set(1536, 1536); Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 12, bottom: -9, near: 1, far: 40 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
scene.add(sun, sun.target);
const lamps = [[-2.3, 2.35, 4.6], [2.3, 2.35, 4.6], [-.7, 2.2, -4.3], [3, 2.3, -2.4]].map(([x, y, z], i) => { const l = new THREE.PointLight('#ffe4bd', i > 1 ? 9 : 12, 9, 1.5); l.position.set(x, y - .15, z); scene.add(l); return l; });
scene.fog = new THREE.Fog('#dfe8f0', 16, 46);

function poster(w, h, draw, x, y, z, ry, pw, ph) { const m = mesh(new THREE.PlaneGeometry(pw, ph), L(tex(w, h, draw)), x, y, z, 0, ry, 0); m.castShadow = false; scene.add(m); return m; }
const starAt = (x, cx, cy, R, r, n, fill) => { x.fillStyle = fill; x.beginPath(); for (let i = 0; i < n * 2; i++) { const q = i % 2 ? r : R, a = i / (n * 2) * Math.PI * 2 - Math.PI / 2; x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } x.fill(); };

function buildShop() {
  const g = new THREE.Group(), B = (w, h, d, m, x, y, z, rx, ry, rz) => { const o = mesh(boxG(w, h, d), m, x, y, z, rx, ry, rz); g.add(o); return o; }, R = (w, h, d, r, m, x, y, z, rx, ry, rz) => { const o = mesh(rboxG(w, h, d, r), m, x, y, z, rx, ry, rz); g.add(o); return o; };
  const plane = (w, h, m, x, y, z, rx, ry, cast) => { const o = mesh(new THREE.PlaneGeometry(w, h), m, x, y, z, rx, ry); o.castShadow = !!cast; scene.add(o); return o; };
  const wains = paint(TEAL), trim = paint(CREAMY), red = paint(RED), white = paint('#fffaf0'), dark = paint('#3a2c2a');

  // Floors and ceiling
  plane(10, 8, new THREE.MeshStandardMaterial({ map: T_.checker, roughness: .38, envMapIntensity: .3 }), 0, 0, 4, -Math.PI / 2, 0);
  plane(10, 6, L(T_.planks), 0, 0, -3, -Math.PI / 2, 0);
  for (const [a, b, c, d] of holed([-5.2, -6.2, 5.2, 8.2], HOLES)) { B(c - a, .19, d - b, paint('#e6d6b4'), (a + c) / 2, 3.3, (b + d) / 2); wallBox(a, 3.2, b, c, 3.4, d); }
  { const t = T_.tinCeil.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 1); t.needsUpdate = true; sheet(holed([-5, -6, 5, 8], HOLES), 'y', 3.2, -1, L(t)); }

  // Walls: paper above, teal boards below
  const wall = (len, x, z, ry, y0 = 0, y1 = 3.2) => { const t = T_.paper.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(len * 1.6, (y1 - y0) * 1.6); t.needsUpdate = true; return plane(len, y1 - y0, L(t), x, (y0 + y1) / 2, z, 0, ry); };
  const low = (len, x, z, ry) => { const c = Math.cos(ry), s = Math.sin(ry), a = Math.abs(c) > .5; B(a ? len : .04, .95, a ? .04 : len, wains, x, .475, z); B(a ? len : .07, .06, a ? .07 : len, trim, x, .97, z); B(a ? len : .06, .12, a ? .06 : len, trim, x, .06, z); for (let i = .25; i < len; i += .5) B(a ? .02 : .05, .85, a ? .05 : .02, paint('#187a72'), x + (a ? i - len / 2 : 0), .5, z + (a ? 0 : i - len / 2)); };
  wall(8, 4.99, 4, -Math.PI / 2); low(8, 4.98, 4, -Math.PI / 2); B(.2, 3.2, 14.2, paint('#cdbfa8'), 5.11, 1.6, 1);
  { // the left wall has an archway in it, hidden until you buy the building next door
    const t = T_.paper.clone(), side = paint('#cdbfa8'), [a, b, h] = ARCH; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1.6, 1.6); t.needsUpdate = true; const lm = L(t);
    sheet(holed([0, 0, 8, 3.2], [[a, 0, b, h]]), 'x', -4.99, 1, lm); low(a, -4.98, a / 2, Math.PI / 2); low(8 - b, -4.98, (8 + b) / 2, Math.PI / 2);
    for (const [z0, z1, y0, y1] of [[-6.1, a, 0, 3.2], [b, 8.15, 0, 3.2], [a, b, h, 3.2]]) B(.2, y1 - y0, z1 - z0, side, -5.11, (y0 + y1) / 2, (z0 + z1) / 2);
    World.plug = new THREE.Group(); scene.add(World.plug); World.plug.add(sheet([[a, 0, b, h]], 'x', -4.99, 1, lm), mesh(boxG(.2, h, b - a), side, -5.11, h / 2, (a + b) / 2), mesh(boxG(.04, .95, b - a), wains, -4.98, .475, (a + b) / 2), mesh(boxG(.07, .06, b - a), trim, -4.98, .97, (a + b) / 2), mesh(boxG(.06, .12, b - a), trim, -4.98, .06, (a + b) / 2));
    wallBox(-5.21, 0, -6, -5.0, 3.2, a); wallBox(-5.21, 0, b, -5.0, 3.2, 8); World.plugWall = new THREE.Box3(V3(-5.21, 0, a), V3(-5, h, b)); World.walls.push(World.plugWall);
  }
  // Workshop walls are painted boards
  const shopW = paint('#e9d6b0'), sill = paint('#7c4d2a');
  for (const s of [-1, 1]) { plane(6, 3.2, shopW, s * 4.985, 1.6, -3, 0, -s * Math.PI / 2); B(.05, .14, 6, sill, s * 4.97, .07, -3); B(.05, .07, 6, sill, s * 4.97, 1.05, -3); }
  // Back wall with a window over the bench
  B(3, 3.2, .2, shopW, -3.55, 1.6, -6.1); B(4.5, 3.2, .2, shopW, 2.8, 1.6, -6.1); B(2.7, 1.45, .2, shopW, -.75, .72, -6.1); B(2.7, .55, .2, shopW, -.75, 2.93, -6.1);
  for (const y of [1.47, 2.63]) B(2.76, .08, .3, sill, -.75, y, -6.05); for (const x of [-2.1, -.75, .6]) B(.07, 1.2, .26, sill, x, 2.05, -6.05); B(2.7, .05, .1, sill, -.75, 2.05, -6.05);
  const alley = plane(6, 3.4, new THREE.MeshBasicMaterial({ map: tex(512, 300, (x, w, h) => { const q = x.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#bcd6e8'); q.addColorStop(1, '#eef4f6'); x.fillStyle = q; x.fillRect(0, 0, w, h); for (let i = 0; i < 7; i++) { const a = i * 80 - 20, t = 90 + (i * 53) % 60; x.fillStyle = pick(['#a9b8c4', '#b9a9a6', '#9fb0b0']); x.fillRect(a, t, 74, h); x.fillStyle = World.cold === false ? '#8a5a48' : '#fff'; x.fillRect(a - 3, t - 7, 80, 9); x.fillStyle = '#f8dc94'; for (let k = 0; k < 4; k++) x.fillRect(a + 10 + (k % 2) * 32, t + 22 + (k >> 1) * 38, 15, 20); } x.fillStyle = World.cold === false ? '#7fa562' : '#fff'; x.fillRect(0, h - 26, w, 26); }) }), -.75, 1.9, -8.2, 0, 0); World.alley = alley.material;
  // Middle wall with a doorway
  B(6.7, 3.2, .16, shopW, -1.65, 1.6, 0); B(2, 3.2, .16, shopW, 4, 1.6, 0); B(1.3, .9, .16, shopW, 2.35, 2.75, 0);
  wall(6.7, -1.65, .085, 0); wall(2, 4, .085, 0); wall(1.3, 2.35, .085, 0, 2.3); low(6.7, -1.65, .1, 0); low(2, 4, .1, 0);
  for (const x of [1.7, 3]) B(.1, 2.36, .3, trim, x, 1.18, 0); B(1.4, .12, .3, trim, 2.35, 2.33, 0);
  solid(-5.2, 1.72, -.1, .12); LV = 2; solid(2.98, 5.2, -.1, .12); wallBox(-5, 0, -.1, 1.7, 3.2, .1); wallBox(3, 0, -.1, 5, 3.2, .1); wallBox(1.7, 2.3, -.1, 3, 3.2, .1);
  solid(-5.4, -4.95, -6.2, ARCH[0]); solid(-5.4, -4.95, ARCH[1], 8.2); LV = 1; solid(-5.4, -4.95, ARCH[0], ARCH[1]); LV = 0; World.plugCol = solid(-5.4, -4.95, ARCH[0], ARCH[1]); LV = 2; solid(4.95, 5.4, -6.2, 8.2); solid(-5.2, 5.2, -6.4, -5.98); LV = 0;

  // Front of the shop
  const front = paint('#1c8178'), frame = paint('#fdf3dc');
  for (const s of [-1, 1]) {
    B(4.4, .55, .24, front, s * 2.9, .275, 8.1); B(3.7, .08, .4, frame, s * 2.85, .57, 8.1); B(.42, 2.1, .24, front, s * 4.9, 1.6, 8.1); B(.34, 2.1, .24, front, s * .78, 1.6, 8.1);
    B(3.75, .08, .28, frame, s * 2.85, 2.55, 8.1); for (const x of [.98, 4.7]) B(.07, 1.95, .16, frame, s * x, 1.56, 8.1); B(3.7, .05, .12, frame, s * 2.85, 2.2, 8.1);
    for (const x of [1.9, 3.8]) B(1.4, .32, .05, paint('#17706a'), s * x, .28, 8.23);
    plane(3.66, 1.95, new THREE.MeshStandardMaterial({ color: '#cfeaf2', transparent: true, opacity: .13, roughness: .05 }), s * 2.85, 1.57, 8.1, 0, 0);
    // window stage
    R(3.75, .55, .85, .03, red, s * 2.85, .275, 7.5); B(3.75, .03, .85, white, s * 2.85, .56, 7.5); solid(Math.min(s * .95, s * 4.95), Math.max(s * .95, s * 4.95), 7.08, 8.25);
    B(3.9, .04, 1.1, L(T_.stripe), s * 2.9, 2.72, 8.72, .42); for (let i = 0; i < 10; i++) R(.38, .16, .02, .01, i % 2 ? red : trim, s * 2.9 - 1.75 + i * .39, 2.44, 9.24);
    wallBox(Math.min(s * .6, s * 5), 0, 8, Math.max(s * .6, s * 5), .56, 8.2);
    // next-door buildings
    if (!World.brickOut) { const t = T_.brick.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(.5, .385); t.needsUpdate = true; World.brickOut = L(t); }
    sheet([s < 0 ? [-12.2, 3.2, -5.15, 7] : [5.15, 0, 12.2, 7]], 'z', 8.2, 1, World.brickOut); sheet([s < 0 ? [-24, 0, -12.2, 6.2] : [12.2, 0, 24, 6.2]], 'z', 8.2, 1, L(World.brickOut.map, { color: '#e8cf9f' })); B(12, .2, .5, frame, s * 18.2, 6.2, 8.2);
    for (const y of [1.5, 4.4]) for (const x of [14.2, 17, 19.8]) { B(1.4, 1.5, .1, frame, s * x, y, 8.24); B(1.2, 1.3, .06, World.litWin || (World.litWin = new THREE.MeshLambertMaterial({ color: '#56707c', emissive: '#ffbe62', emissiveIntensity: .1 })), s * x, y, 8.28); }
    for (const y of [1.5, 4.6]) for (const x of [-1.7, 1.4]) { if (s < 0 && y < 2) continue; B(1.5, 1.6, .1, frame, s * 8.65 + x, y, 8.24); B(1.3, 1.4, .06, World.litWin || (World.litWin = new THREE.MeshLambertMaterial({ color: '#56707c', emissive: '#ffbe62', emissiveIntensity: .1 })), s * 8.65 + x, y, 8.28); B(1.6, .1, .24, white, s * 8.65 + x, y - .84, 8.3); }
  }
  for (const s of [-1, 1]) solid(Math.min(s * 5.2, s * 24), Math.max(s * 5.2, s * 24), 7.98, 8.28);
  solid(-.95, -.56, 7.95, 8.25); solid(.56, .95, 7.95, 8.25);
  B(10.2, .7, .24, front, 0, 2.95, 8.1); B(1.3, .3, .24, front, 0, 2.48, 8.1); B(.09, 2.36, .3, frame, -.6, 1.18, 8.1); B(.09, 2.36, .3, frame, .6, 1.18, 8.1); B(1.3, .09, .3, frame, 0, 2.36, 8.1);
  for (const [a, b, c, d] of holed([-5.15, 3.3, 5.15, 6.7], UPWIN)) B(c - a, d - b, .2, paint('#a5493a'), (a + c) / 2, (b + d) / 2, 8.1); { const t = T_.brick.clone(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(.5, .385); t.needsUpdate = true; sheet(holed([-5.15, 3.3, 5.15, 6.7], UPWIN), 'z', 8.205, 1, L(t)); } B(10.5, .18, .5, frame, 0, 6.7, 8.2); B(10.3, .12, .4, frame, 0, 3.32, 8.25); B(10.5, .06, .52, white, 0, 6.82, 8.2);
  World.blinds = new THREE.Group(); scene.add(World.blinds);
  for (const x of [-3.4, 0, 3.4]) { for (const s of [-1, 1]) { B(.13, 1.72, .27, frame, x + s * .65, 5.05, 8.125); B(1.4, .13, .27, frame, x, 5.05 + s * .8, 8.125); } B(.05, 1.5, .08, frame, x, 5.05, 8.12); B(1.2, .05, .08, frame, x, 5.05, 8.12); B(1.6, .12, .3, white, x, 4.16, 8.3); World.blinds.add(mesh(boxG(1.2, 1.5, .04), World.litWin, x, 5.05, 8.06)); }
  // Name board
  R(7, .95, .16, .05, red, 0, 3.75, 8.32); World.nameTex = tex(1024, 140, () => { }); const nm = plane(6.8, .85, new THREE.MeshBasicMaterial({ map: World.nameTex, transparent: true }), 0, 3.75, 8.41, 0, 0); World.nameMat = nm.material;
  for (let i = 0; i <= 20; i++) for (const y of [3.3, 4.2]) g.add(mesh(ballG(.045, 8), World.bulb || (World.bulb = new THREE.MeshBasicMaterial({ color: '#ffe9a8' })), -3.4 + i * .34, y, 8.42));
  // Window lettering
  for (const [s, t] of [[-1, 'Toys for sale'], [1, 'Made right here']]) plane(2.6, .4, new THREE.MeshBasicMaterial({ transparent: true, map: World['win' + s] = tex(512, 80, (x, w, h) => { x.font = '64px ' + SCRIPT; x.textAlign = 'center'; x.fillStyle = '#fff4d2'; x.strokeStyle = RED; x.lineWidth = 7; x.lineJoin = 'round'; x.strokeText(t, w / 2, 56); x.fillText(t, w / 2, 56); }) }), s * 2.85, 1.98, 8.13, 0, 0);

  // Door (its own group so it can swing)
  const door = new THREE.Group(); door.position.set(-.55, 0, 8.1); const dg = new THREE.Group(); door.add(dg);
  dg.add(mesh(boxG(1.1, .8, .06), red, .55, .4, 0), mesh(boxG(.12, 2.3, .06), red, .06, 1.15, 0), mesh(boxG(.12, 2.3, .06), red, 1.04, 1.15, 0), mesh(boxG(1.1, .14, .06), red, .55, 2.23, 0), mesh(rboxG(.6, .4, .08, .02), paint('#b32521'), .55, .4, 0));
  for (const z of [-.06, .06]) dg.add(mesh(ballG(.045, 12), GOLD, .98, 1.05, z)); dg.add(mesh(rboxG(.04, .26, .16, .01), GOLD, .98, 1.05, 0));
  const doorBaked = bake(door); doorBaked.position.copy(door.position); scene.add(doorBaked); World.door = doorBaked; World.doorAng = 0; World.doorWant = 0;
  const glassD = mesh(boxG(.86, 1.36, .015), new THREE.MeshStandardMaterial({ color: '#cfeaf2', transparent: true, opacity: .14, roughness: .05 }), .55, 1.48, 0); glassD.castShadow = false; doorBaked.add(glassD);
  World.signTex = tex(256, 128, () => { }); const signM = new THREE.MeshLambertMaterial({ map: World.signTex, side: THREE.DoubleSide });
  World.sign = new THREE.Group(); World.sign.position.set(.55, 1.5, 0); for (const s of [-1, 1]) { const p = mesh(new THREE.PlaneGeometry(.56, .28), signM, 0, 0, s * .05, 0, s < 0 ? Math.PI : 0); p.castShadow = false; World.sign.add(p); } doorBaked.add(World.sign);
  const bellG = mesh(latheG([[0, .12], [.04, .115], [.07, .06], [.085, -.02], [.12, -.07], [.1, -.07]]), GOLD, 0, 2.2, 7.85); World.bell = bellG; scene.add(bellG);

  // Counter and cash register
  R(3.8, .92, .6, .03, red, -1.5, .5, 1.8); R(4, .07, .78, .03, white, -1.5, .99, 1.8); for (let i = 0; i < 4; i++) R(.8, .6, .03, .01, paint('#b32521'), -2.93 + i * .95, .5, 2.11); B(3.8, .08, .62, dark, -1.5, .04, 1.8); solid(-3.5, .5, 1.4, 2.2);
  const reg = new THREE.Group(); reg.position.set(-.75, 1.02, 1.78);
  const rm = shiny('#c7a14a', { metalness: .85, roughness: .3 }); reg.add(mesh(rboxG(.5, .16, .46, .03), rm, 0, .08, 0), mesh(rboxG(.48, .26, .3, .05), rm, 0, .26, .06), mesh(rboxG(.44, .18, .1, .03), rm, 0, .47, .1), mesh(rboxG(.34, .09, .02, .005), WHITE, 0, .48, .04), mesh(rboxG(.34, .09, .02, .005), WHITE, 0, .48, .16));
  for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) reg.add(mesh(cylG(.022, .022, .02, 12), c > 4 ? MOUTH : WHITE, -.17 + c * .068, .19 + r * .07, -.1 + r * .012, 1.2)); reg.add(mesh(cylG(.012, .012, .2, 8), CHROME, .28, .34, .05), mesh(ballG(.03, 10), MOUTH, .28, .45, .05));
  World.drawer = mesh(rboxG(.44, .1, .36, .02), paint('#6b4526'), 0, .06, -.04); const rb = bake(reg); rb.position.copy(reg.position); rb.add(World.drawer); scene.add(rb); World.register = rb;
  // Things behind the counter: clock, shelf of boxes, framed first dollar
  R(2.6, .06, .28, .01, sill, -1.9, 1.75, .25); [[-2.9, .3, .3, RED], [-2.55, .22, .22, BUTTER], [-2.1, .36, .26, '#2f74cf'], [-1.7, .2, .34, MINT], [-1.2, .34, .22, '#f28bad'], [-.85, .2, .16, RED]].forEach(([x, w, h, c]) => { R(w, h, .22, .01, paint(c), x, 1.78 + h / 2, .25); B(.04, h + .005, .225, white, x, 1.78 + h / 2, .25); });
  g.add(mesh(cylG(.3, .3, .06, 36), red, .55, 2.35, .13, Math.PI / 2)); World.clockTex = tex(256, 256, () => { }); plane(.52, .52, new THREE.MeshBasicMaterial({ map: World.clockTex, transparent: true }), .55, 2.35, .165, 0, 0);

  // Radio on the counter
  const ra = new THREE.Group(); ra.add(mesh(rboxG(.42, .28, .2, .08), paint('#8a3f22'), 0, .15, 0), mesh(rboxG(.2, .16, .02, .01), paint(BUTTER), -.07, .16, -.1), mesh(cylG(.035, .035, .03), GOLD, .12, .2, -.1, Math.PI / 2), mesh(cylG(.035, .035, .03), GOLD, .12, .1, -.1, Math.PI / 2)); for (let i = 0; i < 5; i++) ra.add(mesh(boxG(.17, .008, .01), dark, -.07, .11 + i * .025, -.113)); const rad = bake(ra); rad.position.set(-3, 1.02, 1.72); scene.add(rad); World.radio = rad;

  // Shelves on both sides. Kids can only reach the two lower rows.
  for (const s of [-1, 1]) {
    const x = s * 4.72; B(.04, 2.2, 3.5, paint('#17706a'), s * 4.955, 1.1, 4.58); for (const z of [2.83, 6.33]) R(.5, 2.25, .06, .02, trim, x, 1.12, z); R(.54, .1, 3.62, .03, red, x, 2.27, 4.58); B(.48, .2, 3.5, red, x, .1, 4.58);
    [.3, .95, 1.6].forEach((y, row) => { R(.5, .05, 3.46, .015, trim, x, y - .025, 4.58); B(.03, .07, 3.46, red, s * 4.47, y - .03, 4.58); for (let i = 0; i < 4; i++) World.slots.push({ pos: V3(x, y, 3.29 + i * .86), ry: -s * Math.PI / 2, tag: V3(s * 4.45, y - .03, 3.29 + i * .86), tagRy: -s * Math.PI / 2, kid: row < 2, stand: [s * 3.8, 3.29 + i * .86], kind: 'shelf', row }); });
    solid(Math.min(s * 4.45, s * 5), Math.max(s * 4.45, s * 5), 2.78, 6.38);
  }
  // Round table in the middle
  g.add(mesh(cylG(.66, .66, .06, 40), white, 0, .8, 4.9), mesh(cylG(.67, .72, .34, 40), paint('#2f74cf'), 0, .63, 4.9), mesh(cylG(.06, .08, .7), dark, 0, .35, 4.9), mesh(cylG(.34, .38, .06, 30), dark, 0, .03, 4.9)); solid(-.62, .62, 4.28, 5.52);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, c = Math.sin(a), d = Math.cos(a); World.slots.push({ pos: V3(c * .4, .83, 4.9 + d * .4), ry: a, tag: V3(c * .7, .72, 4.9 + d * .7), tagRy: a, kid: true, stand: [c * 1.35, 4.9 + d * 1.35], kind: 'table' }); }
  for (const x of [-3.85, -2.75, -1.65, 1.65, 2.75, 3.85]) World.slots.push({ pos: V3(x, .575, 7.52), ry: 0, tag: V3(x, .5, 7.06), tagRy: Math.PI, kid: true, stand: [x, 6.42], kind: 'window' });

  // Workbench
  const bw = boardMat; R(3.9, .1, 1.1, .02, bw, -.7, .88, -5.4); for (const x of [-2.5, 1.1]) for (const z of [-5.8, -5]) B(.14, .85, .14, sill, x, .42, z); B(3.6, .06, .9, bw, -.7, .28, -5.4); solid(-2.7, 1.3, -6, -4.85);
  World.table = mesh(cylG(.3, .32, .05, 36), paint('#8a5a34'), -.7, .955, -5.3); scene.add(World.table);
  // tools and paint on the bench
  ['red', 'yellow', 'blue', 'green', 'orange', 'teal'].forEach((c, i) => { const x = .3 + (i % 3) * .2, z = -5.75 + (i > 2 ? .22 : 0); g.add(mesh(cylG(.07, .07, .13, 20), CHROME, x, .995, z), mesh(cylG(.062, .062, .01, 20), paint(COLORS[c][1]), x, 1.062, z)); });
  g.add(mesh(cylG(.05, .045, .14), paint(BUTTER), -2.35, 1, -5.7)); for (let i = 0; i < 4; i++) g.add(mesh(cylG(.008, .008, .24, 6), sill, -2.37 + i * .02, 1.15, -5.7, 0, 0, -.2 + i * .13), mesh(ballG(.015, 8), pick([MOUTH, GLASS, GOLD]), -2.39 + i * .034, 1.27, -5.7));
  R(.3, .04, .22, .01, CHROME, -2.1, .95, -5.2, 0, .4); R(.16, .12, .1, .02, paint('#5b6a70'), 1, 1, -5.1); B(.05, .05, .24, CHROME, 1, 1.08, -5.1);
  // pegboard of tools
  B(1.7, 1.15, .04, paint('#c58f55'), -3.75, 1.85, -5.97); [[-4.35, 0], [-4.05, 1], [-3.75, 2], [-3.4, 3], [-3.1, 0]].forEach(([x, k]) => { if (k === 0) { B(.035, .5, .035, sill, x, 1.75, -5.92); R(.2, .09, .08, .02, CHROME, x, 2.02, -5.92); } if (k === 1) { B(.03, .28, .02, CHROME, x, 1.72, -5.92); g.add(mesh(capG(.03, .13), MOUTH, x, 1.97, -5.92)); } if (k === 2) { B(.1, .5, .012, CHROME, x, 1.72, -5.93); R(.16, .13, .04, .02, sill, x, 2.03, -5.92); } if (k === 3) { g.add(mesh(torusG(.09, .02), MOUTH, x - .06, 1.6, -5.92), mesh(torusG(.09, .02), MOUTH, x + .06, 1.6, -5.92)); B(.02, .34, .012, CHROME, x - .02, 1.87, -5.92, 0, 0, .12); B(.02, .34, .012, CHROME, x + .02, 1.87, -5.92, 0, 0, -.12); } });
  // cabinet of parts
  R(2.6, 2.1, .5, .02, paint('#2f7f78'), 3.4, 1.05, -5.72); for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) { R(.33, .29, .04, .01, paint((r * 3 + c) % 5 ? '#f3e2ba' : '#e8c274'), 2.33 + c * .357, .2 + r * .33, -5.46); g.add(mesh(ballG(.02, 8), GOLD, 2.33 + c * .357, .2 + r * .33, -5.43)); } solid(2.05, 4.75, -6, -5.4);
  [['#d6302b', 2.6], ['#f9c62f', 3], ['#2f74cf', 3.5], ['#4a9c3f', 4]].forEach(([c, x], i) => i % 2 ? g.add(mesh(ballG(.15), paint(c), x, 2.25, -5.7)) : R(.3, .24, .3, .02, paint(c), x, 2.22, -5.7, 0, .3));
  // stacks of material
  for (let i = 0; i < 7; i++) R(.24, .07, 1.7, .01, bw, -4.72 + (i % 2) * .26, .05 + (i >> 1) * .08, -4.3, 0, (i % 3 - 1) * .03);
  [['#d6302b', 0], ['#2f74cf', .2], ['#f9c62f', .1], ['#efe2c6', .3]].forEach(([c, d], i) => { g.add(mesh(cylG(.09, .09, .85, 18), paint(c), -4.65 + d * .6, .52, -3.2 + i * .2, .08, 0, -.12), mesh(cylG(.03, .03, .95, 10), sill, -4.65 + d * .6, .52, -3.2 + i * .2, .08, 0, -.12)); });
  for (let i = 0; i < 5; i++) B(.7, .015, .5, CHROME, -4.55, .02 + i * .018, -1.7, 0, i * .09); for (let i = 0; i < 3; i++) g.add(mesh(torusG(.2, .075), DARK, -4.6, .08 + i * .14, -.8, Math.PI / 2)); solid(-5, -4.15, -5.2, -.5);
  // stove
  g.add(mesh(latheG([[.12, .12], [.3, .16], [.34, .4], [.3, .7], [.2, .86], [.1, .9], [.1, 3.2]]), paint('#3b3a40'), 4.3, 0, -.95), mesh(cylG(.42, .42, .04, 30), paint('#8d8a86'), 4.3, .02, -.95)); World.fire = new THREE.MeshBasicMaterial({ color: '#ff9a3d' }); for (let i = 0; i < 3; i++) B(.18, .03, .04, World.fire, 4.02, .34 + i * .07, -1.08, 0, -1.15); solid(3.85, 4.75, -1.4, -.5);
  // scrap box
  for (const [w, d, x, z] of [[.8, .05, 0, .27], [.8, .05, 0, -.27], [.05, .54, .4, 0], [.05, .54, -.4, 0]]) B(w, .45, d, bw, 4.4 + x, .23, -3.6 + z); B(.76, .05, .5, sill, 4.4, .05, -3.6); g.add(mesh(ballG(.1, 14), paint(COLORS.blue[1]), 4.25, .4, -3.65), mesh(torusG(.09, .03), DARK, 4.5, .44, -3.5, 1), mesh(rboxG(.2, .12, .12, .02), paint(COLORS.yellow[1]), 4.55, .42, -3.72, .3, .5)); solid(3.95, 4.85, -3.95, -3.25);

  // Lamps hanging down
  for (const [x, z, y] of [[-2.3, 4.6, 2.4], [2.3, 4.6, 2.4], [-.7, -4.75, 2.62], [3, -2.4, 2.4]]) { g.add(mesh(cylG(.01, .01, 3.2 - y, 6), DARK, x, (3.2 + y) / 2, z), mesh(latheG([[.05, .16], [.09, .12], [.27, -.02], [.28, -.04], [.26, -.03], [.08, .1]]), z > 0 ? paint('#f3e6c8') : wains, x, y, z)); const b = mesh(ballG(.075, 14), new THREE.MeshBasicMaterial({ color: '#fff0c4' }), x, y - .01, z); b.castShadow = false; scene.add(b); }
  // Train track all the way round the ceiling
  const ty = 2.66, turn = .22, way = [[4.78, 7.68], [-4.78, 7.68], [-4.78, 1.86], [-3.28, 1.86], [-3.28, .34], [2.88, .34], [2.88, 2.95], [4.78, 2.95]], pts = [];
  way.forEach(([x, z], i) => {
    const [px, pz] = way[(i + 7) % 8], [nx, nz] = way[(i + 1) % 8], a = [Math.sign(px - x), Math.sign(pz - z)], b = [Math.sign(nx - x), Math.sign(nz - z)], len = Math.hypot(nx - x, nz - z);
    for (let k = 0; k <= 4; k++) { const t = k / 4, u = (1 - t) * (1 - t) * turn, v = t * t * turn; pts.push(V3(x + a[0] * u + b[0] * v, ty + .02, z + a[1] * u + b[1] * v)); }
    B(b[0] ? len + .34 : .34, .04, b[0] ? .34 : len + .34, trim, (x + nx) / 2, ty - (i % 2) * .002, (z + nz) / 2);
    if (i > 1) for (const f of [.02, .98]) B(.016, 3.2 - ty, .016, dark, lerp(x, nx, f) + (b[0] ? 0 : .15), (3.2 + ty) / 2, lerp(z, nz, f) + (b[0] ? .15 : 0));
  });
  World.track = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', .02); World.track.arcLengthDivisions = 400; scene.add(mesh(new THREE.TubeGeometry(World.track, 300, .012, 5, true), shiny('#9aa3a8', { metalness: .8 })));
  World.train = ['red', 'yellow', 'blue', 'green'].map((col, i) => { const t = buildToy({ mat: 'tin', body: i ? 'box' : 'train', head: 'none', bottom: 'wheels', sides: 'none', special: 'none', colors: { body: col, trim: 'cream', bottom: 'black' } }); t.scale.setScalar(i ? .55 : .85); scene.add(t); return t; });

  // Gumball machine at the foot of the stairs
  const GX = 2.76, GZ = 2.42;
  g.add(mesh(cylG(.2, .24, .05), red, GX, .03, GZ), mesh(cylG(.05, .05, .6), CHROME, GX, .35, GZ), mesh(rboxG(.3, .28, .3, .05), red, GX, .78, GZ), mesh(cylG(.17, .2, .05), red, GX, 1.38, GZ), mesh(cylG(.05, .05, .02), CHROME, GX, .8, GZ + .16, Math.PI / 2)); solid(GX - .22, GX + .22, GZ - .22, GZ + .22);
  for (let i = 0; i < 60; i++) { const a = rnd(6.28), y = rnd(-.16, .1), q = Math.sqrt(Math.max(0, .2 * .2 - y * y)) * Math.sqrt(rnd(.2, 1)); g.add(mesh(ballG(.036, 8), paint(pick(Object.values(COLORS))[1]), GX + Math.cos(a) * q, 1.14 + y, GZ + Math.sin(a) * q)); }
  const gl = mesh(ballG(.24), new THREE.MeshStandardMaterial({ color: '#fff', transparent: true, opacity: .2, roughness: .05 }), GX, 1.14, GZ); gl.castShadow = false; scene.add(gl);

  // Posters (all made up)
  const P = (bg, big, small, art) => (x, w, h) => { x.fillStyle = bg; x.fillRect(0, 0, w, h); x.strokeStyle = CREAMY; x.lineWidth = 8; x.strokeRect(12, 12, w - 24, h - 24); art(x, w, h); x.textAlign = 'center'; x.fillStyle = CREAMY; x.font = '58px ' + SCRIPT; x.fillText(big, w / 2, h - 62); x.font = '600 21px ' + SANS; x.fillText(small, w / 2, h - 32); };
  World.posters = [
    poster(256, 340, P(TEAL, 'Wind it up!', 'and watch it go', (x, w) => { starAt(x, w / 2, 132, 100, 70, 14, BUTTER); x.fillStyle = RED; x.fillRect(88, 92, 80, 88); x.fillStyle = CREAMY; x.fillRect(100, 104, 20, 18); x.fillRect(136, 104, 20, 18); x.fillStyle = INK; x.fillRect(104, 148, 48, 12); x.fillRect(124, 62, 8, 30); x.beginPath(); x.arc(128, 60, 9, 0, 7); x.fill(); }), 3.55, 2.95, .13, 0, .7, .93),
    poster(256, 340, P(RED, 'Big fun!', 'little prices', (x, w) => { for (let i = 5; i > 0; i--) { x.fillStyle = [BUTTER, CREAMY, '#2f74cf', BUTTER, CREAMY][i - 1]; x.beginPath(); x.arc(w / 2, 136, i * 20, 0, 7); x.fill(); } }), -4.97, 1.95, 2.28, Math.PI / 2, .8, 1.06),
    poster(256, 340, P('#2f74cf', 'To the Moon!', 'toys of tomorrow', (x, w) => { x.fillStyle = BUTTER; x.beginPath(); x.arc(186, 84, 40, 0, 7); x.fill(); for (let i = 0; i < 20; i++) starAt(x, 30 + (i * 71) % 196, 30 + (i * 43) % 200, 5, 2, 5, CREAMY); x.save(); x.translate(110, 150); x.rotate(.5); x.fillStyle = CREAMY; x.beginPath(); x.ellipse(0, 0, 25, 66, 0, 0, 7); x.fill(); x.fillStyle = RED; x.beginPath(); x.moveTo(-24, 20); x.lineTo(-46, 70); x.lineTo(46, 70); x.lineTo(24, 20); x.fill(); x.fillStyle = TEAL; x.beginPath(); x.arc(0, -16, 12, 0, 7); x.fill(); x.restore(); }), -4.97, FL + 1.7, -1.4, Math.PI / 2, .8, 1.06),
  ];
  // Blueprints pinned up in the workshop, and the calendar
  const bpArt = k => (x, w, h) => { x.fillStyle = '#24598f'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < w; i += 16) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.moveTo(0, i); x.lineTo(w, i); x.stroke(); } x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); if (k === 0) { x.moveTo(128, 30); x.lineTo(128, 64); x.moveTo(60, 90); x.quadraticCurveTo(128, 30, 196, 90); x.lineTo(128, 165); x.closePath(); } if (k === 1) { x.rect(40, 90, 176, 44); x.moveTo(84, 90); x.lineTo(100, 58); x.lineTo(160, 58); x.lineTo(174, 90); x.moveTo(98, 140); x.arc(78, 140, 20, 0, 7); x.moveTo(198, 140); x.arc(178, 140, 20, 0, 7); } if (k === 2) { x.arc(128, 60, 28, 0, 7); x.moveTo(112, 90); x.lineTo(76, 160); x.lineTo(180, 160); x.lineTo(144, 90); } x.stroke(); };
  [[-1.8, 1.95, .05], [-3.6, 1.8, .03], [-1.6, 1.25, -.04]].forEach(([z, y, r], i) => { const p = poster(256, 190, bpArt(i), -4.96, y, z, Math.PI / 2, .9, .66); p.rotation.set(0, Math.PI / 2, r, 'YXZ'); });
  World.calTex = tex(256, 300, () => { }); const cal = mesh(new THREE.PlaneGeometry(.62, .73), L(World.calTex), .75, 1.75, -.095, 0, Math.PI); scene.add(cal);

  buildStairs(); buildUpstairs();

  // Street
  const snow = World.snowM = new THREE.MeshLambertMaterial({ color: '#f1f6fb' }), road = paint('#7d868e'), walk = paint('#d5dbe0');
  const flatP = (w, d, m, x, y, z) => { const o = mesh(new THREE.PlaneGeometry(w, d), m, x, y, z, -Math.PI / 2); o.castShadow = false; g.add(o); };
  flatP(60, 3, walk, 0, .001, 9.7); B(60, .12, .2, white, 0, -.04, 11.25); flatP(60, 7.2, road, 0, -.06, 14.9); flatP(60, 1.1, snow, 0, -.05, 11.9); flatP(60, .5, snow, 0, -.05, 14.9); flatP(60, 1.1, snow, 0, -.05, 18); flatP(60, 3.1, walk, 0, .02, 19.95); B(60, .14, .2, white, 0, -.04, 18.5);
  const mounds = new THREE.Group(); for (let i = 0; i < 24; i++) { const o = mesh(ballG(1, 14), snow, (i % 16) * 3 - 22 + rnd(-.6, .6), -.2, (i > 15 ? 18.3 : 11.55) + rnd(-.1, .15)); o.scale.set(rnd(.6, 1.2), rnd(.3, .42), rnd(.3, .5)); if (i < 16 || Math.abs(o.position.x) > 4) mounds.add(o); } World.mounds = bake(mounds); scene.add(World.mounds);
  for (const x of [-6.6, 6.6]) { g.add(mesh(cylG(.05, .09, 3.4), paint('#24504c'), x, 1.7, 10.8), mesh(cylG(.16, .2, .3), paint('#24504c'), x, .15, 10.8), mesh(coneG(.24, .16), snow, x, 3.86, 10.8)); const b = mesh(ballG(.2, 16), World.lampM || (World.lampM = new THREE.MeshBasicMaterial({ color: '#fff3cf' })), x, 3.6, 10.8); b.castShadow = false; scene.add(b); }
  // a mailbox
  g.add(mesh(rboxG(.5, .7, .45, .1), paint('#2457a0'), 4.4, .85, 10.7), mesh(cylG(.25, .25, .5, 24), paint('#2457a0'), 4.4, 1.2, 10.7, 0, 0, Math.PI / 2)); for (const a of [-.18, .18]) for (const b of [-.16, .16]) B(.06, .5, .06, paint('#1b3f75'), 4.4 + a, .25, 10.7 + b); solid(4.05, 4.75, 10.4, 11); for (const x of [-6.6, 6.6]) solid(x - .1, x + .1, 10.7, 10.9);
  // across the street
  World.facDraw = (i, n, c, font) => (x, w, H) => { x.fillStyle = c; x.fillRect(0, 0, w, H); speckle(x, w, H, 1200, .07); x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(0, 0, w, 14); for (let r = 0; r < 2; r++) for (let k = 0; k < 3; k++) { const X = 36 + k * 112, Y = 50 + r * 112; x.fillStyle = '#fff8e8'; x.fillRect(X - 6, Y - 6, 92, 86); x.fillStyle = (i + r * 2 + k) % 3 ? '#ffd98a' : '#6f8ea0'; x.fillRect(X, Y, 80, 74); x.fillStyle = '#fff8e8'; x.fillRect(X + 37, Y, 6, 74); x.fillStyle = '#fff'; x.fillRect(X - 10, Y + 78, 100, 9); } x.fillStyle = INK; x.fillRect(0, 282, w, 66); x.fillStyle = BUTTER; x.textAlign = 'center'; fitText(x, n, w - 40, font === SCRIPT ? 62 : 50, font); x.fillText(n, w / 2, 334); x.fillStyle = '#ffe2a0'; x.fillRect(20, 368, 212, 116); x.fillStyle = 'rgba(0,0,0,.25)'; for (let k = 0; k < 5; k++) x.fillRect(34 + k * 40, 430 - (k * 29 % 24), 26, 54 + (k * 29 % 24)); x.fillStyle = '#57342a'; x.fillRect(264, 368, 84, 144); x.fillStyle = '#ffe2a0'; x.fillRect(276, 382, 60, 66); };
  const names = [['Diner', '#d8553f'], ['Barber', '#e9e2cf'], ['Books', '#5f8f6b'], ['Hardware', '#c98c42'], ['Bakery', '#e6a9a4'], ['Theater', '#4d6fa8'], ['Shoes', '#b9a06f']];
  World.facades = names.map(([n, c], i) => { if (i === 3) return null; // Jeff's store goes here
    const h = 6.4 + (i * 37 % 5) * .55, t = tex(384, 512, World.facDraw(i, n, c, SCRIPT));
    const m = new THREE.MeshLambertMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .05 }); const o = mesh(new THREE.PlaneGeometry(5.6, h), m, -17.4 + i * 5.8, h / 2, 21.4, 0, Math.PI); o.castShadow = false; scene.add(o); g.add(mesh(boxG(5.75, .2, .5), snow, -17.4 + i * 5.8, h + .05, 21.3)); return m;
  }).filter(Boolean);
  scene.add(bake(g)); buildTown();

  // Cars from around 1950
  const car = (c, roof) => { const k = new THREE.Group(), b = shiny(c, { roughness: .25, metalness: .3 }), t = shiny(roof, { roughness: .25, metalness: .2 }); k.add(mesh(rboxG(4.4, .62, 1.7, .26, 3), b, 0, .62, 0), mesh(rboxG(1.6, .22, 1.3, .1), b, 1.25, .96, 0), mesh(rboxG(2, .62, 1.4, .27, 3), t, -.35, 1.2, 0), mesh(rboxG(1.7, .32, 1.43, .1), GLASS, -.35, 1.2, 0), mesh(rboxG(2.03, .32, 1.16, .1), GLASS, -.35, 1.2, 0)); for (const s of [-1, 1]) { k.add(mesh(rboxG(.16, .16, 1.85, .07), CHROME, s * 2.24, .42, 0), mesh(rboxG(4.1, .05, .03, .01), CHROME, 0, .72, s * .86)); for (const z of [-.62, .62]) k.add(mesh(ballG(.13, 14), s > 0 ? GLOW : MOUTH, s * 2.14, .74, z)); for (const x of [-1.35, 1.35]) k.add(mesh(cylG(.34, .34, .22, 24), DARK, x, .34, s * .78, Math.PI / 2), mesh(cylG(.23, .23, .23, 24), WHITE, x, .34, s * .785, Math.PI / 2), mesh(cylG(.13, .13, .24, 18), CHROME, x, .34, s * .79, Math.PI / 2)); } for (let i = -4; i < 5; i++) k.add(mesh(boxG(.04, .2, .04), CHROME, 2.21, .6, i * .09)); return bake(k); };
  const p1 = car('#2f9c93', '#fff4dc'), p2 = car('#c5352f', '#c5352f'); p1.position.set(-8.4, -.06, 12.7); p2.position.set(10.6, -.06, 12.7); solid(-10.6, -6.2, 11.85, 13.55); solid(8.4, 12.8, 11.85, 13.55); solid(-30, -3.05, 21.2, 23); solid(3.05, 30, 21.2, 23); solid(-3.05, 3.05, 21.1, 23); p2.rotation.y = Math.PI; scene.add(p1, p2); World.parked = [p1, p2];
  World.cars = [car('#f0c33c', '#fff4dc'), car('#5b7fc0', '#e9eef4')]; World.cars.forEach((k, i) => { k.position.set(-40, -.06, i ? 16.5 : 14.4); k.rotation.y = i ? Math.PI : 0; scene.add(k); });
  // Snow
  const n = 700, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = rnd(-13, 13); a[i * 3 + 1] = rnd(0, 8); a[i * 3 + 2] = rnd(8.5, 20); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(a, 3)); World.snow = new THREE.Points(sg, new THREE.PointsMaterial({ size: .06, color: '#fff', transparent: true, opacity: .9, map: tex(32, 32, (x) => { const q = x.createRadialGradient(16, 16, 0, 16, 16, 16); q.addColorStop(0, '#fff'); q.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = q; x.fillRect(0, 0, 32, 32); }), depthWrite: false })); World.snow.frustumCulled = false; scene.add(World.snow);
}

// A soft room for shiny tin to reflect
function makeEnv(renderer) {
  const s = new THREE.Scene(), pm = new THREE.PMREMGenerator(renderer), b = (w, h, d, c, x, y, z, k = 1) => s.add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })).translateX(x).translateY(y).translateZ(z));
  b(10, 6, 10, '#8d7a62', 0, 0, 0, .55); b(3, .1, 3, '#fff2d8', 0, 2.8, 0, 7); b(4, 2.4, .1, '#e8f2ff', 0, .6, 4.8, 4); b(.1, 2, 3, '#ffd9a8', -4.8, .4, 0, 2); b(9.8, .1, 9.8, '#7a4a36', 0, -2.8, 0, .7);
  const t = pm.fromScene(s, .03).texture; pm.dispose(); return t;
}

const fitText = (x, t, max, size, font) => { do { x.font = (font === SANS ? '800 ' : '') + size + 'px ' + font; size -= 4; } while (x.measureText(t).width > max && size > 20); };
function setShopName(n) { World.shopName = n; World.nameTex.redraw((x, w, h) => { x.textAlign = 'center'; x.textBaseline = 'middle'; fitText(x, n, w - 60, World.dec > 1950 ? 94 : 116, signFont()); x.fillStyle = 'rgba(60,0,0,.45)'; x.fillText(n, w / 2 + 5, h / 2 + 7); x.fillStyle = DECS[World.dec].ink; x.fillText(n, w / 2, h / 2 + 1); }); }
function setSign(open) { World.signTex.redraw((x, w, h) => { x.fillStyle = open ? '#fff6e2' : RED; x.fillRect(0, 0, w, h); x.strokeStyle = open ? RED : '#fff6e2'; x.lineWidth = 9; x.strokeRect(11, 11, w - 22, h - 22); x.fillStyle = open ? RED : '#fff6e2'; x.textAlign = 'center'; x.textBaseline = 'middle'; fitText(x, open ? 'OPEN' : 'CLOSED', w - 52, 62, SANS); x.fillText(open ? 'OPEN' : 'CLOSED', w / 2, h / 2 + 4); }); }
function setCalendar(d) { World.calTex.redraw((x, w, h) => { x.fillStyle = '#fffaf0'; x.fillRect(0, 0, w, h); x.fillStyle = RED; x.fillRect(0, 0, w, 84); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '700 38px ' + SANS; x.fillText(d.toLocaleDateString('en-US', { month: 'long' }), w / 2, 40); x.font = '500 26px ' + SANS; x.fillText(d.getFullYear(), w / 2, 70); x.fillStyle = INK; x.font = '800 130px ' + SANS; x.fillText(d.getDate(), w / 2, 212); x.font = '600 32px ' + SANS; x.fillText(d.toLocaleDateString('en-US', { weekday: 'long' }), w / 2, 266); }); }
let clockWas = -1;
function setClock(hours) { const k = Math.floor(hours * 12); if (k === clockWas) return; clockWas = k; const q = k / 12; World.clockTex.redraw((x, w) => { x.fillStyle = '#fffaf0'; x.beginPath(); x.arc(128, 128, 124, 0, 7); x.fill(); x.fillStyle = INK; x.font = '700 30px ' + SANS; x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 6 * Math.PI; x.fillText(i, 128 + Math.sin(a) * 98, 130 - Math.cos(a) * 98); } const hand = (a, l, t) => { x.lineWidth = t; x.lineCap = 'round'; x.strokeStyle = INK; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + Math.sin(a) * l, 128 - Math.cos(a) * l); x.stroke(); }; hand((q % 12) / 6 * Math.PI, 52, 10); hand((q % 1) * 2 * Math.PI, 80, 6); x.fillStyle = RED; x.beginPath(); x.arc(128, 128, 9, 0, 7); x.fill(); }); }

// Price tags share one picture per price
const TAGMAT = {};
const tagMat = c => TAGMAT[c] || (TAGMAT[c] = L(tex(128, 64, (x, w, h) => { x.fillStyle = '#fff6d8'; x.fillRect(0, 0, w, h); x.fillStyle = RED; x.fillRect(0, 0, w, 7); x.fillStyle = INK; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 40px ' + SANS; x.fillText(money(c), w / 2, h / 2 + 5); })));

// Time of day: 0 is morning, 1 is evening
const cA = new THREE.Color(), cB = new THREE.Color(), mix = (a, b, t) => cA.set(a).lerp(cB.set(b), t).clone();
function setTime(t) {
  World.tod = t; const e = ease(clamp((t - .55) / .45, 0, 1)), sky = mix('#cfe2f2', '#3d4a78', e); scene.background = sky; scene.fog.color.copy(sky);
  sun.position.set(lerp(7, -9, t) + (World.off || 0), lerp(9, 4, e), 17); sun.target.position.x = World.off || 0; sun.intensity = lerp(2.3, .25, e); sun.color.copy(mix('#fff3dd', '#ff9a5c', e));
  hemi.intensity = lerp(1.85, .85, e); hemi.color.copy(mix('#eaf1ff', '#8ea0e0', e)); World.lampF = lerp(.7, 1.5, e);
  World.litWin.emissiveIntensity = lerp(.08, 1, e); World.facades.forEach(m => m.emissiveIntensity = lerp(.05, .42, e)); World.lampM.color.set(e > .3 ? '#ffe7ae' : '#eef0ea'); World.bulb.color.set(e > .2 ? '#ffe28c' : '#fff0c0'); World.alley.color.copy(mix('#ffffff', '#5a68a0', e)); World.roofs.color.copy(World.alley.color);
}
function animateWorld(dt, time) {
  const p = World.snow.geometry.attributes.position; if (World.snow.visible) for (let i = 0; i < p.count; i++) { let y = p.getY(i) - dt * (.55 + (i % 7) * .07) * World.fall; if (y < 0) y += 8; p.setY(i, y); p.setX(i, p.getX(i) + Math.sin(time * .8 + i) * dt * World.drift); } p.needsUpdate = true;
  World.train.forEach((t, i) => { const u = (((time * .55 - i * .43) / World.track.getLength()) % 1 + 1) % 1, a = World.track.getPointAt(u), b = World.track.getTangentAt(u); t.position.copy(a); t.rotation.y = Math.atan2(b.x, b.z); });
  World.cars.forEach((c, i) => { const s = i ? -1 : 1, z = c.position.z, inWay = q => Math.abs(q.z - z) < 1.75 && (q.x - c.position.x) * s > 1.8 && (q.x - c.position.x) * s < 6.5, stop = inWay(P) && P.y < 1 || G.cust.some(q => q.z > 11.4 && q.z < 18.5 && inWay(q)); if (stop && !c.stopped && inWay(P)) Sfx.honk(); c.stopped = stop; c.v = lerp(c.v ?? 5, stop ? 0 : i ? 4.4 : 5.2, Math.min(1, dt * (stop ? 7 : 1.6))); c.position.x += s * dt * c.v; if (c.position.x * s > 34) c.position.x = -s * rnd(34, 90); });
  World.doorAng += (World.doorWant - World.doorAng) * Math.min(1, dt * 7); World.door.rotation.y = World.doorAng;
  World.pAng = lerp(World.pAng || 0, World.pWant ? 1.5 : 0, Math.min(1, dt * 6)); World.pdoor.rotation.y = World.pAng;
  if (World.cut > 0) { World.cut += dt; const k = Math.min(1, World.cut * 1.6); World.ribbon.children.forEach((r, i) => r.rotation.z = (i ? 1 : -1) * (1.45 * ease(k) + Math.sin(World.cut * 7) * .1 * Math.exp(-World.cut))); if (World.cut > 5) { World.cut = 0; World.ribbon.visible = false; } }
  World.fire.color.setHSL(.075 + Math.sin(time * 9) * .012, 1, .58 + Math.sin(time * 13) * .05);
  World.drawer.position.z += ((World.drawerOut > 0 ? -.3 : -.04) - World.drawer.position.z) * Math.min(1, dt * 14); World.drawerOut = Math.max(0, (World.drawerOut || 0) - dt);
  World.bell.rotation.z = Math.sin(time * 26) * .5 * (World.ring = Math.max(0, (World.ring || 0) - dt));
}

// ---------- finding a way around the furniture ----------
const NAV = { x0: -12.25, z0: .25, s: .25, w: 69, h: 31, block: [] };
function navInit() { for (const lv of [0, 1]) navFloor(lv); }
function navFloor(lv) { const N = NAV, B = N.block[lv] = new Uint8Array(N.w * N.h), C = World.colliders.filter(c => lv ? c.hi > 90 : c.lo < 0); for (let j = 0; j < N.h; j++) for (let i = 0; i < N.w; i++) { const x = N.x0 + (i + .5) * N.s, z = N.z0 + (j + .5) * N.s; if (C.some(c => x > c.x0 - .27 && x < c.x1 + .27 && z > c.z0 - .27 && z < c.z1 + .27) || (!lv && z < 1.4 && x < .8 && x > -5.2) || (x < -5 && (lv || !World.wide))) B[j * N.w + i] = 1; } }
const navCell = (x, z, lv) => { const N = NAV, B = N.block[lv]; let i = clamp(Math.floor((x - N.x0) / N.s), 0, N.w - 1), j = clamp(Math.floor((z - N.z0) / N.s), 0, N.h - 1); if (!B[j * N.w + i]) return j * N.w + i; for (let r = 1; r < 8; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const I = i + a, J = j + b; if (I >= 0 && J >= 0 && I < N.w && J < N.h && !B[J * N.w + I]) return J * N.w + I; } return j * N.w + i; };
const navPos = c => [NAV.x0 + (c % NAV.w + .5) * NAV.s, NAV.z0 + (Math.floor(c / NAV.w) + .5) * NAV.s];
const navClear = (ax, az, bx, bz, lv) => { const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / .12); for (let i = 1; i < n; i++) { const t = i / n, a = Math.floor((lerp(ax, bx, t) - NAV.x0) / NAV.s), b = Math.floor((lerp(az, bz, t) - NAV.z0) / NAV.s); if (a < 0 || b < 0 || a >= NAV.w || b >= NAV.h || NAV.block[lv][b * NAV.w + a]) return false; } return true; };
function findPath(ax, az, bx, bz, lv = 0) {
  const N = NAV, B = N.block[lv], S = navCell(ax, az, lv), E = navCell(bx, bz, lv), from = new Int32Array(N.w * N.h).fill(-1), cost = new Float32Array(N.w * N.h).fill(1e9), open = [S]; cost[S] = 0; const [ex, ez] = navPos(E);
  while (open.length) {
    let bi = 0, bv = 1e9; for (let i = 0; i < open.length; i++) { const [x, z] = navPos(open[i]), f = cost[open[i]] + Math.hypot(x - ex, z - ez) / N.s; if (f < bv) { bv = f; bi = i; } }
    const c = open.splice(bi, 1)[0]; if (c === E) break; const i = c % N.w, j = Math.floor(c / N.w);
    for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const I = i + a, J = j + b; if ((!a && !b) || I < 0 || J < 0 || I >= N.w || J >= N.h) continue; const k = J * N.w + I; if (B[k] || (a && b && (B[j * N.w + I] || B[J * N.w + i]))) continue; const g = cost[c] + (a && b ? 1.41 : 1); if (g < cost[k] - 1e-4) { if (from[k] < 0) open.push(k); cost[k] = g; from[k] = c; } }
  }
  const cells = []; for (let c = E; c !== S && c >= 0; c = from[c]) cells.unshift(navPos(c)); if (!navCellBlocked(bx, bz, lv)) cells.push([bx, bz]);
  const out = []; let [x, z] = [ax, az], i = 0; while (i < cells.length) { let k = cells.length - 1; while (k > i && !navClear(x, z, cells[k][0], cells[k][1], lv)) k--; out.push(cells[k]); [x, z] = cells[k]; i = k + 1; } return out;
}
const navCellBlocked = (x, z, lv = 0) => { const i = Math.floor((x - NAV.x0) / NAV.s), j = Math.floor((z - NAV.z0) / NAV.s); return i < 0 || j < 0 || i >= NAV.w || j >= NAV.h || !!NAV.block[lv][j * NAV.w + i]; };
