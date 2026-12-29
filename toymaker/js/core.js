// Small helpers shared by every other file: shapes, textures, materials, money.
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const money = c => { c = Math.round(c); const n = c < 0 ? '-' : ''; c = Math.abs(c); return n + (c < 100 ? c + '¢' : '$' + (c / 100).toFixed(2)); };
// Rounded to a tidy price
const tidy = c => money(c > 30 ? Math.round(c / 5) * 5 : c);
const dollars = c => (c < 0 ? '-$' : '$') + (Math.abs(Math.round(c)) / 100).toFixed(2);
function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; return (h >>> 0) / 4294967296; }

// Keep paint colors true to life on screen (the Khronos "neutral" curve)
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', `vec3 CustomToneMapping( vec3 color ) {
  color *= toneMappingExposure; float x = min(color.r, min(color.g, color.b)); color -= x < .08 ? x - 6.25 * x * x : .04;
  float peak = max(color.r, max(color.g, color.b)); if (peak < .76) return color; float n = 1. - .0576 / (peak + .24 - .76); color *= n / peak;
  return mix(color, vec3(n), 1. - 1. / (.15 * (peak - n) + 1.)); }`);

// ---------- shapes ----------
const GEO = {};
const cached = (k, f) => GEO[k] || (GEO[k] = f());
const boxG = (w, h, d) => cached(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d));
const ballG = (r, s = 24) => cached(`s${r},${s}`, () => new THREE.SphereGeometry(r, s, Math.max(8, s * .7 | 0)));
const cylG = (r1, r2, h, s = 24) => cached(`c${r1},${r2},${h},${s}`, () => new THREE.CylinderGeometry(r1, r2, h, s));
const coneG = (r, h, s = 20) => cached(`k${r},${h},${s}`, () => new THREE.ConeGeometry(r, h, s));
const torusG = (r, t, a = Math.PI * 2, s = 28) => cached(`t${r},${t},${a},${s}`, () => new THREE.TorusGeometry(r, t, 8, s, a));
const capG = (r, l) => cached(`p${r},${l}`, () => new THREE.CapsuleGeometry(r, l, 5, 14));
const latheG = (pts, s = 30) => cached(`l${s}${pts}`, () => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), s));
// A box with soft, rounded edges
const rboxG = (w, h, d, r = .05, seg = 2) => cached(`r${w},${h},${d},${r},${seg}`, () => {
  const s = seg * 2 + 1; r = Math.min(w / 2, h / 2, d / 2, r);
  const g = new THREE.BoxGeometry(1, 1, 1, s, s, s), p = g.attributes.position, n = g.attributes.normal;
  const bx = w / 2 - r, by = h / 2 - r, bz = d / 2 - r, hs = .5 / s, v = V3(), k = V3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    k.set(v.x - Math.sign(v.x) * hs, v.y - Math.sign(v.y) * hs, v.z - Math.sign(v.z) * hs).normalize();
    p.setXYZ(i, bx * Math.sign(v.x) + k.x * r, by * Math.sign(v.y) + k.y * r, bz * Math.sign(v.z) + k.z * r);
    n.setXYZ(i, k.x, k.y, k.z);
  }
  return g;
});
const extrudeG = (key, draw, depth, bevel = .01) => cached('e' + key, () => {
  const s = new THREE.Shape(); draw(s);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 10 });
  g.translate(0, 0, -depth / 2); return g;
});
const starShape = (R, r = R * .45, n = 5) => s => { for (let i = 0; i <= n * 2; i++) { const a = i / (n * 2) * Math.PI * 2 + Math.PI / 2, q = i % 2 ? r : R; i ? s.lineTo(Math.cos(a) * q, Math.sin(a) * q) : s.moveTo(Math.cos(a) * q, Math.sin(a) * q); } };
const heartShape = r => s => { s.moveTo(0, -r); s.bezierCurveTo(-r * .3, -r * .65, -r * 1.15, -r * .2, -r, r * .35); s.bezierCurveTo(-r * .85, r * .95, -r * .15, r * .9, 0, r * .4); s.bezierCurveTo(r * .15, r * .9, r * .85, r * .95, r, r * .35); s.bezierCurveTo(r * 1.15, -r * .2, r * .3, -r * .65, 0, -r); };
const helixG = (r, h, turns, t) => cached(`h${r},${h},${turns},${t}`, () => {
  const pts = []; for (let i = 0; i <= turns * 14; i++) { const a = i / 14 * Math.PI * 2; pts.push(V3(Math.cos(a) * r, i / (turns * 14) * h, Math.sin(a) * r)); }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), turns * 18, t, 6);
});

function mesh(g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; return o;
}

// Join many small meshes into a few big ones (one per material), so phones can keep up.
function bake(root, { cast = true } = {}) {
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert(), by = new Map(), out = new THREE.Group();
  root.traverse(o => {
    if (!o.isMesh) return;
    const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    g.applyMatrix4(inv.clone().multiply(o.matrixWorld));
    const k = o.material.uuid + (o.castShadow ? 1 : 0);
    if (!by.has(k)) by.set(k, { m: o.material, cast: o.castShadow, list: [] });
    by.get(k).list.push(g);
  });
  for (const { m, cast: c, list } of by.values()) {
    const n = list.reduce((s, g) => s + g.attributes.position.count, 0), G = new THREE.BufferGeometry();
    for (const [name, size] of [['position', 3], ['normal', 3], ['uv', 2]]) {
      const arr = new Float32Array(n * size); let at = 0;
      for (const g of list) { const a = g.attributes[name]; if (a) arr.set(a.array, at); at += g.attributes.position.count * size; }
      G.setAttribute(name, new THREE.BufferAttribute(arr, size));
    }
    list.forEach(g => g.dispose());
    const o = new THREE.Mesh(G, m); o.castShadow = cast && c; o.receiveShadow = true; o.userData.own = true; out.add(o);
  }
  return out;
}
const discard = o => { if (!o) return; o.parent && o.parent.remove(o); o.traverse(m => m.userData.own && m.geometry.dispose()); };

// ---------- textures ----------
function tex(w, h, draw, rx = 1, ry = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'); draw(x, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (rx !== 1 || ry !== 1) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); }
  t.redraw = f => { x.clearRect(0, 0, w, h); (f || draw)(x, w, h); t.needsUpdate = true; };
  return t;
}
const speckle = (x, w, h, n, a) => { for (let i = 0; i < n; i++) { x.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,255'},${Math.random() * a})`; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); } };
const woodTex = tex(256, 256, (x, w, h) => {
  x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 70; i++) { const y = Math.random() * h; x.strokeStyle = `rgba(90,50,20,${.05 + Math.random() * .13})`; x.lineWidth = 1 + Math.random() * 2; x.beginPath(); x.moveTo(0, y); x.bezierCurveTo(w * .3, y + rnd(-9, 9), w * .6, y + rnd(-9, 9), w, y); x.stroke(); }
}, 1.001, 1);
const clothTex = tex(64, 64, (x, w, h) => {
  x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 64; i += 4) { x.fillStyle = 'rgba(60,40,30,.13)'; x.fillRect(i, 0, 1.5, h); x.fillRect(0, i, w, 1.5); }
  speckle(x, w, h, 300, .08);
}, 5, 5);

// ---------- plain materials ----------
const flat = {};
const paint = (c, o) => { const k = c + JSON.stringify(o || ''); return flat[k] || (flat[k] = new THREE.MeshLambertMaterial({ color: c, ...o })); };
const shiny = (c, o) => { const k = 's' + c + JSON.stringify(o || ''); return flat[k] || (flat[k] = new THREE.MeshStandardMaterial({ color: c, roughness: .3, metalness: .1, ...o })); };
const GOLD = shiny('#e9b949', { metalness: .9, roughness: .28 });
const CHROME = shiny('#dfe5ea', { metalness: 1, roughness: .16 });
const DARK = shiny('#26242a', { roughness: .4 });
const WHITE = shiny('#fffaf0', { roughness: .35 });
const GLASS = shiny('#7fc4dd', { roughness: .08, metalness: .2 });
