// Hit shows. When a show gets popular, everyone wants toys from it. All of them are Zak's own cartoons.
const SHOWS = {
  west: {
    dec: 1950, name: 'Call of the Wild West', short: 'the Wild West show', about: 'It\'s a cowboy show, with the Ranger, Kate Callahan, Old Pete, and Biscuit the horse.', hat: 'cowhat', sign: ['CALL OF THE', 'WILD WEST'],
    stars: { ranger: 'the Ranger', kate: 'Kate Callahan', pete: 'Old Pete', biscuit: 'Biscuit the horse' }, bad: { ranger: 'The Stranger', kate: 'Cake Callahan', pete: 'Old Feet', biscuit: 'Biscuit the Goat' },
    lines: ['Do you have the toy from the show?', 'I want to be a cowboy!', 'Did you see the show last night? The Ranger saved the creek!'], play: ['I\'m the Ranger! Giddyup!', 'Yee-haw!', 'Clip clop, clip clop! I\'m Biscuit!', 'This town needs a hero!'], love: ['It\'s just like on TV! Yee-haw!', 'Wait till my friends see this!'],
  },
  hollow: {
    dec: 1960, name: 'The Haunting of Hollow Hill House', short: 'the Hollow Hill House show', about: 'It\'s a spooky mystery cartoon, with Zoomy Zak, Crazy Carole, and Hangry Harold.', hat: 'zakcap', sign: ['THE HAUNTING OF', 'HOLLOW HILL HOUSE'],
    stars: { zak: 'Zoomy Zak', carole: 'Crazy Carole', harold: 'Hangry Harold', popghost: 'the ghost' }, bad: { zak: 'Zoomy Zonk', carole: 'Lazy Carole', harold: 'Hungry Gerald', popghost: 'Pop-up Toast' },
    lines: ['Do you have the toy from the show?', 'I hid under my blanket for the whole show!', 'Who do you think the ghost really is?'], play: ['I\'m Zoomy Zak! ZOOM!', 'I\'m Crazy Carole! I built a Ghost Grabber!', 'I\'m Hangry Harold! Where\'s my sandwich?', 'Wooooo! I\'m the ghost!'], love: ['It\'s just like on TV!', 'Now I can solve mysteries at home!'],
  },
  rink: {
    dec: 1970, name: 'The Phantom of the Moonlight Roller Rink', short: 'the roller rink show', about: 'It\'s a groovy mystery cartoon, with Bob, Jeffry, and Bobby in their orange van.', hat: 'jcap', sign: ['THE PHANTOM OF THE', 'MOONLIGHT ROLLER RINK'],
    stars: { bob: 'Bob', jeffry: 'Jeffry', bobby: 'Bobby', van: 'the van', phantom: 'the Phantom' }, bad: { bob: 'Blob', jeffry: 'Jeff (the good one)', bobby: 'Bobbo', van: 'The Gang\'s Fan', phantom: 'The Fathom' },
    lines: ['Do you have the toy from the show?', 'The Phantom did a perfect spin!', 'I want to ride in that van!'], play: ['I\'m Bob! Let\'s split up, gang!', 'I\'m Bobby! Why do we ALWAYS split up?', 'I\'m the Phantom! Watch me skate!', 'Groovy!'], love: ['Groovy! It\'s just like on TV!', 'Now the whole gang is together!'],
  },
};
const showOf = dec => Object.keys(SHOWS).find(k => SHOWS[k].dec === dec), showNow = () => S.show ? SHOWS[S.show.id] : null;
const starSpec = (id, k) => { const b = BLUEPRINTS.find(b => b.id === k); return b && b.spec; };
// Is this toy from the show? Any toy with one of its characters counts, even an invention.
const fromShow = (spec, id) => PARTS.head[spec.head][2] === id && spec.head !== 'none' || PARTS.body[spec.body][2] === id && ['pony', 'van', 'sheet'].includes(spec.body);
const isStar = (spec, k) => { const s = starSpec(0, k); return !!s && (s.head !== 'none' ? spec.head === s.head : spec.body === s.body); };

