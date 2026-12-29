// Everything about toys: the parts, what each part is like, the blueprints, and how a toy is built in 3D.
const COLORS = {
  red: ['Cherry red', '#d6302b'], orange: ['Pumpkin', '#ee7a1f'], yellow: ['Sunshine', '#f9c62f'], green: ['Clover', '#4a9c3f'],
  teal: ['Teal', '#1f9e94'], blue: ['Sky blue', '#2f74cf'], purple: ['Grape', '#7a4bab'], pink: ['Bubblegum', '#f28bad'],
  cream: ['Vanilla', '#fbf0d8'], black: ['Licorice', '#2b2930'],
};
const MATERIALS = {
  wood: { name: 'Wood', f: 1, tool: 'hammer', raw: '#dcab6d', tags: { tough: 1, classic: 1.2 } },
  tin: { name: 'Tin', f: 1.25, tool: 'screw', raw: '#d5dbe0', tags: { loud: .8, space: 1, tough: .8 } },
  cloth: { name: 'Cloth', f: 1, tool: 'sew', raw: '#efe2c6', tags: { soft: 3, cute: .5, tough: -1, loud: -1 } },
  rubber: { name: 'Rubber', f: 1.1, tool: 'pump', raw: '#c8605a', tags: { tough: 2.6, silly: 1, soft: .4 } },
  plastic: { name: 'Plastic', f: 1.5, tool: 'pour', raw: '#f3f3ee', tags: { space: 1.4, fast: 1, loud: .3 }, unlock: 70 },
};
// Every part: its name, what it's worth in cents, its family, and what it's like.
const PARTS = {
  body: {
    top: ['Spinner', 25, 'classic', { fast: 1.5, classic: 2.2 }], car: ['Car', 28, 'car', { fast: 3, tough: 1 }], doll: ['Dress', 40, 'doll', { cute: 2, soft: .6, classic: 1 }],
    robot: ['Robot chest', 60, 'robot', { space: 2.6, tough: 1, loud: .6 }], ball: ['Ball', 15, 'ball', { fast: 1, tough: 1, classic: .8 }], box: ['Surprise box', 35, 'clown', { silly: 1.6, classic: 1 }],
    bear: ['Bear tummy', 68, 'bear', { cute: 2.4, soft: 1.4 }], train: ['Train engine', 150, 'train', { fast: 2, loud: 1.2, classic: 2 }], duck: ['Duck', 30, 'duck', { cute: 2, silly: 1 }],
    rocket: ['Rocket', 78, 'robot', { space: 3, fast: 2.2 }], drum: ['Drum', 34, 'drum', { loud: 3, classic: 1 }],
    // Parts with a holiday at the end stay locked until that holiday first comes around
    soldier: ['Soldier coat', 72, 'soldier', { classic: 2.6, tough: 1.4, cute: .8 }, 'xmas'],
    // Giant toys, for the second floor
    horse: ['Horse', 610, 'horse', { classic: 2.4, cute: 2, soft: .8 }, 'big'], pedal: ['Racer', 560, 'pedal', { fast: 3, tough: 1.6, loud: .8 }, 'big'], house: ['House', 800, 'house', { cute: 3, classic: 1.4, soft: .8 }, 'big'],
  },
  head: {
    none: ['No head', 0, null, {}], doll: ['Doll head', 20, 'doll', { cute: 1.4, classic: .4 }], robot: ['Robot head', 30, 'robot', { space: 1.4 }], bear: ['Bear head', 30, 'bear', { cute: 1.5, soft: .5 }],
    duck: ['Duck head', 15, 'duck', { cute: 1, silly: .8 }], clown: ['Clown head', 28, 'clown', { silly: 2 }], dino: ['Dinosaur head', 34, 'dino', { tough: 1.2, loud: .8, silly: .5 }],
    bunny: ['Bunny head', 32, 'bunny', { cute: 1.8, soft: .8 }, 'east'], pumpkin: ['Pumpkin head', 34, 'pumpkin', { silly: 1.8, loud: .6 }, 'hall'], soldier: ['Nutcracker head', 36, 'soldier', { classic: 1.6, tough: .6, silly: .4 }, 'xmas'],
  },
  bottom: {
    none: ['Nothing', 0, null, {}], wheels: ['Wheels', 10, null, { fast: 1.6 }], legs: ['Legs', 12, null, { cute: .4 }], spring: ['Bouncy spring', 15, 'spring', { silly: 1.8, fast: .4 }],
    rockers: ['Rockers', 14, null, { classic: 1.4, soft: .3 }], peg: ['Spinner tip', 6, 'classic', { fast: 1 }],
  },
  sides: {
    none: ['Nothing', 0, null, {}], arms: ['Arms', 10, null, { cute: .5 }], wings: ['Wings', 18, 'wings', { cute: .6, fast: .6, silly: .6 }], claws: ['Robot claws', 18, 'robot', { tough: 1, space: .8 }], fins: ['Rocket fins', 12, 'robot', { fast: 1, space: 1 }],
  },
  special: {
    none: ['Nothing', 0, null, {}], key: ['Wind-up key', 25, null, { fast: .9, classic: .5 }], squeaker: ['Squeaker', 10, null, { loud: 1, silly: 1 }], bell: ['Bell', 12, null, { loud: 1.8, classic: .5 }],
    music: ['Music box', 44, null, { cute: 1, classic: 1.4, loud: .5 }], propeller: ['Propeller', 16, 'prop', { silly: 1.6, fast: .8 }],
    heart: ['Heart', 22, 'heart', { cute: 1.8, soft: .4 }, 'val'], sparkler: ['Sparkler', 24, 'spark', { loud: 1.6, fast: .8, space: .6 }, 'july'],
  },
};
const SLOTS = ['body', 'head', 'bottom', 'sides', 'special'];
const SLOT_NAMES = { body: 'Body', head: 'Head', bottom: 'Bottom', sides: 'Sides', special: 'Extra', trim: 'Trim', mat: 'Material' };
const TAGS = ['fast', 'loud', 'cute', 'soft', 'tough', 'silly', 'space', 'classic'];
const TAG_NAMES = { fast: 'Fast', loud: 'Loud', cute: 'Cute', soft: 'Soft', tough: 'Tough', silly: 'Silly', space: 'Space-age', classic: 'Old-fashioned' };

