// One afternoon cloud, redrawn in ink and watercolour. It grows, spreads, rains and fades, then returns to daylight.
// Lengths are in "sketch units": the cloud base is y = 0, up is positive, and the sea starts at y = -SEA.
{
// The drawing runs in a worker of its own, so the wand and the page never wait for it. Without one it runs here.
const inWorker = typeof document === 'undefined';
function sketch(canvas, calm, blue, ochre, rose, sun, w0, h0, d0) {
const c = canvas.getContext('2d');
const DAY = 22, DAWN = 6; // seconds from noon to sunset, and from sunset to the next noon
const U = 72, SEA = 128, TAU = Math.PI * 2, INK = '#2a1c14';
const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
const hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const ready = i => !!i, layerCanvas = () => inWorker ? new OffscreenCanvas(1, 1) : document.createElement('canvas');

// g is the hour, 0 at noon and 1 at sunset. e runs from 0 to 1 while the old cloud drifts off and the sun comes round.
let g = calm ? .66 : .26, e = 0, clock = 0, W = 0, H = 0, D = 1, S = 1, half = 0, X0 = 0, Y0 = 0, deep = 78;
const mass = layerCanvas(), ink = layerCanvas(), tone = layerCanvas();
const M = mass.getContext('2d'), I = ink.getContext('2d'), Tn = tone.getContext('2d');

let pixelRatio, left, top;
function size(w, h, d) {
  if (!w || !h || (W === w && H === h && d === pixelRatio)) return;
  pixelRatio = d;
  W = w; H = h; if (!W) return; D = Math.min(w < 640 ? 1.25 : 1.5, d || 1, Math.sqrt(680000 / (W * H)));
  canvas.width = W * D; canvas.height = H * D;
  S = Math.min(W / (W > 900 ? 1060 : 720), (.8 * H - 66) / 556);   // the cloud stays below the menu
  deep = Math.max(78, .2 * H / S); half = W / 2 / S; X0 = W * (W > 900 ? .63 : .5) - (half < 480 ? 55 : 40) * S; Y0 = H - (SEA + deep) * S;
  // Crop the three working layers to the cloud and rain envelope, in device pixels.
  left = Math.max(0, Math.floor(D * (X0 - 410 * S)));
  top = Math.max(0, Math.floor(D * (Y0 - 485 * S)));
  for (const k of [mass, ink, tone]) {
    k.width = Math.min(canvas.width, Math.ceil(D * (X0 + 570 * S))) - left;
    k.height = Math.min(canvas.height, Math.ceil(D * (Y0 + (SEA + 18) * S))) - top;
  }
  draw();
}
const place = k => k.setTransform(D * S, 0, 0, -D * S, D * X0 - (k === c ? 0 : left), D * Y0 - (k === c ? 0 : top));
const flat = k => k.setTransform(D, 0, 0, D, k === c ? 0 : -left, k === c ? 0 : -top);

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

// The cloud is heaps of round puffs. Each large heap carries smaller ones round its edge.
function heaps() {
  const T = mix(1, 5, ss(0, .55, g)), fade = ss(.8, .99, g), out = [];
  const add = (x, y, r, id, strong = 1) => {
    r *= strong; if (r < .06) return;
    const n = id < 20 ? 8 : 5;
    for (let i = 0; i < n; i++) {
      const a = mix(-.12, 1.12, (i + .5) / n) * Math.PI + (hash(id * 13 + i) - .5) * .3, q = r * mix(.36, .54, hash(id * 17 + i));
      out.push([x + Math.cos(a) * (r - q * .55) * 1.12, y + Math.sin(a) * (r - q * .55) * .86, q, id * 20 + i]);
    }
    if (id < 30) for (let i = 0; i < 4; i++) out.push([x + (hash(id * 19 + i) - .5) * r * 1.1, y + (hash(id * 23 + i) - .62) * r * .9, r * mix(.36, .5, hash(id * 29 + i)), id * 20 + 10 + i]);
  };
  const left = 1 - fade;                                             // the tower wastes away from the base up
  for (let k = 0; k < 7; k++) {
    const y = .35 + k * .72, on = ss(y - .6, y + .35, T); if (on <= 0) continue;
    const r = (1.62 - .06 * k + .17 * Math.sin(k * 1.9)) * mix(.35, 1, on) * mix(.6, 1, ss(0, .35, g));
    add(Math.sin(k * 2.3) * .34 + y * .13 + fade * k * .1, y * mix(.6, 1, on), r, 1 + k, on * mix(ss(0, 1, left * 1.7 - (6 - k) * .06), 1, 0));
  }
  for (let k = 0; k < 4; k++) { const y = .25 + k * .66, on = ss(y - .5, y + .4, T * .62) * ss(.12, .4, g); add(-2.1 + k * .36 + .2 * Math.sin(k * 3), y, (1.12 - .08 * k) * on, 20 + k, left); }
  for (let k = 0; k < 5; k++) add((k - 2) * mix(1.75, 1.3, ss(.1, .5, g)) + Math.sin(k * 4) * .35, .2, (.44 + .26 * Math.sin(k * 2.7 + 1) ** 2) * mix(.95, 1.4, ss(.1, .6, g)), 30 + k, 1 - fade);
  return out.map(([x, y, r, id]) => ({ x: x * U, y: y * U, r: r * U, id })).sort((a, b) => b.y - a.y);
}
const outlines = new Map();
const scallop = (p, a, k) => { const r = p.r * (1 + .06 * Math.abs(Math.sin(a * 4.5 + p.id)) + k * .01); return [p.x + r * Math.cos(a), p.y + r * Math.sin(a)]; };

function anvil() {
  const an = ss(.4, .72, g), fade = ss(.82, 1, g); if (an <= .02) return null;
  const mid = 4.42 * U, L = (.5 + 1.75 * an + .5 * fade) * U, R = (.6 + 5.1 * an + .5 * fade) * U, th = (.4 + .86 * an) * U, top = [], low = [];
  // Nearly level on top, deep where it leaves the tower, thinning to ragged tips.
  const peak = L / (L + R);
  for (let i = 0; i <= 34; i++) {
    const t = i / 34, x = mix(-L, R, t) + .5 * U, out = t < peak ? (peak - t) / peak : (t - peak) / (1 - peak), end = ss(0, .07, t) * ss(0, .05, 1 - t);
    const roof = mid + th * (.62 + .22 * (1 - out)) + (hash(i + 90) - .5) * 5 - (1 - end) * th * .28;
    top.push([x, roof]);
    low.push([x, roof - th * mix(1.45, .34, mix(out ** .62, .5 * out * out + .5 * out, fade)) * mix(.22, 1, end) + Math.abs(Math.sin(i * 1.15)) * 12 * (1 - out * .5)]);
  }
  return { top, low, an, fade, L, R, mid, th };
}

function drawSky() {
  const late = ss(.6, 1, g) * (1 - e);
  flat(c);
  if (ready(ochre)) { c.globalAlpha = .28 + .5 * late; c.drawImage(ochre, W * mix(.42, .28, late), H * (.02 + .16 * late), W * .66, H * .82); }
  if (ready(rose)) { c.globalAlpha = .9 * late; c.drawImage(rose, W * -.06, H * .14, W * .72, H * .72); }
  if (ready(blue)) { c.globalAlpha = .1 + .42 * ss(.3, .7, g) * (1 - ss(.6, 1, g) * .8) * (1 - e); c.drawImage(blue, W * -.08, H * .02, W * .74, H * .8); }
  c.globalAlpha = 1;
  if (ready(sun)) {                                                  // the sun sinks from high on the right into the sea
    const d = 200 * S, sea = Y0 + SEA * S, noon = Math.max(H * .25, 60 + d / 2);
    let x = W * .5 - 40 * S + mix(half * .62, half * .74, g) * S, y = mix(noon, sea + d * .55, g ** 1.7);
    if (e > 0) { const k = ss(.12, 1, e); x = W * .5 - 40 * S + mix(-half * .86, half * .62, k) * S; y = mix(sea + d * .55, noon, Math.sin(k * Math.PI / 2)); }   // next morning
    c.save(); c.beginPath(); c.rect(0, 0, W, Y0 + SEA * S); c.clip(); c.translate(x, y); c.rotate(calm ? 0 : clock * .02); c.drawImage(sun, -d / 2, -d / 2, d, d); c.restore();
  }
}
function drawSea() {
  flat(c); const top = Y0 + SEA * S;
  if (ready(blue)) { c.globalAlpha = .82; c.drawImage(blue, 260, 250, 980, 420, -W * .04, top - 6 * S, W * 1.08, H - top + 60 * S); c.globalAlpha = 1; }
  // Fade the sheet back in along the bottom edge.
  c.globalCompositeOperation = 'destination-out'; const f = c.createLinearGradient(0, H - 34 * S, 0, H); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, '#000'); c.fillStyle = f; c.fillRect(0, H - 34 * S, W, 40 * S); c.globalCompositeOperation = 'source-over';
  place(c);
  const xl = -X0 / S - 10, xr = (W - X0) / S + 10, rough = ss(.58, .72, g) * (1 - ss(.86, 1, g)), line = [];
  for (let x = xl; x <= xr; x += 16) line.push([x, -SEA + Math.sin(x * .03 + clock) * 1.2]); pen(c, line, 2.2, { id: 400, wob: 1.2, t0: 1, t1: 1 });
  for (let r = 0; r < deep / 14 - 1.6; r++) for (let x = xl + hash(r) * 40, i = 0; x < xr; x += 44 + hash(r * 50 + i) * 46, i++) {
    if (hash(r * 90 + i) < .34) continue;
    const y = -SEA - 13 - r * 14, w = 11 + r * 2.5, h = 3.5 + rough * 4, sx = x + Math.sin(clock * .8 + r + i) * 5;
    pen(c, [0, 1, 2, 3, 4, 5, 6].map(j => [sx - w + j * w / 3, y - Math.abs(Math.sin(j * Math.PI / 3)) * h]), 1.6, { id: 500 + r * 60 + i, wob: .6, a: .8 });
  }
  // A small galley, rolling harder once the storm arrives.
  const bx = -X0 / S + Math.max(74, half * .24), roll = Math.sin(clock * 1.7) * (.03 + .13 * rough);
  c.save(); c.translate(bx, -SEA + 2 + Math.sin(clock * 1.3) * (1.5 + 4 * rough)); c.rotate(roll); c.fillStyle = INK; c.globalAlpha = .94;
  c.beginPath(); c.moveTo(-46, 12); c.quadraticCurveTo(-30, -8, 0, -8); c.quadraticCurveTo(28, -8, 40, 8); c.quadraticCurveTo(48, 24, 38, 32); c.quadraticCurveTo(40, 14, 26, 9); c.lineTo(-30, 8); c.quadraticCurveTo(-42, 14, -46, 12); c.fill();
  c.fillRect(-2, 6, 3.4, 58);
  c.fillStyle = '#c0602f'; c.beginPath(); c.moveTo(-28, 58); c.lineTo(28, 58); c.quadraticCurveTo(38, 36, 25, 18); c.quadraticCurveTo(0, 26, -25, 18); c.quadraticCurveTo(-16, 38, -28, 58); c.fill(); c.globalAlpha = 1;
  pen(c, [[-30, 58], [0, 59], [30, 58]], 3, { id: 901, wob: .4 }); for (const x of [-12, 4, 17]) pen(c, [[x, 57], [x + 5, 38], [x, 22]], 1.3, { id: 902 + x, wob: .4 });
  for (let i = 0; i < 6; i++) pen(c, [[-24 + i * 9, 2], [-30 + i * 9 + Math.sin(clock * 2.2) * 4, -13]], 1.8, { id: 910 + i, wob: .3 });
  c.restore();
}
function drawCloud() {
  const puffs = heaps(), an = anvil(), storm = ss(.35, .7, g), late = ss(.7, 1, g), fade = ss(.82, 1, g);
  for (const k of [M, I]) { flat(k); k.globalCompositeOperation = 'source-over'; k.globalAlpha = 1; k.clearRect(0, 0, W, H); }
  for (const k of [M, I]) {                                          // the flat base
    k.save(); place(k); k.beginPath(); k.moveTo(-900, 900); k.lineTo(900, 900); for (let x = 900; x >= -900; x -= 30) k.lineTo(x, Math.sin(x * .05) * 3); k.closePath(); k.clip();
  }
  const anv = () => {
    M.fillStyle = '#000'; M.globalAlpha = 1; I.globalCompositeOperation = 'destination-out'; I.globalAlpha = 1;
    for (const k of [M, I]) { k.beginPath(); [...an.top, ...an.low.slice().reverse()].forEach((p, i) => i ? k.lineTo(...p) : k.moveTo(...p)); k.closePath(); k.fill(); }
    I.globalCompositeOperation = 'source-over';
    pen(I, an.top, 2.8, { id: 300, wob: 1.6 });
    // underside in short scallops, then long streaks blown downwind
    for (let i = 0; i < 34; i += 3) pen(I, an.low.slice(i, i + 4), 2, { id: 310 + i, wob: 1 });
    for (let i = 0; i < 26; i++) {
      const t = .08 + .8 * hash(i + 41), v = hash(i + 77), x = mix(-an.L, an.R, t) + .5 * U, j = Math.round(t * 34), y = mix(an.low[j][1], an.top[j][1], .15 + .7 * v), len = (30 + 90 * hash(i + 5)) * an.an;
      const e = Math.min(34, Math.max(0, Math.round((x + len - .5 * U + an.L) / (an.L + an.R) * 34))), y2 = mix(an.low[e][1], an.top[e][1], .15 + .7 * v);
      pen(I, [[x, y], [x + len * .5, (y + y2) / 2 + 1.5], [x + len, y2]], 1.3, { id: 350 + i, a: .75 });
    }
  };
  const puff = p => {
    // Cache each puff's unit contour. Only its centre and radius change.
    if (!outlines.has(p.id)) {
      const unit = { x: 0, y: 0, r: 1, id: p.id };
      outlines.set(p.id, {
        ring: Array.from({ length: 25 }, (_, i) => scallop(unit, i / 24 * TAU, 0)),
        rim: Array.from({ length: 14 }, (_, i) => scallop(unit, Math.PI * mix(-.03, 1.03, i / 13), 0))
      });
    }
    const shape = outlines.get(p.id), scale = ([x, y]) => [p.x + x * p.r, p.y + y * p.r];
    const ring = shape.ring.map(scale);
    M.fillStyle = '#000'; I.globalCompositeOperation = 'destination-out'; I.globalAlpha = 1;
    for (const k of [M, I]) { k.beginPath(); ring.forEach((q, i) => i ? k.lineTo(...q) : k.moveTo(...q)); k.closePath(); k.fill(); }
    I.globalCompositeOperation = 'source-over';
    pen(I, shape.rim.map(scale), 2.5, { id: p.id, a: .95 - .5 * fade * hash(p.id) });
    const rows = 4;                                   // shade on the side away from the sun
    for (let j = 1; j <= rows; j++) { const r = p.r * (1 - j * .13), a0 = Math.PI * (.72 + .03 * j), a1 = Math.PI * (1.08 + .02 * j); pen(I, [0, 1, 2, 3, 4, 5].map(i => { const a = mix(a0, a1, i / 5); return [p.x + r * Math.cos(a), p.y + r * Math.sin(a)]; }), 1.3, { id: p.id + j * 1000, a: (.8 - .4 * fade) * (j > 2 ? ss(20, 34, p.r) : ss(6, 14, p.r)) }); }
  };
  const high = an ? puffs.filter(p => p.y > an.mid - an.th * .6) : [], rest = an ? puffs.filter(p => !high.includes(p)) : puffs;
  high.forEach(puff); if (an) anv(); rest.forEach(puff);
  if (puffs.length) for (let j = 0; j < 5 * (1 - fade); j++) { const w = mix(70, 205, ss(.05, .45, g)) - j * 9; pen(I, [[-w - 40 + hash(j) * 24, 5 + j * 6], [-40, 4 + j * 6], [w - hash(j + 9) * 24, 5 + j * 6]], 1.6, { id: 700 + j, a: .75 * ss(.15, .4, g) }); }
  M.restore(); I.restore();
  // Paint: pale body, blue pooling toward the base, warm light late in the day.
  flat(M); M.globalCompositeOperation = 'source-in'; M.fillStyle = late > .5 ? '#f3dcbc' : '#f0e3c9'; M.fillRect(0, 0, W, H); M.globalCompositeOperation = 'source-atop';
  const layer = (img, stops, a, x, y, w, h) => {
    if (!ready(img) || a <= 0) return;
    flat(Tn); Tn.globalCompositeOperation = 'source-over'; Tn.clearRect(0, 0, W, H); Tn.drawImage(img, 230, 190, 1040 * Math.min(1, img.width / 1500), 520, x, y, w, h);
    Tn.globalCompositeOperation = 'destination-in'; const f = Tn.createLinearGradient(...stops[0]); stops.slice(1).forEach(([o, v]) => f.addColorStop(o, `rgba(0,0,0,${v})`)); Tn.fillStyle = f; Tn.fillRect(0, 0, W, H);
    M.save(); M.setTransform(1, 0, 0, 1, 0, 0); M.globalAlpha = a; M.drawImage(tone, 0, 0); M.restore();
  };
  const yb = Y0, yt = Y0 - mix(1.6, 5.2, ss(0, .55, g)) * U * S, xa = X0 - 260 * S, xb = X0 + 260 * S;
  layer(blue, [[xa, yb, xb, yt], [0, 1], [.5, .62], [1, .12]], mix(.55, .95, storm) * (1 - .35 * fade), X0 - 420 * S, yt - 40 * S, 960 * S, yb - yt + 80 * S);
  layer(blue, [[0, yb, 0, yb - 190 * S], [0, 1], [1, 0]], .95 * storm * (1 - .6 * fade), X0 - 330 * S, yb - 260 * S, 700 * S, 320 * S);
  layer(rose, [[0, yt - 60 * S, 0, yb], [0, 1], [1, .5]], .8 * fade, X0 - 330 * S, yt - 60 * S, 900 * S, yb - yt + 90 * S);
  layer(ochre, [[xa, 0, X0 + 420 * S, 0], [.3, 0], [1, 1]], .85 * late, X0 - 300 * S, yt - 60 * S, 900 * S, yb - yt + 120 * S);
  const show = ss(0, .05, g) * (1 - ss(0, .62, e)), away = e * 150 * S * D;
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = mix(1, .9, fade) * show; c.drawImage(mass, left + away, top); c.globalAlpha = show; c.drawImage(ink, left + away, top); c.globalAlpha = 1;
}
function drawRain() {
  const wet = ss(.6, .74, g) * (1 - ss(.86, .97, g)); if (wet <= 0) return; place(c);
  if (ready(blue)) {                                                 // the rain shaft, soft at both sides
    flat(Tn); Tn.globalCompositeOperation = 'source-over'; Tn.clearRect(0, 0, W, H); Tn.save(); Tn.transform(1, 0, -.16, 1, .16 * Y0, 0);
    Tn.drawImage(blue, 300, 260, 860, 400, X0 - 235 * S, Y0 - 4 * S, 455 * S, (SEA + 10) * S); Tn.globalCompositeOperation = 'destination-in';
    const f = Tn.createLinearGradient(X0 - 235 * S, 0, X0 + 220 * S, 0); [[0, 0], [.3, .9], [.62, 1], [1, 0]].forEach(([o, v]) => f.addColorStop(o, `rgba(0,0,0,${v})`)); Tn.fillStyle = f; Tn.fillRect(-W, 0, 3 * W, H); Tn.restore();
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = .85 * wet; c.drawImage(tone, left, top); c.globalAlpha = 1; place(c);
  }
  for (let i = 0; i < 95; i++) {
    const x = mix(-200, 190, hash(i + 3)), len = 22 + 34 * hash(i + 60), y = -((hash(i + 8) + clock * (.9 + .5 * hash(i + 31))) % 1) * (SEA + 6), a = Math.max(-SEA, y - len);
    if (hash(i + 200) < wet) pen(c, [[x + y * .16, y], [x + a * .16, a]], 1.8, { id: 0, a: .85, wob: 0, col: '#1d3448' });
  }
  for (let i = 0; i < 16; i++) { const p = (clock * 1.6 + hash(i)) % 1, x = mix(-205, 170, hash(i + 70)); pen(c, [[x - 4 - 7 * p, -SEA + 1 + 6 * p], [x, -SEA], [x + 4 + 7 * p, -SEA + 1 + 6 * p]], 1.4, { id: i, a: (1 - p) * wet, wob: 0 }); }
}
function draw() {
  if (!W) return;
  flat(c); c.clearRect(0, 0, W, H); drawSky(); drawSea(); drawCloud(); drawRain();
}
let seen = false, pending = false, last = 0, due = 0, beat = -1;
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
  const dt = Math.min(.25, Math.max(0, t - last) / 1000); last = t; clock += dt;
  if (g < 1) g = Math.min(1, g + dt / DAY); else { e += dt / DAWN; if (e >= 1) { e = 0; g = 0; } }
  const began = performance.now(); draw(); due = t + Math.min(200, (performance.now() - began) * 1.6);   // leave the page some room
  frames++;
  preview += dt;
  if (preview >= DAY + DAWN) {
    preview = -Infinity;
    if (inWorker) postMessage({ previewDone: true });
    else siteMotion.finishPreview();
  }
}
let frames = 0, preview = 0;
size(w0, h0, d0);
return { size, see, paint(art) { [blue, ochre, sun] = art; draw(); },
  sunset(img) { rose = img; if (!seen && g > .6) draw(); }, at(h, d = 0) { g = h; e = d; draw(); }, info: () => [g, e, frames] };
}

