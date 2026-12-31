/* for nony - a bouquet that never dies.
   Everything worth changing in ten seconds lives in CFG. */
const CFG = {
  name: "nony",
  tag: "for nony",
  caption: "Yours, forever.",
  headline: "Real flowers die. These don't.",
  open: "open",
  close: "close",
  message: "This year made sense because you were in it. The good days were better because I got to tell you about them, and the hard ones were lighter because you were there.\n\nI don't want to find out what the next one looks like without you.\n\nStay. Stay for the next year, and the one after that, and I'll spend all of them making sure you never regret it.",
  theme: "pink",
};

const THEMES = {
  pink: { core:"#FF1E70", mid:"#FF7EB3", outer:"#FFD1E3", shadow:"#7C0638", aura:"#FF267E",
          wrapHi:"#F8DCD6", wrapLo:"#C09696", ribbon:"#FFF3E8", ribbonShade:"#BCA69C",
          stem1:"#2D5A43", stem2:"#4C8C68", spark:"#FFF4F6", tagLine:"#E9CBDA" },
  red:  { core:"#D80E2E", mid:"#F43454", outer:"#FFA0B6", shadow:"#4C0412", aura:"#E4183E",
          wrapHi:"#F4E8DA", wrapLo:"#B4A898", ribbon:"#FFF6E8", ribbonShade:"#B8A89C",
          stem1:"#2A4A38", stem2:"#46785C", spark:"#FFF2F4", tagLine:"#E7C3C8" },
  white:{ core:"#E0D2DA", mid:"#F0EEF2", outer:"#FFFAFC", shadow:"#7C727A", aura:"#E8DAE6",
          wrapHi:"#ECE2DC", wrapLo:"#B2A29C", ribbon:"#FFFDFC", ribbonShade:"#C6B6AE",
          stem1:"#3E5448", stem2:"#6E8A76", spark:"#FFFFFF", tagLine:"#DCD2D8" },
};

const VW = 1000, VH = 1200;
const FOCUS = { x: 500, y: 480 };
const BOX_TOP = 158, BOX_BOT = 985, BOX_MID = (BOX_TOP + BOX_BOT) / 2;
const GLYPHS = "abcdefghijklmnopqrstuvwxyz".split("").concat([".", ":", "*"]);
const ORDER = { wrapBack: 0, stem: 1, leaf: 2, head: 3, wrapFront: 4, ribbon: 5 };

