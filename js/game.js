/* ---------- ÁUDIO (tudo sintetizado) ---------- */
const A = {
  c: null,
  out: null,
  nb: null,
  st: null,
  init() {
    if (this.c) {
      if (this.c.state === "suspended") this.c.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const c = (this.c = new AC());
    const out = (this.out = c.createGain());
    out.gain.value = 0.9;
    const cp = c.createDynamicsCompressor();
    out.connect(cp);
    const mus = (this.mus = c.createGain());
    mus.connect(cp);
    cp.connect(c.destination);
    const n = c.sampleRate * 2,
      b = c.createBuffer(1, n, c.sampleRate),
      d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    this.nb = b;
    this.ambient();
    this.chirpLoop();
    this.melody();
  },
  melody() {
    const c = this.c,
      sc = [0, 2, 4, 7, 9, 12, 14, 16];
    let i = 3,
      t = c.currentTime + 0.3;
    const step = () => {
      while (t < c.currentTime + 1.2) {
        i = Math.max(
          0,
          Math.min(
            sc.length - 1,
            i + [-2, -1, -1, 0, 1, 1, 2][(Math.random() * 7) | 0],
          ),
        );
        const o = c.createOscillator(),
          g = c.createGain();
        o.type = "triangle";
        o.frequency.value = 196 * Math.pow(2, sc[i] / 12);
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.09, t + 0.05);
        g.gain.exponentialRampToValueAtTime(0.0008, t + 1.1);
        o.connect(g);
        g.connect(this.mus);
        o.start(t);
        o.stop(t + 1.2);
        t += Math.random() < 0.25 ? 0.9 : 0.45;
      }
    };
    step();
    setInterval(step, 400);
  },
  src() {
    const s = this.c.createBufferSource();
    s.buffer = this.nb;
    s.loop = true;
    return s;
  },
  route(node, pan) {
    if (this.c.createStereoPanner) {
      const p = this.c.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, pan || 0));
      node.connect(p);
      p.connect(this.out);
    } else node.connect(this.out);
  },
  ambient() {
    const c = this.c;
    // vento
    let s = this.src(),
      f = c.createBiquadFilter(),
      g = c.createGain();
    f.type = "lowpass";
    f.frequency.value = 420;
    g.gain.value = 0.11;
    let l = c.createOscillator(),
      lg = c.createGain();
    l.frequency.value = 0.12;
    lg.gain.value = 0.06;
    l.connect(lg);
    lg.connect(g.gain);
    l.start();
    s.connect(f);
    f.connect(g);
    g.connect(this.mus);
    s.start();
    // folhas
    s = this.src();
    f = c.createBiquadFilter();
    g = c.createGain();
    f.type = "bandpass";
    f.frequency.value = 4200;
    f.Q.value = 0.5;
    g.gain.value = 0.014;
    l = c.createOscillator();
    lg = c.createGain();
    l.frequency.value = 0.31;
    lg.gain.value = 0.01;
    l.connect(lg);
    lg.connect(g.gain);
    l.start();
    s.connect(f);
    f.connect(g);
    g.connect(this.mus);
    s.start();
    // grilos
    const o = c.createOscillator(),
      am = c.createGain(),
      lf = c.createOscillator(),
      lfg = c.createGain(),
      sl = c.createOscillator(),
      slg = c.createGain();
    o.frequency.value = 4300;
    am.gain.value = 0.0;
    lf.frequency.value = 21;
    lfg.gain.value = 0.0035;
    sl.frequency.value = 0.37;
    slg.gain.value = 0.003;
    lf.connect(lfg);
    lfg.connect(am.gain);
    sl.connect(slg);
    slg.connect(am.gain);
    o.connect(am);
    am.connect(this.mus);
    o.start();
    lf.start();
    sl.start();
  },
  chirp() {
    const c = this.c,
      t = c.currentTime + 0.02,
      pn = Math.random() * 1.6 - 0.8,
      notes = 2 + ((Math.random() * 5) | 0),
      base = 2200 + Math.random() * 2200;
    for (let i = 0; i < notes; i++) {
      const o = c.createOscillator(),
        g = c.createGain(),
        t0 = t + i * (0.09 + Math.random() * 0.05),
        f = base * (i % 2 ? 1.12 : 0.95);
      o.type = "sine";
      o.frequency.setValueAtTime(f, t0);
      o.frequency.exponentialRampToValueAtTime(
        f * (1.2 + Math.random() * 0.3),
        t0 + 0.06,
      );
      o.frequency.exponentialRampToValueAtTime(f * 0.9, t0 + 0.1);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.045, t0 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.11);
      o.connect(g);
      this.route(g, pn);
      o.start(t0);
      o.stop(t0 + 0.13);
    }
  },
  hoot() {
    const c = this.c,
      t = c.currentTime + 0.05,
      pn = Math.random() * 2 - 1;
    [0, 0.38].forEach((d, i) => {
      const o = c.createOscillator(),
        g = c.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(i ? 520 : 680, t + d);
      o.frequency.exponentialRampToValueAtTime(i ? 470 : 610, t + d + 0.25);
      g.gain.setValueAtTime(0.0001, t + d);
      g.gain.exponentialRampToValueAtTime(0.05, t + d + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.3);
      o.connect(g);
      this.route(g, pn);
      o.start(t + d);
      o.stop(t + d + 0.32);
    });
  },
  chirpLoop() {
    setTimeout(
      () => {
        if (document.hidden) {
          this.chirpLoop();
          return;
        }
        Math.random() < 0.18 ? this.hoot() : this.chirp();
        this.chirpLoop();
      },
      1300 + Math.random() * 3800,
    );
  },
  cackle(pan) {
    const c = this.c,
      t = c.currentTime,
      n = 5 + ((Math.random() * 3) | 0);
    for (let i = 0; i < n; i++) {
      const t0 = t + i * 0.07,
        o = c.createOscillator(),
        f = c.createBiquadFilter(),
        g = c.createGain();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(950 - i * 30, t0);
      o.frequency.exponentialRampToValueAtTime(700 - i * 20, t0 + 0.05);
      f.type = "bandpass";
      f.frequency.value = 1500;
      f.Q.value = 3;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.09, t0 + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.055);
      o.connect(f);
      f.connect(g);
      this.route(g, pan);
      o.start(t0);
      o.stop(t0 + 0.07);
    }
  },
  burst(type, freq, q, dur, peak, pan, delay) {
    const c = this.c,
      s = c.createBufferSource();
    s.buffer = this.nb;
    const f = c.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = c.createGain(),
      t = c.currentTime + (delay || 0);
    g.gain.setValueAtTime(peak, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f);
    f.connect(g);
    this.route(g, pan);
    s.start(t, Math.random());
    s.stop(t + dur + 0.02);
  },
  tone(type, f0, f1, dur, peak, pan, delay) {
    const c = this.c,
      o = c.createOscillator(),
      g = c.createGain(),
      t = c.currentTime + (delay || 0);
    o.type = type;
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(peak, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    this.route(g, pan);
    o.start(t);
    o.stop(t + dur + 0.02);
  },
  pick() {
    if (!this.c) return;
    this.burst("bandpass", 2600, 3, 0.03, 0.5, 0.5);
    this.burst("bandpass", 1700, 3, 0.04, 0.4, 0.5, 0.05);
    this.tone("sine", 140, 90, 0.08, 0.25, 0.5);
  },
  place() {
    if (!this.c) return;
    this.burst("bandpass", 900, 2, 0.05, 0.25, 0);
    this.tone("sine", 220, 160, 0.07, 0.2, 0);
  },
  stretchStart() {
    if (!this.c) return;
    const c = this.c,
      o = c.createOscillator(),
      f = c.createBiquadFilter(),
      g = c.createGain();
    o.type = "sawtooth";
    o.frequency.value = 70;
    f.type = "lowpass";
    f.frequency.value = 320;
    g.gain.value = 0;
    g.gain.linearRampToValueAtTime(0.05, c.currentTime + 0.1);
    const s = this.src(),
      bf = c.createBiquadFilter(),
      bg = c.createGain();
    bf.type = "bandpass";
    bf.frequency.value = 1500;
    bf.Q.value = 8;
    bg.gain.value = 0.012;
    o.connect(f);
    f.connect(g);
    g.connect(this.out);
    s.connect(bf);
    bf.connect(bg);
    bg.connect(this.out);
    o.start();
    s.start();
    this.st = { o, f, g, s, bf, bg };
  },
  stretchUpdate(p) {
    const s = this.st;
    if (!s) return;
    s.o.frequency.value = 70 + p * 95 + Math.random() * 3;
    s.bf.frequency.value = 1500 + p * 2600;
    s.bg.gain.value = 0.012 + p * 0.014;
  },
  stretchStop() {
    const s = this.st;
    if (!s) return;
    const t = this.c.currentTime;
    s.g.gain.cancelScheduledValues(t);
    s.g.gain.setValueAtTime(s.g.gain.value, t);
    s.g.gain.linearRampToValueAtTime(0, t + 0.05);
    s.bg.gain.value = 0;
    s.o.stop(t + 0.08);
    s.s.stop(t + 0.08);
    this.st = null;
  },
  twang(p) {
    if (!this.c) return;
    this.tone("triangle", 260 + p * 120, 110, 0.22, 0.35, 0);
    this.burst("bandpass", 3000, 2, 0.08, 0.35, 0);
    this.tone("sine", 70, 40, 0.12, 0.4, 0);
  },
  whoosh(dur, pan) {
    if (!this.c) return;
    const c = this.c,
      s = this.src(),
      f = c.createBiquadFilter(),
      g = c.createGain(),
      t = c.currentTime;
    f.type = "bandpass";
    f.Q.value = 1.2;
    f.frequency.setValueAtTime(2200, t);
    f.frequency.linearRampToValueAtTime(500, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.22, t + dur * 0.25);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f);
    f.connect(g);
    this.route(g, pan);
    s.start(t, Math.random());
    s.stop(t + dur + 0.05);
  },
  hitBird(pan) {
    if (!this.c) return;
    this.tone("sine", 160, 60, 0.12, 0.6, pan);
    this.burst("lowpass", 900, 1, 0.1, 0.5, pan);
    this.burst("highpass", 3500, 1, 0.25, 0.12, pan);
    setTimeout(() => this.cackle(pan), 60);
  },
  hitWood(pan) {
    if (!this.c) return;
    this.tone("sine", 300, 130, 0.09, 0.5, pan);
    this.burst("bandpass", 1100, 2, 0.05, 0.5, pan);
    this.burst("lowpass", 400, 1, 0.12, 0.3, pan);
  },
  thud(pan, v) {
    if (!this.c) return;
    v = v || 1;
    this.burst("lowpass", 250, 1, 0.12, 0.35 * v, pan);
    this.tone("sine", 90, 45, 0.14, 0.3 * v, pan);
  },
  leaves(pan) {
    if (!this.c) return;
    this.burst("bandpass", 3500, 0.7, 0.5, 0.12, pan);
  },
};

Object.assign(A, {
  fire(pan) {
    if (!this.c) return;
    this.burst("bandpass", 2600, 0.8, 0.35, 0.16, pan);
    this.burst("highpass", 5000, 1, 0.12, 0.08, pan, 0.08);
  },
  ice(pan) {
    if (!this.c) return;
    for (let i = 0; i < 4; i++)
      this.tone(
        "triangle",
        2200 + i * 500,
        3400 + i * 400,
        0.12,
        0.12,
        pan,
        i * 0.045,
      );
    this.burst("highpass", 6500, 1, 0.25, 0.12, pan);
  },
  crash(pan) {
    if (!this.c) return;
    this.burst("lowpass", 700, 1, 0.5, 0.4, pan);
    this.tone("sine", 130, 40, 0.4, 0.4, pan);
  },
  clay(pan) {
    if (!this.c) return;
    this.tone("sine", 210, 90, 0.1, 0.5, pan);
    this.burst("bandpass", 700, 2, 0.08, 0.4, pan);
  },
  glass(pan) {
    if (!this.c) return;
    this.tone("triangle", 2400, 1400, 0.12, 0.18, pan);
    this.burst("highpass", 5000, 1, 0.12, 0.25, pan);
  },
  straw(pan) {
    if (!this.c) return;
    this.burst("bandpass", 2600, 1.5, 0.09, 0.3, pan);
  },
  dash() {
    if (!this.c) return;
    this.tone("sawtooth", 400, 1800, 0.22, 0.16, 0);
  },
  pop(pan) {
    if (!this.c) return;
    this.tone("sine", 700, 180, 0.18, 0.35, pan);
    this.burst("highpass", 3000, 1, 0.15, 0.18, pan);
    setTimeout(() => this.cackle(pan), 40);
  },
  win() {
    if (!this.c) return;
    [523, 659, 784, 1047].forEach((f, i) =>
      this.tone("triangle", f, f, 0.28, 0.22, 0, i * 0.13),
    );
  },
  lose() {
    if (!this.c) return;
    [392, 330, 262].forEach((f, i) =>
      this.tone("triangle", f, f * 0.97, 0.32, 0.2, 0, i * 0.2),
    );
  },
});

