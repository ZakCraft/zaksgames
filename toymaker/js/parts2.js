// Toy parts that come later: new decades bring their own parts, and every hit show brings its characters.
// A part's last entry says what unlocks it: a holiday, a decade ('d60', 'd70') or a show ('west', 'hollow', 'rink').
COLORS.brown = ['Chocolate', '#80502f']; COLORS.silver = ['Silver', '#b9c0c8']; COLORS.lime = ['Lime', '#97cc62']; COLORS.magenta = ['Hot pink', '#e63f93']; COLORS.gold = ['Gold', '#d8a322'];
const DECLOCK = { d60: 1960, d70: 1970 };
Object.assign(PARTS.body, {
  vest: ['Cowboy vest', 58, 'west', { tough: 1.6, classic: 1.6, cute: .4 }, 'west'], pony: ['Pony', 66, 'west', { fast: 1.8, cute: 1.6, classic: 1 }, 'west'],
  jacket: ['Belted jacket', 60, 'hollow', { fast: 1.8, silly: 1, cute: .6 }, 'hollow'], coat: ['Inventor\'s coat', 60, 'hollow', { silly: 1.8, space: 1, cute: .8 }, 'hollow'], belly: ['Suspenders', 58, 'hollow', { silly: 1.6, cute: 1, soft: .6 }, 'hollow'], sheet: ['Ghost sheet', 48, 'hollow', { silly: 1.8, loud: 1, soft: .6 }, 'hollow'],
  groovy: ['Groovy suit', 60, 'rink', { fast: 1, silly: 1, cute: 1 }, 'rink'], van: ['Groovy van', 92, 'rink', { fast: 2.6, loud: 1, tough: 1 }, 'rink'],
});
Object.assign(PARTS.head, {
  ranger: ['The Ranger', 46, 'west', { tough: 1.4, classic: 1.2, cute: .4 }, 'west'], kate: ['Kate Callahan', 46, 'west', { cute: 1.8, classic: .8, tough: .4 }, 'west'], pete: ['Old Pete', 44, 'west', { silly: 1.2, classic: 1.6 }, 'west'],
  zak: ['Zoomy Zak', 46, 'hollow', { fast: 2, silly: .8 }, 'hollow'], carole: ['Crazy Carole', 48, 'hollow', { silly: 1.8, cute: .8 }, 'hollow'], harold: ['Hangry Harold', 44, 'hollow', { silly: 1.4, cute: 1 }, 'hollow'], ghost: ['Ghost', 38, 'hollow', { silly: 1.6, loud: 1.2 }, 'hollow'],
  bob: ['Bob', 44, 'rink', { fast: .8, cute: 1, tough: .6 }, 'rink'], jeffry: ['Jeffry', 44, 'rink', { silly: 1, cute: 1 }, 'rink'], bobby: ['Bobby', 44, 'rink', { cute: 1.2, silly: .8, loud: .4 }, 'rink'], hood: ['Phantom hood', 40, 'rink', { loud: 1.2, silly: 1.2, fast: .6 }, 'rink'],
});
Object.assign(PARTS.bottom, { skates: ['Roller skates', 24, null, { fast: 2, silly: .8 }, 'd70'], bells: ['Bell-bottoms', 18, null, { silly: 1, cute: .6 }, 'rink'] });
Object.assign(PARTS.special, {
  helmet: ['Space helmet', 28, null, { space: 2.4, tough: .4 }, 'd60'], flowers: ['Flowers', 20, null, { cute: 1.6, silly: .6, soft: .3 }, 'd60'], disco: ['Disco ball', 34, null, { silly: 1.2, loud: 1, space: .8 }, 'd70'],
  lasso: ['Lasso', 18, null, { fast: 1, classic: .8, tough: .4 }, 'west'], grabber: ['Ghost Grabber', 36, null, { loud: 1.2, silly: 1, space: .6 }, 'hollow'], sandwich: ['Big sandwich', 18, null, { silly: 1.8 }, 'hollow'],
});
BLUEPRINTS.push(
  { ...bp('moonbear', 'Astronaut bear', 0, 'plastic', 'bear', 'bear', 'legs', 'arms', 'helmet', { body: 'cream', trim: 'silver', head: 'orange', bottom: 'cream', sides: 'cream', special: 'red' }), dec: 1960 },
  { ...bp('flowerdoll', 'Flower doll', 0, 'cloth', 'doll', 'doll', 'legs', 'arms', 'flowers', { body: 'purple', trim: 'yellow', head: 'brown', bottom: 'cream', sides: 'yellow', special: 'pink' }), dec: 1960 },
  { ...bp('discobot', 'Disco robot', 0, 'tin', 'robot', 'robot', 'skates', 'claws', 'disco', { body: 'purple', trim: 'yellow', head: 'purple', bottom: 'orange', sides: 'yellow' }), dec: 1970 },
  { ...bp('skatebear', 'Roller bear', 0, 'cloth', 'bear', 'bear', 'skates', 'arms', 'none', { body: 'brown', trim: 'orange', head: 'brown', bottom: 'yellow', sides: 'brown' }), dec: 1970 },
  { ...bp('ranger', 'The Ranger', 0, 'wood', 'vest', 'ranger', 'legs', 'arms', 'lasso', { body: 'silver', trim: 'cream', head: 'cream', bottom: 'black', sides: 'silver', special: 'brown' }), show: 'west' },
  { ...bp('kate', 'Kate Callahan', 0, 'cloth', 'doll', 'kate', 'legs', 'arms', 'none', { body: 'blue', trim: 'cream', head: 'brown', bottom: 'brown', sides: 'cream' }), show: 'west' },
  { ...bp('pete', 'Old Pete', 0, 'wood', 'belly', 'pete', 'legs', 'arms', 'none', { body: 'red', trim: 'cream', head: 'black', bottom: 'black', sides: 'red' }), show: 'west' },
  { ...bp('biscuit', 'Biscuit the horse', 0, 'wood', 'pony', 'none', 'wheels', 'none', 'none', { body: 'black', trim: 'silver', bottom: 'red' }), show: 'west' },
  { ...bp('zak', 'Zoomy Zak', 0, 'plastic', 'jacket', 'zak', 'legs', 'arms', 'key', { body: 'orange', trim: 'cream', head: 'brown', bottom: 'brown', sides: 'orange' }), show: 'hollow' },
  { ...bp('carole', 'Crazy Carole', 0, 'plastic', 'coat', 'carole', 'legs', 'arms', 'grabber', { body: 'lime', trim: 'cream', head: 'green', bottom: 'green', sides: 'lime', special: 'silver' }), show: 'hollow' },
  { ...bp('harold', 'Hangry Harold', 0, 'plastic', 'belly', 'harold', 'legs', 'arms', 'sandwich', { body: 'cream', trim: 'orange', head: 'brown', bottom: 'brown', sides: 'cream' }), show: 'hollow' },
  { ...bp('popghost', 'Pop-up ghost', 0, 'tin', 'box', 'ghost', 'none', 'none', 'music', { body: 'purple', trim: 'green', head: 'cream', special: 'orange' }), show: 'hollow' },
  { ...bp('bob', 'Bob', 0, 'plastic', 'groovy', 'bob', 'bells', 'arms', 'none', { body: 'orange', trim: 'yellow', head: 'orange', bottom: 'orange', sides: 'orange' }), show: 'rink' },
  { ...bp('jeffry', 'Jeffry', 0, 'plastic', 'groovy', 'jeffry', 'bells', 'arms', 'none', { body: 'lime', trim: 'yellow', head: 'lime', bottom: 'lime', sides: 'lime' }), show: 'rink' },
  { ...bp('bobby', 'Bobby', 0, 'plastic', 'groovy', 'bobby', 'bells', 'arms', 'none', { body: 'cream', trim: 'orange', head: 'cream', bottom: 'cream', sides: 'cream' }), show: 'rink' },
  { ...bp('van', 'The gang\'s van', 0, 'tin', 'van', 'none', 'wheels', 'none', 'key', { body: 'orange', trim: 'lime', bottom: 'black' }), show: 'rink' },
  { ...bp('phantom', 'The Phantom', 0, 'plastic', 'sheet', 'hood', 'skates', 'none', 'none', { body: 'lime', trim: 'cream', head: 'lime', bottom: 'cream' }), show: 'rink' },
);