function showMorning(N) { // is there a new show on TV?
  const id = showOf(S.dec); S.showAt ??= S.day + (S.day < 4 ? 3 : 0);
  if (S.show && S.day > S.show.end) { const q = SHOWS[S.show.id]; N.push(['tv', `${q.name} is over for now.`, 'Kids are calming down about it. It will come back with new episodes later.']); S.show = null; S.showAt = S.day + 11; }
  if (S.showNext && S.day >= S.showNext.start) { S.show = { id: S.showNext.id, start: S.day, end: S.day + 12 }; S.showNext = null; const q = SHOWS[S.show.id]; N.push(['tv', `${q.name} is a HIT!`, 'Every kid in town is talking about it. They all want toys from the show!']); }
  if (!S.show && !S.showNext && id && S.day >= S.showAt) { const q = SHOWS[id], first = !S.seen.includes(id); S.showNext = { id, start: S.day + 1 }; if (first) S.seen.push(id); N.push(['tv', first ? `A new show starts tomorrow: ${q.name}!` : `${q.name} is coming back with new episodes tomorrow!`, first ? `${q.about} You got blueprints for everyone in it, so make some toys today!` : 'Kids will want those toys again, so make some today.']); }
  if (S.show && S.jeff && S.jeff.open && S.day === S.show.start + 2) { const J = S.jeff, q = SHOWS[S.show.id], k = pick(Object.keys(q.stars).filter(k => !J.copies.some(c => c.star === k))) || Object.keys(q.stars)[0], b = BLUEPRINTS.find(b => b.id === k), c = copyOf({ key: toyKey(b.spec), name: b.name, spec: b.spec }); c.name = q.bad[k]; c.star = k; J.copies.push(c); while (J.copies.length > 5) J.copies.shift(); N.push(['jeff', 'Jeff is selling toys from the show!', `He got the name wrong, though. He calls it "${c.name}."${k === 'jeffry' ? ' He says that one is named after HIM.' : ''}`]); }
}
// What fans think of a toy from their favorite show
function showTaste(c, toy, o) {
  const q = showNow(); if (!q) return; const T = c.taste, id = S.show.id;
  if (fromShow(toy.spec, id)) { const star = T.star && isStar(toy.spec, T.star); o.add += T.fan ? star ? 1.5 : 1 : .4; o.mult *= T.fan ? 1.4 : 1.15; const who = Object.keys(q.stars).find(k => isStar(toy.spec, k)); o.love = who && Math.random() < .65 ? pick([`It's ${q.stars[who]}! I LOVE ${q.stars[who]}!`, `${Cap(q.stars[who])}! That's my favorite!`]) : pick(q.love); }
  else if (T.fan) { o.add -= .22; if (Math.random() < .5) o.bad = 'That\'s not from the show.'; }
}
function showWish(c) { const q = showNow(); if (!q || Math.random() > (c.p.kid ? .5 : .2)) return false; const T = c.taste, k = pick(Object.keys(q.stars)); T.fan = true; T.star = k; T.budget = Math.max(T.budget, c.p.kid ? 300 : 700); T.lines.unshift(c.p.kid ? pick([...q.lines, `Do you have ${q.stars[k]}?`]) : pick(['My kids won\'t stop talking about that show.', `Do you have ${q.stars[k]}? It's for my kid.`])); T.lines.splice(1, 0, `I want ${q.stars[k]}!`); return true; }

// Fans run around pretending to be somebody from the show
function startFan(c) { c.st = 'fan'; c.t = 7.5; c.fa = Math.random() * 6.28; c.fr = false; c.fup = !!S.up; const [x, z] = fanSpot(c); go(c, x, z, c.fup ? 1 : 0); }
const fanSpot = c => c.fup ? [-3.1 + Math.cos(c.fa) * 1.02, 4.75 + Math.sin(c.fa) * .95] : [Math.cos(c.fa) * 1.4, 4.9 + Math.sin(c.fa) * 1.35];
function fanStep(c, dt) { // returns true while running
  if (!c.fr) { if (!step(c, dt)) return true; c.fr = true; c.t = 6; c.p.mood('love'); say(c, pick(showNow() ? showNow().play : ['Wheee!']), 3); }
  c.fa += dt * 2.1; const [x, z] = fanSpot(c), bad = navCellBlocked(x, z, c.fup ? 1 : 0); if (!bad) { c.face = Math.atan2(x - c.x, z - c.z); c.x = lerp(c.x, x, .5); c.z = lerp(c.z, z, .5); } if (c.t < 3 && !c.said2) { c.said2 = true; say(c, pick(showNow() ? showNow().play : ['Wheee!']), 2.6); }
  if (c.t <= 0) { c.p.mood('fine'); c.st = 'think'; c.t = .3; c.said2 = false; } return !bad;
}