/* ---------- BASE ---------- */
const WW = 1600,
  WH = 900,
  GY = 780,
  CELL = 40,
  AX = 262,
  AY = 606,
  MAXPULL = 135,
  GRAV = 1250,
  KPULL = 10.5;
const cv = document.getElementById("c"),
  g = cv.getContext("2d");
let W = 0,
  H = 0,
  S = 1,
  OX = 0,
  OY = 0,
  DPR = 1,
  BG = null;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  lerp = (a, b, t) => a + (b - a) * t,
  rnd = (a, b) => a + Math.random() * (b - a);
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const OUT = "#16212b";
const STONE = {
  red: { name: "Fogo", r: 14, m: 1, speed: 1, c0: "#ff9a85", c1: "#d4180d" },
  split: {
    name: "Divide",
    r: 14,
    m: 0.9,
    speed: 1,
    c0: "#e3c9ff",
    c1: "#7b2fd0",
  },
  brown: {
    name: "Pesada",
    r: 19,
    m: 2.6,
    speed: 0.92,
    c0: "#d49a62",
    c1: "#5e3315",
  },
  bomb: {
    name: "Bomba",
    r: 15,
    m: 1.2,
    speed: 1,
    c0: "#7a8794",
    c1: "#1b232b",
  },
  magnet: { name: "Ímã", r: 14, m: 1, speed: 1, c0: "#d9dee4", c1: "#46566a" },
  bolt: {
    name: "Raio",
    r: 13,
    m: 0.9,
    speed: 1.05,
    c0: "#fff7a8",
    c1: "#e0a800",
  },
};
const ALLK = ["red", "brown", "split", "bomb", "magnet", "bolt"],
  DEF_EQ = ["red", "brown", "split", "bomb"],
  ACT = ["split", "bomb", "magnet", "bolt"],
  WGT = { red: 3, brown: 2, split: 2, bomb: 2, magnet: 2, bolt: 2 };
const SKEYS = ["red", "brown", "split", "bomb"];
const SDESC = {
  red: "queima",
  brown: "mais impacto",
  split: "toque: divide em 3",
  bomb: "toque: explode",
  magnet: "toque: ímã guia até o pássaro",
  bolt: "toque: raio em cadeia",
};
const BT = {
  S: { hp: 30, c: "#f7d56a", d: "#b98a1f", fl: 20, pts: 10 },
  W: { hp: 62, c: "#ea903f", d: "#8b4a17", fl: 14, pts: 20 },
  M: { hp: 125, c: "#c98f76", d: "#6f4636", fl: 0, pts: 35 },
  G: { hp: 14, c: "#bfe9f5", d: "#ffffff", fl: 0, pts: 15 },
  T: { hp: 34, c: "#d93a2b", d: "#7a1510", fl: 12, pts: 25 },
};
const BIRD = {
  1: { r: 17, hp: 50, pts: 500 },
  2: { r: 23, hp: 115, pts: 1000 },
  3: { r: 31, hp: 250, pts: 2500 },
};
const LEVELS = [
  {
    cols: 12,
    stones: { red: 3, brown: 2, split: 2, bomb: 2 },
    map: [
      ". . . . . 3 . . . . . .",
      ". . . . W W W W . . . .",
      ". . . . S . . S . . . .",
      ". . 1 . S 2 . S . . 1 .",
      ". W W W W W W W W W W .",
      ". S . . . 1 . . . . S .",
      "M M M M M M M M M M M M",
    ],
  },
  {
    cols: 14,
    stones: { red: 3, brown: 3, split: 3, bomb: 2 },
    map: [
      ". . . 3 . . . . . . . . . .",
      ". . W W W W . . . . 2 . . .",
      ". . S . . S . . . . W W . .",
      ". . S . 1 S . . 1 . M . . .",
      ". . W W W W W W W . M . . .",
      ". . M . . . . . M . M . . .",
      ". . M . . 1 . . M . M . . .",
      "M M M M M M M M M M M M M M",
    ],
  },
  {
    cols: 14,
    stones: { red: 4, brown: 5, split: 3, bomb: 3 },
    map: [
      ". . . 3 . . . . . . 3 . . .",
      ". . W W W . . . . W W W . .",
      ". . S . S . . . . S . S . .",
      ". . S 2 S . . . . S 2 S . .",
      ". . W W W W W W W W W W . .",
      ". . M . . . . . . . . M . .",
      ". . M . . 1 . . . . . M . .",
      ". . M . . W . . . . . M . .",
      "M M M M M M M M M M M M M M",
    ],
  },
];

function resize() {
  DPR = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth;
  H = innerHeight;
  cv.width = Math.round(W * DPR);
  cv.height = Math.round(H * DPR);
  S = Math.min(W / WW, H / (WH - 60));
  OX = (W - WW * S) / 2;
  OY = (H - WH * S) / 2;
  buildBg();
}
function buildBg() {
  const c = document.createElement("canvas");
  c.width = cv.width;
  c.height = cv.height;
  const b = c.getContext("2d");
  b.setTransform(DPR * S, 0, 0, DPR * S, DPR * OX, DPR * OY);
  const xl = -OX / S - 20,
    xr = (W - OX) / S + 20,
    yt = -OY / S - 20,
    yb = (H - OY) / S + 20;
  let gr = b.createLinearGradient(0, yt, 0, GY);
  gr.addColorStop(0, "#a8d8ee");
  gr.addColorStop(1, "#eef7df");
  b.fillStyle = gr;
  b.fillRect(xl, yt, xr - xl, yb - yt);
  gr = b.createRadialGradient(1280, 170, 0, 1280, 170, 360);
  gr.addColorStop(0, "rgba(255,248,200,.85)");
  gr.addColorStop(1, "rgba(255,248,200,0)");
  b.fillStyle = gr;
  b.fillRect(xl, yt, xr - xl, GY);
  b.fillStyle = "rgba(255,255,255,.7)";
  for (const [x, y, s] of [
    [220, 130, 1],
    [620, 90, 0.8],
    [1000, 170, 1.1],
    [1450, 90, 0.9],
    [-120, 200, 0.9],
    [1750, 180, 1],
  ]) {
    b.beginPath();
    b.ellipse(x, y, 90 * s, 24 * s, 0, 0, 7);
    b.ellipse(x + 50 * s, y - 14 * s, 55 * s, 22 * s, 0, 0, 7);
    b.ellipse(x - 50 * s, y - 8 * s, 50 * s, 18 * s, 0, 0, 7);
    b.fill();
  }
  const layers = [
    { y: 575, a: 46, col: "#a9d2bd", tree: "#98c4ad", f: 0.0045, p: 1 },
    { y: 640, a: 38, col: "#8cc3a8", tree: "#7db398", f: 0.0062, p: 3 },
    { y: 710, a: 26, col: "#72b394", tree: "#64a384", f: 0.0083, p: 5 },
  ];
  for (const L of layers) {
    const hy = (x) =>
      L.y -
      (Math.sin(x * L.f + L.p) * 0.55 +
        Math.sin(x * L.f * 2.3 + L.p * 2) * 0.3 +
        0.7) *
        L.a;
    b.fillStyle = L.col;
    b.beginPath();
    b.moveTo(xl, yb);
    for (let x = xl; x <= xr; x += 12) b.lineTo(x, hy(x));
    b.lineTo(xr, yb);
    b.closePath();
    b.fill();
    b.fillStyle = L.tree;
    let k = 0;
    for (let x = xl; x < xr; x += 22) {
      k++;
      const h = 26 + ((k * 37) % 19),
        y = hy(x) + 4;
      b.beginPath();
      b.moveTo(x, y - h);
      b.lineTo(x + 11, y);
      b.lineTo(x - 11, y);
      b.fill();
      b.beginPath();
      b.moveTo(x, y - h * 1.25);
      b.lineTo(x + 8, y - h * 0.45);
      b.lineTo(x - 8, y - h * 0.45);
      b.fill();
    }
  }
  gr = b.createLinearGradient(0, GY - 6, 0, GY + 14);
  gr.addColorStop(0, "#7fd15f");
  gr.addColorStop(1, "#4fa840");
  b.fillStyle = gr;
  b.fillRect(xl, GY - 4, xr - xl, 18);
  gr = b.createLinearGradient(0, GY + 14, 0, yb);
  gr.addColorStop(0, "#946042");
  gr.addColorStop(1, "#5f3b25");
  b.fillStyle = gr;
  b.fillRect(xl, GY + 14, xr - xl, yb - GY);
  b.fillStyle = "rgba(60,35,20,.35)";
  for (let i = 0; i < 160; i++) {
    b.beginPath();
    b.ellipse(
      xl + Math.random() * (xr - xl),
      GY + 24 + Math.random() * (yb - GY - 24),
      3 + Math.random() * 7,
      2 + Math.random() * 3,
      0,
      0,
      7,
    );
    b.fill();
  }
  b.strokeStyle = "#3f8a35";
  b.lineWidth = 3;
  b.lineCap = "round";
  for (let x = xl; x < xr; x += 14) {
    b.beginPath();
    b.moveTo(x, GY - 3);
    b.lineTo(x + 2, GY - 10 - ((x * 7) % 7));
    b.stroke();
  }
  b.strokeStyle = OUT;
  b.lineWidth = 3;
  b.beginPath();
  b.moveTo(xl, GY + 14);
  b.lineTo(xr, GY + 14);
  b.stroke();
  BG = c;
}

