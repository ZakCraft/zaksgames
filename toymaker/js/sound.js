// All the sounds are made by the page itself: bells, tools, the cash register and an old radio.
const Snd = { ctx: null, on: true, radio: true };
function soundStart() {
  if (Snd.ctx) { Snd.ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  const c = Snd.ctx = new AC(); Snd.out = c.createGain(); Snd.out.gain.value = Snd.on ? .55 : 0; const lim = c.createDynamicsCompressor(); Snd.out.connect(lim); lim.connect(c.destination);
  Snd.rg = c.createGain(); Snd.rg.gain.value = 0; const hp = c.createBiquadFilter(), lp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 320; lp.type = 'lowpass'; lp.frequency.value = 2600; Snd.rg.connect(hp); hp.connect(lp); lp.connect(Snd.out);
  const n = c.sampleRate, b = c.createBuffer(1, n, n), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; Snd.noise = b;
}
const setSound = on => { Snd.on = on; if (Snd.ctx) Snd.out.gain.setTargetAtTime(on ? .55 : 0, Snd.ctx.currentTime, .03); };
function note(f, at = 0, dur = .2, type = 'triangle', vol = .3, slide, out) { const c = Snd.ctx; if (!c) return; const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(g); g.connect(out || Snd.out); o.start(t); o.stop(t + dur + .03); }
function hiss(at = 0, dur = .1, freq = 2000, vol = .3, q = 1, out) { const c = Snd.ctx; if (!c) return; const t = c.currentTime + at, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = Snd.noise; s.loop = true; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur); s.connect(f); f.connect(g); g.connect(out || Snd.out); s.start(t, Math.random() * .5); s.stop(t + dur + .02); }
const Sfx = {
  bell() { for (const t of [0, .16]) { note(1980, t, .7, 'sine', .16); note(2960, t, .5, 'sine', .08); } }, click() { note(660, 0, .06, 'square', .05); }, step() { hiss(0, .06, 420, .07); },
  put() { note(190, 0, .1, 'sine', .3, 110); hiss(0, .05, 900, .1); }, take() { note(420, 0, .09, 'sine', .16, 640); },
  hammer(ok) { note(170, 0, .12, 'square', .22, 70); hiss(0, .05, ok ? 3200 : 900, .4); if (ok) note(1300, 0, .1, 'triangle', .1); }, ratchet() { hiss(0, .03, 2600, .2, 4); }, stitch(ok) { hiss(0, .07, 3600, .2, 3); note(ok ? 880 : 300, 0, .07, 'sine', .1); }, pump() { hiss(0, .14, 700, .3, 2); note(150, 0, .14, 'sine', .2, 240); }, pop() { hiss(0, .12, 1200, .5); note(300, 0, .15, 'square', .15, 80); },
  brush() { hiss(0, .16, 1500, .14, .8); }, good() { [523, 659, 784, 1047].forEach((f, i) => note(f, i * .07, .22, 'triangle', .17)); }, meh() { note(330, 0, .14, 'triangle', .16); note(294, .13, .2, 'triangle', .16); }, bad() { note(220, 0, .2, 'sawtooth', .08, 160); note(165, .17, .3, 'sawtooth', .08, 110); },
  love() { [784, 988, 1175].forEach((f, i) => note(f, i * .06, .18, 'sine', .15)); }, cash() { hiss(0, .05, 2500, .3); note(140, .02, .1, 'square', .12, 90); for (const f of [2093, 2637, 3136]) note(f, .12, .8, 'sine', .09); for (let i = 0; i < 5; i++) note(rnd(3000, 4800), .28 + i * .05, .08, 'sine', .05); },
  hit() { [523, 523, 523, 698, 880, 784, 1047].forEach((f, i) => { note(f, [0, .1, .2, .3, .45, .6, .75][i], .28, 'square', .06); note(f / 2, [0, .1, .2, .3, .45, .6, .75][i], .28, 'triangle', .14); }); }, page() { hiss(0, .18, 3000, .12); },
  honk() { for (const t of [0, .2]) { note(370, t, .15, 'sawtooth', .1); note(466, t, .15, 'sawtooth', .1); } }, ring() { for (let i = 0; i < 16; i++) note(i % 2 ? 1250 : 1480, (i < 8 ? 0 : .35) + i * .045, .05, 'square', .06); }, truck() { note(70, 0, 1.4, 'sawtooth', .16, 130); hiss(0, 1.4, 260, .2, 1); note(370, .1, .16, 'sawtooth', .09); },
  crash() { hiss(0, .9, 420, .8, .6); hiss(.12, .7, 1600, .4, .7); note(90, 0, .6, 'square', .3, 38); for (let i = 0; i < 7; i++) hiss(.3 + i * .11, .06, rnd(500, 1800), .25, 2); }, radio() { hiss(0, .5, 1800, .16, .7); note(700, .1, .25, 'sine', .05, 1500); [523, 659, 784].forEach((f, i) => note(f, .55 + i * .14, .4, 'triangle', .13)); }, shoo() { note(500, 0, .12, 'square', .09, 900); note(900, .14, .3, 'sawtooth', .08, 250); }, boom() { note(110, .35, .5, 'sine', .14, 40); hiss(.35, .5, 500, .12, .6); for (let i = 0; i < 5; i++) hiss(.6 + i * .07, .03, 4200, .03, 2); },
  ding() { for (const t of [0, .22]) { note(1568, t, .8, 'sine', .2); note(3136, t, .5, 'sine', .07); } }, slide() { hiss(0, 1.8, 900, .3, .8); note(1150, 0, 1.8, 'sine', .12, 260); }, snip() { hiss(0, .06, 5200, .4, 2); hiss(.12, .06, 4200, .4, 2); },
  factory() { note(70, 0, 1.2, 'sawtooth', .14, 120); hiss(0, 1.2, 400, .2, 1); for (let i = 0; i < 6; i++) hiss(.3 + i * .16, .05, 1200, .2, 3); }, jam() { hiss(0, .5, 500, .5, 1); note(140, 0, .5, 'sawtooth', .2, 60); note(900, .3, .2, 'square', .08); }, whistle() { for (const [t, d] of [[0, .35], [.45, 1]]) for (const f of [660, 830, 990]) note(f, t, d, 'triangle', .1); hiss(0, .4, 3000, .12); hiss(.45, 1, 3000, .12); },
  sleep() { [659, 523, 587, 392, 440, 330].forEach((f, i) => note(f, i * .3, .7, 'sine', .13)); }, wake() { for (let i = 0; i < 10; i++) note(i % 2 ? 1760 : 2093, i * .07, .06, 'square', .05); },
};
const TUNE = [784, 988, 1175, 988, 1047, 880, 784, 880, 988, 784, 659, 740, 784];
function toySound(spec) {
  const s = spec.special, b = spec.body;
  if (s === 'squeaker') { note(700, 0, .16, 'sawtooth', .1, 1500); note(1400, .2, .16, 'sawtooth', .1, 650); note(700, .55, .16, 'sawtooth', .1, 1500); }
  if (s === 'bell') for (let i = 0; i < 4; i++) { note(2350, i * .24, .5, 'sine', .15); note(3520, i * .24, .3, 'sine', .07); }
  if (s === 'music') TUNE.forEach((f, i) => { note(f * 2, i * .19, .5, 'sine', .11); note(f * 4, i * .19, .2, 'sine', .03); });
  if (s === 'key') for (let i = 0; i < 26; i++) hiss(i * .075, .025, 3000 + (i % 2) * 900, .13, 5);
  if (s === 'propeller') for (let i = 0; i < 20; i++) hiss(i * .06, .05, 500, .13, 2);
  if (b === 'horse') { for (let i = 0; i < 9; i++) note(i % 2 ? 420 : 560, i * .16, .07, 'triangle', .22, 300); note(900, .2, .5, 'sawtooth', .05, 420); }
  if (b === 'pedal') { note(330, 0, .22, 'sawtooth', .13, 470); note(300, .3, .45, 'sawtooth', .13, 220); }
  if (b === 'house') { note(784, 0, .6, 'sine', .2); note(622, .35, .9, 'sine', .2); }
  if (b === 'pony') for (let i = 0; i < 9; i++) note(i % 2 ? 460 : 620, i * .15, .06, 'triangle', .2, 320); if (b === 'van') { note(330, 0, .18, 'sawtooth', .1); note(415, .2, .3, 'sawtooth', .1); hiss(0, 1.2, 260, .18, 1.4); }
  if (b === 'sheet' || spec.head === 'ghost' || spec.head === 'hood') { note(420, 0, .8, 'sine', .16, 780); note(780, .75, .9, 'sine', .14, 360); }
  if (s === 'disco') for (let i = 0; i < 8; i++) { note(120, i * .24, .12, 'sine', .26, 48); hiss(i * .24 + .12, .05, 7000, .1); note([440, 440, 523, 440, 587, 523, 440, 392][i], i * .24, .12, 'square', .05); } if (s === 'lasso') for (let i = 0; i < 6; i++) hiss(i * .2, .16, 900 + (i % 2) * 500, .14, 1.4); if (s === 'grabber') { note(160, 0, 1.2, 'sawtooth', .1, 420); hiss(0, 1.3, 1400, .2, .8); } if (s === 'sandwich') for (const t of [0, .3, .6]) { hiss(t, .07, 1900, .28, 1.5); note(240, t, .06, 'triangle', .1); } if (s === 'helmet') for (const t of [0, .5]) { note(1320, t, .1, 'sine', .1); hiss(t + .12, .22, 1600, .08, 2); }
  if (spec.bottom === 'skates') hiss(0, 1.5, 700, .12, 1.2); if (spec.head === 'zak') note(300, 0, .5, 'sawtooth', .08, 1500);
  if (b === 'drum') [0, .2, .4, .5, .6, .8, 1].forEach(t => { note(140, t, .16, 'sine', .4, 70); hiss(t, .07, 1800, .15); });
  if (b === 'train') for (const t of [0, .45]) for (const f of [620, 780, 930]) note(f, t, t ? .7 : .28, 'triangle', .08);
  if (b === 'duck' || spec.head === 'duck') for (const t of [0, .25, .5]) note(380, t, .14, 'sawtooth', .1, 230);
  if (spec.head === 'dino') { note(160, 0, .7, 'sawtooth', .16, 60); hiss(0, .6, 300, .2); } if (spec.head === 'robot') [440, 660, 330, 550].forEach((f, i) => note(f, i * .11, .09, 'square', .05));
  if (spec.head === 'clown') [600, 720, 600, 840].forEach((f, i) => note(f, .1 + i * .12, .12, 'triangle', .12, f * 1.25));
  if (spec.bottom === 'spring') for (let i = 0; i < 4; i++) note(180, i * .57, .32, 'sine', .22, 520); if (spec.bottom === 'wheels') hiss(0, 1.4, 260, .16, 1.5); if (spec.body === 'top' || spec.bottom === 'peg') note(300, 0, 1.6, 'triangle', .07, 420);
}
// The radio plays a made-up swing tune, forever
const Radio = { beat: 0, next: 0, lead: 4 };
const CHORDS = [[196, 247, 294], [165, 196, 247], [220, 262, 330], [147, 220, 262]], SCALE = [392, 440, 494, 587, 659, 784, 880];
// Later decades have their own made-up music, and so does the fair. Each one plays a beat and says how long it lasts.
const STYLES = {
  rock(b, at) { // 1960s: jangly guitars and a backbeat
    const q = b % 8, bar = Math.floor(b / 8) % 4, R = [220, 185, 147, 165][bar], ch = [[440, 554, 659], [370, 440, 554], [294, 370, 440], [330, 415, 494]][bar], o = Snd.rg; note(R * [1, 1, 1.5, 1.5, 1.68, 1.68, 1.5, 1.25][q], at, .19, 'triangle', .46, 0, o); hiss(at, .03, 7600, .06, 1, o); if (q % 4 === 2) { hiss(at, .1, 1900, .32, .8, o); note(210, at, .08, 'triangle', .2, 120, o); } if (q % 4 === 0) note(110, at, .12, 'sine', .4, 50, o); if (q % 2) ch.forEach((f, i) => note(f, at + i * .008, .15, 'sawtooth', .055, 0, o));
    const p = [440, 494, 554, 659, 740, 880, 988], k = Math.floor(b / 32) % 2; if (hash('r' + b % 64 + k) > (q % 2 ? .62 : .34)) { Radio.lead = clamp(Radio.lead + pick([-2, -1, 1, 1, 2, -1]), 0, 6); note(p[Radio.lead], at, .26, 'square', .085, 0, o); note(p[Radio.lead] * 1.005, at, .26, 'square', .05, 0, o); } return .205;
  },
  disco(b, at) { // 1970s: four on the floor
    const q = b % 16, bar = Math.floor(b / 16) % 4, R = [110, 146.8, 98, 130.8][bar], ch = [[440, 523, 659], [440, 587, 698], [392, 494, 587], [392, 523, 659]][bar], o = Snd.rg; if (q % 4 === 0) { note(130, at, .16, 'sine', .6, 45, o); hiss(at, .02, 3000, .1, 1, o); } if (q % 4 === 2) hiss(at, .09, 8000, .15, 1, o); else hiss(at, .02, 9000, .05, 1, o); if (q % 8 === 4) hiss(at, .12, 1500, .3, .7, o);
    if (q % 2 === 0) note(R * (q % 4 ? 2 : 1) * (q === 14 ? 1.5 : 1), at, .12, 'sawtooth', .17, 0, o); if (q === 0) ch.forEach(f => { note(f * 2, at, 1.7, 'sawtooth', .022, 0, o); note(f * 2.01, at, 1.7, 'sawtooth', .022, 0, o); }); if ([3, 6, 11, 14].includes(q)) ch.forEach(f => note(f, at, .07, 'square', .05, 0, o)); const p = [440, 523, 587, 659, 784, 880, 1047]; if (q % 2 === 0 && hash('d' + b % 128) > .55) { Radio.lead = clamp(Radio.lead + pick([-1, 1, 2, -2, 1, -1]), 0, 6); note(p[Radio.lead], at, .22, 'square', .07, 0, o); } return .126;
  },
  fair(b, at) { // a merry-go-round waltz
    const q = b % 6, bar = Math.floor(b / 6) % 8, C_ = [[131, 392, 523], [131, 392, 523], [98, 392, 494], [98, 392, 494], [98, 349, 494], [98, 349, 494], [131, 392, 523], [98, 392, 494]][bar], o = Snd.rg; if (q === 0) note(C_[0] * 2, at, .26, 'triangle', .5, 0, o); if (q === 2 || q === 4) { note(C_[1], at, .13, 'square', .09, 0, o); note(C_[2], at, .13, 'square', .09, 0, o); } const m = [[784, 0, 659, 0, 784, 0], [1047, 0, 0, 988, 880, 784], [698, 0, 587, 0, 698, 0], [988, 0, 0, 880, 784, 698], [587, 659, 698, 784, 880, 988], [880, 0, 784, 0, 698, 0], [784, 0, 1047, 0, 784, 0], [659, 0, 587, 0, 0, 0]][bar][q]; if (m) { note(m, at, .22, 'square', .1, 0, o); note(m * 2, at, .16, 'sine', .1, 0, o); note(m * 1.006, at, .22, 'triangle', .12, 0, o); } if (q === 0 && bar % 2 === 0) note(2637, at, .3, 'sine', .05, 0, o); return .19;
  },
};
function radioTick(dist, inWork) {
  const c = Snd.ctx; if (!c) return; const fair = G.place === 'fair', v = fair ? .3 : G.place || G.phase === 'party' && G.count < 4 ? 0 : Snd.radio ? clamp(1.15 - dist / 11, .08, 1) * (inWork ? .55 : 1) * .5 : 0; Snd.rg.gain.setTargetAtTime(v, c.currentTime, .15); if (!Snd.radio && !fair) { Radio.next = 0; return; }
  if (Radio.next < c.currentTime) Radio.next = c.currentTime + .1; const st = G.place === 'fair' ? 'fair' : World.dec === 1960 ? 'rock' : World.dec === 1970 ? 'disco' : ''; if (st) { while (Radio.next < c.currentTime + .4) Radio.next += STYLES[st](Radio.beat++, Radio.next - c.currentTime); return; } const B = .43;
  while (Radio.next < c.currentTime + .4) {
    const at = Radio.next - c.currentTime, b = Radio.beat++, ch = CHORDS[Math.floor(b / 4) % 4], i = b % 4, sw = B * .64;
    note(ch[i % 3] / 2, at, .34, 'triangle', .5, 0, Snd.rg); if (i % 2) { ch.forEach(f => note(f * 2, at, .13, 'sawtooth', .07, 0, Snd.rg)); hiss(at, .06, 5000, .1, 1, Snd.rg); } hiss(at, .04, 7000, .05, 1, Snd.rg); hiss(at + sw, .03, 7000, .03, 1, Snd.rg);
    if (Math.floor(b / 16) % 4 !== 3 || i < 2) { const go = () => { Radio.lead = clamp(Radio.lead + pick([-2, -1, -1, 1, 1, 2]), 0, 6); return SCALE[Radio.lead]; }; if (hash('m' + b % 32) > .22) note(go(), at, .3, 'square', .1, 0, Snd.rg); if (hash('n' + b % 32) > .45) note(go(), at + sw, .17, 'square', .08, 0, Snd.rg); }
    Radio.next += B;
  }
}