let P = [];
const hex = (h) => [parseInt(h.slice(1,3),16), parseInt(h.slice(3,5),16), parseInt(h.slice(5,7),16)];
const rgba = (c, a) => `rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
const mix = (a, b, t) => [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t, a[2]+(b[2]-a[2])*t];
const rnd = (a, b) => a + Math.random() * (b - a);
const glyph = () => GLYPHS[(Math.random() * GLYPHS.length) | 0];
const add = (x, y, s, c, a, l) => P.push({ x, y, s, c, a, ch: glyph(), l });

/* ---------- a rose: flat tilted petal disks wound inward on a spiral ---------- */
function roseHead(cx, cy, R, pal, opts = {}) {
  const core = hex(pal.core), mid = hex(pal.mid), outer = hex(pal.outer),
        shadow = hex(pal.shadow), spark = hex(pal.spark);
  const dim = opts.dim || 0, gain = opts.gain || 1;
  const letter = (x, y, sz, c, al) => add(x, y, sz, c, Math.min(1, al) * gain * (1 - dim), "head");

  // concentric wound bands: continuous strokes of letters, dark gaps between them
  const B = 6, YS = 0.74;
  const sz0 = R * 0.058;
  for (let k = 0; k < B; k++) {
    const u = k / (B - 1);                                   // 0 outer -> 1 inner
    const rr = R * (0.96 - 0.145 * k);
    const lift = R * 0.085 * k;                              // inner bands sit higher
    const scallop = 0.085 + 0.04 * (1 - u);
    const ph = k * 1.1;
    const tone = mix(mix(outer, mid, 0.40), core, Math.pow(u, 0.62));
    for (const row of [1.0, 0.90, 0.79]) {
      const n = Math.round((Math.PI * 2 * rr) / (sz0 * 0.62));
      for (let i = 0; i < n; i++) {
        const th = (i / n) * Math.PI * 2 + row * 0.7 + k * 0.55;
        const wob = Math.sin(5 * th + ph) + 0.55 * Math.sin(9 * th + ph * 2.1);
        const r = rr * row * (1 + scallop * wob);
        const x = cx + Math.cos(th) * r;
        const y = cy + Math.sin(th) * r * YS - lift;
        let c = tone;
        if (i % 3 === 0) c = mix(tone, spark, 0.16 + 0.22 * (1 - u));   // lit rim flecks
        if (wob < -0.7) c = mix(c, shadow, 0.22 + 0.18 * u);
        letter(x + rnd(-0.8, 0.8), y + rnd(-0.8, 0.8), sz0 * rnd(0.85, 1.15), c,
            (0.74 + 0.26 * u) * rnd(0.8, 1) * (row === 1 ? 1 : 0.8));
      }
    }
  }
  // the lit centre
  for (let i = 0; i < 34; i++) {
    const t = i / 34, ang = t * 10.5, r = R * (0.02 + 0.10 * t);
    letter(cx + Math.cos(ang) * r, cy + Math.sin(ang) * r * YS - R * 0.44,
        R * rnd(0.060, 0.085), mix(core, spark, Math.random() * 0.28), 0.95);
  }
}

function stem(x0, y0, x1, y1, pal, dim = 0) {
  const c1 = hex(pal.stem1), c2 = hex(pal.stem2);
  const mx = (x0 + x1) / 2 + (x1 - x0) * 0.18, my = (y0 + y1) / 2;
  const len = Math.hypot(x1 - x0, y1 - y0);
  const N = Math.round(len * 0.85);
  for (let i = 0; i < N; i++) {
    const t = i / (N - 1), u = 1 - t;
    const x = u * u * x0 + 2 * u * t * mx + t * t * x1;
    const y = u * u * y0 + 2 * u * t * my + t * t * y1;
    const dx = 2 * u * (mx - x0) + 2 * t * (x1 - mx);
    const dy = 2 * u * (my - y0) + 2 * t * (y1 - my);
    const dl = Math.hypot(dx, dy) || 1;
    const nx = -dy / dl, ny = dx / dl;
    const half = 3 + 6 * Math.sin(Math.PI * t);
    for (let k = -1; k <= 1; k += 2) {
      const o = half * k * Math.random();
      add(x + nx * o, y + ny * o, rnd(9, 15), mix(c1, c2, Math.random()), rnd(0.35, 0.75) * (1 - dim), "stem");
    }
  }
}

function leaf(cx, cy, rx, ry, rot, pal, dim = 0) {
  const d = hex(pal.stem1), l = hex(pal.stem2);
  const n = Math.round(rx * ry * 0.22);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random());
    const x = Math.cos(a) * r * rx, y = Math.sin(a) * r * ry;
    add(cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot),
        rnd(3.5, 8), Math.random() < 0.45 ? l : d, rnd(0.15, 0.55) * (1 - dim), "leaf");
  }
}
function tri(A, B, C, n, pal, layer) {
  const hi = hex(pal.wrapHi), lo = hex(pal.wrapLo), sp = hex(pal.spark);
  const edgeLen = [Math.hypot(B[0]-A[0], B[1]-A[1]), Math.hypot(C[0]-B[0], C[1]-B[1]), Math.hypot(A[0]-C[0], A[1]-C[1])];
  for (let i = 0; i < n; i++) {
    let a = Math.random(), b = Math.random();
    if (a + b > 1) { a = 1 - a; b = 1 - b; }
    const x = A[0] + a * (B[0]-A[0]) + b * (C[0]-A[0]);
    const y = A[1] + a * (B[1]-A[1]) + b * (C[1]-A[1]);
    const nearAB = 1 - a - b, nearBC = a, nearCA = b;         // barycentric -> edge distance
    const edge = Math.min(nearAB, nearBC, nearCA) < 0.055;
    const fold = Math.sin((x - 500) * 0.045 + y * 0.004) * 0.5 + 0.5;
    const c = edge ? mix(hi, sp, 0.45) : mix(lo, hi, 0.45 + fold * 0.55);
    add(x, y, rnd(3.5, 9), c, edge ? rnd(0.45, 0.85) : rnd(0.20, 0.50), layer);
  }
}
function paper(pal) {
  tri([176, 356], [516, 446], [486, 896], 2200, pal, "wrapBack");
  tri([824, 356], [484, 446], [514, 896], 2200, pal, "wrapBack");
  tri([300, 612], [508, 578], [492, 890], 2600, pal, "wrapFront");
  tri([700, 612], [492, 578], [508, 890], 2600, pal, "wrapFront");
}
function bez(p0, p1, p2, p3, t) {
  const u = 1 - t;
  return [u*u*u*p0[0] + 3*u*u*t*p1[0] + 3*u*t*t*p2[0] + t*t*t*p3[0],
          u*u*u*p0[1] + 3*u*u*t*p1[1] + 3*u*t*t*p2[1] + t*t*t*p3[1]];
}
function ribbon(pal) {
  const cream = hex(pal.ribbon), shade = hex(pal.ribbonShade);
  const put = (x, y, bright) => add(x, y, rnd(3, 7.5),
      bright ? mix(cream, shade, Math.random() * 0.2) : mix(cream, shade, 0.3 + Math.random() * 0.4),
      bright ? rnd(0.32, 0.82) : rnd(0.06, 0.3), "ribbon");
  const loop = (dir) => {
    const K = [500 + dir * 10, 880];
    const A = [500 + dir * 74, 824], B = [500 + dir * 104, 874], C = [500 + dir * 56, 892];
    const D = [500 + dir * 34, 900], E = [500 + dir * 16, 890];
    for (let i = 0; i < 1500; i++) {                       // outline
      const t = Math.random(), seg = i % 2;
      const p = seg ? bez(K, A, B, C, t) : bez(C, D, E, K, t);
      put(p[0] + rnd(-2.5, 2.5), p[1] + rnd(-2.5, 2.5), true);
    }
    for (let i = 0; i < 900; i++) {                        // soft inside
      const t = Math.random(), seg = i % 2;
      const p = seg ? bez(K, A, B, C, t) : bez(C, D, E, K, t);
      const k = Math.random() * 0.55;
      put(500 + (p[0] - 500) * (1 - k) + rnd(-3, 3), 878 + (p[1] - 878) * (1 - k) + rnd(-3, 3), false);
    }
  };
  loop(-1); loop(1);
  for (let i = 0; i < 700; i++) {
    const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 12;
    add(500 + Math.cos(a) * r, 882 + Math.sin(a) * r * 0.85, rnd(3, 6.8),
        mix(cream, shade, Math.random() * 0.4), rnd(0.25, 0.8), "ribbon");
  }
  for (const dir of [-1, 1]) {
    const P0 = [500 + dir * 8, 886], P1 = [500 + dir * 30, 916], P2 = [500 + dir * 44, 940], P3 = [500 + dir * 52, 968];
    for (let i = 0; i < 900; i++) {
      const t = Math.random(), p = bez(P0, P1, P2, P3, t);
      const w = 7 * (1 - t * 0.35);
      put(p[0] + rnd(-w, w), p[1] + rnd(-2, 2), Math.random() < 0.45);
    }
  }
}

const HEADS = [
  { x: 500, y: 288, r: 124, dim: 0.30 },
  { x: 386, y: 322, r: 126, dim: 0.16 },
  { x: 614, y: 322, r: 126, dim: 0.16 },
  { x: 288, y: 430, r: 130, dim: 0.04 },
  { x: 712, y: 430, r: 130, dim: 0.04 },
  { x: 500, y: 438, r: 156, front: true },
  { x: 500, y: 566, r: 150, front: true },
];

function build(pal) {
  P = [];
    for (const h of HEADS) stem(h.x, h.y + h.r * 0.20, 500 + (h.x - 500) * 0.16, 905, pal, 0.85);
  leaf(252, 528, 62, 22, -0.9, pal); leaf(748, 528, 62, 22, 0.9, pal);
  leaf(360, 680, 58, 22, -0.25, pal, 0.1); leaf(640, 680, 58, 22, 0.25, pal, 0.1);
  leaf(500, 730, 74, 22, 0.02, pal, 0.15);
  leaf(330, 620, 86, 32, -0.35, pal, 0.0); leaf(670, 620, 86, 32, 0.35, pal, 0.0);
  leaf(410, 700, 66, 26, -0.2, pal, 0.05); leaf(590, 700, 66, 26, 0.2, pal, 0.05);
  leaf(430, 668, 62, 26, -0.15, pal, 0.1); leaf(570, 668, 62, 26, 0.15, pal, 0.1);
  for (const h of HEADS) roseHead(h.x, h.y, h.r, pal, { front: h.front, dim: h.dim });
  paper(pal);
  ribbon(pal);
  P.sort((a, b) => ORDER[a.l] - ORDER[b.l]);
}

/* ---------- prerender once, then fly a camera over it ---------- */
const SS = 2;
const mk = () => { const c = document.createElement("canvas"); c.width = VW * SS; c.height = VH * SS; return c; };
const off = mk(), b1 = mk(), b2 = mk();

function render() {
  const c = off.getContext("2d");
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, off.width, off.height);
  c.textAlign = "center"; c.textBaseline = "middle";
  let size = -1;
  for (const p of P) {
    const s = Math.round(p.s * SS * 2) / 2;
    if (s !== size) { size = s; c.font = `${s}px "Courier New",Courier,monospace`; }
    c.fillStyle = rgba(p.c, p.a);
    c.fillText(p.ch, p.x * SS, p.y * SS);
  }
  for (const [cv, blur] of [[b1, 5], [b2, 22]]) {
    const bc = cv.getContext("2d");
    bc.setTransform(1, 0, 0, 1, 0, 0); bc.clearRect(0, 0, cv.width, cv.height);
    bc.filter = `blur(${blur * SS * 0.5}px)`;
    bc.drawImage(off, 0, 0);
    bc.filter = "none";
  }
}

const bokeh = Array.from({ length: 18 }, () => ({
  x: Math.random() * VW, y: Math.random() * VH, r: rnd(4, 16),
  vy: rnd(-8, -20), vx: rnd(-4, 4), blur: rnd(2, 8), a: rnd(0.10, 0.40), rot: Math.random() * 6.28,
}));

const canvas = document.getElementById("scene"), ctx = canvas.getContext("2d");
const stage = document.getElementById("stage"), tagEl = document.getElementById("tag");
const headEl = document.querySelector(".headline"), capEl = document.querySelector(".caption");
let W = 0, H = 0, botLimit = 0;
const dpr = Math.min(window.devicePixelRatio || 1, 2);
function resize() {
  const r = stage.getBoundingClientRect();
  W = r.width; H = r.height;
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  const ft = document.querySelector(".footer").getBoundingClientRect();
  botLimit = ft.top - r.top - Math.max(14, H * 0.025);
  if (FREEZE != null) requestAnimationFrame(frame);
}
const easeOut = (t) => 1 - Math.pow(1 - t, 3);
const fade = (t, a, b, c, d) => (t < a ? 0 : t < b ? (t - a) / (b - a) : t < c ? 1 : t < d ? 1 - (t - c) / (d - c) : 0);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
let t0 = performance.now();
const FREEZE = new URLSearchParams(location.search).has("freeze")
  ? parseFloat(new URLSearchParams(location.search).get("freeze")) : null;

function frame(now) {
  const t = FREEZE != null ? FREEZE : (now - t0) / 1000;
  const ease = reduce ? 1 : easeOut(Math.min(t / 4.6, 1));
  const cam = reduce ? 1 : 1 + 0.35 * (1 - ease) + Math.max(0, t - 4.6) * 0.005;
  const rot = reduce ? 0 : (1 - Math.min(t / 5.5, 1)) * -0.014;
  const bob = reduce ? 0 : Math.sin(t * 0.5) * 3.5;
  /* framing: portrait keeps the close crop; landscape fits the whole bouquet into the
     band between the headline and the caption so the two never meet the flowers */
  let s, fy;
  const floorY = botLimit > 0 ? botLimit : H * 0.86;
  if (H / W >= 1) {
    fy = reduce ? FOCUS.y : 440 + (FOCUS.y - 440) * ease;
    s = Math.max(W / VW, H / VH) * cam;
    fy = Math.max(fy, BOX_BOT - (floorY - H / 2) / s);
  } else {
    const padTop = H * 0.055;
    s = ((floorY - padTop) / (BOX_BOT - BOX_TOP)) * cam;
    fy = BOX_MID + (H / 2 - (padTop + floorY) / 2) / s;
  }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
  ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
  ctx.translate(W / 2, H / 2 + bob); ctx.rotate(rot); ctx.scale(s, s);
  ctx.translate(-FOCUS.x, -fy);
  ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.42;
  ctx.drawImage(b2, 0, 0, VW, VH);
  ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
  ctx.drawImage(off, 0, 0, VW, VH);
  ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.26;
  ctx.drawImage(b1, 0, 0, VW, VH);
  ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  for (const p of bokeh) {
    p.y += p.vy * 0.016; p.x += p.vx * 0.016; p.rot += 0.004;
    if (p.y < -40) { p.y = VH + 30; p.x = Math.random() * VW; }
    const px = (p.x - FOCUS.x) * s + W / 2, py = (p.y - FOCUS.y) * s + H / 2 + bob;
    if (px < -60 || px > W + 60 || py < -60 || py > H + 60) continue;
    ctx.save(); ctx.filter = `blur(${p.blur}px)`; ctx.translate(px, py); ctx.rotate(p.rot);
    ctx.fillStyle = rgba(hex(PAL.aura), p.a);
    ctx.beginPath(); ctx.ellipse(0, 0, p.r * 1.3, p.r * 0.68, 0, 0, 6.284); ctx.fill();
    ctx.restore();
  }
  ctx.filter = "none";

  /* string + tag, riding the bouquet */
  const ax = 700, ay = 918;
  const tx = (ax - FOCUS.x) * s + W / 2, ty = (ay - FOCUS.y) * s + H / 2 + bob;
  const kx = (548 - FOCUS.x) * s + W / 2, ky = (880 - FOCUS.y) * s + H / 2 + bob;
  /* keep the tag clear of the screen edge and of the caption band */
  const tScale = Math.max(s * 1.02, 0.80);
  const rad = 13 * Math.PI / 180;
  const tW = tagEl.offsetWidth * tScale, tH = tagEl.offsetHeight * tScale;
  const bw = tW * Math.cos(rad) + tH * Math.sin(rad), bh = tW * Math.sin(rad) + tH * Math.cos(rad);
  let tX = tx, tY = ty;
  if (tX - bw * 0.08 + bw > W - 12) tX -= tX - bw * 0.08 + bw - (W - 12);
  if (tY - bh * 0.12 < 10) tY = 10 + bh * 0.12;
  if (botLimit > 0 && tY - bh * 0.12 + bh > botLimit) tY -= tY - bh * 0.12 + bh - botLimit;
  ctx.strokeStyle = rgba(hex(PAL.ribbon), 0.55); ctx.lineWidth = Math.max(1, s * 0.9);
  ctx.beginPath(); ctx.moveTo(kx, ky);
  ctx.quadraticCurveTo((kx + tX) / 2, ky - 14 * s, tX - 6 * s, tY + 4 * s);
  ctx.stroke();
  tagEl.style.opacity = fade(t, 3.0, 4.4, 1e9, 1e9).toFixed(3);
  tagEl.style.transform = `translate(${tX.toFixed(1)}px, ${tY.toFixed(1)}px) scale(${tScale.toFixed(3)}) rotate(${(-13 + Math.sin(t * 0.9) * 1.5).toFixed(2)}deg)`;
  headEl.style.opacity = (fade(t, 1.3, 2.6, 5.2, 6.6) * 0.9).toFixed(3);
  capEl.style.opacity = fade(t, 8.4, 10.6, 1e9, 1e9).toFixed(3);
  openBtn.style.opacity = fade(t, 10.0, 11.6, 1e9, 1e9).toFixed(3);
  openBtn.style.transform = `translateY(${((1 - fade(t, 10.0, 11.6, 1e9, 1e9)) * 6).toFixed(1)}px)`;
  if (FREEZE == null) requestAnimationFrame(frame);
}

/* ---------- theme, copy, code panel ---------- */
let PAL = THEMES[CFG.theme] || THEMES.pink;

function applyTheme(name) {
  PAL = THEMES[name] || THEMES.pink; CFG.theme = name;
  const root = document.documentElement.style;
  root.setProperty("--core", PAL.core); root.setProperty("--mid", PAL.mid);
  root.setProperty("--outer", PAL.outer); root.setProperty("--shadow", PAL.shadow);
  root.setProperty("--aura", PAL.aura); root.setProperty("--tag-line", PAL.tagLine);
  document.querySelectorAll(".swatches button").forEach((b) =>
    b.setAttribute("aria-pressed", String(b.dataset.theme === name)));
  build(PAL); render();
}
document.querySelectorAll(".swatches button").forEach((b) =>
  b.addEventListener("click", () => applyTheme(b.dataset.theme)));

document.querySelector(".tag span").textContent = CFG.tag;
capEl.firstChild.textContent = CFG.caption;
headEl.textContent = CFG.headline;
document.title = "for " + CFG.name;

const openBtn = document.getElementById("open"), closeBtn = document.getElementById("close");
const letterEl = document.getElementById("letter"), letterMsg = document.getElementById("letterMsg");
openBtn.firstChild.textContent = CFG.open;
closeBtn.textContent = CFG.close;
letterMsg.textContent = CFG.message;

let started = false;
function startClock() { if (started) return; started = true; t0 = performance.now(); requestAnimationFrame(frame); }
function openLetter() { letterEl.classList.add("show"); letterEl.setAttribute("aria-hidden", "false"); }
function closeLetter() { letterEl.classList.remove("show"); letterEl.setAttribute("aria-hidden", "true"); }
openBtn.addEventListener("click", openLetter);
closeBtn.addEventListener("click", closeLetter);
addEventListener("keydown", (e) => { if (e.key === "Escape") closeLetter(); });
letterEl.setAttribute("aria-hidden", "true");

/* ---------- go ---------- */
addEventListener("resize", resize);
resize(); build(PAL); render();
if (new URLSearchParams(location.search).has("dump")) { const im=new Image(); im.src=off.toDataURL(); im.style.cssText="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:99"; document.querySelector(".stage").appendChild(im); document.title="P="+P.length+" off="+off.width+"x"+off.height; }
startClock();