/* ---------- DESENHO: PEDRAS, BLOCOS, PÁSSAROS ---------- */
const POLY = {};
function poly(type, r) {
  if (!POLY[type]) {
    const pts = [];
    const n = 9;
    let seed = type.length * 7 + type.charCodeAt(0);
    for (let i = 0; i < n; i++) {
      seed = (seed * 9301 + 49297) % 233280;
      pts.push(0.86 + (seed / 233280) * 0.2);
    }
    POLY[type] = pts;
  }
  return POLY[type];
}
function drawStone(type, x, y, r, rot, glow) {
  const T = STONE[type],
    pts = poly(type),
    n = pts.length;
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  if (glow) {
    const gg = g.createRadialGradient(0, 0, r * 0.6, 0, 0, r * 2.4);
    gg.addColorStop(0, glow);
    gg.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gg;
    g.beginPath();
    g.arc(0, 0, r * 2.4, 0, 7);
    g.fill();
  }
  g.beginPath();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2,
      p = pts[i] * r;
    i
      ? g.lineTo(Math.cos(a) * p, Math.sin(a) * p)
      : g.moveTo(Math.cos(a) * p, Math.sin(a) * p);
  }
  g.closePath();
  const gr = g.createRadialGradient(
    -r * 0.35,
    -r * 0.4,
    r * 0.1,
    0,
    0,
    r * 1.1,
  );
  gr.addColorStop(0, T.c0);
  gr.addColorStop(1, T.c1);
  g.fillStyle = gr;
  g.fill();
  g.lineWidth = Math.max(2, r * 0.16);
  g.strokeStyle = OUT;
  g.lineJoin = "round";
  g.stroke();
  g.strokeStyle = "rgba(255,255,255,.55)";
  g.lineWidth = Math.max(1.5, r * 0.1);
  g.beginPath();
  g.arc(0, 0, r * 0.68, Math.PI * 1.1, Math.PI * 1.45);
  g.stroke();
  g.strokeStyle = "rgba(0,0,0,.35)";
  g.lineWidth = Math.max(1.2, r * 0.08);
  if (type === "brown") {
    g.beginPath();
    g.moveTo(-r * 0.2, -r * 0.7);
    g.lineTo(r * 0.05, -r * 0.1);
    g.lineTo(-r * 0.15, r * 0.3);
    g.moveTo(r * 0.05, -r * 0.1);
    g.lineTo(r * 0.5, r * 0.1);
    g.stroke();
  } else if (type === "magnet") {
    g.lineCap = "round";
    g.lineWidth = r * 0.5;
    g.strokeStyle = "#d4180d";
    g.beginPath();
    g.arc(0, r * 0.1, r * 0.5, 0, Math.PI);
    g.moveTo(r * 0.5, r * 0.1);
    g.lineTo(r * 0.5, -r * 0.1);
    g.moveTo(-r * 0.5, r * 0.1);
    g.lineTo(-r * 0.5, -r * 0.1);
    g.stroke();
    g.strokeStyle = "#ffffff";
    g.beginPath();
    g.moveTo(r * 0.5, -r * 0.1);
    g.lineTo(r * 0.5, -r * 0.35);
    g.moveTo(-r * 0.5, -r * 0.1);
    g.lineTo(-r * 0.5, -r * 0.35);
    g.stroke();
  } else if (type === "bolt") {
    g.fillStyle = "#16212b";
    g.beginPath();
    g.moveTo(r * 0.15, -r * 0.75);
    g.lineTo(-r * 0.4, r * 0.1);
    g.lineTo(-r * 0.02, r * 0.1);
    g.lineTo(-r * 0.2, r * 0.75);
    g.lineTo(r * 0.45, -r * 0.2);
    g.lineTo(r * 0.05, -r * 0.2);
    g.closePath();
    g.fill();
  } else if (type === "bomb") {
    g.strokeStyle = "#e9d8a6";
    g.lineWidth = Math.max(2, r * 0.16);
    g.beginPath();
    g.moveTo(0, -r * 0.85);
    g.quadraticCurveTo(r * 0.3, -r * 1.25, r * 0.6, -r * 1.15);
    g.stroke();
    g.fillStyle = "#ffcf3a";
    g.beginPath();
    g.arc(r * 0.6, -r * 1.15, r * 0.22, 0, 7);
    g.fill();
  } else if (type === "split") {
    g.fillStyle = "rgba(255,255,255,.88)";
    for (const [a, b] of [
      [0, -0.4],
      [-0.38, 0.28],
      [0.38, 0.28],
    ]) {
      g.beginPath();
      g.arc(a * r, b * r, r * 0.2, 0, 7);
      g.fill();
    }
  } else if (type === "red") {
    g.fillStyle = "#ffd54a";
    g.beginPath();
    g.moveTo(0, -r * 0.5);
    g.quadraticCurveTo(r * 0.5, 0, r * 0.1, r * 0.5);
    g.quadraticCurveTo(-r * 0.5, r * 0.3, -r * 0.2, -r * 0.1);
    g.quadraticCurveTo(-r * 0.1, 0.05 * r, 0, -r * 0.5);
    g.fill();
  }
  g.restore();
}
function drawBlock(b) {
  const T = BT[b.t],
    x = b.x,
    y = b.y,
    s = CELL,
    hr = b.hp / b.max;
  g.save();
  if (b.shake > 0) {
    g.translate(Math.sin(b.shake * 90) * 2, 0);
  }
  if (b.t === "G") g.globalAlpha = 0.8;
  g.fillStyle = T.c;
  g.strokeStyle = OUT;
  g.lineWidth = 2.5;
  g.lineJoin = "round";
  g.beginPath();
  g.roundRect(x + 1, y + 1, s - 2, s - 2, 5);
  g.fill();
  g.stroke();
  g.fillStyle = "rgba(255,255,255,.28)";
  g.fillRect(x + 4, y + 4, s - 8, 5);
  g.strokeStyle = T.d;
  g.lineWidth = 2;
  g.lineCap = "round";
  g.beginPath();
  if (b.t === "S") {
    for (let i = 0; i < 4; i++) {
      g.moveTo(x + 6 + i * 8, y + s - 8);
      g.lineTo(x + 12 + i * 8, y + 12);
    }
    g.moveTo(x + 8, y + 22);
    g.lineTo(x + 32, y + 18);
  } else if (b.t === "W") {
    g.moveTo(x + 6, y + 14);
    g.lineTo(x + s - 6, y + 14);
    g.moveTo(x + 6, y + 26);
    g.lineTo(x + s - 6, y + 26);
    g.moveTo(x + 24, y + 20);
    g.arc(x + 24, y + 20, 3, 0, 7);
  } else if (b.t === "G") {
    g.moveTo(x + 9, y + s - 12);
    g.lineTo(x + s - 12, y + 9);
    g.moveTo(x + 9, y + s - 24);
    g.lineTo(x + s - 24, y + 9);
  } else if (b.t === "T") {
    g.moveTo(x + 4, y + 11);
    g.lineTo(x + s - 4, y + 11);
    g.moveTo(x + 4, y + s - 11);
    g.lineTo(x + s - 4, y + s - 11);
  } else {
    g.moveTo(x + 4, y + s / 2);
    g.lineTo(x + s - 4, y + s / 2);
    g.moveTo(x + s / 2, y + 4);
    g.lineTo(x + s / 2, y + s / 2);
    g.moveTo(x + s / 4, y + s / 2);
    g.lineTo(x + s / 4, y + s - 4);
    g.moveTo(x + (3 * s) / 4, y + s / 2);
    g.lineTo(x + (3 * s) / 4, y + s - 4);
  }
  g.stroke();
  if (b.t === "T") {
    g.fillStyle = "#fff8e8";
    g.font = "700 13px sans-serif";
    g.textAlign = "center";
    g.fillText("TNT", x + s / 2, y + s / 2 + 5);
  }
  if (hr < 0.66) {
    g.strokeStyle = "rgba(22,33,43,.8)";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x + 10, y + 4);
    g.lineTo(x + 16, y + 16);
    g.lineTo(x + 11, y + 26);
    if (hr < 0.33) {
      g.moveTo(x + s - 8, y + 6);
      g.lineTo(x + s - 18, y + 20);
      g.lineTo(x + s - 10, y + s - 6);
      g.moveTo(x + 16, y + 16);
      g.lineTo(x + s - 18, y + 20);
    }
    g.stroke();
  }
  if (b.frozen) {
    g.fillStyle = "rgba(150,215,255,.55)";
    g.beginPath();
    g.roundRect(x + 1, y + 1, s - 2, s - 2, 5);
    g.fill();
    g.strokeStyle = "rgba(255,255,255,.9)";
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x + 6, y + s - 6);
    g.lineTo(x + 16, y + 8);
    g.moveTo(x + s - 8, y + s - 8);
    g.lineTo(x + s - 14, y + 14);
    g.stroke();
    g.strokeStyle = "#2b7fd0";
    g.lineWidth = 2.5;
    g.beginPath();
    g.roundRect(x + 1, y + 1, s - 2, s - 2, 5);
    g.stroke();
  }
  if (b.burn > 0) {
    g.fillStyle = `rgba(255,110,20,${0.25 + 0.12 * Math.sin(G.time * 18 + b.c)})`;
    g.beginPath();
    g.roundRect(x + 1, y + 1, s - 2, s - 2, 5);
    g.fill();
  }
  if (b.flash > 0) {
    g.fillStyle = `rgba(255,255,255,${b.flash * 4})`;
    g.beginPath();
    g.roundRect(x + 1, y + 1, s - 2, s - 2, 5);
    g.fill();
  }
  g.restore();
}
function drawBird(b) {
  const r = b.r,
    s = r / 20;
  g.save();
  g.translate(b.x, b.y);
  const wob =
    (b.hurt > 0 ? Math.sin(b.t * 55) * 0.18 * Math.min(1, b.hurt * 5) : 0) +
    (b.frozen > 0 ? 0 : Math.sin(b.t * 2.2 + b.id) * 0.03);
  g.rotate(wob + (b.rot || 0));
  g.scale(s, s);
  g.lineJoin = "round";
  g.lineWidth = 3;
  g.strokeStyle = OUT;
  // cauda
  let gr = g.createLinearGradient(10, 0, 52, 0);
  gr.addColorStop(0, "#1a4f96");
  gr.addColorStop(1, "#25c2a4");
  g.fillStyle = gr;
  g.beginPath();
  g.moveTo(8, -4);
  g.quadraticCurveTo(30, -22, 56, -16);
  g.lineTo(58, -6);
  g.lineTo(54, 6);
  g.quadraticCurveTo(30, 12, 8, 8);
  g.closePath();
  g.fill();
  g.stroke();
  // corpo
  g.fillStyle = "#1b1e26";
  g.beginPath();
  g.arc(0, 2, 20, 0, 7);
  g.fill();
  g.stroke();
  g.fillStyle = "#fff";
  g.beginPath();
  g.ellipse(-4, 10, 13, 9.5, 0.1, 0, 7);
  g.fill();
  g.fillStyle = "#fff";
  g.beginPath();
  g.ellipse(5, 0, 11, 7.5, 0.45, 0, 7);
  g.fill();
  g.stroke();
  g.strokeStyle = "#2f80d8";
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(10, -3);
  g.quadraticCurveTo(15, 4, 10, 9);
  g.stroke();
  g.strokeStyle = OUT;
  g.lineWidth = 3;
  // cabeça
  g.fillStyle = "#1b1e26";
  g.beginPath();
  g.arc(-9, -12, 12.5, 0, 7);
  g.fill();
  g.stroke();
  g.fillStyle = "#fff";
  g.beginPath();
  g.arc(-12, -12, 5.6, 0, 7);
  g.fill();
  g.lineWidth = 2;
  g.stroke();
  g.fillStyle = OUT;
  g.beginPath();
  g.arc(-13.2, -11.5, 2.6, 0, 7);
  g.fill();
  g.fillStyle = "#1b1e26";
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(-20, -21);
  g.lineTo(-5, -13.5);
  g.lineTo(-5, -20);
  g.closePath();
  g.fill();
  g.strokeStyle = "#fff";
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(-19, -20);
  g.lineTo(-6, -14);
  g.stroke();
  g.strokeStyle = OUT;
  g.fillStyle = "#ffb02e";
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(-20, -13);
  g.lineTo(-34, -8);
  g.lineTo(-20, -5);
  g.closePath();
  g.fill();
  g.stroke();
  if (b.lv === 2) {
    g.fillStyle = "#cf9a3a";
    g.lineWidth = 3;
    g.beginPath();
    g.arc(-9, -14, 13.5, Math.PI * 1.02, Math.PI * 1.98);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = "rgba(255,255,255,.5)";
    g.beginPath();
    g.ellipse(-13, -23, 4, 2.2, -0.5, 0, 7);
    g.fill();
  }
  if (b.lv === 3) {
    g.fillStyle = "#ffd23a";
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(-20, -21);
    g.lineTo(-19, -35);
    g.lineTo(-13, -27);
    g.lineTo(-9, -38);
    g.lineTo(-4, -27);
    g.lineTo(1, -35);
    g.lineTo(2, -21);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = "#e8322b";
    g.beginPath();
    g.arc(-9, -27, 2.6, 0, 7);
    g.fill();
  }
  if (b.frozen > 0) {
    g.fillStyle = "rgba(150,215,255,.62)";
    g.strokeStyle = "#2b7fd0";
    g.lineWidth = 3;
    g.beginPath();
    g.roundRect(-26, -30, 56, 56, 16);
    g.fill();
    g.stroke();
    g.strokeStyle = "rgba(255,255,255,.95)";
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(-16, 16);
    g.lineTo(-4, -18);
    g.moveTo(14, 18);
    g.lineTo(18, -6);
    g.stroke();
  }
  if (b.burn > 0) {
    g.fillStyle = `rgba(255,100,20,${0.25 + 0.1 * Math.sin(G.time * 20)})`;
    g.beginPath();
    g.arc(0, 0, 26, 0, 7);
    g.fill();
  }
  if (b.hurt > 0) {
    g.fillStyle = `rgba(255,255,255,${Math.min(0.6, b.hurt * 3)})`;
    g.beginPath();
    g.arc(0, 0, 24, 0, 7);
    g.fill();
  }
  g.restore();
  if (b.hp < b.max) {
    const w = 44 * s,
      x = b.x - w / 2,
      y = b.y - r - 22 * s - 6;
    g.fillStyle = "rgba(22,33,43,.9)";
    g.beginPath();
    g.roundRect(x - 2, y - 2, w + 4, 9, 5);
    g.fill();
    g.fillStyle =
      b.hp / b.max > 0.5
        ? "#5fd14b"
        : b.hp / b.max > 0.25
          ? "#ffc021"
          : "#ff4b3a";
    g.beginPath();
    g.roundRect(x, y, Math.max(3, (w * b.hp) / b.max), 5, 3);
    g.fill();
  }
}