const texture = async (n, base) => {
  if (!inWorker) return new Promise(done => { const i = new Image(); i.onload = () => done(i); i.onerror = () => done(null); i.src = `art/${n}.webp?v=f07ae4d6`; });
  const r = await fetch(new URL(`art/${n}.webp?v=f07ae4d6`, base)); if (!r.ok) throw new Error(n); return createImageBitmap(await r.blob());
};
async function colour(run, base) {
  const get = n => texture(n, base).catch(() => null);
  run.paint(await Promise.all(['blue', 'ochre', 'sun'].map(get)));
  run.sunset(await get('rose'));
}

if (inWorker) {
  let run, held = [];
  onmessage = async ({ data: m }) => {
    if (m.canvas) {
      try { run = sketch(m.canvas, m.calm, null, null, null, null, m.w, m.h, m.d); colour(run, m.base); held.forEach(f => f()); postMessage({ ok: true }); }
      catch (err) { postMessage({ ok: false, why: String(err) }); }
      return;
    }
    const act = () => { if (m.w) run.size(m.w, m.h, m.d); if ('see' in m) run.see(m.see); if (m.at) run.at(...m.at); if (m.info) postMessage({ info: run.info() }); };
    run ? act() : held.push(act);
  };
} else {
  let canvas = document.getElementById('afternoon'), tell = null;
  const calm = siteMotion.paused(), base = new URL('.', document.currentScript.src).href;
  const box = () => ({ w: canvas.clientWidth, h: canvas.clientHeight, d: devicePixelRatio });
  const here = async () => {
    const b = box(), run = sketch(canvas, calm, null, null, null, null, b.w, b.h, b.d); colour(run, base);
    tell = m => { if (m.w) run.size(m.w, m.h, m.d); if ('see' in m) run.see(m.see); if (m.at) run.at(...m.at); if (m.info) window.afternoon.heard = run.info(); }; sync();
  };
  let fell = false;
  const fallBack = () => { if (fell) return; fell = true; tell = null; const fresh = canvas.cloneNode(); canvas.replaceWith(fresh); canvas = fresh; watch(); here(); };
  let visible = false;
  const sync = () => tell?.({ see: visible && siteMotion.active() });
  const shown = new IntersectionObserver(([v]) => { visible = v.isIntersecting; sync(); });
  const sized = new ResizeObserver(() => tell?.(box()));
  const watch = () => { shown.disconnect(); sized.disconnect(); shown.observe(canvas); sized.observe(canvas); };
  siteMotion.on(sync);
  window.afternoon = { at: (h, d = 0) => tell?.({ at: [h, d] }), ask: () => tell?.({ info: true }), heard: null, mode: 'page' };   // for checking a single moment
  try {
    const worker = new Worker(document.currentScript.src), off = canvas.transferControlToOffscreen();
    worker.onmessage = ({ data: m }) => { if (m.previewDone) siteMotion.finishPreview(); if (m.ok) window.afternoon.mode = 'worker'; if (m.ok === false) { worker.terminate(); fallBack(); } if (m.info) window.afternoon.heard = m.info; };
    worker.onerror = () => fallBack();
    worker.postMessage({ canvas: off, calm, base, ...box() }, [off]); tell = m => worker.postMessage(m); watch();
  } catch { fallBack(); }
}
}
