// The weather on the inner pages, in the same ink and watercolour as the homepage cloud.
// <canvas id="weather" data-kind="cyclone"> or "waterspout". The storm turns without end and the waterspout forms, lives and fades.
{
const inWorker = typeof document === 'undefined';
function sketch(canvas, calm, kind, blue, ochre, w0, h0, d0) {
const c = canvas.getContext('2d'), TAU = Math.PI * 2, INK = '#2a1c14';
const LIFE = { cyclone: 26, waterspout: 20 }[kind], REST = 2.5;              // seconds from first cloud to last, and the pause before the next
const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
const hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const layer = inWorker ? new OffscreenCanvas(1, 1) : document.createElement('canvas'), L = layer.getContext('2d');
// g is the age of the storm, 0 to 1. e runs from 0 to 1 in the pause.
let g = calm ? .55 : kind === 'waterspout' ? .36 : .12, e = 0, clock = 0, spin = 0, W = 0, H = 0, D = 1, S = 1, X = 0, Y = 0, sea = 0, long = 0;

let pixelRatio;
function size(w, h, d) {
  if (!w || !h || (W === w && H === h && d === pixelRatio)) return;
  pixelRatio = d;
  W = w; H = h; if (!W) return; D = Math.min(w < 640 ? 1 : 1.5, d || 1, Math.sqrt(1.3e6 / (W * H)));
  for (const k of [canvas, layer]) { k.width = W * D; k.height = H * D; }
  const beside = W >= 1000;                                          // towards the right, or in the middle on a small screen; the text lies over it
  if (kind === 'cyclone') { S = (beside ? Math.min(W * .28, H * .47) : Math.min(W * .68, H * .42)) / 300; X = W * (beside ? .69 : .54); Y = H * .53; brew(); }
  else { X = W * (beside ? .72 : .58); sea = H * .8; Y = H * .25; S = Math.min((sea - Y) / 430, W / (beside ? 600 : 470)); long = (sea - Y) / S; }
  draw();
}
const place = k => k.setTransform(D * S, 0, 0, D * S, D * X, D * Y);
const flat = k => k.setTransform(D, 0, 0, D, 0, 0);

// A pen line: thin where it starts and ends, never quite steady.
function pen(k, p, w, { a = .92, col = INK, wob = 1, id = 0, t0 = .35, t1 = .2 } = {}) {
  const n = p.length - 1; if (n < 1) return;
  k.fillStyle = col; k.globalAlpha = a; const least = .9 / S, up = [], down = [];
  const q = p.map((v, i) => { const s = id * 7.3 + i; return [v[0] + (hash(s) - .5) * 1.5 * wob, v[1] + (hash(s + .5) - .5) * 1.5 * wob]; });
  for (let i = 0; i <= n; i++) {
    const t = i / n, h = Math.max(least, w * Math.min(1, t0 + t * 6, t1 + (1 - t) * 4) * (1 + .25 * Math.sin(t * 7 + id))) / 2;
    const A = q[Math.max(0, i - 1)], B = q[Math.min(n, i + 1)], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1;
    up.push(q[i][0] - dy / l * h, q[i][1] + dx / l * h); down.push(q[i][0] + dy / l * h, q[i][1] - dx / l * h);
  }
  // Curves through the midpoints keep the line soft.
  const side = (v, back) => { const m = v.length / 2, at = i => back ? m - 1 - i : i; for (let i = 1; i < m; i++) { const j = at(i), g = at(Math.min(m - 1, i + 1)); if (i < m - 1) k.quadraticCurveTo(v[j * 2], v[j * 2 + 1], (v[j * 2] + v[g * 2]) / 2, (v[j * 2 + 1] + v[g * 2 + 1]) / 2); else k.lineTo(v[j * 2], v[j * 2 + 1]); } };
  k.beginPath(); k.moveTo(up[0], up[1]); side(up, false); k.lineTo(down[n * 2], down[n * 2 + 1]); side(down, true); k.closePath(); k.fill();
  k.globalAlpha = 1;
}

// One round puff: paper, a little paint, and an ink edge on the side that faces out.
const PAPER = [243, 232, 206], SLATE = [104, 143, 160];
function puff(k, x, y, r, out, shade, id, reach = 1.9) {
  if (r < 1.5) return;
  k.fillStyle = `rgb(${PAPER.map((v, i) => Math.round(mix(v, SLATE[i], shade)))})`; k.beginPath(); k.arc(x, y, r, 0, TAU); k.fill();
  const edge = []; for (let i = 0; i <= 8; i++) { const a = out + (i / 4 - 1) * reach; edge.push([x + r * Math.cos(a), y + r * Math.sin(a)]); }
  pen(k, edge, Math.min(3, .9 + r * .06), { id, wob: .5, a: .9 * Math.min(1, r / 6) });
  if (r > 13) for (let i = 0; i < 3; i++) { const a = out + reach * .5 + i * .2, q = r * (.8 - i * .04); pen(k, [0, 1, 2].map(j => [x + (q - j * r * .13) * Math.cos(a + j * .09), y + (q - j * r * .13) * Math.sin(a + j * .09)]), 1.1, { id: id + i, wob: .2, a: .6 }); }
}
function wave(x, y, w, h, id, a = .8) { const q = x + Math.sin(clock * .8 + id) * 4; pen(c, [0, 1, 2, 3, 4, 5, 6].map(j => [q - w + j * w / 3, y + Math.abs(Math.sin(j * Math.PI / 3)) * h]), 1.6, { id, wob: .6, a }); }

// A tropical cyclone seen from above, north of the equator: it turns anticlockwise, and its bands trail behind.
const bands = [];
for (let b = 0; b < 4; b++) for (let i = 0, n = b % 2 ? 38 : 52; i < n; i++) { const t = i / (n - 1), id = b * 60 + i; bands.push({ t: t * (b % 2 ? .76 : 1), a: b * TAU / 4 + (hash(id) - .5) * .1, r: (1 - t * .5) * (.62 + .5 * hash(id + 9)), id, side: (hash(id + 5) * 2 - 1) * (1.5 - t * .6) }); }
for (let i = 0; i < 15; i++) bands.push({ ring: .235, a: i * TAU / 15, r: 1.02 + .25 * hash(i + 300), id: 300 + i });
for (let i = 0; i < 11; i++) bands.push({ ring: .15, a: i * TAU / 11 + .2, r: .84 + .2 * hash(i + 740), id: 740 + i });
// It is full grown from the first moment and turns without end. The sea's paint and the storm are each drawn once, on sheets of their own;
// after that the storm's sheet is only turned, which is light enough to stay smooth.
const sheet = () => inWorker ? new OffscreenCanvas(1, 1) : document.createElement('canvas'); let paint = null, storm = null; const HALF = 372, R = 300;
function brew() {
  paint = paint || sheet(); paint.width = canvas.width; paint.height = canvas.height; const k = paint.getContext('2d'); flat(k);
  if (ochre) { k.globalAlpha = .34; k.drawImage(ochre, X - 250 * S, Y - 420 * S, 720 * S, 560 * S); } if (blue) { k.globalAlpha = .62; k.drawImage(blue, X - 315 * S, Y - 300 * S, 720 * S, 640 * S); }
  storm = storm || sheet(); storm.width = storm.height = Math.ceil(2 * HALF * S * D); const L = storm.getContext('2d'); L.setTransform(D * S, 0, 0, D * S, storm.width / 2, storm.width / 2);
  const all = bands.map(p => {
    const r = p.ring ? R * p.ring : R * (.27 + .73 * p.t), a = p.a + (p.ring ? 0 : 3.7 * p.t ** .8), q = r + (p.side || 0) * 15;
    return { x: q * Math.cos(a), y: q * Math.sin(a), q, a, r: 27 * p.r, shade: p.ring ? .06 + .1 * hash(p.id) : .1 + .5 * (1 - p.t) * hash(p.id + 3), id: p.id };
  }).sort((m, n) => n.q - m.q);
  for (const p of all) puff(L, p.x, p.y, p.r, p.a, p.shade, p.id, 1.5);
  for (let i = 0; i < 9; i++) {                                      // fine lines drawn in towards the eye
    const p = []; for (let j = 0; j <= 9; j++) { const t = j / 9, r = R * mix(.1, .3 + .1 * hash(i), t), a = i * TAU / 9 + t * 1.25; p.push([r * Math.cos(a), r * Math.sin(a)]); }
    pen(L, p, 1.5, { id: 800 + i, wob: .3, a: .5 });
  }
  const r = 25; L.fillStyle = '#2f6078'; L.beginPath(); for (let i = 0; i <= 22; i++) { const a = i / 22 * TAU, q = r * (1 + .07 * Math.sin(i * 2.1)); L.lineTo(q * Math.cos(a), q * Math.sin(a)); } L.fill();
  pen(L, Array.from({ length: 25 }, (_, i) => { const a = i / 24 * TAU, q = r * (1 + .06 * Math.sin(i * 2.1)); return [q * Math.cos(a), q * Math.sin(a)]; }), 2.8, { id: 850, wob: .3, t0: 1, t1: 1 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; pen(L, [[r * .95 * Math.cos(a), r * .95 * Math.sin(a)], [r * .62 * Math.cos(a + .35), r * .62 * Math.sin(a + .35)]], 1.1, { id: 860 + i, wob: .2, a: .8 }); }
  if (blue) { L.globalCompositeOperation = 'source-atop'; L.globalAlpha = .3; L.drawImage(blue, 200, 100, 1000, 640, -330, -330, 660, 660); L.globalCompositeOperation = 'source-over'; L.globalAlpha = 1; }
}
function cyclone() {
  c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(paint, 0, 0); place(c);
  for (let i = 0; i < 90; i++) {                                     // the sea round it, as on an old chart
    const a = i * 2.39996, r = 120 + 290 * Math.sqrt(i / 90), x = r * 1.06 * Math.cos(a), y = r * .98 * Math.sin(a);
    if (r < 325 || X + (x + 20) * S > W || Y + y * S > H - 12) continue;
    wave(x, y, 11 + 5 * hash(i), 5.6, 900 + i, .62 * ss(430, 330, r) + .12);
  }
  const grow = 1 + .018 * Math.sin(clock * .5); c.translate(14 * Math.sin(clock * .11), 10 * Math.cos(clock * .14)); c.rotate(spin); c.scale(grow, grow); c.drawImage(storm, -HALF, -HALF, 2 * HALF, 2 * HALF);
}

// A waterspout: a funnel let down from a dark cloud base until it lifts a ring of spray from the sea.
const roof = []; for (let i = 0; i < 46; i++) { const t = hash(i + 20) * 2 - 1, row = i / 46; roof.push({ x: t * mix(190, 262, row), y: -mix(96, 12, row) * (1 - .45 * t * t), r: mix(34, 25, row) * (.8 + .45 * hash(i + 80)), id: 1000 + i, row }); }
function waterspout() {
  const cloud = ss(-.12, .16, g) * (1 - ss(.9, 1, g)), down = ss(.14, .36, g), rope = ss(.66, .88, g), gone = ss(.84, .95, g), spray = ss(.3, .42, g) * (1 - ss(.74, .88, g));
  flat(c);
  if (ochre) { c.globalAlpha = .34; c.drawImage(ochre, X - 330 * S, Y - 40 * S, 760 * S, sea - Y + 90 * S); }
  if (blue) { c.globalAlpha = .2 + .4 * cloud; c.drawImage(blue, X - 400 * S, Y - 190 * S, 760 * S, 430 * S); c.globalAlpha = .82; c.drawImage(blue, 260, 250, 980, 420, -W * .04, sea - 6 * S, W * 1.08, H - sea + 60 * S); }
  c.globalAlpha = 1; c.globalCompositeOperation = 'destination-out'; const f = c.createLinearGradient(0, H - 40, 0, H); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, '#000'); c.fillStyle = f; c.fillRect(0, H - 40, W, 41); c.globalCompositeOperation = 'source-over';
  place(c);
  const xl = -X / S - 10, xr = (W - X) / S + 10, line = [];
  for (let x = xl; x <= xr; x += 16) line.push([x, long + Math.sin(x * .03 + clock) * 1.2]); pen(c, line, 2.2, { id: 400, wob: 1, t0: 1, t1: 1 });
  for (let r = 0; r < (H - sea) / S / 15 - 1.4; r++) for (let x = xl + hash(r) * 40, i = 0; x < xr; x += 46 + hash(r * 50 + i) * 48, i++) if (hash(r * 90 + i) > .34) wave(x, long + 14 + r * 15, 11 + r * 2.5, 3.6 + 2 * spray, 500 + r * 60 + i);
  // The middle of the funnel leans and sways, and bends into a rope as it dies.
  const end = long * mix(.03, 1, down) * (1 - .0 * rope), mid = t => down * (Math.sin(t * 2.4 + clock * .7) * 13 * t + 46 * t * t + rope * 42 * Math.sin(t * 7 + clock * 1.1) * Math.sin(Math.PI * t));
  const wide = t => (mix(mix(34, 64, down), 11, Math.min(1, t * 1.25) ** .5) * mix(1, .3, rope) * (1 - gone) + Math.max(0, .1 - t) * 170 * ss(.1, .4, down)) * ss(0, .3, down) * mix(1, ss(1, .75, t), 1 - ss(.85, 1, down));
  if (down > .01 && gone < 1) {
    const N = 26, l = [], r = []; for (let i = 0; i <= N; i++) { const t = i / N, y = t * end, m = mid(t), w = wide(t) * (1 + .05 * Math.sin(t * 19 - clock * 5)); l.push([m - w, y]); r.push([m + w, y]); }
    c.globalAlpha = 1 - gone; c.fillStyle = '#dfe0cd'; c.beginPath(); for (const p of l) c.lineTo(...p); for (const p of [...r].reverse()) c.lineTo(...p); c.fill();
    if (blue) { c.save(); c.clip(); c.globalAlpha = .62 * (1 - gone); c.drawImage(blue, 300, 150, 900, 600, -110, -20, 200, long + 40); c.restore(); }
    for (let i = 0; i < 24; i++) {                                   // bands that climb as it turns
      const t = 1 - ((i / 24 + clock * .09) % 1), w = wide(t), m = mid(t), y = t * end; if (w < 2) continue;
      pen(c, [0, 1, 2, 3, 4, 5, 6].map(j => { const q = j / 3 - 1; return [m + q * w, y - q * w * .22 + Math.sqrt(1 - q * q) * w * .24]; }), 1.5, { id: 300 + i, wob: .3, a: .62 * ss(0, .06, t) * ss(1, .94, t) * (1 - gone), t1: .05 });
    }
    pen(c, l, 2.8, { id: 310, wob: .8, a: .92 * (1 - gone), t0: 1 }); pen(c, r, 2.8, { id: 340, wob: .8, a: .92 * (1 - gone), t0: 1 });
  }
  if (spray > .01) {
    const m = mid(1);
    for (let i = 0; i < 46; i++) { const p = (clock * (.55 + .4 * hash(i)) + hash(i + 7)) % 1, s = i % 2 ? 1 : -1, v = 26 + 52 * hash(i + 40), x = m + s * (9 + v * p), y = long - Math.sin(Math.PI * p) * (30 + 44 * hash(i + 60)) * spray; pen(c, [[x, y], [x + s * 4, y - 7 * Math.cos(Math.PI * p)]], 1.8, { id: i, wob: 0, a: .85 * spray * Math.sin(Math.PI * p), col: '#1d3448' }); }
    for (let i = 0; i < 13; i++) { const a = i / 13 * Math.PI, q = Math.sin(clock * 3 + i * 1.7) * 2; puff(c, m - Math.cos(a) * 42, long + 2 - Math.sin(a) * 8 + q, (12 + 6 * hash(i + 5)) * spray, -Math.PI / 2 - (a - Math.PI / 2) * -.5, .12 + .25 * hash(i), 1100 + i, 1.5); }
    for (const k of [1, 2]) pen(c, Array.from({ length: 13 }, (_, i) => { const a = i / 12 * Math.PI; return [m - Math.cos(a) * (54 + 20 * k), long + 7 + Math.sin(a) * (4 + 5 * k)]; }), 1.7, { id: 1200 + k, wob: .8, a: .8 * spray });
  }
  L.globalCompositeOperation = 'source-over'; L.globalAlpha = 1; flat(L); L.clearRect(0, 0, W, H); place(L);
  L.fillStyle = '#7d9fac'; L.globalAlpha = ss(0, .14, g); L.beginPath(); L.moveTo(-250, 0); L.quadraticCurveTo(0, -96, 250, 0); L.lineTo(238, 9); L.lineTo(-240, 9); L.fill(); L.globalAlpha = 1;
  for (const p of roof) { const b = ss(p.row * .1 - .1, p.row * .1 + .1, g); puff(L, p.x + Math.sin(clock * .25 + p.id) * 2, p.y, p.r * b * mix(.5, 1, cloud), -Math.PI / 2 + p.x / 262 * .7, .1 + .55 * p.row, p.id); }
  L.globalCompositeOperation = 'destination-out'; L.fillStyle = '#000'; L.fillRect(-400, 9, 800, 60); L.globalCompositeOperation = 'source-over';
  if (blue) { L.globalCompositeOperation = 'source-atop'; L.globalAlpha = .5; L.drawImage(blue, 300, 150, 900, 600, -290, -110, 580, 190); }
  flat(c); c.globalAlpha = cloud; c.drawImage(layer, 0, 0, W, H); c.globalAlpha = 1; place(c);
  for (let i = 0; i < 4; i++) { const w = 205 - i * 26, x = (i % 2 ? 24 : -16); pen(c, Array.from({ length: 12 }, (_, j) => [x - w + j * w / 5.5, 7 - i * 5]), 1.5, { id: 1300 + i, wob: .8, a: .75 * cloud }); }
}

function draw() { if (!W) return; flat(c); c.globalAlpha = 1; c.clearRect(0, 0, W, H); ({ cyclone, waterspout })[kind]();
  if (W < 1000) return;                                                // paler under the text. (As a mask in the style sheet the browser had to work it out again for every frame.)
  flat(c); c.globalAlpha = 1; c.globalCompositeOperation = 'destination-in'; const pale = c.createLinearGradient(W * .46, 0, W * .68, 0); pale.addColorStop(0, 'rgba(0,0,0,.34)'); pale.addColorStop(1, '#000'); c.fillStyle = pale; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over';
}
let seen = false, pending = false, last = 0, due = 0, frames = 0, beat = -1;              // drawn 15 times a second, on the same clock as the small animations
const again = globalThis.requestAnimationFrame ? f => requestAnimationFrame(f) : f => setTimeout(() => f(performance.now()), 16);
function see(v) {
  if (seen === v) return;
  seen = v;
  if (!v) return;
  last = performance.now();
  if (!pending) { pending = true; again(tick); }
}
function tick(t) {
  if (!seen) { pending = false; return; }
  again(tick);
  const now = Math.floor((performance.timeOrigin + t) / (W < 640 ? 100 : 66.67));
  if (now === beat || t < due) return;
  beat = now;
  const dt = Math.min(.25, Math.max(0, t - last) / 1000); last = t; clock += dt; spin -= dt * .42;
  if (g < 1) g = Math.min(1, g + dt / LIFE); else { e += dt / REST; if (e >= 1) { e = 0; g = 0; } }
  const began = performance.now(); draw(); if (!inWorker) due = t + (performance.now() - began) * 1.6;   // leave the page some room
  frames++;
}
size(w0, h0, d0);
return { size, see, at(h, d = 0) { g = h; e = d; draw(); }, info: () => [g, e, frames] };
}

const load = async base => Promise.all(['blue', 'ochre'].map(async n => {
  if (!inWorker) return new Promise(done => { const i = new Image(); i.onload = () => done(i); i.onerror = () => done(null); i.src = `art/${n}.webp?v=f07ae4d6`; });
  const r = await fetch(new URL(`art/${n}.webp?v=f07ae4d6`, base)); if (!r.ok) throw new Error(n); return createImageBitmap(await r.blob());
}));

if (inWorker) {
  let run, held = [];
  onmessage = async ({ data: m }) => {
    if (m.canvas) {
      try { const art = await load(m.base); run = sketch(m.canvas, m.calm, m.kind, ...art, m.w, m.h, m.d); held.forEach(f => f()); postMessage({ ok: true }); }
      catch (err) { postMessage({ ok: false, why: String(err) }); }
      return;
    }
    const act = () => { if (m.w) run.size(m.w, m.h, m.d); if ('see' in m) run.see(m.see); if (m.at) run.at(...m.at); if (m.info) postMessage({ info: run.info() }); };
    run ? act() : held.push(act);
  };
} else {
  let canvas = document.getElementById('weather'), tell = null; const kind = canvas.dataset.kind;
  const calm = siteMotion.paused(), base = new URL('.', document.currentScript.src).href;
  const box = () => ({ w: canvas.clientWidth, h: canvas.clientHeight, d: devicePixelRatio });
  const here = async () => {
    const art = await load(), b = box(), run = sketch(canvas, calm, kind, ...art, b.w, b.h, b.d);
    tell = m => { if (m.w) run.size(m.w, m.h, m.d); if ('see' in m) run.see(m.see); if (m.at) run.at(...m.at); if (m.info) window.weather.heard = run.info(); }; sync();
  };
  let fell = false;
  const fallBack = () => { if (fell) return; fell = true; tell = null; const fresh = canvas.cloneNode(); canvas.replaceWith(fresh); canvas = fresh; watch(); here(); };
  let visible = false;
  const sync = () => tell?.({ see: visible && siteMotion.active() });
  const shown = new IntersectionObserver(([v]) => { visible = v.isIntersecting; sync(); });
  const sized = new ResizeObserver(() => tell?.(box()));
  const watch = () => { shown.disconnect(); sized.disconnect(); shown.observe(canvas); sized.observe(canvas); };
  siteMotion.on(sync);
  window.weather = { at: (h, d = 0) => tell?.({ at: [h, d] }), ask: () => tell?.({ info: true }), heard: null, mode: 'page' };   // for checking a single moment
  try {
    const worker = new Worker(document.currentScript.src), off = canvas.transferControlToOffscreen();
    worker.onmessage = ({ data: m }) => { if (m.ok) window.weather.mode = 'worker'; if (m.ok === false) { worker.terminate(); fallBack(); } if (m.info) window.weather.heard = m.info; };
    worker.onerror = () => fallBack();
    worker.postMessage({ canvas: off, calm, kind, base, ...box() }, [off]); tell = m => worker.postMessage(m); watch();
  } catch { fallBack(); }
}
}