/* ---------- ESTILINGUE, BRAÇO E MÃO ---------- */
function woodPath(pts, w0, w1) {}
function drawSlingBack() {
  g.save();
  g.lineCap = "round";
  g.lineJoin = "round";
  // haste traseira
  g.strokeStyle = OUT;
  g.lineWidth = 24;
  g.beginPath();
  g.moveTo(AX, AY + 66);
  g.lineTo(AX - 20, AY - 2);
  g.stroke();
  g.strokeStyle = "#a9581f";
  g.lineWidth = 18;
  g.beginPath();
  g.moveTo(AX, AY + 66);
  g.lineTo(AX - 20, AY - 2);
  g.stroke();
  g.restore();
}
function drawSlingFront() {
  g.save();
  g.lineCap = "round";
  g.lineJoin = "round";
  // poste
  g.fillStyle = "#e48a3b";
  g.strokeStyle = OUT;
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(AX - 15, GY + 4);
  g.lineTo(AX - 11, AY + 70);
  g.lineTo(AX + 11, AY + 70);
  g.lineTo(AX + 15, GY + 4);
  g.closePath();
  g.fill();
  g.stroke();
  g.strokeStyle = "rgba(120,60,15,.6)";
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(AX - 4, GY - 4);
  g.lineTo(AX - 3, AY + 76);
  g.moveTo(AX + 5, GY - 10);
  g.lineTo(AX + 5, AY + 80);
  g.stroke();
  // haste frontal
  g.strokeStyle = OUT;
  g.lineWidth = 26;
  g.beginPath();
  g.moveTo(AX, AY + 70);
  g.lineTo(AX + 21, AY - 3);
  g.stroke();
  g.strokeStyle = "#ee9a4a";
  g.lineWidth = 20;
  g.beginPath();
  g.moveTo(AX, AY + 70);
  g.lineTo(AX + 21, AY - 3);
  g.stroke();
  g.strokeStyle = "rgba(255,255,255,.35)";
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(AX + 3, AY + 60);
  g.lineTo(AX + 16, AY + 8);
  g.stroke();
  // amarras
  g.fillStyle = "#ffd166";
  g.strokeStyle = OUT;
  g.lineWidth = 2.5;
  for (const [x, y] of [
    [AX - 20, AY - 8],
    [AX + 21, AY - 8],
  ]) {
    g.beginPath();
    g.roundRect(x - 9, y - 5, 18, 11, 3);
    g.fill();
    g.stroke();
  }
  g.restore();
}
function drawBand(tx, ty, px, py, front) {
  g.save();
  g.lineCap = "round";
  const tension = clamp(Math.hypot(AX - px, AY - py) / MAXPULL, 0, 1),
    w = (front ? 10 : 8) - 3 * tension;
  g.strokeStyle = OUT;
  g.lineWidth = w + 4;
  g.beginPath();
  g.moveTo(tx, ty);
  g.lineTo(px, py);
  g.stroke();
  g.strokeStyle = front ? "#ffcf4a" : "#d79a1c";
  g.lineWidth = w;
  g.beginPath();
  g.moveTo(tx, ty);
  g.lineTo(px, py);
  g.stroke();
  g.restore();
}
function drawArmHand(hx, hy, holdStone, pinch) {
  const bx = hx - 380,
    by = hy + 230,
    a = Math.atan2(hy - by, hx - bx);
  g.save();
  g.lineCap = "round";
  g.lineJoin = "round";
  const mx = lerp(bx, hx, 0.5),
    my = lerp(by, hy, 0.5);
  // manga
  g.strokeStyle = OUT;
  g.lineWidth = 52;
  g.beginPath();
  g.moveTo(bx, by);
  g.lineTo(mx, my);
  g.stroke();
  g.strokeStyle = "#2f8f7a";
  g.lineWidth = 46;
  g.beginPath();
  g.moveTo(bx, by);
  g.lineTo(mx, my);
  g.stroke();
  g.strokeStyle = "rgba(255,255,255,.2)";
  g.lineWidth = 8;
  g.beginPath();
  g.moveTo(bx, by - 12);
  g.lineTo(mx, my - 12);
  g.stroke();
  g.strokeStyle = "#1f6b5a";
  g.lineWidth = 46;
  g.beginPath();
  g.moveTo(mx - 3, my + 2);
  g.lineTo(mx + 3, my - 2);
  g.stroke();
  // antebraço
  g.strokeStyle = OUT;
  g.lineWidth = 38;
  g.beginPath();
  g.moveTo(mx, my);
  g.lineTo(hx - 22 * Math.cos(a), hy - 22 * Math.sin(a));
  g.stroke();
  g.strokeStyle = "#e9b28d";
  g.lineWidth = 32;
  g.beginPath();
  g.moveTo(mx, my);
  g.lineTo(hx - 22 * Math.cos(a), hy - 22 * Math.sin(a));
  g.stroke();
  g.strokeStyle = "rgba(255,230,205,.5)";
  g.lineWidth = 7;
  g.beginPath();
  g.moveTo(mx, my - 8);
  g.lineTo(hx - 22 * Math.cos(a), hy - 22 * Math.sin(a) - 8);
  g.stroke();
  g.translate(hx, hy);
  g.rotate(a);
  // palma
  g.fillStyle = "#e9b28d";
  g.strokeStyle = OUT;
  g.lineWidth = 3;
  g.beginPath();
  g.ellipse(-12, 0, 19, 17, 0, 0, 7);
  g.fill();
  g.stroke();
  // dedos recolhidos
  g.fillStyle = "#d99a74";
  for (let i = 0; i < 3; i++) {
    g.beginPath();
    g.ellipse(-8 + i * 3, 12 + i * 0 - 3, 9, 6, 0.3, 0, 7);
  }
  g.fillStyle = "#dca07a";
  g.beginPath();
  g.ellipse(-14, 13, 13, 7, 0, 0, 7);
  g.fill();
  g.stroke();
  if (holdStone)
    drawStone(holdStone, 16, 0, STONE[holdStone].r * 0.95, G.time * 2);
  const k = pinch;
  // indicador e polegar
  g.fillStyle = "#e9b28d";
  g.strokeStyle = OUT;
  g.lineWidth = 3;
  g.beginPath();
  g.roundRect(-8, -13 - 6 * (1 - k), 30, 11, 6);
  g.fill();
  g.stroke();
  g.beginPath();
  g.roundRect(-8, 3 + 6 * (1 - k), 27, 11, 6);
  g.fill();
  g.stroke();
  g.fillStyle = "rgba(255,225,205,.8)";
  g.beginPath();
  g.arc(19, -8 - 6 * (1 - k), 3, 0, 7);
  g.arc(17, 9 + 6 * (1 - k), 3, 0, 7);
  g.fill();
  g.restore();
}
function drawPouch(x, y) {
  g.save();
  g.translate(x, y);
  g.fillStyle = "#8c5a2e";
  g.strokeStyle = OUT;
  g.lineWidth = 3;
  g.beginPath();
  g.ellipse(0, 0, 19, 13, 0, 0, 7);
  g.fill();
  g.stroke();
  g.strokeStyle = "rgba(255,220,150,.6)";
  g.lineWidth = 1.5;
  g.setLineDash([3, 3]);
  g.beginPath();
  g.ellipse(0, 0, 14, 9, 0, 0, 7);
  g.stroke();
  g.setLineDash([]);
  g.restore();
}

/* ---------- ESTADO E FÍSICA ---------- */
const G = {
  started: false,
  level: 0,
  score: 0,
  state: "load",
  time: 0,
  last: 0,
  blocks: [],
  grid: new Map(),
  birds: [],
  stones: [],
  fallers: [],
  parts: [],
  counts: {},
  sel: "red",
  pouch: { x: AX, y: AY + 4 },
  hand: { x: -300, y: GY + 200 },
  loadT: 0,
  loaded: null,
  aim: false,
  shake: 0,
  slow: 0,
  calm: 0,
  endT: -1,
  over: false,
  nx: 0,
  hintOn: true,
};
const key = (c, r) => c + "," + r;
function loadLevel(n) {
  const L = n === "inf" ? G.infL : LEVELS[n];
  G.level = n;
  G.score = G.base || 0;
  G.blocks = [];
  G.grid = new Map();
  G.birds = [];
  G.stones = [];
  G.fallers = [];
  G.parts = [];
  G.counts = makeCounts(L);
  G.total0 = Object.values(G.counts).reduce((a, v) => a + v, 0);
  G.over = false;
  G.endT = -1;
  G.calm = 0;
  G.dry = 0;
  const rows = L.map.length,
    nx = 1500 - L.cols * CELL;
  G.nx = nx;
  G.wallX = nx + L.cols * CELL + 28;
  let id = 0;
  L.map.forEach((row, ri) => {
    const r = rows - 1 - ri;
    row.split(" ").forEach((tk, c) => {
      if (tk === ".") return;
      if (BT[tk]) {
        const b = {
          c,
          r,
          x: nx + c * CELL,
          y: GY - (r + 1) * CELL,
          t: tk,
          hp: BT[tk].hp,
          max: BT[tk].hp,
          burn: 0,
          frozen: false,
          flash: 0,
          shake: 0,
          spread: 0,
          dead: false,
        };
        G.blocks.push(b);
        G.grid.set(key(c, r), b);
      } else {
        const lv = +tk,
          T = BIRD[lv];
        G.birds.push({
          id: id++,
          lv,
          r: T.r,
          hp: Math.round(T.hp * (L.hpMul || 1)),
          max: Math.round(T.hp * (L.hpMul || 1)),
          x: nx + c * CELL + CELL / 2,
          y: GY - r * CELL - T.r,
          vx: 0,
          vy: 0,
          rest: true,
          dead: false,
          frozen: 0,
          burn: 0,
          hurt: 0,
          t: Math.random() * 9,
          rot: 0,
        });
      }
    });
  });
  G.sel = SKEYS.find((k) => G.counts[k] > 0) || "red";
  buildTray();
  updHud();
  startLoad();
  document.getElementById("lvl").textContent =
    n === "inf" ? "Onda " + G.inf.wave : "Fase " + (n + 1);
  document.getElementById("end").hidden = true;
}
function buildTray() {
  const t = document.getElementById("tray");
  t.innerHTML = "";
  SKEYS.forEach((k, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "st";
    b.dataset.k = k;
    b.innerHTML = `<i class="gem ${k}"></i><span>${STONE[k].name}<small>${i + 1} · ${SDESC[k]}</small></span><span class="n">${G.counts[k]}</span>`;
    b.onclick = () => selectStone(k);
    t.appendChild(b);
  });
}
function updHud() {
  document.querySelectorAll("#tray .st").forEach((b) => {
    const k = b.dataset.k;
    b.classList.toggle("sel", k === G.sel);
    b.classList.toggle("out", G.counts[k] <= 0);
    b.querySelector(".n").textContent = G.counts[k];
  });
  document.getElementById("birds").innerHTML = G.birds
    .map((b) => `<i class="${b.dead ? "x" : ""}"></i>`)
    .join("");
  document.getElementById("score").textContent = G.score;
}
function selectStone(k) {
  if (G.counts[k] <= 0) return;
  G.sel = k;
  if (G.state === "ready" || G.state === "load") G.loaded = k;
  updHud();
}
function startLoad() {
  if (!SKEYS.some((k) => G.counts[k] > 0)) {
    G.state = "noammo";
    return;
  }
  if (G.counts[G.sel] <= 0) G.sel = SKEYS.find((k) => G.counts[k] > 0);
  G.state = "load";
  G.loadT = 0;
  G.loaded = null;
  G.pouch = { x: AX, y: AY + 4 };
  updHud();
}
/* partículas */
function P(o) {
  if (G.parts.length > 520) return;
  G.parts.push(
    Object.assign(
      {
        k: "c",
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        life: 1,
        max: 1,
        size: 4,
        col: "#fff",
        rot: 0,
        vr: 0,
        g: 0,
        drag: 1,
        grow: 0,
        add: false,
      },
      o,
      { max: o.life },
    ),
  );
}
function burst(x, y, n, col, spd, sz, life, gv) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283,
      v = rnd(0.3, 1) * spd;
    P({
      k: "r",
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v - spd * 0.3,
      life: rnd(0.5, 1) * life,
      size: rnd(0.5, 1) * sz,
      col,
      rot: Math.random() * 6,
      vr: rnd(-12, 12),
      g: gv || 1400,
    });
  }
}
function popup(x, y, txt, col) {
  P({ k: "t", x, y, vy: -60, life: 1.1, size: 22, col: col || "#fff", txt });
}
const pan = (x) => clamp((x - 800) / 800, -1, 1);
function addScore(p, x, y) {
  G.score += p;
  popup(x, y, "+" + p, "#fff");
  document.getElementById("score").textContent = G.score;
}