const bp = (id, name, pop, mat, body, head, bottom, sides, special, colors) => ({ id, name, pop, spec: { mat, body, head, bottom, sides, special, colors } });
const BLUEPRINTS = [
  bp('top', 'Spinning top', 0, 'wood', 'top', 'none', 'none', 'none', 'none', { body: 'red', trim: 'yellow' }),
  bp('car', 'Wooden car', 0, 'wood', 'car', 'none', 'wheels', 'none', 'none', { body: 'teal', trim: 'cream', bottom: 'black' }),
  bp('doll', 'Rag doll', 0, 'cloth', 'doll', 'doll', 'legs', 'arms', 'none', { body: 'blue', trim: 'cream', head: 'orange', bottom: 'cream', sides: 'cream' }),
  bp('duck', 'Rolling duck', 8, 'wood', 'duck', 'duck', 'wheels', 'none', 'none', { body: 'yellow', trim: 'orange', head: 'yellow', bottom: 'red' }),
  bp('jack', 'Jack-in-the-box', 16, 'tin', 'box', 'clown', 'none', 'none', 'music', { body: 'blue', trim: 'yellow', head: 'red', special: 'red' }),
  bp('robot', 'Tin robot', 27, 'tin', 'robot', 'robot', 'legs', 'claws', 'key', { trim: 'red', sides: 'red', bottom: 'red' }),
  bp('bear', 'Teddy bear', 40, 'cloth', 'bear', 'bear', 'legs', 'arms', 'squeaker', { body: 'orange', trim: 'cream', head: 'orange', bottom: 'orange', sides: 'orange' }),
  bp('train', 'Wind-up train', 54, 'tin', 'train', 'none', 'wheels', 'none', 'key', { body: 'green', trim: 'red', bottom: 'black' }),
  bp('rocket', 'Moon rocket', 70, 'plastic', 'rocket', 'none', 'none', 'fins', 'bell', { trim: 'red', sides: 'blue' }),
  { ...bp('sweet', 'Sweetheart bear', 0, 'cloth', 'bear', 'bear', 'legs', 'arms', 'heart', { body: 'pink', trim: 'cream', head: 'pink', bottom: 'pink', sides: 'pink', special: 'red' }), hol: 'val' },
  { ...bp('hopper', 'Bunny hopper', 0, 'cloth', 'bear', 'bunny', 'spring', 'arms', 'none', { body: 'cream', trim: 'pink', head: 'cream', bottom: 'yellow', sides: 'cream' }), hol: 'east' },
  { ...bp('sparkle', 'Sparkle rocket', 0, 'tin', 'rocket', 'none', 'none', 'fins', 'sparkler', { body: 'cream', trim: 'red', sides: 'blue', special: 'red' }), hol: 'july' },
  { ...bp('pumpkin', 'Pop-up pumpkin', 0, 'wood', 'box', 'pumpkin', 'none', 'none', 'squeaker', { body: 'black', trim: 'orange', head: 'orange', special: 'purple' }), hol: 'hall' },
  { ...bp('nutcracker', 'Nutcracker', 0, 'wood', 'soldier', 'soldier', 'legs', 'arms', 'none', { body: 'red', trim: 'yellow', head: 'black', bottom: 'blue', sides: 'red' }), hol: 'xmas' },
  { ...bp('horse', 'Rocking horse', 0, 'wood', 'horse', 'none', 'rockers', 'none', 'none', { body: 'cream', trim: 'orange', bottom: 'red' }), up: true },
  { ...bp('pedal', 'Pedal car', 0, 'tin', 'pedal', 'none', 'wheels', 'none', 'none', { body: 'red', trim: 'cream', bottom: 'black' }), up: true },
  { ...bp('house', 'Dollhouse', 0, 'wood', 'house', 'none', 'none', 'none', 'none', { body: 'pink', trim: 'teal' }), up: true },
];
const isBig = s => PARTS.body[s.body][4] === 'big';
const toyKey = s => [s.mat, s.body, s.head, s.bottom, s.sides, s.special].join('-');
const partsValue = s => SLOTS.reduce((n, k) => n + PARTS[k][s[k]][1], 0) * MATERIALS[s.mat].f;
const toyCost = s => Math.max(3, Math.round(partsValue(s) * .3));
const toyWorth = (s, q) => partsValue(s) * (.75 + .5 * q);
function toyTags(s) {
  const v = Object.fromEntries(TAGS.map(t => [t, 0])), add = o => { for (const t in o) v[t] += o[t]; };
  add(MATERIALS[s.mat].tags);
  const fam = PARTS.body[s.body][2];
  for (const k of SLOTS) { const p = PARTS[k][s[k]]; add(p[3]); if (k !== 'body' && p[2] && p[2] !== fam) v.silly += 1; }
  return v;
}
const partSlots = s => ['body', 'trim', ...SLOTS.slice(1).filter(k => s[k] !== 'none')];

// ---------- toy materials ----------
const TM = {};
function toyMat(mat, color) {
  const k = mat + (color || '');
  if (TM[k]) return TM[k];
  const c = color ? COLORS[color][1] : MATERIALS[mat].raw;
  const o = { color: c };
  if (mat === 'wood') Object.assign(o, { map: woodTex, roughness: color ? .42 : .7 });
  if (mat === 'tin') Object.assign(o, color ? { metalness: .35, roughness: .24 } : { metalness: .95, roughness: .26 });
  if (mat === 'cloth') Object.assign(o, { map: clothTex, roughness: 1 });
  if (mat === 'rubber') Object.assign(o, { roughness: .55 });
  if (mat === 'plastic') Object.assign(o, { roughness: .1 });
  o.envMapIntensity = mat === 'tin' ? (color ? .75 : 1) : .3;
  return TM[k] = new THREE.MeshStandardMaterial(o);
}
const EYE = shiny('#1d1a20', { roughness: .15 }), PINK = shiny('#f29a9a', { roughness: .8 }), SKIN = shiny('#f0bf95', { roughness: .75 }), MOUTH = shiny('#b3312f', { roughness: .6 });
const BILL = shiny('#f08a24', { roughness: .5 }), GLOW = new THREE.MeshStandardMaterial({ color: '#ffe27a', emissive: '#ffb52e', emissiveIntensity: .8, roughness: .3 });