// ---------- on the screen ----------
// Everything is drawn on a picture 320 wide and 240 tall. t is seconds. Each show has four little scenes.
const SCENE = 6.5;
const CAPS = {
  west: ['', 'Giddyup, Biscuit! The creek has run dry!', 'The well is empty, Kate! Send for the Ranger!', 'Heave ho! Here comes the water!'],
  hollow: ['', 'There\'s a ghost in Hollow Hill House! RUN!', 'Ghosts don\'t eat sandwiches!', 'The ghost was the caretaker all along!'],
  rink: ['', 'Groovy night for a drive, gang!', 'Did that phantom just do a perfect spin?', 'It was Mr. Fizz! Skate night is saved!'],
};
function drawShow(x, w, h, id, t, caps) {
  x.save(); x.scale(w / 320, h / 240); x.imageSmoothingEnabled = true; const n = Math.floor(t / SCENE) % 4, u = t % SCENE, k = u / SCENE, T = Math.floor(t * 12) / 12;
  const rect = (c, a, b, d, e) => { x.fillStyle = c; x.fillRect(a, b, d, e); }, disc = (c, a, b, r) => { x.fillStyle = c; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }, poly = (c, p) => { x.fillStyle = c; x.beginPath(); p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.fill(); };
  // a character: feet at (a, b), s tall in pixels
  const who = (c, a, b, s, o = {}) => { const i = artOf(c); if (!i.complete || !i.naturalWidth) return; const g = s / i.vh; x.save(); x.translate(a, b); if (o.tilt) x.rotate(o.tilt); x.scale(o.flip ? -g : g, g); if (o.strings) { x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 1 / g; for (const q of [-55, 0, 55]) { x.beginPath(); x.moveTo(q, -i.vh * .7); x.lineTo(q * .5, -900); x.stroke(); } } x.drawImage(i, -i.vw / 2, -i.vh * .97, i.vw, i.vh); x.restore(); };
  const words = (s, a, b, size, font, c, line) => { x.textAlign = 'center'; x.textBaseline = 'middle'; let z = size; const bold = font.startsWith('bold ') ? 'bold ' : '', fam = font.slice(bold.length); do { x.font = bold + z + 'px ' + fam; z -= 1; } while (x.measureText(s).width > 296 && z > 8); if (line) { x.strokeStyle = line; x.lineWidth = 5; x.lineJoin = 'round'; x.strokeText(s, a, b); } x.fillStyle = c; x.fillText(s, a, b); };
  const hop = (r, m) => Math.abs(Math.sin(T * r)) * m;
  if (id === 'west') {
    rect(n === 2 ? '#a9a9a9' : '#bcbcbc', 0, 0, 320, 240); if (n !== 2) { disc('#e9e9e9', 240, 60, 24); const sx = n === 1 ? -(u * 14) : 0; for (const [a, q, e] of [[20, 78, 70], [150, 96, 100], [300, 84, 80], [420, 96, 90]]) poly('#8a8a8a', [[a + sx, 160], [a + sx + 12, q], [a + sx + e - 14, q], [a + sx + e, 160]]); } rect('#777', 0, 156, 320, 84);
    const cactus = (a, b, s) => { x.strokeStyle = '#4c4c4c'; x.lineWidth = 11 * s; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(a, b); x.lineTo(a, b - 58 * s); x.moveTo(a, b - 24 * s); x.lineTo(a - 20 * s, b - 24 * s); x.lineTo(a - 20 * s, b - 42 * s); x.moveTo(a, b - 16 * s); x.lineTo(a + 20 * s, b - 16 * s); x.lineTo(a + 20 * s, b - 36 * s); x.stroke(); };
    if (n === 0) { cactus(40, 212, 1); cactus(286, 200, .8); who('biscuit', 90, 226, 82, { strings: 1 }); who('ranger', 206, 230 - hop(3, 5), 116, { strings: 1 }); words('Call of the', 160, 28, 24, 'Georgia, serif', '#fff', '#2b2b2b'); words('WILD WEST', 160, 58, 42, 'bold Georgia, serif', '#fff', '#2b2b2b'); }
    if (n === 1) { for (let i = 0; i < 3; i++) cactus(((i * 170 - u * 105) % 510 + 510) % 510 - 60, 196, .8); const y = 218 - hop(7, 12), a = 60 + k * 170; who('ranger', a + 4, y - 38, 100, { tilt: Math.sin(T * 7) * .06, strings: 1 }); who('biscuit', a, y, 104, { tilt: Math.sin(T * 7 + 1) * .07 }); for (let i = 0; i < 5; i++) disc('rgba(230,230,230,.45)', a - 66 - i * 11 + (T * 30 % 9), 220 - i * 2, 7 - i * .7); }
    if (n === 2) { for (const [a, e, q] of [[-10, 108, 62], [104, 96, 82], [206, 124, 56]]) { rect('#d2d2d2', a, q, e - 5, 110); rect('#5a5a5a', a + 9, q + 12, e - 24, 20); rect('#444', a + e / 2 - 14, 122, 24, 48); } rect('#8c8c8c', 118, 178, 58, 36); rect('#3f3f3f', 118, 172, 58, 8); who('pete', 88, 226 - hop(5, 4), 112, { strings: 1 }); who('kate', 226, 226 - (u > 3 ? hop(5, 4) : 0), 112, { strings: 1, flip: 1 }); }
    if (n === 3) { const go_ = clamp((u - 2.8) / 1.4, 0, 1); poly('#5d5d5d', [[214, 206], [232, 110], [340, 96], [340, 206]]); for (let i = 0; i < 9; i++) disc(i % 2 ? '#8f8f8f' : '#6f6f6f', 226 + (i % 3) * 22 - go_ * (60 + i * 9), 190 - Math.floor(i / 3) * 21 + go_ * go_ * 70, 14); if (go_ > .3) { x.fillStyle = 'rgba(240,240,240,.85)'; x.beginPath(); x.moveTo(340, 160); x.quadraticCurveTo(260, 176, 330 - go_ * 330, 214); x.lineTo(330 - go_ * 330, 240); x.lineTo(340, 240); x.fill(); } who('kate', 42, 224 - hop(6, 5), 100, { strings: 1 }); who('ranger', 112, 224 - hop(6, 5), 110, { strings: 1, tilt: -.12 }); x.strokeStyle = '#f2f2f2'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(136, 178); x.quadraticCurveTo(170, 190 - go_ * 20, 214, 172); x.stroke(); }
    // old black-and-white TV
    for (let i = 0; i < 36; i++) rect(`rgba(${i % 2 ? '255,255,255' : '0,0,0'},.13)`, hash('g' + i + T) * 320, hash('q' + i + T) * 240, 2, 2); x.fillStyle = 'rgba(0,0,0,.1)'; for (let i = 0; i < 240; i += 4) x.fillRect(0, i, 320, 1.4);
  }
  if (id === 'hollow') {
    const bolt = (u % 3.2) < .16; rect(bolt ? '#8fa6a0' : '#2c3440', 0, 0, 320, 240);
    const house = (a, b, s) => { x.save(); x.translate(a, b); x.scale(s, s); rect('#1d1a2b', -58, -70, 116, 70); poly('#141120', [[-68, -68], [0, -116], [68, -68]]); rect('#1d1a2b', 28, -122, 30, 70); poly('#141120', [[22, -120], [43, -156], [64, -120]]); for (const [q, e] of [[-38, -50], [-10, -50], [36, -100], [36, -48]]) rect('#f2ac65', q, e, 14, 20); rect('#704530', -8, -24, 18, 24); x.restore(); };
    if (n === 0) { disc('#f5ead0', 66, 58, 22); poly('#3b4c49', [[0, 240], [0, 190], [110, 150], [210, 148], [320, 200], [320, 240]]); house(160, 156, .74); who('zak', 66, 236 - hop(4, 4), 88); who('carole', 160, 238 - hop(4.4, 4), 86); who('harold', 252, 236 - hop(3.6, 3), 76); words('The Haunting of', 160, 20, 18, SANS, '#7ccb82', '#1a1428'); words('Hollow Hill House', 160, 43, 29, FONT60, '#f08a2c', '#1a1428'); }
    if (n === 1) { rect('#3d4f4b', 0, 0, 320, 178); rect('#533531', 0, 178, 320, 62); for (let i = 0; i < 4; i++) { rect('#2a1f2c', 14 + i * 78, 62, 54, 118); rect(i % 2 ? '#704530' : '#5d3a2a', 18 + i * 78, 66, 46, 114); disc('#f2ac65', 56 + i * 78, 126, 3); } const d = Math.floor(u / 2.2) % 2, q = (u % 2.2) / 2.2, a = d ? 400 - q * 520 : -90 + q * 520, f = d ? -1 : 1; who('zak', a, 226 - hop(11, 13), 104, { flip: d, tilt: f * .12 }); who('carole', a - f * 62, 226 - hop(10, 12), 98, { flip: d }); who('harold', a - f * 118, 226 - hop(9, 10), 86, { flip: d }); who('ghost', a - f * 200, 212 - hop(4, 10), 110); }
    if (n === 2) { rect('#4a3a35', 0, 0, 320, 180); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) rect(['#7ccb82', '#f08a2c', '#f5ead0', '#81787a'][(i * 3 + j) % 4], 14 + i * 50, 18 + j * 36, 9 + (i * 7 + j * 5) % 14, 26); rect('#533531', 0, 178, 320, 62); who('ghost', 232 + Math.sin(T * 1.6) * 14, 206 - hop(2, 12), 128); who('harold', 92, 228 - (u > 2 ? hop(6, 6) : 0), 112); x.save(); x.translate(142, 152); x.rotate(Math.sin(T * 5) * .12); rect('#c98a45', -18, -9, 36, 6); rect('#7ccb82', -20, -3, 40, 4); rect('#e88', -18, 1, 36, 4); rect('#c98a45', -18, 5, 36, 6); x.restore(); }
    if (n === 3) { rect('#3d4f4b', 0, 0, 320, 178); rect('#533531', 0, 178, 320, 62); x.fillStyle = 'rgba(245,234,208,.13)'; x.beginPath(); x.moveTo(160, -20); x.lineTo(84, 226); x.lineTo(236, 226); x.fill(); const q = clamp((u - 1.4) / .7, 0, 1); who('care', 160, 224, 128); if (q < 1) { x.globalAlpha = 1; who('ghost', 160 + q * 60, 226 - q * 170, 136, { tilt: q * .7 }); } who('zak', 60, 230 - (q ? hop(7, 9) : 0), 100); who('carole', 262, 230 - (q ? hop(7.5, 8) : 0), 98, { flip: 1 }); who('harold', 22, 234, 78); }
    if (bolt) { x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(0, 0, 320, 240); }
  }
  if (id === 'rink') {
    const band = (c, y, a) => { x.strokeStyle = c; x.lineWidth = 13; x.beginPath(); for (let i = -10; i <= 330; i += 10) x.lineTo(i, y + Math.sin(i * .021 + t * .9) * a); x.stroke(); };
    if (n === 0) { rect('#1e1a2e', 0, 0, 320, 240); ['#e87a2b', '#f3e9d2', '#7fb069'].forEach((c, i) => band(c, 150 + i * 13, 15)); who('van', 160 + Math.sin(T * 2) * 3, 234 - hop(9, 2), 72); words('The Phantom of the', 160, 24, 17, SANS, '#7fb069'); words('Moonlight', 160, 56, 40, FONT70, '#e87a2b', '#120f1e'); words('Roller Rink', 160, 96, 40, FONT70, '#f3e9d2', '#120f1e'); }
    if (n === 1) { rect('#241f38', 0, 0, 320, 240); for (let i = 0; i < 26; i++) disc('#f3e9d2', (i * 71) % 320, (i * 37) % 96, .8 + i % 3 * .5); disc('#f3e9d2', 268, 44, 19); poly('#38432f', [[0, 160], [80, 118], [190, 146], [320, 112], [320, 200], [0, 200]]); for (let i = 0; i < 6; i++) { const a = ((i * 74 - u * 70) % 444 + 444) % 444 - 60; poly('#51684a', [[a, 176], [a + 16, 122], [a + 32, 176]]); } rect('#3d3850', 0, 176, 320, 64); for (let i = 0; i < 6; i++) rect('#f3e9d2', ((i * 74 - u * 150) % 444 + 444) % 444 - 50, 218, 34, 4); who('van', 158, 210 - hop(10, 2.5), 112); }
    const hall = () => { rect('#4d2f2e', 0, 0, 320, 132); ['#e87a2b', '#7fb069', '#f3e9d2'].forEach((c, i) => band(c, 58 + i * 14, 5)); rect('#6b4030', 0, 130, 320, 110); x.strokeStyle = 'rgba(30,20,30,.35)'; x.lineWidth = 1.5; for (let i = -9; i < 10; i++) { x.beginPath(); x.moveTo(160 + i * 18, 130); x.lineTo(160 + i * 52, 240); x.stroke(); } rect('#1e1a2e', 0, 127, 320, 4); x.strokeStyle = '#1e1a2e'; x.beginPath(); x.moveTo(160, 0); x.lineTo(160, 20); x.stroke(); disc('#d8d3c4', 160, 34, 15); for (let i = 0; i < 12; i++) rect('#fff', 149 + (i * 7 + T * 24) % 22, 24 + i * 1.8, 3, 3); for (let i = 0; i < 26; i++) { x.globalAlpha = .4; disc(['#f3e9d2', '#7fb069', '#e87a2b'][i % 3], ((i * 53 + t * 34) % 340) - 10, 20 + (i * 41) % 200, 3.4); x.globalAlpha = 1; } };
    if (n === 2) { hall(); const a = t * 1.5, sp = u > 2.6 && u < 4.2; who('phantom', 176 + Math.cos(a) * 100, 182 + Math.sin(a) * 26, 100 + Math.sin(a) * 16, { flip: sp ? Math.sin(t * 22) > 0 : Math.sin(a) > 0, tilt: -Math.cos(a) * .14 }); who('bob', 40, 240 - hop(4, 2), 84); who('jeffry', 88, 240 - hop(6, 5), 82); who('bobby', 132, 240 + Math.sin(T * 30), 78); }
    if (n === 3) { hall(); ['bob', 'jeffry', 'bobby'].forEach((c, i) => { const a = t * 1.3 + i * 2.1; who(c, 160 + Math.cos(a) * 100, 190 + Math.sin(a) * 30, 88 + Math.sin(a) * 16, { tilt: Math.cos(a) * .15 }); rect('#fff', 148 + Math.cos(a) * 100, 188 + Math.sin(a) * 30, 24, 5); }); words('Groovy!', 160, 74, 34, FONT70, '#f2c14e', '#120f1e'); }
  }
  if (caps && CAPS[id][n]) { x.fillStyle = 'rgba(16,12,22,.78)'; x.fillRect(0, 214, 320, 26); words(CAPS[id][n], 160, 228, 15, 'bold ' + SANS, '#fff'); }
  x.restore();
}
// Pictures for posters and for the marquee
function showPoster(id) { const q = SHOWS[id], P_ = { west: ['#6d4a2a', '#f2e3c4', '#e0b25a', ['ranger', 'biscuit']], hollow: ['#221a33', '#7ccb82', '#f08a2c', ['zak', 'carole', 'harold']], rink: ['#1f6f78', '#fff6e5', '#f2c14e', ['bob', 'jeffry', 'bobby']] }[id]; return (x, w, h) => { x.fillStyle = P_[0]; x.fillRect(0, 0, w, h); starAt(x, w / 2, h * .58, w * .56, w * .38, 16, P_[1]); x.fillStyle = P_[2]; x.beginPath(); x.arc(w / 2, h * .58, w * .33, 0, 7); x.fill(); x.fillStyle = P_[0]; x.fillRect(0, 0, w, h * .235); x.fillRect(0, h * .9, w, h * .1); P_[3].forEach((c, i) => { const m = artOf(c), n = P_[3].length, s = c === 'biscuit' ? h * .3 : h * (.5 - (n > 2 ? .07 : 0)), g = s / m.vh, cx = w * (n > 2 ? .22 + i * .28 : .34 + i * .3); if (m.naturalWidth) x.drawImage(m, cx - m.vw * g / 2, h * .86 - s, m.vw * g, s); }); x.textAlign = 'center'; x.textBaseline = 'middle'; const fit = (s, y, z) => { do { x.font = `800 ${z}px ${SANS}`; z--; } while (x.measureText(s).width > w - 36 && z > 7); x.fillText(s, w / 2, y); }; x.fillStyle = P_[1]; fit(q.sign[0], h * .095, 18); fit(q.sign[1], h * .17, 34); fit('Now on TV!', h * .935, 18); x.strokeStyle = P_[2]; x.lineWidth = 7; x.strokeRect(8, 8, w - 16, h - 16); }; }