function ccr(cx, cy, r, b) {
  const px = clamp(cx, b.x, b.x + CELL),
    py = clamp(cy, b.y, b.y + CELL);
  let dx = cx - px,
    dy = cy - py;
  const d2 = dx * dx + dy * dy;
  if (d2 >= r * r) return null;
  if (d2 < 1e-6) {
    const l = cx - b.x,
      rg = b.x + CELL - cx,
      t = cy - b.y,
      bt = b.y + CELL - cy,
      m = Math.min(l, rg, t, bt);
    if (m === t) return { nx: 0, ny: -1, pen: t + r };
    if (m === bt) return { nx: 0, ny: 1, pen: bt + r };
    if (m === l) return { nx: -1, ny: 0, pen: l + r };
    return { nx: 1, ny: 0, pen: rg + r };
  }
  const d = Math.sqrt(d2);
  return { nx: dx / d, ny: dy / d, pen: r - d };
}
function hurtBlock(b, d, sx, sy) {
  if (b.dead) return;
  b.hp -= d;
  b.flash = 0.12;
  b.shake = 0.15;
  if (b.t === "M") A.clay(pan(b.x));
  else if (b.t === "G") A.glass(pan(b.x));
  else A.straw(pan(b.x));
  burst(b.x + 20, b.y + 20, 3, BT[b.t].c, 260, 6, 0.6);
  if (b.hp <= 0) killBlock(b);
}
function killBlock(b) {
  b.dead = true;
  G.grid.delete(key(b.c, b.r));
  G.dirty = true;
  burst(b.x + 20, b.y + 20, 9, BT[b.t].c, 380, 9, 0.9);
  burst(b.x + 20, b.y + 20, 4, BT[b.t].d, 300, 7, 0.9);
  for (let i = 0; i < 3; i++)
    P({
      x: b.x + 20,
      y: b.y + 20,
      vx: rnd(-50, 50),
      vy: rnd(-90, -20),
      life: 0.9,
      size: rnd(14, 24),
      col: "rgba(230,220,200,.55)",
      grow: 30,
    });
  addScore(BT[b.t].pts, b.x + 20, b.y);
  if (b.t === "G") burst(b.x + 20, b.y + 20, 8, "#ffffff", 420, 5, 0.7);
  if (b.t === "T") blast(b.x + 20, b.y + 20, 105, 1.2);
}
function ignite(b) {
  if (b.dead || BT[b.t].fl === 0) return;
  if (b.frozen) {
    b.frozen = false;
    burst(b.x + 20, b.y + 20, 6, "#bfe6ff", 200, 5, 0.6);
    return;
  }
  if (b.burn <= 0) {
    b.burn = 4.5;
    b.spread = 0.4;
    A.fire(pan(b.x));
  }
}
function igniteBird(o) {
  if (o.dead) return;
  if (o.frozen > 0) {
    o.frozen = 0;
    return;
  }
  if (o.burn <= 0) o.burn = 3.5;
}
function freezeArea(x, y, rad) {
  A.ice(pan(x));
  for (const b of G.blocks) {
    if (b.dead) continue;
    if (Math.hypot(b.x + 20 - x, b.y + 20 - y) < rad + 22) {
      b.frozen = true;
      b.burn = 0;
    }
  }
  for (const o of G.birds) {
    if (o.dead) continue;
    if (Math.hypot(o.x - x, o.y - y) < rad + o.r) {
      o.frozen = 8;
      o.burn = 0;
    }
  }
  for (let i = 0; i < 22; i++) {
    const a = Math.random() * 6.283,
      v = rnd(60, 300);
    P({
      k: "c",
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      life: 0.8,
      size: rnd(3, 7),
      col: i % 2 ? "#e8f6ff" : "#7fc4ff",
      g: 300,
      drag: 0.96,
    });
  }
  P({ k: "ring", x, y, life: 0.4, size: rad, col: "#8fd0ff" });
}
function hurtBird(o, d, imp) {
  if (o.dead) return;
  if (imp && o.frozen > 0) d *= 2.2;
  o.hp -= d;
  o.hurt = 0.3;
  if (o.hp <= 0) {
    o.dead = true;
    A.pop(pan(o.x));
    G.shake = Math.max(G.shake, 8);
    for (let i = 0; i < 16; i++)
      P({
        k: "f",
        x: o.x,
        y: o.y,
        vx: rnd(-260, 260),
        vy: rnd(-300, 60),
        life: rnd(1.4, 2.4),
        size: rnd(7, 12),
        col: i % 2 ? "#fff" : "#1b1e26",
        rot: Math.random() * 6,
        vr: rnd(-8, 8),
        g: 260,
        drag: 0.97,
      });
    burst(o.x, o.y, 10, "#ffd23a", 420, 6, 0.7);
    P({ k: "ring", x: o.x, y: o.y, life: 0.35, size: 60, col: "#fff" });
    addScore(BIRD[o.lv].pts, o.x, o.y - 30);
    updHud();
  }
}
function supportCheck() {
  G.dirty = false;
  const seen = new Set(),
    q = [];
  for (const b of G.blocks)
    if (!b.dead && b.r === 0) {
      seen.add(b);
      q.push(b);
    }
  while (q.length) {
    const b = q.pop();
    for (const [dc, dr] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const n = G.grid.get(key(b.c + dc, b.r + dr));
      if (n && !seen.has(n)) {
        seen.add(n);
        q.push(n);
      }
    }
  }
  let any = false;
  for (const b of G.blocks) {
    if (b.dead || seen.has(b)) continue;
    b.dead = true;
    G.grid.delete(key(b.c, b.r));
    any = true;
    G.fallers.push({
      x: b.x,
      y: b.y,
      vy: rnd(0, 60),
      vx: rnd(-30, 30),
      rot: 0,
      vr: rnd(-2, 2),
      t: b.t,
      hp: b.hp,
      max: b.max,
      frozen: b.frozen,
      burn: b.burn,
    });
  }
  if (any) {
    A.crash(0);
    G.shake = Math.max(G.shake, 10);
  }
}
function stepFallers(dt) {
  for (let i = G.fallers.length - 1; i >= 0; i--) {
    const f = G.fallers[i];
    f.vy += 1700 * dt;
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    f.rot += f.vr * dt;
    let hit = f.y + CELL >= GY;
    if (!hit) {
      for (const o of G.birds) {
        if (o.dead) continue;
        const c = ccr(o.x, o.y, o.r, { x: f.x + 4, y: f.y + 4 });
        const cc = ccr(o.x, o.y, o.r, { x: f.x, y: f.y });
        if (cc) {
          hurtBird(o, f.vy * 0.13, true);
          o.vy += f.vy * 0.2;
          o.rest = false;
          hit = true;
        }
      }
    }
    if (!hit) {
      for (const b of G.blocks) {
        if (b.dead) continue;
        if (
          f.x < b.x + CELL - 4 &&
          f.x + CELL - 4 > b.x &&
          f.y < b.y + CELL - 4 &&
          f.y + CELL > b.y + 6
        ) {
          hurtBlock(b, f.vy * 0.03, 0, 0);
          hit = true;
          break;
        }
      }
    }
    if (hit) {
      burst(f.x + 20, f.y + 20, 8, BT[f.t].c, 300, 8, 0.8);
      A.crash(pan(f.x));
      G.fallers.splice(i, 1);
      addScore(5, f.x + 20, f.y);
    }
  }
}
function stepStone(s, dt) {
  const sp = Math.hypot(s.vx, s.vy),
    n = clamp(Math.ceil((sp * dt) / 7), 1, 14),
    h = dt / n,
    T = STONE[s.type];
  for (let i = 0; i < n && !s.dead; i++) {
    s.vy += GRAV * h;
    s.x += s.vx * h;
    s.y += s.vy * h;
    if (s.y + s.r >= GY) {
      s.y = GY - s.r;
      const vn = s.vy;
      if (vn > 120) {
        s.vy = -vn * 0.32;
        s.vx *= 0.78;
        burst(s.x, GY, 5, "#7a5236", 200, 5, 0.5);
        A.thud(pan(s.x), 0.5);
        if (s.type === "red")
          for (const b of G.blocks)
            if (
              !b.dead &&
              Math.abs(b.x + 20 - s.x) < 40 &&
              b.y + CELL >= GY - 4
            )
              ignite(b);
      } else {
        s.vy = 0;
        s.vx *= 0.9;
      }
    }
    for (const b of G.blocks) {
      if (b.dead) continue;
      const c = ccr(s.x, s.y, s.r, b);
      if (!c) continue;
      const vn = -(s.vx * c.nx + s.vy * c.ny);
      if (vn > 0) {
        let d =
          0.058 *
          T.m *
          vn *
          (b.frozen ? 2.6 : 1) *
          (s.type === "brown" ? 1.2 : 1);
        if (vn < 70) d = 0;
        if (d > 0) hurtBlock(b, d);
        if (s.type === "red" && vn > 120) ignite(b);
        if (b.dead) {
          const f = s.type === "brown" ? 0.1 : 0.4;
          s.vx += c.nx * vn * f;
          s.vy += c.ny * vn * f;
        } else {
          s.vx += c.nx * vn * 1.22;
          s.vy += c.ny * vn * 1.22;
          s.vx *= 0.9;
          s.vy *= 0.9;
          s.x += c.nx * c.pen;
          s.y += c.ny * c.pen;
        }
        if (vn > 250) G.shake = Math.max(G.shake, Math.min(9, vn / 160));
      } else if (!b.dead) {
        s.x += c.nx * c.pen;
        s.y += c.ny * c.pen;
      }
    }
    for (const o of G.birds) {
      if (o.dead) continue;
      const dx = s.x - o.x,
        dy = s.y - o.y,
        d = Math.hypot(dx, dy),
        rr = s.r + o.r * 0.92;
      if (d < rr && d > 0) {
        const nx = dx / d,
          ny = dy / d,
          vn = -(s.vx * nx + s.vy * ny);
        if (vn > 0) {
          const dm = vn < 70 ? 0 : 0.075 * T.m * vn;
          if (dm > 0) {
            hurtBird(o, dm, true);
            if (s.type === "red") igniteBird(o);
          }
          const mass = o.r / 18;
          o.vx -= (nx * vn * T.m * 0.5) / mass;
          o.vy -= (ny * vn * T.m * 0.5) / mass;
          o.rest = false;
          if (o.dead) {
            s.vx += nx * vn * 0.3;
            s.vy += ny * vn * 0.3;
          } else {
            s.vx += nx * vn * 1.3;
            s.vy += ny * vn * 1.3;
          }
          if (vn > 250) G.shake = Math.max(G.shake, 6);
        }
        s.x += nx * (rr - d);
        s.y += ny * (rr - d);
      }
    }
  }
  s.rot += s.vx * dt * 0.02;
  s.age += dt;
  // rastros
  if (sp > 200) {
    if (s.type === "red")
      P({
        x: s.x,
        y: s.y,
        vx: rnd(-30, 30),
        vy: rnd(-60, -10),
        life: 0.45,
        size: rnd(8, 14),
        col: Math.random() < 0.5 ? "#ffb02e" : "#ff5a1f",
        grow: -14,
        add: true,
      });
    else if (s.type === "split")
      P({
        x: s.x,
        y: s.y,
        vx: rnd(-30, 30),
        vy: rnd(-10, 40),
        life: 0.5,
        size: rnd(3, 6),
        col: Math.random() < 0.5 ? "#f0e0ff" : "#b27bff",
        g: 200,
      });
    else if (s.type === "bomb")
      P({
        x: s.x,
        y: s.y,
        vx: rnd(-80, 80),
        vy: rnd(-80, 80),
        life: 0.3,
        size: rnd(2, 5),
        col: "#ffb02e",
        add: true,
      });
    else
      P({
        x: s.x,
        y: s.y,
        vx: rnd(-20, 20),
        vy: rnd(-20, 20),
        life: 0.5,
        size: rnd(8, 14),
        col: "rgba(120,90,60,.35)",
        grow: 12,
      });
    if (s.boost > 0) {
      s.boost -= dt;
      P({
        x: s.x,
        y: s.y,
        vx: -s.vx * 0.1,
        vy: rnd(-40, 40),
        life: 0.3,
        size: rnd(6, 10),
        col: "rgba(255,240,120,.7)",
        add: true,
      });
    }
  }
  const slow = Math.hypot(s.vx, s.vy) < 35 && s.y + s.r >= GY - 3;
  s.rest = slow ? s.rest + dt : 0;
  if (s.rest > 0.6 || s.age > 9 || s.x > 1900 || s.x < -300) s.dead = true;
}
function stepBird(o, dt) {
  if (o.dead) return;
  o.t += dt;
  if (o.hurt > 0) o.hurt -= dt;
  if (o.frozen > 0) o.frozen -= dt;
  if (o.burn > 0) {
    o.burn -= dt;
    hurtBird(o, 13 * dt, false);
    if (Math.random() < dt * 30)
      P({
        x: o.x + rnd(-o.r, o.r),
        y: o.y - o.r * 0.5,
        vx: rnd(-20, 20),
        vy: rnd(-130, -60),
        life: 0.5,
        size: rnd(8, 13),
        col: Math.random() < 0.5 ? "#ffb02e" : "#ff5a1f",
        grow: -12,
        add: true,
      });
  }
  if (o.dead) return;
  if (o.rest) {
    let sup = false;
    for (const b of G.blocks) {
      if (
        !b.dead &&
        Math.abs(o.x - (b.x + 20)) < 20 + o.r * 0.7 &&
        Math.abs(o.y + o.r - b.y) < 6
      ) {
        sup = true;
        break;
      }
    }
    if (!sup && o.y + o.r < GY - 3) o.rest = false;
    if (o.burn > 0 && o.rest) return;
    return;
  }
  o.vy += GRAV * dt;
  o.x += o.vx * dt;
  o.y += o.vy * dt;
  o.rot += o.vx * dt * 0.004;
  const wl = G.wallX || WW - 50;
  if (o.x > wl - o.r) {
    o.x = wl - o.r;
    if (o.vx > 0) o.vx *= -0.35;
  }
  if (o.x < o.r + 8) {
    o.x = o.r + 8;
    if (o.vx < 0) o.vx *= -0.35;
  }
  if (o.y + o.r >= GY) {
    o.y = GY - o.r;
    if (o.vy > 420) hurtBird(o, (o.vy - 380) * 0.13, false);
    o.vy = 0;
    o.vx *= 0.5;
    if (Math.abs(o.vx) < 30) {
      o.rest = true;
      o.vx = 0;
      o.rot = 0;
    }
  }
  for (const b of G.blocks) {
    if (b.dead) continue;
    const c = ccr(o.x, o.y, o.r * 0.9, b);
    if (!c) continue;
    const vn = -(o.vx * c.nx + o.vy * c.ny);
    if (vn > 0) {
      if (vn > 430) hurtBird(o, (vn - 380) * 0.13, false);
      o.vx += c.nx * vn * 1.12;
      o.vy += c.ny * vn * 1.12;
      o.vx *= 0.8;
    }
    o.x += c.nx * c.pen;
    o.y += c.ny * c.pen;
    if (c.ny < -0.6 && Math.abs(o.vy) < 120) {
      o.rest = true;
      o.vx = 0;
      o.vy = 0;
      o.rot = 0;
    }
  }
}
function stepFire(dt) {
  for (const b of G.blocks) {
    if (b.dead) continue;
    if (b.flash > 0) b.flash -= dt;
    if (b.shake > 0) b.shake -= dt;
    if (b.burn > 0) {
      b.burn -= dt;
      hurtBlock(b, BT[b.t].fl * dt);
      if (b.dead) continue;
      if (Math.random() < dt * 26)
        P({
          x: b.x + rnd(6, 34),
          y: b.y + rnd(4, 20),
          vx: rnd(-20, 20),
          vy: rnd(-150, -70),
          life: 0.55,
          size: rnd(9, 16),
          col: Math.random() < 0.5 ? "#ffb02e" : "#ff5a1f",
          grow: -14,
          add: true,
        });
      if (Math.random() < dt * 5)
        P({
          x: b.x + 20,
          y: b.y,
          vx: rnd(-15, 15),
          vy: rnd(-60, -30),
          life: 1,
          size: rnd(10, 18),
          col: "rgba(60,60,60,.35)",
          grow: 16,
        });
      b.spread -= dt;
      if (b.spread <= 0) {
        b.spread = 0.55;
        for (const [dc, dr] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          const n = G.grid.get(key(b.c + dc, b.r + dr));
          if (n && Math.random() < 0.35) ignite(n);
        }
        for (const o of G.birds)
          if (
            !o.dead &&
            Math.abs(o.x - b.x - 20) < o.r + 26 &&
            Math.abs(o.y - b.y - 20) < o.r + 30 &&
            Math.random() < 0.5
          )
            igniteBird(o);
      }
    }
  }
}
function updateParts(dt) {
  for (let i = G.parts.length - 1; i >= 0; i--) {
    const p = G.parts[i];
    p.life -= dt;
    if (p.life <= 0) {
      G.parts.splice(i, 1);
      continue;
    }
    p.vy += p.g * dt;
    p.vx *= Math.pow(p.drag, dt * 60);
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.rot += p.vr * dt;
    p.size += p.grow * dt;
    if (p.k === "r" && p.y > GY - 2) {
      p.y = GY - 2;
      p.vy *= -0.3;
      p.vx *= 0.6;
      p.vr *= 0.5;
    }
    if (p.k === "f" && p.y > GY - 3) {
      p.y = GY - 3;
      p.vx = 0;
      p.vy = 0;
      p.vr = 0;
    }
    if (p.k === "f" && p.y < GY - 3)
      p.vx += Math.sin(G.time * 8 + i) * 140 * dt;
  }
}
function launch() {
  const dx = AX - G.pouch.x,
    dy = AY - G.pouch.y,
    len = Math.hypot(dx, dy);
  G.aim = false;
  A.stretchStop();
  if (len < 22) {
    G.pouch = { x: AX, y: AY + 4 };
    return;
  }
  const k = G.loaded,
    T = STONE[k],
    v = len * KPULL * T.speed;
  G.stones.push({
    type: k,
    x: G.pouch.x,
    y: G.pouch.y,
    vx: (dx / len) * v,
    vy: (dy / len) * v,
    r: T.r,
    m: T.m,
    rot: 0,
    age: 0,
    rest: 0,
    dead: false,
    boost: 0,
    used: false,
    fz: 0,
  });
  G.counts[k]--;
  G.loaded = null;
  G.state = "fly";
  G.shots = (G.shots || 0) + 1;
  G.calm = 0;
  A.twang(len / MAXPULL);
  A.whoosh(0.35, -0.3);
  G.pouch = { x: AX, y: AY + 4 };
  G.snap = 0.35;
  if (G.hintOn) {
    G.hintOn = false;
    document.getElementById("hint").style.opacity = 0;
  }
  updHud();
}
const CXL = { x: 600, y: 140, r: 58 };
function activate() {
  const s = G.stones.find((q) => !q.dead && !q.used && ACT.includes(q.type));
  if (!s) return;
  s.used = true;
  if (s.type === "bomb") return explode(s);
  if (s.type === "magnet") {
    s.mag = 1.5;
    A.pop(pan(s.x));
    burst(s.x, s.y, 10, "#6ec3ff", 220, 5, 0.5, 0);
    return;
  }
  if (s.type === "bolt") return lightning(s);
  const sp = Math.hypot(s.vx, s.vy),
    a0 = Math.atan2(s.vy, s.vx);
  [-0.2, 0, 0.2].forEach((da, i) => {
    const vx = Math.cos(a0 + da) * sp,
      vy = Math.sin(a0 + da) * sp;
    if (i === 1) {
      s.vx = vx;
      s.vy = vy;
      return;
    }
    G.stones.push({
      type: "split",
      x: s.x,
      y: s.y,
      vx,
      vy,
      r: s.r * 0.9,
      m: s.m,
      rot: 0,
      age: s.age,
      rest: 0,
      dead: false,
      boost: 0,
      used: true,
      fz: 0,
    });
  });
  burst(s.x, s.y, 12, "#c79bff", 260, 5, 0.5, 0);
  A.pop(pan(s.x));
}
function explode(s) {
  s.dead = true;
  blast(s.x, s.y, 100, 1);
}
function blast(x, y, R, k) {
  for (const b of G.blocks) {
    if (b.dead) continue;
    const d = Math.hypot(b.x + 20 - x, b.y + 20 - y);
    if (d < R + 20) hurtBlock(b, (130 * (1 - d / (R + 20)) + 10) * k);
  }
  for (const o of G.birds) {
    if (o.dead) continue;
    const dx = o.x - x,
      dy = o.y - y,
      d = Math.hypot(dx, dy) || 1;
    if (d < R + o.r) {
      const f = 1 - d / (R + o.r);
      hurtBird(o, (95 * f + 15) * k, true);
      o.vx += (dx / d) * 320 * f;
      o.vy += (dy / d) * 320 * f - 120 * f;
      o.rest = false;
    }
  }
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * 6.283,
      v = rnd(120, 460);
    P({
      x,
      y,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      life: rnd(0.3, 0.6),
      size: rnd(4, 9),
      col: i % 2 ? "#ffb02e" : "#ff5a1f",
      grow: -8,
      add: true,
      drag: 0.94,
    });
  }
  burst(x, y, 10, "#4a4a4a", 200, 9, 0.9, 0);
  P({ k: "ring", x, y, life: 0.35, size: R, col: "#ffb02e" });
  G.shake = Math.max(G.shake, 12);
  G.dirty = true;
  A.crash(pan(x));
}
function finishCheck(dt) {
  const alive = G.birds.filter((b) => !b.dead).length;
  if (G.over) return;
  if (alive === 0) {
    G.endT = G.endT < 0 ? 1.1 : G.endT;
    G.endT -= dt;
    if (G.endT <= 0) {
      G.over = true;
      endScreen(true);
    }
    return;
  }
  if (
    SKEYS.some((k) => G.counts[k] > 0) ||
    G.state === "aim" ||
    G.state === "ready"
  )
    return;
  G.dry = (G.dry || 0) + dt;
  const busy =
    G.stones.some((s) => Math.hypot(s.vx, s.vy) > 60) ||
    G.fallers.length > 0 ||
    G.blocks.some((b) => b.burn > 0) ||
    G.birds.some((b) => !b.dead && (b.burn > 0 || !b.rest)) ||
    G.state === "fly";
  G.calm = busy ? 0 : G.calm + dt;
  if (G.calm > 0.9 || G.dry > 6.5) {
    G.over = true;
    endScreen(false);
  }
}
function endScreen(win) {
  const last = G.level >= LEVELS.length - 1;
  document.getElementById("endt").textContent = win
    ? last
      ? "Floresta limpa!"
      : "Fase vencida!"
    : "Acabaram as pedras";
  document.getElementById("endp").textContent = win
    ? `Pontos: ${G.score}. Você usou ${G.shots || 0} ${G.shots === 1 ? "pedra" : "pedras"}.`
    : "Ainda restam pássaros no ninho. Tente outra combinação de pedras.";
  const b = document.getElementById("next");
  b.textContent = win
    ? last
      ? "Jogar de novo"
      : "Próxima fase"
    : "Tentar de novo";
  b.onclick = () => {
    A.init();
    if (win) {
      if (last) {
        G.base = 0;
        loadLevel(0);
      } else {
        G.base = G.score;
        loadLevel(G.level + 1);
      }
    } else loadLevel(G.level);
    G.shots = 0;
  };
  document.getElementById("end").hidden = false;
  win ? A.win() : A.lose();
}
function update(dt) {
  if (G.shake > 0) G.shake = Math.max(0, G.shake - dt * 40);
  // mão e carregamento
  const rest = { x: AX, y: AY + 4 },
    pile = { x: 112, y: GY - 26 },
    off = { x: AX - 340, y: GY + 230 };
  if (G.state === "load") {
    G.loadT += dt;
    const t = G.loadT;
    if (t < 0.4) {
      const e = ease(t / 0.4);
      G.hand = { x: lerp(off.x, pile.x, e), y: lerp(off.y, pile.y, e) };
    } else if (t < 0.52) {
      G.hand = { x: pile.x, y: pile.y };
      if (!G.loaded) {
        G.loaded = G.sel;
        A.pick();
      }
    } else if (t < 1) {
      const e = ease((t - 0.52) / 0.48);
      G.hand = { x: lerp(pile.x, rest.x - 8, e), y: lerp(pile.y, rest.y, e) };
    } else if (t < 1.15) {
      G.hand = { x: rest.x - 8, y: rest.y };
      if (!G.placed) {
        G.placed = true;
        A.place();
      }
    } else {
      G.placed = false;
      G.state = "ready";
    }
  } else if (G.state === "ready" || G.state === "fly" || G.state === "noammo") {
    const tg = off;
    G.hand.x += (tg.x - G.hand.x) * Math.min(1, dt * 9);
    G.hand.y += (tg.y - G.hand.y) * Math.min(1, dt * 9);
  } else if (G.state === "aim") {
    const px = G.pouch.x - 34,
      py = G.pouch.y + 10;
    G.hand.x += (px - G.hand.x) * Math.min(1, dt * 30);
    G.hand.y += (py - G.hand.y) * Math.min(1, dt * 30);
  }
  if (G.snap > 0) G.snap -= dt;
  for (let i = G.stones.length - 1; i >= 0; i--) {
    const s = G.stones[i];
    stepStone(s, dt);
    if (s.dead) {
      burst(s.x, s.y, 4, "#fff", 100, 4, 0.4, 0);
      G.stones.splice(i, 1);
    }
  }
  if (G.state === "fly" && G.stones.length === 0) {
    startLoad();
  }
  stepFire(dt);
  for (const o of G.birds) stepBird(o, dt);
  stepFallers(dt);
  if (G.dirty) supportCheck();
  updateParts(dt);
  finishCheck(dt);
}