const BODIES = {
  top(g, add) {
    add(g, latheG([[0, 0], [.05, .02], [.16, .16], [.5, .46], [.58, .58], [.5, .7], [.2, .8], [.07, .86], [.06, 1.05], [0, 1.06]]), 'body');
    add(g, latheG([[.54, .5], [.605, .54], [.605, .62], [.54, .67]]), 'trim'); add(g, latheG([[.36, .745], [.33, .775], [.26, .795], [.25, .77]]), 'trim');
    add(g, latheG([[.2, .195], [.3, .28], [.32, .3], [.3, .3]]), 'trim'); add(g, ballG(.1), 'trim', 0, 1.1, 0);
    return { top: 1.16, w: .5, d: .5, sideY: .6, foot: [.32, .32] };
  },
  car(g, add) {
    add(g, rboxG(.78, .3, 1.5, .11), 'body', 0, .17, 0); add(g, rboxG(.6, .16, .55, .08), 'body', 0, .34, .4);
    add(g, rboxG(.62, .36, .72, .13), 'trim', 0, .47, -.14);
    add(g, rboxG(.645, .17, .5, .05), GLASS, 0, .5, -.14); add(g, rboxG(.48, .17, .745, .05), GLASS, 0, .5, -.14);
    for (const s of [-1, 1]) { add(g, ballG(.075, 14), GLOW, s * .27, .22, .72); add(g, ballG(.05, 12), MOUTH, s * .28, .22, -.74); }
    add(g, rboxG(.82, .07, .08, .035), CHROME, 0, .07, .76); add(g, rboxG(.82, .07, .08, .035), CHROME, 0, .07, -.76);
    for (let i = -2; i < 3; i++) add(g, boxG(.03, .1, .03), CHROME, i * .06, .2, .75);
    return { top: .64, hz: -.14, w: .39, d: .74, sideY: .24, foot: [.36, .46], backY: .3 };
  },
  doll(g, add) {
    add(g, latheG([[0, 0], [.42, 0], [.46, .05], [.38, .3], [.22, .58], [.17, .66]]), 'body');
    add(g, torusG(.44, .035), 'trim', 0, .05, 0, Math.PI / 2); add(g, latheG([[.17, .62], [.215, .76], [.2, .9], [.08, .99], [0, 1]]), 'trim');
    for (const y of [.7, .8]) add(g, ballG(.028, 10), EYE, 0, y, .205); add(g, torusG(.18, .03), 'body', 0, .64, 0, Math.PI / 2);
    return { top: .97, w: .19, d: .22, sideY: .84, foot: [.16, 0] };
  },
  robot(g, add) {
    add(g, rboxG(.72, .8, .5, .06), 'body', 0, .4, 0); add(g, rboxG(.52, .36, .06, .03), 'trim', 0, .52, .25);
    add(g, cylG(.09, .09, .04), WHITE, -.12, .54, .28, Math.PI / 2); add(g, boxG(.012, .07, .012), MOUTH, -.105, .565, .305, 0, 0, -.6);
    [MOUTH, GLOW, GLASS].forEach((m, i) => add(g, ballG(.036, 12), m, .06 + i * .075, .58, .28)); add(g, boxG(.2, .03, .02), DARK, .13, .47, .285);
    for (let i = 0; i < 4; i++) add(g, boxG(.4, .022, .02), DARK, 0, .12 + i * .05, .25);
    for (const x of [-.31, .31]) for (const y of [.07, .73]) add(g, ballG(.024, 8), CHROME, x, y, .24);
    return { top: .8, w: .37, d: .26, sideY: .6, foot: [.17, 0] };
  },
  ball(g, add) {
    add(g, ballG(.5, 32), 'body', 0, .5, 0);
    add(g, cached('band', () => new THREE.SphereGeometry(.508, 32, 6, 0, Math.PI * 2, Math.PI / 2 - .2, .4)), 'trim', 0, .5, 0);
    add(g, cached('cap', () => new THREE.SphereGeometry(.508, 24, 8, 0, Math.PI * 2, 0, .42)), 'trim', 0, .5, 0);
    return { top: .97, w: .45, d: .47, sideY: .5, foot: [.26, .2] };
  },
  box(g, add, s) {
    add(g, rboxG(.8, .74, .8, .04), 'body', 0, .38, 0);
    for (const x of [-.38, .38]) for (const z of [-.38, .38]) add(g, rboxG(.09, .78, .09, .02), 'trim', x, .39, z);
    for (const y of [.045, .735]) for (const q of [-.38, .38]) { add(g, rboxG(.8, .09, .09, .02), 'trim', 0, y, q); add(g, rboxG(.09, .09, .8, .02), 'trim', q, y, 0); }
    const st = extrudeG('star', starShape(.2), .02, .008);
    add(g, st, 'trim', 0, .39, .405); add(g, st, 'trim', .405, .39, 0, 0, Math.PI / 2); add(g, st, 'trim', -.405, .39, 0, 0, Math.PI / 2);
    if (s.head === 'none') { add(g, rboxG(.84, .07, .84, .03), 'trim', 0, .8, 0); return { top: .84, w: .42, d: .42, sideY: .42, foot: [.3, .28] }; }
    add(g, rboxG(.84, .06, .84, .03), 'trim', 0, 1.12, -.55, -1.25); add(g, helixG(.15, .42, 4, .022), CHROME, 0, .74, 0);
    return { top: 1.12, w: .42, d: .42, sideY: .42, foot: [.3, .28] };
  },
  bear(g, add) {
    add(g, ballG(.44, 28), 'body', 0, .48, 0).scale.set(1, 1.1, .9); add(g, ballG(.29), 'trim', 0, .45, .24).scale.set(1, 1.1, .62);
    add(g, extrudeG('bow', s => { s.moveTo(0, .03); s.lineTo(.17, .1); s.lineTo(.17, -.1); s.lineTo(0, -.03); s.lineTo(-.17, -.1); s.lineTo(-.17, .1); }, .04), MOUTH, 0, .86, .3);
    return { top: .88, w: .38, d: .42, sideY: .68, foot: [.2, 0] };
  },
  train(g, add) {
    add(g, cylG(.27, .27, .9), 'body', 0, .46, .2, Math.PI / 2); add(g, cylG(.285, .285, .06), 'trim', 0, .46, .64, Math.PI / 2); add(g, cylG(.285, .285, .05), GOLD, 0, .46, .25, Math.PI / 2);
    add(g, latheG([[.09, 0], [.08, .2], [.15, .34], [.15, .38], [.1, .38]]), 'trim', 0, .68, .44); add(g, ballG(.11, 16), GOLD, 0, .74, .1);
    add(g, rboxG(.64, .7, .5, .04), 'body', 0, .52, -.42); add(g, rboxG(.74, .07, .62, .03), 'trim', 0, .89, -.42);
    add(g, boxG(.66, .24, .3), GLASS, 0, .66, -.42); add(g, rboxG(.62, .12, 1.42, .03), DARK, 0, .13, 0);
    add(g, extrudeG('cow', s => { s.moveTo(-.3, 0); s.lineTo(.3, 0); s.lineTo(.18, .18); s.lineTo(-.18, .18); }, .14), 'trim', 0, .05, .74); add(g, cylG(.08, .08, .08), GLOW, 0, .62, .68, Math.PI / 2);
    return { top: .92, hz: -.42, w: .33, d: .68, sideY: .46, foot: [.3, .44], backY: .5 };
  },
  duck(g, add) {
    add(g, ballG(.42, 28), 'body', 0, .36, 0).scale.set(.86, .82, 1.25); add(g, coneG(.17, .34), 'body', 0, .56, -.47, -.75);
    for (const s of [-1, 1]) add(g, ballG(.24, 20), 'trim', s * .3, .4, -.05, .15).scale.set(.38, .62, 1.15);
    return { top: .58, hz: .26, w: .36, d: .5, sideY: .42, foot: [.26, .28] };
  },
  rocket(g, add, s) {
    add(g, latheG([[0, .06], [.18, .06], [.22, .1], [.32, .36], [.33, .62], [.25, .94], [.17, 1.1]]), 'body'); add(g, cylG(.12, .17, .1), DARK, 0, .04, 0);
    add(g, latheG([[.285, .24], [.325, .33], [.335, .37], [.3, .37]]), 'trim'); add(g, torusG(.1, .028), GOLD, 0, .7, .3, -.12); add(g, ballG(.09, 16), GLASS, 0, .7, .28);
    if (s.head === 'none') add(g, latheG([[.185, 1.07], [.17, 1.12], [.08, 1.34], [.02, 1.48], [0, 1.5]]), 'trim');
    return { top: s.head === 'none' ? 1.48 : 1.09, w: .31, d: .3, sideY: .5, foot: [.2, 0], finY: .1 };
  },
  drum(g, add) {
    add(g, cylG(.46, .46, .54, 32), 'body', 0, .28, 0); for (const y of [.05, .53]) add(g, cylG(.5, .5, .09, 32), 'trim', 0, y, 0);
    add(g, cylG(.45, .45, .02, 32), WHITE, 0, .582, 0);
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; add(g, cylG(.012, .012, .42, 6), WHITE, Math.sin(a) * .475, .29, Math.cos(a) * .475, 0, a, i % 2 ? .27 : -.27).rotation.order = 'YXZ'; }
    return { top: .59, w: .48, d: .48, sideY: .3, foot: [.3, .26] };
  },
};
Object.assign(BODIES, {
  soldier(g, add) {
    add(g, latheG([[0, 0], [.27, 0], [.29, .05], [.23, .3], [.25, .62], [.2, .74], [.08, .8], [0, .81]]), 'body'); add(g, cylG(.245, .25, .07), WHITE, 0, .28, 0); add(g, rboxG(.09, .08, .03, .01), GOLD, 0, .28, .245);
    for (const s of [-1, 1]) { add(g, ballG(.11, 14), 'trim', s * .25, .69, 0).scale.set(1.2, .5, 1); for (let i = 0; i < 5; i++) add(g, cylG(.01, .012, .06, 6), 'trim', s * (.2 + i * .03), .64, .06 - i * .03); for (const y of [.4, .5, .6]) { add(g, ballG(.022, 8), GOLD, s * .1, y, .23); add(g, boxG(.1, .014, .012), GOLD, s * .05, y, .238); } }
    add(g, torusG(.27, .02), 'trim', 0, .04, 0, Math.PI / 2); return { top: .79, w: .28, d: .25, sideY: .64, foot: [.13, 0] };
  },
  horse(g, add) {
    add(g, ballG(.3, 28), 'body', 0, .64, 0).scale.set(.82, .86, 1.5);
    for (const s of [-1, 1]) for (const z of [-1, 1]) { add(g, cylG(.075, .055, .56, 14), 'body', s * .15, .3, z * .3, -z * .22); add(g, cylG(.065, .075, .09, 14), DARK, s * .15, .04, z * .365); }
    add(g, capG(.13, .3), 'body', 0, .93, .42, .55); add(g, ballG(.15, 20), 'body', 0, 1.16, .58, .5).scale.set(.85, .9, 1.35); add(g, ballG(.105, 16), 'trim', 0, 1.07, .75, .5).scale.set(.95, .85, 1.1);
    for (const s of [-1, 1]) { add(g, coneG(.045, .15, 12), 'body', s * .08, 1.33, .49, -.1, 0, -s * .2); add(g, ballG(.02, 8), EYE, s * .045, 1.08, .855); }
    eyes(g, add, .118, 1.2, .62, .03); for (let i = 0; i < 7; i++) add(g, ballG(.085, 12), 'trim', 0, 1.34 - i * .085, .43 - i * .052, .5).scale.set(.5, 1.05, .95);
    add(g, ballG(.07, 12), 'trim', 0, 1.33, .56).scale.set(.7, .8, 1.3); for (let i = 0; i < 4; i++) add(g, ballG(.085 - i * .008, 12), 'trim', 0, .72 - i * .1, -.47 - i * .035).scale.set(.8, 1.1, .8);
    add(g, ballG(.255, 22), MOUTH, 0, .72, -.02).scale.set(.98, .85, .95); add(g, rboxG(.34, .1, .1, .045), MOUTH, 0, .93, -.22); add(g, torusG(.262, .018), GOLD, 0, .66, .14).scale.set(.95, 1, 1);
    add(g, cylG(.024, .024, .46, 12), GOLD, 0, 1.02, .42, 0, 0, Math.PI / 2); for (const s of [-1, 1]) add(g, ballG(.035, 10), MOUTH, s * .23, 1.02, .42); add(g, torusG(.125, .012), MOUTH, 0, 1.12, .68, -.5);
    return { top: 1.38, w: .25, d: .5, sideY: .6, foot: [.2, .3] };
  },
  pedal(g, add) {
    add(g, rboxG(.62, .3, 1.35, .14, 3), 'body', 0, .27, -.06); add(g, ballG(.3, 24), 'body', 0, .29, .6).scale.set(1.02, .52, 1.05); add(g, rboxG(.44, .16, .5, .07), 'body', 0, .44, .34);
    add(g, rboxG(.46, .1, .5, .04), DARK, 0, .4, -.2); add(g, rboxG(.44, .34, .12, .06), 'trim', 0, .56, -.45, -.15); add(g, rboxG(.42, .09, .34, .04), 'trim', 0, .43, -.24);
    add(g, coneG(.1, .3, 16), 'body', 0, .52, -.62, -1.9).scale.x = .4; add(g, cylG(.014, .014, .3, 8), CHROME, 0, .56, .08, .8); add(g, torusG(.12, .02), DARK, 0, .67, -.02, -.75); add(g, rboxG(.4, .16, .015, .005), GLASS, 0, .59, .2, -.45);
    add(g, cylG(.15, .17, .05, 24), CHROME, 0, .29, .9, Math.PI / 2); for (let i = -3; i < 4; i++) add(g, boxG(.014, .22, .02), DARK, i * .036, .29, .93);
    for (const s of [-1, 1]) { add(g, ballG(.075, 14), GLOW, s * .27, .42, .56); add(g, cylG(.08, .08, .05, 16), CHROME, s * .27, .42, .53, Math.PI / 2); add(g, rboxG(.02, .09, 1.05, .008), 'trim', s * .312, .3, -.1); add(g, cylG(.11, .11, .02, 22), WHITE, s * .316, .32, -.28, 0, 0, Math.PI / 2); add(g, extrudeG('pst', starShape(.075), .01, .003), MOUTH, s * .33, .32, -.28, 0, Math.PI / 2, 0); add(g, cylG(.028, .028, .5, 12), CHROME, s * .35, .16, -.36, Math.PI / 2); }
    return { top: .78, w: .33, d: .7, sideY: .4, foot: [.34, .46] };
  },
  house(g, add) {
    const W = shiny('#fffaf0', { roughness: .5 }); add(g, rboxG(1.24, .07, .92, .02), 'trim', 0, .035, 0); add(g, boxG(1.06, .86, .7), 'body', 0, .5, 0); add(g, rboxG(1.12, .05, .76, .015), W, 0, .52, 0);
    add(g, extrudeG('roof', s => { s.moveTo(-.66, 0); s.lineTo(.66, 0); s.lineTo(0, .5); }, .82, .02), 'trim', 0, .94, 0); add(g, extrudeG('gable', s => { s.moveTo(-.5, 0); s.lineTo(.5, 0); s.lineTo(0, .38); }, .84, .005), 'body', 0, .955, .015);
    add(g, boxG(.13, .34, .13), MOUTH, .34, 1.3, -.12); add(g, rboxG(.17, .05, .17, .01), W, .34, 1.48, -.12); add(g, cylG(.09, .09, .03, 22), W, 0, 1.12, .43, Math.PI / 2); add(g, cylG(.07, .07, .035, 22), GLOW, 0, 1.12, .432, Math.PI / 2);
    for (const [x, y] of [[-.33, .74], [0, .74], [.33, .74], [-.33, .3], [.33, .3]]) { add(g, rboxG(.22, .25, .03, .01), W, x, y, .355); add(g, boxG(.17, .2, .035), GLOW, x, y, .356); add(g, boxG(.17, .014, .04), W, x, y, .358); add(g, boxG(.014, .2, .04), W, x, y, .358); add(g, rboxG(.24, .045, .07, .015), 'trim', x, y - .14, .375); for (let i = -1; i < 2; i++) add(g, ballG(.024, 8), i ? MOUTH : GOLD, x + i * .07, y - .105, .385); }
    for (const s of [-1, 1]) { add(g, boxG(.03, .2, .17), GLOW, s * .53, .74, 0); add(g, boxG(.03, .2, .17), GLOW, s * .53, .3, 0); add(g, cylG(.022, .022, .43, 10), W, s * .15, .285, .5); }
    add(g, rboxG(.2, .36, .03, .01), 'trim', 0, .25, .36); add(g, ballG(.016, 8), GOLD, .065, .25, .38); add(g, rboxG(.4, .05, .2, .015), 'trim', 0, .52, .45); add(g, rboxG(.34, .05, .16, .01), W, 0, .09, .45);
    return { top: 1.45, w: .54, d: .37, sideY: .5, foot: [.4, .3] };
  },
});
const eyes = (g, add, x, y, z, r = .04) => { for (const s of [-1, 1]) { add(g, ballG(r, 12), EYE, s * x, y, z); add(g, ballG(r * .35, 8), WHITE, s * x + r * .3, y + r * .4, z + r * .8); } };
const HEADS = {
  doll(g, add) {
    add(g, ballG(.32, 28), SKIN, 0, .3, 0); add(g, cached('hair', () => new THREE.SphereGeometry(.348, 26, 14, 0, Math.PI * 2, 0, 1.45)), 'head', 0, .31, -.03, -.42);
    for (const s of [-1, 1]) { add(g, ballG(.13, 16), 'head', s * .37, .2, -.05).scale.set(.85, 1.3, .85); add(g, torusG(.06, .03), 'trim', s * .33, .34, -.05, 0, Math.PI / 2); add(g, ballG(.05, 10), PINK, s * .18, .22, .23).scale.z = .4; }
    eyes(g, add, .11, .31, .29); add(g, torusG(.075, .013, Math.PI, 14), MOUTH, 0, .23, .3, .1, 0, Math.PI); return .66;
  },
  robot(g, add) {
    add(g, cylG(.12, .14, .08), DARK, 0, .03, 0); add(g, rboxG(.56, .42, .42, .06), 'head', 0, .27, 0);
    for (const s of [-1, 1]) { add(g, cylG(.09, .09, .05), DARK, s * .13, .32, .2, Math.PI / 2); add(g, ballG(.07, 14), GLOW, s * .13, .32, .21); add(g, cylG(.08, .1, .08), 'trim', s * .31, .28, 0, 0, 0, Math.PI / 2); }
    add(g, rboxG(.32, .08, .04, .015), 'trim', 0, .15, .21); for (let i = -2; i < 3; i++) add(g, boxG(.014, .07, .02), DARK, i * .055, .15, .228);
    add(g, cylG(.014, .014, .2, 8), CHROME, 0, .56, 0); add(g, ballG(.05, 12), MOUTH, 0, .67, 0); return .72;
  },
  bear(g, add) {
    add(g, ballG(.34, 28), 'head', 0, .3, 0); for (const s of [-1, 1]) { add(g, ballG(.13, 18), 'head', s * .25, .55, -.02).scale.z = .6; add(g, ballG(.08, 14), 'trim', s * .25, .55, .04).scale.z = .5; }
    add(g, ballG(.15, 18), 'trim', 0, .22, .27).scale.set(1.1, .85, .8); add(g, ballG(.05, 12), EYE, 0, .27, .39).scale.set(1.3, .9, .8); eyes(g, add, .13, .37, .29, .036); return .66;
  },
  duck(g, add) {
    add(g, ballG(.27, 24), 'head', 0, .24, 0); add(g, ballG(.15, 18), BILL, 0, .2, .3).scale.set(1, .3, 1.1); add(g, ballG(.13, 18), BILL, 0, .15, .27).scale.set(.9, .25, 1);
    eyes(g, add, .11, .31, .22, .036); for (const s of [-1, 0, 1]) add(g, coneG(.03, .14, 8), 'head', s * .04, .53, 0, 0, 0, -s * .5); return .56;
  },
  clown(g, add) {
    add(g, ballG(.3, 26), WHITE, 0, .28, 0); add(g, ballG(.075, 14), MOUTH, 0, .28, .31); eyes(g, add, .11, .37, .26, .036); add(g, torusG(.13, .024, Math.PI, 16), MOUTH, 0, .23, .25, .25, 0, Math.PI);
    for (const s of [-1, 1]) { add(g, ballG(.12, 14), BILL, s * .3, .36, -.04); add(g, ballG(.1, 14), BILL, s * .32, .22, -.05); add(g, ballG(.05, 10), PINK, s * .19, .25, .22).scale.z = .4; }
    add(g, coneG(.2, .44, 24), 'head', 0, .74, -.02); for (const y of [.62, .78]) add(g, ballG(.035, 10), 'trim', 0, y, .2 - (y - .55) * .42); add(g, ballG(.07, 14), 'trim', 0, .97, -.02); return 1.02;
  },
  dino(g, add) {
    add(g, ballG(.27, 24), 'head', 0, .3, -.05); add(g, rboxG(.32, .2, .4, .09), 'head', 0, .25, .22); add(g, rboxG(.28, .07, .34, .03), 'trim', 0, .11, .18);
    for (const s of [-1, 1]) { add(g, ballG(.08, 14), 'head', s * .14, .5, .02); add(g, ballG(.055, 12), WHITE, s * .15, .52, .07); add(g, ballG(.03, 10), EYE, s * .155, .525, .115); add(g, ballG(.02, 8), EYE, s * .07, .33, .42); for (let i = 0; i < 3; i++) add(g, coneG(.024, .06, 6), WHITE, s * .12, .15, .12 + i * .1, Math.PI); }
    for (let i = 0; i < 4; i++) add(g, coneG(.05, .15, 8), 'trim', 0, .6 - i * .1, -.12 - i * .075, -.5 - i * .35); return .62;
  },
};