// ---------- the Theater, and the TV upstairs ----------
const THX = 11.6;
function buildShowThings() {
  World.theater = new THREE.Group(); scene.add(World.theater); const Z = 21.38;
  inGroup(World.theater, () => {
    const K = kit(), { B, R, C, S: Q, g } = K, lit = (c, k = .4) => paint(c, { emissive: c, emissiveIntensity: k }), red = lit('#b3262b'), gold = lit('#f1b93a'), cream = lit('#fff3d6', .3);
    R(4.9, 1.25, 1.1, .06, red, THX, 3.5, Z - .55); B(5, .12, 1.2, gold, THX, 4.16, Z - .55); B(5, .12, 1.2, gold, THX, 2.86, Z - .55); B(4.7, .04, 1, cream, THX, 2.79, Z - .55); R(.7, 2.6, .5, .08, red, THX, 5.4, Z - .4); B(.82, .12, .62, gold, THX, 6.72, Z - .4);
    for (const x of [-1.9, 1.9]) { R(1.06, 1.42, .08, .02, gold, THX + x, 1.55, Z - .05); } R(1.7, 2.35, .06, .02, red, THX, 1.2, Z - .02); for (const x of [-.4, .4]) { B(.72, 2.1, .06, DARK, THX + x, 1.1, Z - .06); B(.55, 1.2, .03, GLASS, THX + x, 1.35, Z - .1); B(.05, .4, .06, GOLD, THX + Math.sign(x) * .08, 1.1, Z - .12); }
    World.thBulbs = [0, 1].map(k => { const m = new THREE.MeshBasicMaterial({ color: '#ffe66a' }), q = new THREE.Group(); for (let i = k; i < 30; i += 2) for (const y of [4.02, 2.98]) q.add(mesh(ballG(.05, 8), m, THX - 2.3 + i * .1586, y, Z - 1.13)); for (let i = k; i < 9; i += 2) for (const s of [-1, 1]) q.add(mesh(ballG(.05, 8), m, THX + s * .3, 4.4 + i * .27, Z - .68)); scene.add(bake(q, { cast: false })); return m; });
    World.thSign = flatSign(4.4, .86, 1024, 200, THX, 3.5, Z - 1.115, Math.PI, true); World.thPost = [-1.9, 1.9].map(x => flatSign(.94, 1.28, 256, 348, THX + x, 1.55, Z - .1, Math.PI, true)); const v = flatSign(.36, 2.2, 90, 550, THX, 5.4, Z - .66, Math.PI, true); World.thTall = v; K.done();
  });
  World.thDraw = (x, w, h) => { const id = S.show ? S.show.id : S.showNext ? S.showNext.id : null; signText(x, w, h, '#fff6e2', '#1c1520', id ? [[S.show ? 'NOW SHOWING' : 'STARTS TOMORROW', 34, 34, SANS], [SHOWS[id].sign[0], 82, 46, SANS], [SHOWS[id].sign[1], 146, 84, SANS]] : [['NOW SHOWING', 40, 38, SANS], [S.seen.length ? 'YOUR OLD FAVORITES' : 'MOVIES AND POPCORN', 122, 84, SANS]]); };
  World.thSign.tex.redraw(World.thDraw); World.thTall.tex.redraw(World.tallDraw = (x, w, h) => { x.fillStyle = '#b3262b'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffe9a8'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 62px ' + SANS; [...'THEATER'].forEach((c, i) => x.fillText(c, w / 2, 46 + i * 77)); });
  // a television that really plays
  World.tvTex = tex(256, 192, (x, w, h) => { x.fillStyle = '#1c2422'; x.fillRect(0, 0, w, h); }); const m = mesh(new THREE.PlaneGeometry(.54, .41), new THREE.MeshBasicMaterial({ map: World.tvTex }), 4.402, FL + .6, -1.83, 0, -Math.PI / 2); m.castShadow = false; scene.add(m); World.tvM = m;
  for (const k in ART) artOf(k).onload = () => { clearTimeout(World.artT); World.artT = setTimeout(showLook, 60); };
}
function showLook() { // put the hit show up in lights
  const id = S.show ? S.show.id : S.showNext ? S.showNext.id : S.seen[S.seen.length - 1]; World.thSign.tex.redraw(World.thDraw); World.thTall.tex.redraw(World.tallDraw);
  World.thPost.forEach((p, i) => p.tex.redraw(id ? showPoster(id) : (x, w, h) => { x.fillStyle = i ? '#1f6f78' : '#b3262b'; x.fillRect(0, 0, w, h); starAt(x, w / 2, h * .42, 90, 60, 14, '#ffe08a'); x.fillStyle = '#fff6e2'; x.textAlign = 'center'; x.font = '44px ' + SCRIPT; x.fillText(i ? 'Popcorn' : 'Tonight!', w / 2, h * .82); }));
  posterLook();
}
let tvOn = null, tvAt = 0;
const tvShow = () => S.show ? S.show.id : S.seen.length ? S.seen[S.seen.length - 1] : null;
function watchShow(id, where) { if (G.card || !id) return; unlock(); tvOn = { id, t: 0 }; card(`<h2>${where === 'tv' ? 'On TV tonight' : 'At the movies'}</h2><div class="screen ${where}"><canvas id="tvc" width="640" height="480"></canvas></div><p class="note">${esc(SHOWS[id].name)}</p><div class="end">${S.seen.length > 1 ? `<button class="plain" data-a="chan">Watch a different show</button>` : ''}<button class="big" data-a="close">${where === 'tv' ? 'Turn it off' : 'Back to the shop'}</button></div>`); themeTune(id); }
function nextChannel() { const L = S.seen; tvOn = { id: L[(L.indexOf(tvOn.id) + 1) % L.length], t: 0 }; const n = $('card').querySelector('.note'); n.textContent = SHOWS[tvOn.id].name; themeTune(tvOn.id); }
function tvTick(dt) {
  const k = Math.floor(G.time * 2.5) % 2; World.thBulbs.forEach((m, i) => m.color.set(i === k ? '#fff2a0' : '#a8791c'));
  if (tvOn) { const c = $('tvc'); if (!G.card || !c) tvOn = null; else { const s0 = Math.floor(tvOn.t / (SCENE * 4)); tvOn.t += dt; if (Math.floor(tvOn.t / (SCENE * 4)) !== s0) themeTune(tvOn.id); drawShow(c.getContext('2d'), c.width, c.height, tvOn.id, tvOn.t, true); } }
  else if (P.y > 2 && P.z < 1 && G.phase !== 'title' && (tvAt -= dt) < 0) { tvAt = .1; const id = tvShow(); if (id) World.tvTex.redraw((x, w, h) => drawShow(x, w, h, id, G.time)); }
}
function themeTune(id) {
  const c = Snd.ctx; if (!c) return; const q = { west: [[392, 0], [392, .14], [523, .28], [523, .56], [659, .84], [587, 1.12], [523, 1.4], [440, 1.68], [392, 1.96], [440, 2.24], [523, 2.52], [523, 3.08]], hollow: [[330, 0], [392, .22], [466, .44], [440, .66], [392, 1.1], [330, 1.32], [311, 1.76], [330, 2.2], [494, 2.42], [466, 2.64], [392, 2.86], [330, 3.3]], rink: [[440, 0], [523, .25], [587, .38], [659, .63], [587, .88], [784, 1.13], [659, 1.38], [523, 1.76], [587, 2], [659, 2.13], [440, 2.5], [523, 2.75], [440, 3]] }[id];
  q.forEach(([f, t], i) => { note(f, t, .3, id === 'hollow' ? 'sawtooth' : id === 'rink' ? 'square' : 'triangle', id === 'west' ? .17 : .06); if (i % 2 === 0) note(f / 4, t, .28, 'triangle', .2); }); if (id === 'west') for (let i = 0; i < 24; i++) note(i % 3 ? 520 : 680, i * .14, .05, 'triangle', .09, 300); if (id === 'hollow') note(700, 1.2, 1.4, 'sine', .07, 1150); if (id === 'rink') for (let i = 0; i < 13; i++) { note(120, i * .25, .12, 'sine', .22, 50); hiss(i * .25 + .125, .05, 7000, .08); }
}