/* ---------- RENDER ---------- */
function drawParts() {
  for (const p of G.parts) {
    const a = clamp((p.life / p.max) * 1.6, 0, 1);
    if (p.k === "r") {
      g.save();
      g.globalAlpha = a;
      g.translate(p.x, p.y);
      g.rotate(p.rot);
      g.fillStyle = p.col;
      g.strokeStyle = OUT;
      g.lineWidth = 1.5;
      g.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.7);
      g.strokeRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.7);
      g.restore();
    } else if (p.k === "c") {
      g.save();
      g.globalAlpha = a * (p.add ? 0.9 : 1);
      if (p.add) g.globalCompositeOperation = "lighter";
      g.fillStyle = p.col;
      g.beginPath();
      g.arc(p.x, p.y, Math.max(0.5, p.size), 0, 7);
      g.fill();
      g.restore();
    } else if (p.k === "f") {
      g.save();
      g.globalAlpha = a;
      g.translate(p.x, p.y);
      g.rotate(p.rot);
      g.fillStyle = p.col;
      g.strokeStyle = OUT;
      g.lineWidth = 1.4;
      g.beginPath();
      g.ellipse(0, 0, p.size, p.size * 0.32, 0, 0, 7);
      g.fill();
      g.stroke();
      g.restore();
    } else if (p.k === "t") {
      g.save();
      g.globalAlpha = a;
      g.font = "700 " + p.size + "px 'Barlow Condensed',Inter,sans-serif";
      g.textAlign = "center";
      g.lineWidth = 5;
      g.strokeStyle = OUT;
      g.lineJoin = "round";
      g.strokeText(p.txt, p.x, p.y);
      g.fillStyle = p.col;
      g.fillText(p.txt, p.x, p.y);
      g.restore();
    } else if (p.k === "ring") {
      g.save();
      g.globalAlpha = a;
      g.strokeStyle = p.col;
      g.lineWidth = 6 * a + 1;
      g.beginPath();
      g.arc(p.x, p.y, p.size * (1 - p.life / p.max) + 8, 0, 7);
      g.stroke();
      g.restore();
    }
  }
}
function drawTrajectory() {
  const k = G.loaded;
  if (!k) return;
  const dx = AX - G.pouch.x,
    dy = AY - G.pouch.y,
    len = Math.hypot(dx, dy);
  if (len < 22) return;
  const T = STONE[k],
    v = len * KPULL * T.speed;
  let x = G.pouch.x,
    y = G.pouch.y,
    vx = (dx / len) * v,
    vy = (dy / len) * v;
  for (let i = 0; i < 26; i++) {
    for (let j = 0; j < 4; j++) {
      vy += GRAV * 0.0125;
      x += vx * 0.0125;
      y += vy * 0.0125;
    }
    if (y > GY) break;
    g.fillStyle = "rgba(255,255,255,.95)";
    g.strokeStyle = OUT;
    g.lineWidth = 2;
    const r = Math.max(2.2, 5.5 - i * 0.14);
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
    g.stroke();
  }
}
function drawPile() {
  g.save();
  g.fillStyle = "#7b4f30";
  g.strokeStyle = OUT;
  g.lineWidth = 3;
  g.beginPath();
  g.ellipse(112, GY + 2, 62, 14, 0, 0, 7);
  g.fill();
  g.stroke();
  g.restore();
  const items = [
    ["brown", 90, GY - 14],
    ["red", 122, GY - 12],
    ["split", 104, GY - 32],
    ["bomb", 136, GY - 30],
  ];
  for (const [k, x, y] of items) drawStone(k, x, y, STONE[k].r * 0.95, x * 0.1);
}
function draw() {
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, cv.width, cv.height);
  g.drawImage(BG, 0, 0);
  const sh = G.shake;
  g.setTransform(
    DPR * S,
    0,
    0,
    DPR * S,
    DPR * (OX + (sh ? (Math.random() - 0.5) * sh : 0)),
    DPR * (OY + (sh ? (Math.random() - 0.5) * sh : 0)),
  );
  drawPile();
  drawSlingBack();
  for (const b of G.blocks) if (!b.dead) drawBlock(b);
  for (const f of G.fallers) {
    g.save();
    g.translate(f.x + 20, f.y + 20);
    g.rotate(f.rot);
    g.translate(-f.x - 20, -f.y - 20);
    drawBlock({
      x: f.x,
      y: f.y,
      t: f.t,
      hp: f.hp,
      max: f.max,
      frozen: f.frozen,
      burn: f.burn,
      c: 0,
      flash: 0,
      shake: 0,
    });
    g.restore();
  }
  for (const o of G.birds) if (!o.dead) drawBird(o);
  // estilingue em primeiro plano
  const aim = G.state === "aim",
    px = G.pouch.x,
    py = G.pouch.y;
  let pp = { x: px, y: py };
  if (G.snap > 0 && !aim) {
    const s = G.snap / 0.35;
    pp = {
      x: AX + Math.sin(G.snap * 60) * 8 * s,
      y: AY + 4 + Math.cos(G.snap * 50) * 6 * s,
    };
  }
  drawBand(AX - 20, AY - 8, pp.x, pp.y, false);
  const showStone =
    G.loaded &&
    (G.state === "ready" || aim || (G.state === "load" && G.loadT >= 1.0));
  const carrying =
    G.loaded && G.state === "load" && G.loadT >= 0.52 && G.loadT < 1.0;
  if (
    aim ||
    G.state === "ready" ||
    (G.state === "load" && G.loadT >= 1.0) ||
    G.snap > 0
  ) {
    drawPouch(pp.x, pp.y);
  }
  if (showStone)
    drawStone(G.loaded, pp.x, pp.y - 1, STONE[G.loaded].r, aim ? 0 : 0.3);
  if (aim) drawTrajectory();
  drawArmHand(
    G.hand.x,
    G.hand.y,
    carrying ? G.loaded : null,
    aim ? 1 : G.state === "load" ? 0.6 : 0.3,
  );
  drawSlingFront();
  drawBand(AX + 21, AY - 8, pp.x, pp.y, true);
  for (const s of G.stones)
    drawStone(
      s.type,
      s.x,
      s.y,
      s.r,
      s.rot,
      s.type === "red"
        ? "rgba(255,120,40,.45)"
        : s.type === "split"
          ? "rgba(190,130,255,.4)"
          : null,
    );
  if (G.state === "aim") {
    const hot = G.cancelHot,
      k = CXL.r * 0.38;
    g.save();
    g.beginPath();
    g.arc(CXL.x, CXL.y, CXL.r * (hot ? 1.12 : 1), 0, 7);
    g.fillStyle = hot ? "#d4180d" : "rgba(22,33,43,.72)";
    g.fill();
    g.lineWidth = 5;
    g.lineCap = "round";
    g.strokeStyle = "#fff8e8";
    g.stroke();
    g.beginPath();
    g.moveTo(CXL.x - k, CXL.y - k);
    g.lineTo(CXL.x + k, CXL.y + k);
    g.moveTo(CXL.x + k, CXL.y - k);
    g.lineTo(CXL.x - k, CXL.y + k);
    g.stroke();
    g.restore();
  }
  drawParts();
}
/* ---------- ENTRADA ---------- */
function toWorld(e) {
  return { x: (e.clientX - OX) / S, y: (e.clientY - OY) / S };
}
function setPouch(w) {
  let dx = w.x - AX,
    dy = w.y - AY;
  const l = Math.hypot(dx, dy);
  if (l > MAXPULL) {
    dx = (dx / l) * MAXPULL;
    dy = (dy / l) * MAXPULL;
  }
  let x = AX + dx,
    y = AY + dy;
  y = Math.min(y, GY - 30);
  G.pouch = { x, y };
  A.stretchUpdate(Math.hypot(x - AX, y - AY) / MAXPULL);
}
cv.addEventListener("pointerdown", (e) => {
  if (!G.started) return;
  e.preventDefault();
  A.init();
  const w = toWorld(e);
  if (G.state === "ready" && G.loaded) {
    G.state = "aim";
    G.aim = true;
    G.cancelHot = false;
    A.stretchStart();
    setPouch(w);
    try {
      cv.setPointerCapture(e.pointerId);
    } catch (_) {}
  } else if (G.state === "fly") activate();
});
cv.addEventListener("pointermove", (e) => {
  if (G.state === "aim") {
    const w = toWorld(e);
    G.cancelHot = Math.hypot(w.x - CXL.x, w.y - CXL.y) < CXL.r + 14;
    setPouch(w);
  }
});
const endAim = () => {
  if (G.state === "aim") {
    const l = Math.hypot(G.pouch.x - AX, G.pouch.y - AY);
    if (G.cancelHot || l < 22) {
      G.cancelHot = false;
      G.state = "ready";
      G.aim = false;
      A.stretchStop();
      G.pouch = { x: AX, y: AY + 4 };
    } else launch();
  }
};
cv.addEventListener("pointerup", endAim);
cv.addEventListener("pointercancel", endAim);
addEventListener("keydown", (e) => {
  const i = "1234".indexOf(e.key);
  if (i >= 0) selectStone(SKEYS[i]);
  if (e.key === "r" || e.key === "R") {
    if (G.started && G.level !== "inf") {
      G.shots = 0;
      loadLevel(G.level);
    }
  }
  if ((e.key === " " || e.key === "Enter") && G.state === "fly") activate();
});
addEventListener("contextmenu", (e) => e.preventDefault());
document.getElementById("go").onclick = () => {
  A.init();
  G.started = true;
  document.getElementById("intro").hidden = true;
  G.base = 0;
  G.shots = 0;
  loadLevel(0);
};
document.getElementById("rst").onclick = () => {
  G.shots = 0;
  loadLevel(G.level);
};
let rt;
addEventListener("resize", () => {
  clearTimeout(rt);
  rt = setTimeout(resize, 120);
});
function frame(ts) {
  const t = ts / 1000;
  const dt = Math.min(0.033, t - G.last || 0.016);
  G.last = t;
  G.time += dt;
  if (G.state === "fly" && G.stones.length) {
    const s = G.stones[G.stones.length - 1];
    if (s.age > 1.5) startLoad();
  }
  update(dt);
  draw();
  requestAnimationFrame(frame);
}