const HAIRB = shiny('#7d421d', { roughness: .7 }), CAPG = shiny('#46594c', { roughness: .7 }), BEARD = shiny('#c9c6c0', { roughness: .95 }), SKIN2 = shiny('#f4cfa2', { roughness: .7 }), ROPE = shiny('#cfa766', { roughness: .9 }), CRUST = shiny('#c98a45', { roughness: .8 }), HAM = shiny('#ef8f8a', { roughness: .6 }), LEAFY = shiny('#6fb74a', { roughness: .8 });
const DOME = new THREE.MeshStandardMaterial({ color: '#dff3ff', transparent: true, opacity: .3, roughness: .04, envMapIntensity: 1 }), MIRROR = new THREE.MeshStandardMaterial({ map: tex(416, 288, (x, w, h) => { for (let i = 0; i < 26; i++) for (let j = 0; j < 18; j++) { x.fillStyle = pick(['#ffffff', '#e8edf5', '#c4ccd8', '#8f9aab', '#f6e6c8', '#d9e8f6', '#5f6878', '#ffffff']); x.fillRect(i * 16, j * 16, 15, 15); } }), metalness: .55, roughness: .16, flatShading: true });
const turnedG = (key, pts, from, len) => cached('turn' + key, () => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), 26, from, len));
Object.assign(BODIES, {
  vest(g, add) { // the Ranger's shirt, vest, belt and star
    add(g, latheG([[0, 0], [.22, 0], [.24, .06], [.23, .3], [.26, .6], [.21, .75], [.08, .82], [0, .83]]), 'body'); add(g, turnedG('vest', [[.247, .16], [.25, .3], [.28, .6], [.235, .755], [.15, .8]], .5, Math.PI * 2 - 1), HAIRB); add(g, cylG(.25, .25, .07), DARK, 0, .1, 0); add(g, rboxG(.1, .08, .03, .01), GOLD, 0, .1, .245);
    add(g, extrudeG('badge', starShape(.085), .02, .006), GOLD, .15, .5, .265, 0, .5); for (const y of [.28, .42, .56]) add(g, ballG(.017, 8), WHITE, 0, y, .247);
    return { top: .8, w: .26, d: .26, sideY: .66, foot: [.13, 0] };
  },
  jacket(g, add) { // Zoomy Zak's jacket
    add(g, latheG([[0, 0], [.23, 0], [.245, .05], [.23, .3], [.26, .6], [.2, .75], [.08, .81], [0, .82]]), 'body'); add(g, cylG(.246, .246, .07), HAIRB, 0, .16, 0); add(g, rboxG(.09, .08, .03, .01), GOLD, 0, .16, .24); add(g, boxG(.022, .5, .02), DARK, 0, .46, .243, -.05); add(g, rboxG(.12, .13, .03, .012), HAIRB, .13, .47, .222, 0, .5);
    for (const s of [-1, 1]) add(g, rboxG(.13, .06, .03, .01), 'body', s * .07, .735, .19, -.5, 0, s * .6);
    return { top: .8, w: .26, d: .26, sideY: .66, foot: [.13, 0] };
  },
  coat(g, add) { // Crazy Carole's inventor coat
    add(g, latheG([[0, 0], [.37, 0], [.38, .04], [.28, .32], [.2, .6], [.19, .74], [.08, .84], [0, .85]]), 'body'); for (const s of [-1, 1]) add(g, rboxG(.09, .26, .025, .01), 'trim', s * .065, .69, .185, -.1, 0, s * .42);
    for (const [y, z] of [[.5, .235], [.36, .275], [.22, .32]]) add(g, ballG(.03, 10), WHITE, 0, y, z).scale.z = .5; add(g, rboxG(.15, .13, .03, .012), 'trim', -.18, .27, .235, -.2, -.6); add(g, cylG(.014, .014, .14, 8), BILL, -.2, .38, .21, 0, 0, .15);
    return { top: .82, w: .21, d: .24, sideY: .68, foot: [.15, 0], backY: .55 };
  },
  belly(g, add) { // a big round tummy with suspenders, for Hangry Harold and Old Pete
    add(g, ballG(.45, 28), 'body', 0, .46, 0).scale.set(1, .98, .9); add(g, cached('pants', () => new THREE.SphereGeometry(.458, 28, 10, 0, Math.PI * 2, Math.PI * .64, Math.PI * .36)), DARK, 0, .46, 0).scale.set(1, .98, .9);
    for (const s of [-1, 1]) { add(g, torusG(.418, .024), 'trim', s * .175, .47, 0, 0, Math.PI / 2).scale.set(.9, 1, 1); add(g, ballG(.03, 10), GOLD, s * .175, .27, .36); } for (const y of [.42, .58]) add(g, ballG(.024, 8), EYE, 0, y, .405).scale.z = .5;
    return { top: .84, w: .41, d: .4, sideY: .6, foot: [.18, 0] };
  },
  sheet(g, add) { // a ghost, or a phantom
    add(g, latheG([[0, .05], [.4, .03], [.39, .1], [.33, .36], [.3, .6], [.24, .84], [.12, .95], [0, .97]]), 'body'); for (let i = 0; i < 11; i++) { const a = i / 11 * Math.PI * 2; add(g, coneG(.115, .2, 10), 'body', Math.sin(a) * .315, -.02, Math.cos(a) * .315, Math.PI); }
    for (const s of [-1, 1]) { add(g, ballG(.16, 16), 'body', s * .4, .64, .06, 0, 0, s * .75).scale.set(1.35, .5, .6); add(g, capG(.014, .42), 'trim', s * .15, .42, .285, -.13, 0, s * .05); }
    return { top: .93, w: .32, d: .32, sideY: .62, foot: [.18, 0] };
  },
  pony(g, add) { // Biscuit
    add(g, ballG(.29, 26), 'body', 0, .52, 0).scale.set(.8, .84, 1.55); for (const s of [-1, 1]) for (const z of [-1, 1]) { add(g, cylG(.06, .05, .46, 12), 'body', s * .13, .23, z * .3); add(g, cylG(.056, .062, .07, 12), DARK, s * .13, .035, z * .3); }
    add(g, capG(.11, .28), 'body', 0, .8, .44, .55); add(g, ballG(.13, 18), 'body', 0, 1.02, .62, .55).scale.set(.85, .85, 1.55); for (const s of [-1, 1]) { add(g, coneG(.04, .13, 10), 'body', s * .07, 1.18, .5); add(g, ballG(.018, 8), WHITE, s * .06, .95, .8); } eyes(g, add, .1, 1.07, .64, .028);
    for (let i = 0; i < 6; i++) add(g, ballG(.08, 12), 'trim', 0, 1.14 - i * .08, .45 - i * .045, .5).scale.set(.45, 1, .9); for (let i = 0; i < 4; i++) add(g, ballG(.075 - i * .008, 10), 'body', 0, .56 - i * .09, -.47 - i * .04).scale.set(.8, 1.15, .8);
    add(g, ballG(.25, 20), HAIRB, 0, .59, -.02).scale.set(.96, .8, .9); add(g, rboxG(.3, .09, .09, .04), HAIRB, 0, .8, -.2); add(g, cylG(.022, .022, .1, 8), GOLD, 0, .83, .13); add(g, torusG(.115, .011), GOLD, 0, 1, .7, -.6);
    return { top: 1.12, hz: .5, w: .25, d: .5, sideY: .5, foot: [.2, .34], backY: .55 };
  },
  groovy(g, add) { // what Bob, Jeffry and Bobby wear
    add(g, latheG([[0, 0], [.2, 0], [.215, .05], [.21, .3], [.27, .58], [.23, .73], [.09, .8], [0, .81]]), 'body'); for (const s of [-1, 1]) { add(g, extrudeG('collar' + s, q => { q.moveTo(0, 0); q.lineTo(s * .2, .03); q.lineTo(s * .13, -.17); }, .02, .006), 'trim', s * .015, .74, .19, -.28); } add(g, cylG(.222, .222, .055), 'trim', 0, .08, 0); add(g, cylG(.05, .05, .03, 18), GOLD, 0, .08, .215, Math.PI / 2);
    return { top: .79, w: .26, d: .25, sideY: .65, foot: [.12, 0] };
  },
  van(g, add) { // the gang's van, with the big green wave down the side
    add(g, extrudeG('vanbody', s => { s.moveTo(-.76, 0); s.lineTo(-.78, .5); s.quadraticCurveTo(-.78, .68, -.6, .69); s.lineTo(.3, .69); s.quadraticCurveTo(.46, .69, .55, .54); s.lineTo(.74, .3); s.quadraticCurveTo(.82, .22, .81, .1); s.lineTo(.8, 0); }, .7, .035), 'body', 0, .07, 0, 0, -Math.PI / 2);
    const wave = (k, y, h, m) => { for (const s of [-1, 1]) add(g, extrudeG('vwave' + k, q => { q.moveTo(-.77, y); q.quadraticCurveTo(-.35, y + .17, .05, y + .02); q.quadraticCurveTo(.4, y - .1, .77, y); q.lineTo(.77, y - h * .5); q.quadraticCurveTo(.4, y - .1 - h, .05, y + .02 - h); q.quadraticCurveTo(-.35, y + .17 - h, -.77, y - h); }, .012, .002), m, s * .392, .07, 0, 0, -Math.PI / 2); }; wave(1, .27, .12, 'trim'); wave(2, .15, .045, WHITE);
    for (const s of [-1, 1]) { for (const [z, l] of [[-.48, .32], [-.08, .32]]) add(g, rboxG(.02, .22, l, .05), GLASS, s * .385, .57, z); add(g, extrudeG('vwin', q => { q.moveTo(.17, 0); q.lineTo(.17, .22); q.lineTo(.36, .22); q.quadraticCurveTo(.42, .2, .52, 0); }, .02, .004), GLASS, s * .385, .46, 0, 0, -Math.PI / 2); add(g, cylG(.075, .075, .05, 18), GLOW, s * .24, .28, .81, Math.PI / 2); add(g, ballG(.045, 10), MOUTH, s * .28, .3, -.8); }
    add(g, rboxG(.6, .26, .02, .05), GLASS, 0, .53, .68, -.86); add(g, rboxG(.8, .08, .08, .03), WHITE, 0, .1, .84); add(g, rboxG(.8, .08, .08, .03), WHITE, 0, .1, -.8); add(g, rboxG(.5, .22, .02, .05), GLASS, 0, .58, -.812);
    return { top: .8, w: .39, d: .8, sideY: .35, foot: [.35, .46], backY: .42 };
  },
});
// Cartoon eyes: big whites with little black dots, looking a bit to one side
const toon = (g, add, x, y, z, r = .062) => { for (const s of [-1, 1]) { add(g, ballG(r, 14), WHITE, s * x, y, z).scale.set(.85, 1.15, .5); add(g, ballG(r * .42, 10), EYE, s * x + r * .2, y - r * .1, z + r * .42); } };
const grin = (g, add, y, z, r = .08) => add(g, torusG(r, .014, Math.PI, 14), EYE, 0, y, z, .12, 0, Math.PI);
Object.assign(HEADS, {
  ranger(g, add) {
    add(g, ballG(.27, 26), SKIN2, 0, .27, 0); eyes(g, add, .1, .31, .235, .034); add(g, ballG(.045, 12), PINK, 0, .25, .27); grin(g, add, .19, .25, .06); add(g, cylG(.52, .5, .035, 34), 'head', 0, .43, 0).scale.z = .82; add(g, latheG([[.265, 0], [.27, .06], [.25, .3], [.2, .35], [.06, .31], [0, .305]]), 'head', 0, .44, 0); add(g, cylG(.274, .274, .06, 28), DARK, 0, .48, 0);
    add(g, torusG(.17, .05), 'trim', 0, .02, .01, Math.PI / 2); add(g, extrudeG('kerch', s => { s.moveTo(-.16, .05); s.lineTo(.16, .05); s.lineTo(0, -.17); }, .02, .006), 'trim', 0, -.02, .215, -.2); return .8;
  },
  kate(g, add) {
    add(g, ballG(.27, 26), SKIN2, 0, .27, 0); add(g, cached('hair', () => new THREE.SphereGeometry(.348, 26, 14, 0, Math.PI * 2, 0, 1.45)), 'head', 0, .27, -.05, -.42).scale.setScalar(.92); for (const s of [-1, 1]) { add(g, ballG(.14, 16), 'head', s * .3, .1, -.06); add(g, ballG(.12, 16), 'head', s * .29, .27, -.08); add(g, ballG(.04, 10), PINK, s * .16, .2, .2).scale.z = .4; } add(g, ballG(.17, 16), 'head', 0, .1, -.22);
    add(g, extrudeG('bow', s => { s.moveTo(0, .03); s.lineTo(.17, .1); s.lineTo(.17, -.1); s.lineTo(0, -.03); s.lineTo(-.17, -.1); s.lineTo(-.17, .1); }, .04), WHITE, 0, .6, .1, -.4); eyes(g, add, .1, .3, .24, .036); add(g, torusG(.055, .016, Math.PI, 12), MOUTH, 0, .2, .255, .1, 0, Math.PI); return .68;
  },
  pete(g, add) {
    add(g, ballG(.27, 26), SKIN2, 0, .27, 0); add(g, ballG(.24, 22), BEARD, 0, .06, .1).scale.set(1, 1.15, .75); for (const s of [-1, 1]) add(g, ballG(.09, 12), BEARD, s * .08, .19, .245, 0, 0, -s * .4).scale.set(1.35, .55, .7); add(g, ballG(.055, 12), PINK, 0, .27, .28); eyes(g, add, .1, .35, .225, .032);
    add(g, cylG(.45, .43, .03, 30), 'head', 0, .44, 0, .06, 0, .05).scale.z = .85; add(g, cached('dome', () => new THREE.SphereGeometry(.27, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2)), 'head', 0, .44, -.01, .06, 0, .05).scale.y = .95; return .72;
  },
  zak(g, add) {
    add(g, ballG(.27, 26), SKIN2, 0, .27, 0); toon(g, add, .085, .31, .225); add(g, ballG(.052, 12), SKIN2, 0, .24, .285); grin(g, add, .17, .245, .07); add(g, cached('dome', () => new THREE.SphereGeometry(.27, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2)), 'head', 0, .37, -.01, -.06).scale.set(1.08, .85, 1.08); add(g, cylG(.2, .2, .03, 26), 'head', 0, .395, .24, .12).scale.z = 1.25; add(g, ballG(.03, 8), 'head', 0, .6, -.02);
    add(g, torusG(.18, .055), 'trim', 0, .02, 0, Math.PI / 2); add(g, extrudeG('zscarf', s => { s.moveTo(0, .06); s.quadraticCurveTo(-.25, .13, -.48, .05); s.quadraticCurveTo(-.55, .04, -.6, .08); s.lineTo(-.56, -.06); s.quadraticCurveTo(-.25, .02, 0, -.06); }, .05, .012), 'trim', -.08, .04, -.12, 0, -.95); return .62;
  },
  carole(g, add) {
    add(g, ballG(.26, 26), SKIN2, 0, .26, 0); toon(g, add, .085, .27, .215); add(g, ballG(.048, 12), SKIN2, 0, .2, .275); grin(g, add, .14, .235, .07); for (const [x, y, z, r] of [[-.2, .5, -.04, .16], [.18, .52, -.04, .16], [0, .56, .02, .17], [0, .44, -.22, .19], [-.29, .33, -.14, .15], [.29, .33, -.14, .15], [-.2, .17, -.22, .13], [.2, .17, -.22, .13]]) add(g, ballG(r, 16), 'head', x, y, z);
    add(g, torusG(.262, .022), DARK, 0, .39, .005, Math.PI / 2 - .12); for (const s of [-1, 1]) { add(g, cylG(.075, .075, .05, 20), WHITE, s * .085, .42, .245, Math.PI / 2 - .3); add(g, cylG(.05, .05, .055, 18), BILL, s * .085, .42, .247, Math.PI / 2 - .3); } return .74;
  },
  harold(g, add) {
    add(g, ballG(.29, 26), SKIN2, 0, .27, 0).scale.set(1.08, .95, 1); toon(g, add, .09, .31, .24); add(g, ballG(.06, 12), SKIN2, 0, .23, .3); grin(g, add, .16, .265, .08); add(g, cylG(.38, .37, .035, 30), 'head', 0, .44, 0); add(g, cached('dome', () => new THREE.SphereGeometry(.27, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2)), 'head', 0, .45, 0).scale.y = .72; add(g, cylG(.266, .272, .05, 28), 'trim', 0, .48, 0);
    for (const s of [-1, 1]) add(g, coneG(.085, .16, 14), LEAFY, s * .085, -.03, .27, 0, 0, s * Math.PI / 2); add(g, ballG(.04, 10), LEAFY, 0, -.03, .275); return .64;
  },
  ghost(g, add) {
    add(g, latheG([[0, .72], [.12, .69], [.24, .56], [.3, .36], [.32, .1], [.27, -.04], [0, -.06]].reverse()), 'head'); for (const s of [-1, 1]) { add(g, ballG(.075, 16), EYE, s * .11, .42, .235).scale.set(.75, 1.2, .5); add(g, ballG(.12, 14), 'head', s * .36, .3, .08, 0, 0, s * .9).scale.set(1.3, .6, .6); } add(g, ballG(.08, 16), EYE, 0, .2, .3).scale.set(.8, 1.1, .4); return .72;
  },
  bob(g, add) {
    add(g, ballG(.28, 26), 'head', 0, .28, 0); eyes(g, add, .1, .27, .25, .034); grin(g, add, .2, .25, .075); add(g, cached('hair', () => new THREE.SphereGeometry(.348, 26, 14, 0, Math.PI * 2, 0, 1.45)), HAIRB, 0, .31, -.03, -.3).scale.set(.98, 1.05, .98); for (const s of [-1, 1]) add(g, ballG(.13, 14), HAIRB, s * .28, .22, -.02).scale.set(.7, 1.5, 1.1); for (const x of [-.14, 0, .14]) add(g, ballG(.09, 12), HAIRB, x, .5 - Math.abs(x) * .3, .22).scale.set(1, .75, .7); return .7;
  },
  jeffry(g, add) {
    add(g, ballG(.28, 26), 'head', 0, .28, 0); eyes(g, add, .1, .3, .25, .034); grin(g, add, .21, .25, .075); add(g, cached('dome', () => new THREE.SphereGeometry(.27, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2)), CAPG, 0, .38, -.01, -.05).scale.set(1.1, .8, 1.1); add(g, cylG(.2, .2, .03, 24), CAPG, .05, .4, .25, .12, .2).scale.z = 1.2; add(g, ballG(.03, 8), CAPG, 0, .6, -.02); return .62;
  },
  bobby(g, add) {
    add(g, ballG(.28, 26), 'head', 0, .28, 0); eyes(g, add, .1, .31, .245, .036); add(g, ballG(.035, 10), EYE, 0, .17, .265).scale.set(1.2, 1, .5); add(g, torusG(.18, .055), 'trim', 0, .01, .01, Math.PI / 2); add(g, rboxG(.1, .34, .05, .02), 'trim', .12, -.14, .24, -.15, 0, .35); return .57;
  },
  hood(g, add) {
    add(g, latheG([[0, .7], [.08, .68], [.24, .55], [.31, .34], [.31, .1], [.24, -.04], [0, -.06]].reverse()), 'head'); add(g, ballG(.2, 22), DARK, 0, .32, .17).scale.set(.95, 1.25, .8); return .7;
  },
});
const JUMPERS = { bells: 'legs' };
// The extra pieces that buildToy adds for the newer parts
function newBottom(kind, g, add, fw, mov) {
  if (kind === 'bells') for (const s of [-1, 1]) { const l = new THREE.Group(); l.position.set(s * Math.max(.14, fw * .95), .5, 0); g.add(l); mov.legs.push(l); add(l, latheG([[0, 0], [.1, 0], [.1, -.2], [.17, -.42], [.17, -.44], [0, -.44]].reverse()), 'bottom'); add(l, ballG(.12, 16), 'trim', 0, -.45, .07).scale.set(.95, .5, 1.5); }
  if (kind === 'skates') for (const s of [-1, 1]) { const l = new THREE.Group(); l.position.set(s * Math.max(.15, fw * .95), .56, 0); g.add(l); mov.legs.push(l); add(l, cylG(.075, .075, .3, 14), WHITE, 0, -.14, 0); add(l, cylG(.1, .11, .2, 16), 'bottom', 0, -.29, -.01); add(l, ballG(.115, 16), 'bottom', 0, -.37, .06).scale.set(.95, .62, 1.6); add(l, boxG(.16, .03, .34), CHROME, 0, -.44, .04); for (const z of [-.08, .16]) for (const x of [-.085, .085]) add(l, cylG(.05, .05, .045, 14), MOUTH, x, -.49, z, 0, 0, Math.PI / 2); }
}
function newSpecial(k, part, add, C, D, u) { // u: up, topY, topZ, headY, back, mov
  const F = (g, x, y, z, s, ry = 0, m = C.special ? 'special' : PINK) => { const f = new THREE.Group(); f.position.set(x, y, z); f.rotation.y = ry; f.scale.setScalar(s); g.add(f); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; add(f, ballG(.05, 10), m, Math.cos(a) * .072, Math.sin(a) * .072, 0).scale.z = .4; } add(f, ballG(.042, 10), GOLD, 0, 0, .02).scale.z = .6; };
  if (k === 'helmet') { const top = u.topY > u.headY + .1, h = top ? u.topY - u.headY : .3, r = Math.max(.4, h * .62 + .06), g = part('special', u.headY + h * .5, u.topZ); add(g, ballG(r, 28), DOME).castShadow = false; const cy = -Math.min(r * .86, h * .5 + .02), cr = Math.sqrt(r * r - cy * cy); add(g, torusG(Math.round(cr * 50) / 50, .045), C.special ? 'special' : MOUTH, 0, cy, 0, Math.PI / 2); add(g, cylG(.012, .012, .16, 8), CHROME, r * .5, r * .95, 0, 0, 0, -.3); add(g, ballG(.04, 10), MOUTH, r * .5 + .03, r * .95 + .09, 0); }
  if (k === 'flowers') { const g = part('special', u.up + D.top * .5, D.d + .03 + (D.hz || 0) * .3); F(g, 0, .03, .03, 1.25); F(g, -.17, -.12, .0, .95, -.3, WHITE); F(g, .17, -.1, .0, .95, .3); F(g, .15, u.topY - u.up - D.top * .5 - .1, u.topZ - D.d + .1, 1.05); }
  if (k === 'disco') { const g = part('special', u.topY - .03, u.topZ); add(g, cylG(.014, .014, .2, 8), CHROME, 0, .09, 0); const p = new THREE.Group(); p.position.y = .33; g.add(p); u.mov.prop = p; add(p, cached('disco', () => new THREE.SphereGeometry(.18, 26, 18)), MIRROR); add(p, torusG(.182, .012), C.special ? 'special' : GOLD, 0, 0, 0, Math.PI / 2); }
  if (k === 'lasso') { const g = part('special', u.topY + .08, u.topZ), m = C.special ? 'special' : ROPE, p = new THREE.Group(); g.add(p); u.mov.prop = p; add(p, torusG(.34, .02), m, 0, .1, 0, Math.PI / 2 + .22); add(p, cylG(.018, .018, .3, 8), m, .17, .1, 0, 0, 0, Math.PI / 2 + .1); add(g, cylG(.02, .02, .14, 8), m, 0, .03, 0); }
  if (k === 'grabber') { const g = part('special', u.back, -D.d), m = C.special ? 'special' : CHROME; add(g, rboxG(.34, .4, .2, .05), m, 0, .02, -.12); add(g, cylG(.09, .09, .3, 18), DOME, 0, .06, -.26); add(g, ballG(.06, 12), WHITE, 0, .08, -.26); for (const y of [-.1, .22]) add(g, cylG(.1, .1, .04, 18), DARK, 0, y, -.26); add(g, torusG(.24, .035, Math.PI * .95, 20), DARK, .2, .06, .06, 0, Math.PI / 2 - .5, .1); add(g, coneG(.12, .2, 18), BILL, .33, -.06, .3, -Math.PI / 2 - .3); }
  if (k === 'sandwich') { const g = part('special', u.up + D.sideY * .72, D.d + .13), q = new THREE.Group(); q.rotation.set(.5, .2, .12); g.add(q); for (const [y, m, w] of [[-.075, CRUST, .34], [-.035, LEAFY, .37], [0, HAM, .35], [.035, GOLD, .36], [.075, CRUST, .34]]) add(q, rboxG(w, .045, w * .72, .02), C.special && m === CRUST ? 'special' : m, 0, y, 0); add(q, cylG(.006, .006, .2, 6), DARK, 0, .16, 0); add(q, ballG(.03, 10), LEAFY, 0, .24, 0); }
}
Object.assign(NAME_A, { vest: 'Rowdy', pony: 'Giddy', jacket: 'Zippy', coat: 'Doctor', belly: 'Big', sheet: 'Boo', groovy: 'Groovy', van: 'Vroomy' });
Object.assign(NAME_B, { ranger: ['Ranger', 'Cowpoke'], kate: ['Kate', 'Katie'], pete: ['Pete', 'Old-Timer'], zak: ['Zak', 'Zoomer'], carole: ['Carole', 'Curly'], harold: ['Harold', 'Snacker'], ghost: ['Ghost', 'Spook'], bob: ['Bob', 'Bobster'], jeffry: ['Jeffry', 'Cappy'], bobby: ['Bobby', 'Scarfy'], hood: ['Phantom', 'Shadow'] });
Object.assign(NAME_C, { skates: [' on Skates', ' Skater'], bells: [' Groover', ' Boogie'] });