Object.assign(HEADS, {
  bunny(g, add) {
    add(g, ballG(.31, 28), 'head', 0, .28, 0); for (const s of [-1, 1]) { add(g, ballG(.1, 18), 'head', s * .13, .72, -.03, 0, 0, -s * .14).scale.set(.8, 2.5, .55); add(g, ballG(.065, 14), 'trim', s * .133, .72, .015, 0, 0, -s * .14).scale.set(.75, 2.8, .4); add(g, ballG(.085, 14), WHITE, s * .06, .19, .27).scale.z = .7; for (const y of [.17, .21]) add(g, cylG(.004, .004, .2, 4), DARK, s * .2, y, .27, 0, s * .3, Math.PI / 2 + s * (y - .19) * 6); }
    add(g, ballG(.036, 12), PINK, 0, .25, .32).scale.set(1.3, .9, .8); add(g, boxG(.07, .06, .02), WHITE, 0, .12, .3); eyes(g, add, .125, .36, .26, .036); return .98;
  },
  pumpkin(g, add) {
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; add(g, ballG(.2, 18), 'head', Math.sin(a) * .15, .27, Math.cos(a) * .15).scale.set(.85, 1.25, .85); } add(g, cylG(.03, .05, .16, 10), shiny('#4c7a33', { roughness: .8 }), 0, .56, 0, .1, 0, .2);
    const tri = extrudeG('ptri', s => { s.moveTo(-.055, -.04); s.lineTo(.055, -.04); s.lineTo(0, .06); }, .03, .002); for (const s of [-1, 1]) add(g, tri, GLOW, s * .115, .34, .3, 0, s * .3); add(g, tri, GLOW, 0, .25, .33).scale.setScalar(.6);
    add(g, extrudeG('pgrin', s => { s.moveTo(-.16, .05); s.quadraticCurveTo(0, -.06, .16, .05); s.quadraticCurveTo(.1, -.09, .04, -.09); s.lineTo(.03, -.05); s.lineTo(-.03, -.055); s.lineTo(-.04, -.09); s.quadraticCurveTo(-.1, -.09, -.16, .05); }, .03, .002), GLOW, 0, .15, .315); return .62;
  },
  soldier(g, add) {
    add(g, cylG(.2, .19, .34, 24), SKIN, 0, .17, 0); add(g, cylG(.215, .2, .42, 26), 'head', 0, .53, 0); add(g, cylG(.225, .225, .05, 26), 'trim', 0, .35, 0); add(g, cylG(.22, .22, .03, 26), 'trim', 0, .74, 0); add(g, ballG(.05, 12), GOLD, 0, .5, .21); add(g, coneG(.05, .2, 12), MOUTH, 0, .84, .08);
    add(g, cylG(.18, .18, .02, 22), DARK, 0, .335, .1); eyes(g, add, .08, .25, .185, .03); add(g, rboxG(.16, .12, .05, .01), WHITE, 0, .08, .19); for (let i = -1; i < 2; i++) add(g, boxG(.006, .06, .01), DARK, i * .035, .1, .217); add(g, boxG(.15, .012, .02), DARK, 0, .1, .213);
    for (const s of [-1, 1]) { add(g, ballG(.05, 12), WHITE, s * .055, .165, .2, 0, 0, -s * .5).scale.set(1.5, .55, .7); add(g, ballG(.06, 12), WHITE, s * .19, .16, .02).scale.set(.6, 1.7, 1); add(g, ballG(.032, 10), PINK, s * .13, .18, .17).scale.z = .4; } add(g, ballG(.03, 10), SKIN, 0, .2, .215); add(g, coneG(.09, .2, 14), WHITE, 0, -.02, .15, Math.PI); return .95;
  },
});
// Builds a toy. "live" toys keep their moving parts; the rest are joined up so shelves stay fast.
function buildToy(spec, live) {
  const C = spec.colors || {}, root = new THREE.Group(), rig = new THREE.Group(), inner = new THREE.Group(), parts = {}, mov = { wheels: [], legs: [], arms: [] };
  const part = (slot, y = 0, z = 0) => { const g = new THREE.Group(); g.userData.slot = slot; g.position.set(0, y, z); parts[slot] = g; inner.add(g); return g; };
  const add = (g, geo, m, x, y, z, rx, ry, rz) => { const s = typeof m === 'string' ? m : null, o = mesh(geo, s ? toyMat(spec.mat, C[s]) : m, x, y, z, rx, ry, rz); let p = g; while (!p.userData.slot) p = p.parent; o.userData.slot = s || p.userData.slot; o.userData.painted = !!s; g.add(o); return o; };
  const RAISE = { none: 0, wheels: .16, legs: .46, spring: .46, rockers: .2, peg: .24, bells: .46, skates: .56 }, up = RAISE[spec.bottom];
  const bodyG = part('body', up), D = BODIES[spec.body](bodyG, add, spec), hz = D.hz || 0;
  let topY = up + D.top, topZ = hz;
  const headY = topY - .03;
  if (spec.head !== 'none') { const g = part('head', topY - .03, hz); topY += HEADS[spec.head](g, add) - .03; }

  const [fw, fl] = D.foot;
  if (spec.bottom !== 'none') {
    const g = part('bottom');
    if (spec.bottom === 'wheels') {
      const L = Math.max(.28, fl);
      for (const z of [-L, L]) { add(g, cylG(.03, .03, fw * 2 + .1, 10), DARK, 0, .19, z, 0, 0, Math.PI / 2); for (const s of [-1, 1]) { const w = new THREE.Group(); w.position.set(s * (fw + .06), .19, z); g.add(w); mov.wheels.push(w); add(w, cylG(.19, .19, .1, 26), 'bottom', 0, 0, 0, 0, 0, Math.PI / 2); add(w, cylG(.1, .1, .115, 20), WHITE, 0, 0, 0, 0, 0, Math.PI / 2); for (let i = 0; i < 2; i++) add(w, boxG(.12, .15, .025), 'bottom', 0, 0, 0, i * Math.PI / 2); } }
    }
    if (spec.bottom === 'legs') for (const s of [-1, 1]) { const l = new THREE.Group(); l.position.set(s * Math.max(.13, fw * .9), .52, 0); g.add(l); mov.legs.push(l); add(l, cylG(.085, .08, .44, 16), 'bottom', 0, -.22, 0); add(l, ballG(.12, 16), 'trim', 0, -.45, .05).scale.set(.95, .62, 1.5); }
    if (spec.bottom === 'spring') { add(g, helixG(.2, .44, 4, .028), CHROME, 0, .05, 0); add(g, cylG(.32, .34, .07, 28), 'bottom', 0, .035, 0); add(g, cylG(.24, .24, .04), 'bottom', 0, .47, 0); }
    if (spec.bottom === 'rockers') for (const s of [-1, 1]) { add(g, torusG(.95, .05, 1.15), 'bottom', s * Math.max(.18, fw), 1, 0, 0, -Math.PI / 2, 0).rotation.set(0, Math.PI / 2, -Math.PI / 2 - .575, 'YXZ'); for (const z of [-1, 1]) { add(g, cylG(.028, .028, .2, 8), 'bottom', s * Math.max(.18, fw), .14, z * .2); add(g, ballG(.056, 12), 'bottom', s * Math.max(.18, fw), .203, z * .517); } }
    if (spec.bottom === 'bells' || spec.bottom === 'skates') newBottom(spec.bottom, g, add, fw, mov);
    if (spec.bottom === 'peg') { add(g, latheG([[0, 0], [.03, .01], [.05, .08], [.2, .26], [0, .27]]), 'bottom'); }
  }
  if (spec.sides !== 'none') {
    const g = part('sides', up + D.sideY);
    for (const s of [-1, 1]) {
      const a = new THREE.Group(); a.position.set(s * D.w, 0, 0); g.add(a); mov.arms.push(a); a.userData.s = s;
      if (spec.sides === 'arms') { const i = new THREE.Group(); i.rotation.z = s * .7; a.add(i); add(i, capG(.07, .3), 'sides', 0, -.19, 0); add(i, ballG(.095, 14), 'trim', 0, -.4, 0); }
      if (spec.sides === 'claws') { const i = new THREE.Group(); i.rotation.z = s * .5; a.add(i); add(i, ballG(.09, 14), CHROME); add(i, cylG(.05, .05, .32, 14), 'sides', 0, -.18, 0); add(i, ballG(.07, 14), CHROME, 0, -.35, 0); add(i, torusG(.09, .03, Math.PI * 1.45, 18), 'sides', 0, -.46, 0, 0, 0, Math.PI / 2 + .4); }
      if (spec.sides === 'wings') add(a, extrudeG('wing' + s, q => { q.moveTo(0, .1); q.quadraticCurveTo(s * .3, .5, s * .62, .42); q.quadraticCurveTo(s * .6, .26, s * .5, .22); q.quadraticCurveTo(s * .5, .06, s * .36, .03); q.quadraticCurveTo(s * .32, -.12, 0, -.14); }, .05, .015), 'sides', 0, 0, -.05, 0, s * .35, 0);
      if (spec.sides === 'fins') add(a, extrudeG('fin' + s, q => { q.moveTo(-s * .06, .28); q.quadraticCurveTo(s * .26, .1, s * .3, -.22); q.lineTo(s * .2, -.2); q.quadraticCurveTo(s * .12, -.08, -s * .06, -.06); }, .05, .012), 'sides', 0, (D.finY ?? D.sideY - .1) - D.sideY + .16, 0);
    }
    if (spec.sides === 'fins') for (const z of [-1, 1]) add(g, extrudeG('fin1', q => { q.moveTo(-.06, .28); q.quadraticCurveTo(.26, .1, .3, -.22); q.lineTo(.2, -.2); q.quadraticCurveTo(.12, -.08, -.06, -.06); }, .05, .012), 'sides', 0, (D.finY ?? D.sideY - .1) - D.sideY + .16, z * D.d, 0, -z * Math.PI / 2, 0);
  }
  if (spec.special !== 'none') {
    const k = spec.special, by = up + (D.backY ?? D.sideY);
    newSpecial(k, part, add, C, D, { up, topY, topZ, headY, back: by, mov });
    if (k === 'propeller') { const g = part('special', topY - .02, topZ); add(g, cylG(.02, .02, .14, 8), CHROME, 0, .05, 0); const p = new THREE.Group(); p.position.y = .13; g.add(p); mov.prop = p; for (const s of [-1, 1]) add(p, ballG(.2, 16), 'special', s * .19, 0, 0, s * .35).scale.set(1, .1, .36); add(p, ballG(.045, 10), 'trim'); }
    if (k === 'bell') { const g = part('special', up + D.top - .16, D.d + .05 + hz * .6); add(g, latheG([[0, .12], [.04, .115], [.07, .06], [.085, -.02], [.12, -.07], [.1, -.07]]), C.special ? 'special' : GOLD); add(g, ballG(.035, 10), GOLD, 0, -.08, 0); }
    if (k === 'key') { const g = part('special', by, -D.d); const p = new THREE.Group(); g.add(p); mov.key = p; const m = C.special ? 'special' : GOLD; add(p, cylG(.028, .028, .2, 10), m, 0, 0, -.09, Math.PI / 2); for (const s of [-1, 1]) add(p, torusG(.085, .03), m, s * .1, 0, -.2); }
    if (k === 'heart') { const g = part('special', up + D.top * .5, D.d + .05); add(g, extrudeG('heart', heartShape(.2), .07, .025), C.special ? 'special' : MOUTH); add(g, extrudeG('heart2', heartShape(.08), .02, .006), WHITE, 0, .01, .065); }
    if (k === 'sparkler') { const g = part('special', topY - .03, topZ); add(g, cylG(.014, .014, .34, 8), CHROME, 0, .15, 0); const p = new THREE.Group(); p.position.y = .36; g.add(p); mov.prop = p; add(p, extrudeG('spk', starShape(.17, .07, 8), .02, .004), C.special ? 'special' : MOUTH); add(p, extrudeG('spk2', starShape(.12, .05, 8), .02, .004), GLOW, 0, 0, 0, 0, Math.PI / 2); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; add(p, ballG(.02, 8), GLOW, Math.cos(a) * .22, Math.sin(a) * .22, (i % 2 - .5) * .12); } }
    if (k === 'squeaker') { const g = part('special', by - .12, -D.d); add(g, ballG(.11, 16), C.special ? 'special' : PINK, 0, 0, -.09); add(g, cylG(.03, .04, .07, 10), DARK, 0, 0, -.2, Math.PI / 2); }
    if (k === 'music') { const g = part('special', by, -D.d); add(g, rboxG(.3, .22, .16, .03), 'special', 0, 0, -.08); add(g, extrudeG('note', starShape(.07), .01, .004), GOLD, 0, 0, -.165); const p = new THREE.Group(); p.position.set(.15, 0, -.08); g.add(p); mov.crank = p; add(p, cylG(.016, .016, .1, 8), CHROME, .05, 0, 0, 0, 0, Math.PI / 2); add(p, cylG(.016, .016, .12, 8), CHROME, .1, .05, 0); add(p, ballG(.03, 10), MOUTH, .12, .11, 0); }
  }
  // Fit it to toy size
  const bb = new THREE.Box3().setFromObject(inner), sz = bb.getSize(V3());
  const k = isBig(spec) ? Math.min(.95 / sz.x, 1.12 / sz.y, 1.2 / sz.z) : Math.min(.29, .36 / sz.x, .43 / sz.y, .5 / sz.z);
  inner.scale.setScalar(k); inner.position.y = -bb.min.y * k; rig.add(inner); root.add(rig);
  if (!live) { const b = bake(root); b.userData = { spec, h: sz.y * k }; return b; }
  const home = {}, away = { head: [0, .75, 0], bottom: [0, -.05, .85], sides: [0, .2, .55], special: [0, .45, -.7], body: [0, .1, 0] };
  for (const s in parts) home[s] = parts[s].position.clone();
  root.userData = { spec, rig, inner, parts, mov, home, away, h: sz.y * k };
  return root;
}
const repaint = (toy, spec) => toy.traverse(o => { if (o.isMesh && o.userData.painted) o.material = toyMat(spec.mat, (spec.colors || {})[o.userData.slot]); });
// Pull the parts apart (1) or put them together (0)
function explode(toy, e) { const u = toy.userData; for (const s in u.parts) { const a = u.away[s], h = u.home[s], q = typeof e === 'number' ? e : e[s] ?? 0; u.parts[s].position.set(h.x + a[0] * q, h.y + a[1] * q, h.z + a[2] * q); } }
// Make a toy do its thing. t is seconds since it was wound up.
function animateToy(toy, t, power = 1) {
  const { rig, mov, spec } = toy.userData, b = spec.bottom; rig.position.set(0, 0, 0); rig.rotation.set(0, 0, 0); rig.scale.set(1, 1, 1);
  if (mov.key) mov.key.rotation.z = t * 5 * power; if (mov.prop) mov.prop.rotation.y = t * 22 * power; if (mov.crank) mov.crank.rotation.x = t * 5 * power;
  if (b === 'wheels') { const z = Math.sin(t * 2.6) * .09 * power; rig.position.z = z; mov.wheels.forEach(w => w.rotation.x = z * 18); rig.position.y = Math.abs(Math.sin(t * 13)) * .004 * power; }
  else if (b === 'spring') { const j = Math.abs(Math.sin(t * 5.5)); rig.position.y = j * .13 * power; rig.scale.y = 1 + (j - .5) * .22 * power; }
  else if (b === 'skates') { rig.position.z = Math.sin(t * 2.2) * .07 * power; rig.position.x = Math.sin(t * 4.4) * .025 * power; rig.rotation.z = Math.sin(t * 4.4) * .11 * power; mov.legs.forEach((l, i) => l.rotation.x = Math.sin(t * 4.4 + i * Math.PI) * .32 * power); }
  else if (b === 'legs' || b === 'bells') { rig.rotation.z = Math.sin(t * 7) * .09 * power; rig.position.y = Math.abs(Math.cos(t * 7)) * .015 * power; mov.legs.forEach((l, i) => l.rotation.x = Math.sin(t * 7 + i * Math.PI) * .5 * power); }
  else if (b === 'rockers') rig.rotation.x = Math.sin(t * 3.6) * (spec.body === 'horse' ? .2 : .24) * power;
  else if (b === 'peg' || spec.body === 'top') { rig.rotation.y = t * 17 * power; rig.rotation.z = Math.sin(t * 2.4) * .08 * power; }
  else if (spec.body === 'ball') rig.position.y = Math.abs(Math.sin(t * 4.5)) * .16 * power;
  else if (spec.body === 'sheet') { rig.position.y = (Math.sin(t * 3) + 1) * .04 * power; rig.rotation.y = Math.sin(t * 2) * .5 * power; }
  else if (spec.body === 'box') { const p = toy.userData.parts.head; if (p) p.position.y = toy.userData.home.head.y + Math.sin(t * 9) * .12 * power; rig.rotation.z = Math.sin(t * 9) * .03 * power; }
  else if (spec.body === 'house') { rig.scale.y = 1 + Math.sin(t * 9) * .03 * power; rig.rotation.z = Math.sin(t * 6) * .02 * power; }
  else if (spec.body === 'rocket') { rig.position.y = (Math.sin(t * 2.2 - 1.57) + 1) * .07 * power; rig.rotation.y = t * 1.6 * power; }
  else rig.rotation.z = Math.sin(t * 9) * .07 * power;
  mov.arms.forEach(a => { const s = a.userData.s; if (spec.sides === 'wings') a.rotation.z = s * Math.sin(t * 11) * .45 * power; else if (spec.sides !== 'fins') a.rotation.x = Math.sin(t * 7 + (s > 0 ? 0 : Math.PI)) * .7 * power; });
}
// Names for inventions
const NAME_A = { soldier: 'Captain', top: 'Whirly', car: 'Zoom', doll: 'Miss', robot: 'Robo', ball: 'Bouncy', box: 'Boo', bear: 'Cuddle', train: 'Choo-Choo', duck: 'Quacky', rocket: 'Star', drum: 'Boom' };
const NAME_B = { none: ['Wonder', 'Wizard', 'Whiz', 'Thing', 'Doodad'], doll: ['Dolly', 'Betsy', 'Peggy'], robot: ['Bot', 'Tron', 'Man'], bear: ['Bear', 'Grizzle', 'Cub'], duck: ['Duck', 'Waddle', 'Quack'], clown: ['Bozo-Boo', 'Giggles', 'Jester'], dino: ['Saurus', 'Rex', 'Chomper'], bunny: ['Bunny', 'Cottontail', 'Hops'], pumpkin: ['Pumpkin', 'Spooks', 'Gourd'], soldier: ['Cracker', 'Major', 'Whiskers'] };
const NAME_C = { none: [''], wheels: [' on Wheels', ' Racer', ' Roller'], legs: [' Walker', ' Strutter', ''], spring: [' Bouncer', ' Hopper', ' Boinger'], rockers: [' Rocker', ' Wobbler'], peg: [' Spinner', ' Twirler'] };
const sillyName = s => (NAME_A[s.body] + ' ' + pick(NAME_B[s.head]) + pick(NAME_C[s.bottom])).replace('Bozo-Boo', 'Bumbles').slice(0, 26);