/* ---------- FASES 4-20 (geradas) ---------- */
function genLevel(i, salt = 0, opt = null) {
  let s = i * 7919 + 13 + salt * 104729;
  const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const k = opt ? (opt.k != null ? opt.k : 2 + ((R() * 7) | 0)) : i - 2,
    cols = 14,
    hMax = Math.min(7, 3 + ((k / 3) | 0)),
    ws = [3, 3, 3, 2].sort(() => R() - 0.5);
  const ch = Array(cols).fill(0),
    cell = {},
    bird = {},
    gaps = [];
  let c = 0,
    sd = opt ? opt.sides : 0;
  for (const w of ws) {
    const h = 1 + ((R() * hMax) | 0);
    for (let j = 0; j < w; j++) {
      ch[c + j] = h;
      for (let r = 1; r <= h; r++)
        cell[c + j + "," + r] =
          r === h
            ? R() < 0.5
              ? "S"
              : "W"
            : r === 1 && k > 5
              ? "M"
              : R() < 0.7
                ? "W"
                : "S";
    }
    const lv = opt
      ? w === 3 && R() < opt.p3
        ? 3
        : R() < opt.p2
          ? 2
          : 1
      : k > 11 && w === 3 && R() < 0.35
        ? 3
        : k > 5 && R() < 0.4
          ? 2
          : 1;
    bird[c + (w === 3 ? 1 : 0) + "," + (h + 1)] = lv;
    if (sd > 0 && w === 3 && lv < 3) {
      bird[c + "," + (h + 1)] = 1;
      sd--;
      if (sd > 0) {
        bird[c + 2 + "," + (h + 1)] = 1;
        sd--;
      }
    }
    if (c + w < cols) gaps.push(c + w);
    c += w + 1;
  }
  let extra = opt ? opt.extra : k > 4 ? (k > 10 ? 2 : 1) : 0;
  for (const gc of gaps) {
    if (extra-- > 0) bird[gc + ",1"] = 1;
  }
  const keys = Object.keys(cell);
  if (opt ? opt.glass : true) {
    const gp = opt ? opt.gp : i < 9 ? 0.12 : 0.22;
    for (const kx of keys) if (cell[kx] !== "M" && R() < gp) cell[kx] = "G";
  }
  if (opt ? opt.nw : i >= 9) {
    let nt = opt ? opt.tnt : 1 + (i >= 14 ? 1 : 0) + (i >= 18 ? 1 : 0);
    while (nt-- > 0) cell[keys[(R() * keys.length) | 0]] = "T";
  }
  const map = [];
  for (let r = hMax + 1; r >= 0; r--) {
    const row = [];
    for (let x = 0; x < cols; x++)
      row.push(r === 0 ? "M" : bird[x + "," + r] || cell[x + "," + r] || ".");
    map.push(row.join(" "));
  }
  return {
    cols,
    stones: {
      red: 3,
      split: 2 + (k > 5 ? 1 : 0),
      brown: 2 + (k > 3 ? 1 : 0) + (k > 10 ? 1 : 0),
      bomb: 2 + (k > 7 ? 1 : 0),
    },
    map,
    hpMul: opt ? opt.hpMul : 1,
  };
}
for (let i = 3; i < 20; i++) LEVELS.push(genLevel(i));
for (let i = 20; i < 40; i++) {
  const t = i - 19;
  LEVELS.push(
    genLevel(i, 0, {
      k: Math.min(14, 6 + ((t / 3) | 0)),
      p2: Math.min(0.85, 0.3 + 0.02 * t),
      p3: Math.min(0.5, 0.05 + 0.025 * t),
      sides: Math.min(4, ((t / 5) | 0) * 2),
      extra: Math.min(2, 1 + ((t / 10) | 0)),
      hpMul: 1 + 0.03 * t,
      glass: true,
      gp: 0.22,
      nw: true,
      tnt: 1 + (t >= 7 ? 1 : 0) + (t >= 14 ? 1 : 0),
    }),
  );
}

/* ---------- MENUS E SAVE ---------- */
const byId = (x) => document.getElementById(x),
  UNLOCK_ALL = false,
  KEY = "estilingue_save_v1";
let SV = { stars: [], best: [], vm: 0.6, vs: 0.9, eq: DEF_EQ.slice() };
function applyVol() {
  if (A.out) A.out.gain.value = SV.vs;
  if (A.mus) A.mus.gain.value = SV.vm;
}
try {
  Object.assign(SV, JSON.parse(localStorage.getItem(KEY) || "{}"));
} catch (e) {}
const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(SV));
  } catch (e) {}
};
const hideAll = () =>
  ["intro", "lv", "det", "set", "end", "infm", "eq"].forEach(
    (x) => (byId(x).hidden = true),
  );
const _ai = A.init.bind(A);
A.init = function () {
  _ai();
  applyVol();
};
const starStr = (n) => "★".repeat(n) + "☆".repeat(3 - n);
function showLevels() {
  hideAll();
  const gr = byId("lgrid");
  gr.innerHTML = "";
  for (let i = 0; i < LEVELS.length; i++) {
    const st = SV.stars[i] || 0,
      open = UNLOCK_ALL || i === 0 || (SV.stars[i - 1] || 0) > 0,
      b = document.createElement("button");
    b.type = "button";
    b.className = "lb" + (open ? "" : " lock");
    b.disabled = !open;
    b.innerHTML = `<b>${open ? i + 1 : "🔒"}</b><span>${starStr(st)}</span>`;
    b.onclick = () => showDet(i);
    gr.appendChild(b);
  }
  byId("lv").hidden = false;
}
function showDet(i) {
  hideAll();
  byId("dt").textContent = "Fase " + (i + 1);
  byId("dstars").textContent = starStr(SV.stars[i] || 0);
  byId("drec").textContent = SV.best[i]
    ? "Recorde: " + SV.best[i] + " pontos"
    : "Sem recorde ainda";
  byId("dplay").onclick = () => play(i);
  byId("det").hidden = false;
}
function play(n) {
  A.init();
  hideAll();
  G.started = true;
  G.base = 0;
  G.shots = 0;
  loadLevel(n);
  if (n === 3) banner("Fase 4 · novo bloco: vidro");
  if (n === 9) banner("Fase 10 · novos blocos: TNT e vidro");
}
function showSet() {
  hideAll();
  byId("vm").value = Math.round(SV.vm * 100);
  byId("vs").value = Math.round(SV.vs * 100);
  byId("set").hidden = false;
}
byId("go").onclick = () => {
  A.init();
  showLevels();
};
byId("cfg").onclick = showSet;
byId("lvback").onclick = () => {
  hideAll();
  byId("intro").hidden = false;
};
byId("dback").onclick = showLevels;
byId("sback").onclick = () => {
  hideAll();
  byId("intro").hidden = false;
};
byId("menu").onclick = () => {
  if (G.level === "inf") {
    if (G.score > 0) recordScore(G.score, G.inf.wave);
    showInf();
  } else showLevels();
};
byId("endmenu").onclick = () => (G.level === "inf" ? showInf() : showLevels());
const vm = byId("vm"),
  vs = byId("vs");
vm.oninput = () => {
  SV.vm = vm.value / 100;
  applyVol();
  save();
};
vs.oninput = () => {
  SV.vs = vs.value / 100;
  applyVol();
  save();
};
vs.onchange = () => {
  A.init();
  A.pop(0);
};
byId("rs").onclick = () => {
  if (confirm("Apagar estrelas e recordes de todas as fases?")) {
    SV.stars = [];
    SV.best = [];
    save();
  }
};
const _end = endScreen;
endScreen = function (win) {
  if (G.level === "inf") return infEnd(win);
  _end(win);
  const n = G.level,
    b = byId("next");
  if (win) {
    const tot = G.total0,
      r = (tot - (G.shots || 0)) / tot,
      st = r >= 0.5 ? 3 : r >= 0.25 ? 2 : 1;
    const rec = G.score > (SV.best[n] || 0);
    SV.stars[n] = Math.max(SV.stars[n] || 0, st);
    if (rec) SV.best[n] = G.score;
    save();
    byId("endp").textContent +=
      " " + starStr(st) + (rec ? " Novo recorde!" : "");
    const has = n < LEVELS.length - 1;
    b.textContent = has ? "Próxima fase" : "Fases";
    b.onclick = () => (has ? play(n + 1) : showLevels());
  } else b.onclick = () => play(n);
};
byId("rst").onclick = () => {
  if (G.level === "inf") {
    if (
      !confirm(
        "Reiniciar a corrida? Sua pontuação atual será salva no ranking.",
      )
    )
      return;
    if (G.score > 0) recordScore(G.score, G.inf.wave);
    return startInf();
  }
  G.shots = 0;
  G.base = 0;
  loadLevel(G.level);
};

/* ---------- PEDRAS NOVAS E EQUIPAR ---------- */
function makeCounts(L) {
  const out = {};
  if (
    SKEYS.length === Object.keys(L.stones).length &&
    SKEYS.every((k) => L.stones[k] !== undefined)
  ) {
    SKEYS.forEach((k) => (out[k] = L.stones[k]));
    return out;
  }
  const T = Object.values(L.stones).reduce((a, v) => a + v, 0),
    sw = SKEYS.reduce((a, k) => a + WGT[k], 0),
    raw = SKEYS.map((k) => (T * WGT[k]) / sw),
    fl = raw.map(Math.floor);
  let left = T - fl.reduce((a, v) => a + v, 0);
  raw
    .map((v, i) => [v - fl[i], i])
    .sort((a, b) => b[0] - a[0])
    .forEach(([, i]) => {
      if (left-- > 0) fl[i]++;
    });
  SKEYS.forEach((k, i) => (out[k] = Math.max(1, fl[i])));
  return out;
}
function applyEq() {
  SV.eq = (SV.eq || []).filter((k) => ALLK.includes(k)).slice(0, 4);
  if (!SV.eq.length) SV.eq = DEF_EQ.slice();
  SKEYS.length = 0;
  SKEYS.push(...ALLK.filter((k) => SV.eq.includes(k)));
}
function showEq(msg) {
  hideAll();
  const gr = byId("eqgrid");
  gr.innerHTML = "";
  ALLK.forEach((k) => {
    const on = SV.eq.includes(k),
      b = document.createElement("button");
    b.type = "button";
    b.className = "eqc" + (on ? " on" : "");
    b.innerHTML = `<i class="gem ${k}"></i>${STONE[k].name}<small>${SDESC[k]}</small>`;
    b.onclick = () => {
      if (on) {
        if (SV.eq.length <= 1)
          return showEq("Mantenha ao menos 1 pedra equipada.");
        SV.eq = SV.eq.filter((x) => x !== k);
      } else {
        if (SV.eq.length >= 4)
          return showEq("Limite de 4 pedras. Remova uma antes.");
        SV.eq.push(k);
      }
      save();
      applyEq();
      showEq();
    };
    gr.appendChild(b);
  });
  byId("eqinfo").textContent =
    msg || `Equipadas: ${SV.eq.length}/4 · toque para equipar ou remover`;
  byId("eq").hidden = false;
}
byId("eqb").onclick = () => {
  A.init();
  showEq();
};
byId("eqback").onclick = () => {
  hideAll();
  byId("intro").hidden = false;
};
applyEq();
function zap(x1, y1, x2, y2) {
  const n = Math.max(4, (Math.hypot(x2 - x1, y2 - y1) / 14) | 0);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    P({
      x: lerp(x1, x2, t) + rnd(-9, 9),
      y: lerp(y1, y2, t) + rnd(-9, 9),
      vx: rnd(-25, 25),
      vy: rnd(-25, 25),
      life: 0.4,
      size: rnd(5, 9),
      col: i % 3 ? "#fff7a8" : "#ffffff",
      grow: -8,
      add: true,
    });
  }
}
function lightning(s) {
  let fx = s.x,
    fy = s.y,
    n = 0;
  const hit = new Set();
  A.pop(pan(s.x));
  while (n < 3) {
    let best = null,
      bd = n === 0 ? 750 : 260;
    for (const o of G.birds) {
      if (o.dead || hit.has(o)) continue;
      const d = Math.hypot(o.x - fx, o.y - fy);
      if (d < bd) {
        bd = d;
        best = o;
      }
    }
    if (!best) break;
    zap(fx, fy, best.x, best.y);
    hurtBird(best, 85, true);
    hit.add(best);
    fx = best.x;
    fy = best.y;
    n++;
  }
  if (n === 0) {
    let tb = null,
      bd = 400;
    for (const b of G.blocks) {
      if (b.dead) continue;
      const d = Math.hypot(b.x + 20 - s.x, b.y + 20 - s.y);
      if (d < bd) {
        bd = d;
        tb = b;
      }
    }
    if (tb) {
      zap(s.x, s.y, tb.x + 20, tb.y + 20);
      hurtBlock(tb, 70);
      ignite(tb);
      fx = tb.x + 20;
      fy = tb.y + 20;
    }
  }
  for (const b of G.blocks)
    if (!b.dead && Math.hypot(b.x + 20 - fx, b.y + 20 - fy) < 55) ignite(b);
  G.shake = Math.max(G.shake, 5);
}
const _ss = stepStone;
stepStone = function (s, dt) {
  if (s.mag > 0) {
    s.mag -= dt;
    let best = null,
      bd = 1e9;
    for (const o of G.birds) {
      if (o.dead) continue;
      const d = Math.hypot(o.x - s.x, o.y - s.y);
      if (d < bd) {
        bd = d;
        best = o;
      }
    }
    if (best) {
      s.vx += ((best.x - s.x) / bd) * 3400 * dt;
      s.vy += ((best.y - s.y) / bd) * 3400 * dt - GRAV * dt * 0.8;
      const sp = Math.hypot(s.vx, s.vy);
      if (sp > 1250) {
        s.vx *= 1250 / sp;
        s.vy *= 1250 / sp;
      }
    }
    if (Math.random() < dt * 16)
      P({ k: "ring", x: s.x, y: s.y, life: 0.3, size: 44, col: "#6ec3ff" });
  }
  if (s.type === "bolt" && Math.random() < dt * 40)
    P({
      x: s.x,
      y: s.y,
      vx: rnd(-30, 30),
      vy: rnd(-30, 30),
      life: 0.3,
      size: rnd(4, 7),
      col: "#fff7a8",
      grow: -8,
      add: true,
    });
  _ss(s, dt);
};

/* ---------- MODO INFINITO ---------- */
const INF_STONES = 9;
function randStones() {
  const o = {};
  SKEYS.forEach((k) => (o[k] = 1));
  for (let i = SKEYS.length; i < INF_STONES; i++)
    o[SKEYS[(Math.random() * SKEYS.length) | 0]]++;
  return o;
}
function showInf() {
  hideAll();
  const r = SV.rank || [];
  byId("rank").innerHTML = r.length
    ? r
        .map(
          (e, i) =>
            `<li><span>${i + 1}º · onda ${e.w}</span><b>${e.s}</b></li>`,
        )
        .join("")
    : "<li>Sem pontuações ainda</li>";
  byId("infm").hidden = false;
}
function recordScore(s, w) {
  const top = SV.rank && SV.rank[0] ? SV.rank[0].s : 0;
  SV.rank = (SV.rank || [])
    .concat({ s, w })
    .sort((a, b) => b.s - a.s)
    .slice(0, 5);
  save();
  return s > top;
}
function banner(txt) {
  const w = byId("wave");
  w.textContent = txt;
  w.classList.add("on");
  clearTimeout(w._t);
  w._t = setTimeout(() => w.classList.remove("on"), 1500);
}
function startInf() {
  A.init();
  hideAll();
  G.inf = { wave: 1, salt: (Math.random() * 99999) | 0 };
  G.started = true;
  G.base = 0;
  G.shots = 0;
  infLoad();
}
function infLoad() {
  const I = G.inf,
    W = I.wave,
    L = genLevel(W + 2, I.salt, {
      p2: Math.min(0.8, 0.1 + 0.07 * W),
      p3: W >= 5 ? Math.min(0.45, 0.05 * (W - 3)) : 0,
      sides: Math.min(4, (((W - 1) / 4) | 0) * 2),
      extra: Math.min(2, ((W - 1) / 3) | 0),
      hpMul: Math.min(2, 1 + 0.05 * (W - 1)),
      nw: W >= 10,
      glass: true,
      gp: W >= 10 ? 0.2 : 0.12,
      tnt: 1 + (W >= 16 ? 1 : 0) + (W >= 22 ? 1 : 0),
    });
  L.stones = randStones();
  G.infL = L;
  loadLevel("inf");
  banner(W === 10 ? "Onda 10 · novos blocos: TNT e vidro" : "Onda " + W);
}
function infEnd(win) {
  const I = G.inf;
  if (win) {
    const left = SKEYS.reduce((a, k) => a + Math.max(0, G.counts[k]), 0),
      bonus = 100 * I.wave + 20 * left;
    G.base = G.score + bonus;
    G.score = G.base;
    updHud();
    banner(`Onda ${I.wave} vencida! +${bonus}`);
    I.wave++;
    A.win();
    setTimeout(() => {
      if (G.level === "inf" && G.inf === I) infLoad();
    }, 1300);
    return;
  }
  const rec = recordScore(G.score, I.wave);
  byId("endt").textContent = "Fim da corrida";
  byId("endp").textContent =
    `Onda ${I.wave} · ${G.score} pontos` + (rec ? " · Novo recorde!" : "");
  const b = byId("next");
  b.textContent = "Jogar de novo";
  b.onclick = startInf;
  byId("end").hidden = false;
  A.lose();
}
byId("inf").onclick = () => {
  A.init();
  showInf();
};
byId("infgo").onclick = startInf;
byId("infback").onclick = () => {
  hideAll();
  byId("intro").hidden = false;
};

/* ---------- TELA CHEIA, HORIZONTAL E INSTALAÇÃO (PWA) ---------- */
const standalone =
  matchMedia("(display-mode: fullscreen)").matches ||
  matchMedia("(display-mode: standalone)").matches ||
  navigator.standalone;
async function goFull() {
  if (
    !standalone &&
    !document.fullscreenElement &&
    document.documentElement.requestFullscreen
  ) {
    try {
      await document.documentElement.requestFullscreen({
        navigationUI: "hide",
      });
    } catch (e) {}
  }
  try {
    await screen.orientation.lock("landscape");
  } catch (e) {}
}
addEventListener("pointerdown", goFull);
if (standalone) goFull();
let dip = null;
const ib = byId("inst"),
  ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  dip = e;
  ib.style.display = "";
});
addEventListener("appinstalled", () => {
  ib.style.display = "none";
  dip = null;
});
if (ios && !standalone) ib.style.display = "";
ib.onclick = async () => {
  if (dip) {
    dip.prompt();
    try {
      await dip.userChoice;
    } catch (e) {}
    dip = null;
    ib.style.display = "none";
  } else
    alert(
      'No iPhone/iPad: toque em Compartilhar e depois em "Adicionar à Tela de Início".',
    );
};
if ("serviceWorker" in navigator && location.protocol.startsWith("http"))
  navigator.serviceWorker.register("sw.js").catch(() => {});

resize();
loadLevel(0);
requestAnimationFrame(frame);
