// The rocket and the satellite on the CV page: <canvas id="orbit">, over the still picture of the globe. A rocket lifts off from Sriharikota on
// India's east coast, climbs, drops its first stage and lets a satellite go; the satellite then circles the Earth for as long as the page is open.
// Our own drawings. Only the launch is drawn moment by moment, on a small canvas, in a background worker where the browser has one. After that the
// satellite is one small picture that the browser slides along, and turns, by itself: no drawing and no script, so it costs almost nothing.
// The globe's size and place must match #globe in style.css.
{
const inWorker = typeof document === 'undefined';
const INK = '#2a1c14', PALE = '#f4e9cf', RUST = '#b5532a', GOLD = '#e0a02c', BLUE = '#3f6672', TAU = Math.PI * 2;
const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
const hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const again = globalThis.requestAnimationFrame ? f => requestAnimationFrame(f) : f => setTimeout(() => f(performance.now()), 16);

// Everything is in units where the globe's radius is 300 and its centre is 0, 0.
const BALL = 300, VIEW = [40, -292, 410, 372];                          // the launch canvas: left, top, width, height
// The orbit: a circle of 1.3 globe radii, seen at a slant. A positive depth is in front of the globe.
const AX = 1.3 * BALL, BY = .83 * BALL, LEAN = .19, LAP = 15, JOIN = 1.02;
const orbit = q => { const x = AX * Math.cos(q), y = -BY * Math.sin(q); return [x * Math.cos(LEAN) - y * Math.sin(LEAN), x * Math.sin(LEAN) + y * Math.cos(LEAN), Math.sin(q)]; };
const heading = q => { const [a, b] = orbit(q + .01), [x, y] = orbit(q - .01); return Math.atan2(y - b, x - a); };
// The climb: straight up from the ground, then over towards the east and into the orbit, at the orbit's own speed.
const LIFT = 1.9, CLIMB = 5, FREE = LIFT + CLIMB, HAND = FREE + 2.7, EASE = 1.9, PAD = [.336 * BALL, -.157 * BALL];
const END = orbit(JOIN), dir = heading(JOIN), near = Math.hypot(orbit(JOIN - .01)[0] - END[0], orbit(JOIN - .01)[1] - END[1]) * 100 * TAU / LAP * CLIMB / (3 * EASE);
const P = [PAD, [PAD[0], PAD[1] - .44 * BALL], [END[0] - near * Math.cos(dir), END[1] - near * Math.sin(dir)], END];
const climb = t => { const u = Math.min(1, Math.max(0, (t - LIFT) / CLIMB)) ** EASE, v = 1 - u, at = i => v * v * v * P[0][i] + 3 * v * v * u * P[1][i] + 3 * v * u * u * P[2][i] + u * u * u * P[3][i], to = i => v * v * (P[1][i] - P[0][i]) + 2 * v * u * (P[2][i] - P[1][i]) + u * u * (P[3][i] - P[2][i]); return [at(0), at(1), Math.atan2(to(1), to(0)), u]; };

const pencil = c => (d, fill, w = 1.5, line = INK) => { const p = new Path2D(d); if (fill) { c.fillStyle = fill; c.fill(p); } if (w) { c.strokeStyle = line; c.lineWidth = w; c.stroke(p); } };
function satellite(c, k, wings) {
  const shape = pencil(c);
  c.scale(k, k); for (const s of [-1, 1]) { c.save(); c.scale(1, s); shape('M0 6V12', null, 1.6); const w = 24 * wings; if (w > 2) { shape(`M-6.500 12H6.500V${12 + w}H-6.500Z`, BLUE, 1.3); shape(`M0 12V${12 + w}M-6.500 ${12 + w / 3}H6.500M-6.500 ${12 + w * 2 / 3}H6.500`, null, .8, '#dfe9dd'); } c.restore(); }
  shape('M-8 -6.500H7V6.500H-8Z', GOLD, 1.5); shape('M-3 -6.500V6.500', null, 1); shape('M7 -5C12 -4 12 4 7 5Z', PALE, 1.2); shape('M10.700 0H15', null, 1.1); c.beginPath(); c.arc(16, 0, 1.3, 0, TAU); c.fillStyle = RUST; c.fill();
}


function play(canvas, done) {
  const c = canvas.getContext('2d'); let S = 0, time = 0;
  const shape = pencil(c);
  const at = (x, y, turn, k, draw) => { c.save(); c.translate(x, y); c.rotate(turn); c.scale(k, k); draw(); c.restore(); };
  const puff = (x, y, r, a) => { c.globalAlpha = a; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = PALE; c.fill(); c.strokeStyle = INK; c.lineWidth = .9; c.stroke(); c.globalAlpha = 1; };
  const flame = (x, k) => { const f = k * (1 + .18 * Math.sin(time * 41) + .12 * Math.sin(time * 67)); shape(`M${x} -5C${x - 12 * f} -7 ${x - 20 * f} -3 ${x - 31 * f} 0C${x - 20 * f} 3 ${x - 12 * f} 7 ${x} 5Z`, GOLD, 1.1); shape(`M${x} -2.600C${x - 8 * f} -3 ${x - 12 * f} -1 ${x - 17 * f} 0C${x - 12 * f} 1 ${x - 8 * f} 3 ${x} 2.600Z`, '#fff6d8', 0); };

  // The rocket lies along x with its nose to the right; its tail is at 0.
  const first = () => { shape('M0 -9L-5 -14L-6 -6ZM0 9L-5 14L-6 6Z', RUST, 1.2); for (const s of [-1, 1]) shape(`M-3 ${s * 7.500}h24c5 0 8 ${s * 1.500} 9 ${s * 3}c-1 ${s * 2} -4 ${s * 3} -9 ${s * 3}h-24Z`, '#e6cd9c', 1.2); shape('M-2 -7H34V7H-2Z', PALE); shape('M6 -7V7M10 -7V7', null, 1.1); shape('M-2 -5L-7 -6.500V6.500L-2 5Z', '#5a4a3c', 1.2); };
  const second = open => {
    shape('M34 -6H54V6H34Z', PALE); shape('M34 -6H39V6H34Z', RUST, 1.1); if (open < 1) for (const s of [-1, 1]) { c.save(); c.globalAlpha *= 1 - open; c.translate(54 + 8 * open, s * 16 * open); c.rotate(s * 1.1 * open); shape(`M0 0V${s * 7}H8C16 ${s * 6} 21 ${s * 3} 24 0Z`, RUST, 1.3); c.restore(); }
  };
  function draw() {
    if (!S) return; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, canvas.width, canvas.height); c.setTransform(S, 0, 0, S, -VIEW[0] * S, -VIEW[1] * S); c.lineCap = c.lineJoin = 'round'; c.globalAlpha = 1;
    const t = time, free = t - FREE, q = JOIN - Math.max(0, free) * TAU / LAP;
    // the launch tower, which fades once the rocket has gone
    const tower = 1 - ss(LIFT + 3.5, LIFT + 5, t); if (tower > 0) { c.globalAlpha = tower; at(PAD[0], PAD[1], 0, .8, () => { shape('M-20 3H20', null, 3); shape('M11 2V-46M18 2V-46M11 2L18 -8L11 -18L18 -28L11 -38L18 -46M11 -46H18', null, 1.3); if (t < LIFT) shape('M11 -34H6M11 -14H6', null, 1.6); }); c.globalAlpha = 1; }
    // smoke: a bank round the pad, and a trail that hangs in the air and thins out
    for (let i = 0; i < 16; i++) { const a = t - LIFT + .9 - .11 * i; if (a > 0 && a < 4) { const s = i % 2 ? 1 : -1; puff(PAD[0] + s * (5 + 30 * hash(i) * ss(0, 2.5, a)), PAD[1] + 2 - 8 * hash(i + 30) * ss(0, 3, a), (3 + 7 * hash(i + 60)) * ss(0, .7, a), .9 * (1 - ss(1.8, 4, a))); } }
    for (let i = 0; i < 46; i++) { const born = LIFT + .15 + i * .1, a = t - born; if (a <= 0 || a > 3.2 || born > FREE - .5) continue; const [x, y, h] = climb(born); puff(x - 7 * Math.cos(h) + (hash(i) - .5) * 5 * (1 + a), y - 7 * Math.sin(h) + (hash(i + 9) - .5) * 5 * (1 + a), 2.2 + 3.4 * ss(0, 1.6, a) * (.6 + .8 * hash(i + 4)), .85 * (1 - ss(1, 3.2, a))); }
    const DROP = LIFT + 3.3, size = s => .6 + .34 * ss(LIFT, FREE, s);
    if (t < FREE + 2.6) {
      const [x0, y0, h, u] = climb(t), shake = t > LIFT - .8 && t < LIFT + .5 ? Math.sin(t * 70) * .6 : 0, k = size(t), lag = Math.max(0, free), [ox, oy] = lag ? orbit(q + .05 * ss(0, .8, lag) + .17 * lag * ss(0, 1.2, lag)) : [x0, y0], x = lag ? ox : x0, y = lag ? oy : y0, turn = t < LIFT ? -Math.PI / 2 : lag ? heading(q) : h;
      if (t > DROP) { const a = t - DROP, [dx, dy, dh] = climb(DROP); if (a < 2.4) { c.globalAlpha = 1 - ss(1.2, 2.4, a); at(dx + 26 * a * Math.cos(dh) * .6, dy + 26 * a * Math.sin(dh) * .6 + 16 * a * a, dh - .7 * a, size(DROP), first); c.globalAlpha = 1; } }
      c.globalAlpha = 1 - ss(1.2, 2.6, lag);
      at(x + shake, y, turn, k, () => { if (t > LIFT - .5 && t < DROP) flame(-7, ss(LIFT - .5, LIFT + .2, t)); if (t > DROP + .25 && t < FREE - .3) flame(34, .62); if (t < DROP) first(); second(ss(-.5, .5, free)); }); c.globalAlpha = 1;
    }
    if (free > -.1) {
      const [x, y, z] = orbit(q), k = (.95 + .2 * z) * ss(-.1, .5, free), ahead = 24 * ss(-.1, .1, free) * (1 - ss(.2, 3, free)) + 0; c.save();
      at(x + ahead * Math.cos(heading(q)), y + ahead * Math.sin(heading(q)), heading(q), 1, () => satellite(c, k, ss(1, 2.4, free)));
      c.restore();
    }
  }
  let seen = false, last = 0, running = false, beat = 0;
  const tick = t => {                                                  // 30 drawings a second, in the same moments as the owl
    if (!seen) { running = false; return; } again(tick); const now = Math.floor((performance.timeOrigin + t) / 33.34); if (now === beat) return;
    beat = now; time += Math.min(.1, Math.max(0, t - last) / 1000); last = t; if (time >= HAND) { seen = false; done(); return; } draw();
  };
  return { size(w, h, d) { if (!w || S === w * d / VIEW[2]) return; canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); S = w * d / VIEW[2]; draw(); }, see(v) { seen = v; if (seen && !running && time < HAND) { running = true; last = performance.now(); again(tick); } }, at(t) { time = t; draw(); } };
}

const obey = (show, m) => { if (m.w) show.size(m.w, m.h, m.d); if ('see' in m) show.see(m.see); if ('at' in m) show.at(m.at); };
if (inWorker) { let show; onmessage = ({ data: m }) => { if (m.canvas) show = play(m.canvas, () => postMessage('done')); obey(show, m); }; }
else {
  const calm = siteMotion.paused(), globe = document.getElementById('globe'); let canvas = document.getElementById('orbit'), tell = () => {}, U = 1, glide = null;
  // the dotted orbit, which grows behind the satellite on its first lap, and the satellite itself
  const wrap = document.createElement('div'); wrap.id = 'lap'; wrap.setAttribute('aria-hidden', 'true'); document.getElementById('sky').before(wrap);
  wrap.innerHTML = '<svg viewBox="-450 -320 900 640"><path/><path/></svg>'; const [far, over] = wrap.querySelectorAll('path'), sat = document.createElement('canvas'); sat.id = 'sat'; sat.setAttribute('aria-hidden', 'true'); canvas.after(sat);
  const trace = long => {                                              // one path beside the globe and over it, a fainter one over the CV
    const d = ['', '']; let was = -1; for (let i = 0, n = Math.ceil(long / .05); i <= n; i++) { const [x, y, z] = orbit(JOIN - long * i / n), which = z < 0 && Math.hypot(x, y) < BALL + 9 ? -1 : x < 0 && globe.clientWidth && innerWidth >= 640 ? 1 : 0; if (which >= 0) d[which] += `${which === was ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; was = which; }
    far.setAttribute('d', d[0]); over.setAttribute('d', d[1]);
  };
  const box = () => {                                                  // put everything over the globe
    const r = globe.getBoundingClientRect(), R = r.width * 400 / 1100, X = r.left + r.width / 2, Y = r.top + r.height * 500 / 1060; U = R / BALL;
    const put = (el, x, y, w, h) => { el.style.left = X + x * U + 'px'; el.style.top = Y + y * U + 'px'; el.style.width = w * U + 'px'; el.style.height = h * U + 'px'; };
    put(canvas, ...VIEW); put(wrap, -450, -320, 900, 640); put(sat, -45, -45, 90, 90);
    const d = Math.min(2, devicePixelRatio || 1), c = sat.getContext('2d'); sat.width = sat.height = Math.round(90 * U * d); c.setTransform(U * d, 0, 0, U * d, 45 * U * d, 45 * U * d); c.lineCap = c.lineJoin = 'round'; satellite(c, 1.1, 1);
    if (glide) fly(glide.currentTime); return { w: VIEW[2] * U, h: VIEW[3] * U, d };
  };
  function fly(now) {                                                  // a lap as 60 short straight slides, each in 8 steps: 32 places a second
    glide?.cancel(); const N = 60, veil = innerWidth >= 640 ? .3 : 1, frames = []; let turn = heading(JOIN);
    for (let i = 0; i <= N; i++) {
      const q = JOIN - i / N * TAU, [x, y, z] = orbit(q), h = heading(q); while (h < turn - Math.PI) turn -= TAU; let a = h; while (a < turn - .5) a += TAU; turn = a;
      const behind = z < 0 && Math.hypot(x, y) < BALL + 4; frames.push({ offset: i / N, transform: `translate(${(x * U).toFixed(2)}px,${(y * U).toFixed(2)}px) rotate(${a.toFixed(4)}rad) scale(${((.95 + .2 * z) / 1.1).toFixed(3)})`, opacity: behind ? 0 : x < -10 ? veil : 1, easing: 'steps(8)' });
    }
    sat.style.visibility = 'visible'; glide = sat.animate(frames, { duration: LAP * 1000, iterations: Infinity }); glide.currentTime = now; if (!siteMotion.active()) glide.pause();
  }
  const free = () => {                                                 // the launch is over
    canvas.style.visibility = 'hidden'; fly((HAND - FREE) * 1000); let n = 0;
    const grow = () => { if (glide.playState === 'paused') { sat.onResume = grow; return; } const long = Math.min(TAU, glide.currentTime / 1000 / LAP * TAU); trace(long); if (long < TAU) setTimeout(grow, 250); }; grow();
  };
  const see = () => {
    const active = siteMotion.active();
    if (glide) { if (active) { glide.play(); const resume = sat.onResume; sat.onResume = null; resume?.(); } else glide.pause(); }
    else tell({ see: active });
  }, here = () => { const show = play(canvas, free); tell = m => obey(show, m); tell(box()); see(); };
  const begin = () => {
    if (calm) { box(); canvas.style.visibility = 'hidden'; fly(2600); trace(TAU); return; }
    try {
      const worker = new Worker(SELF), b = box(), off = canvas.transferControlToOffscreen();
      worker.onerror = () => { worker.terminate(); const fresh = canvas.cloneNode(); canvas.replaceWith(fresh); canvas = fresh; here(); };
      worker.onmessage = () => { free(); worker.terminate(); tell = () => {}; }; worker.postMessage({ canvas: off, ...b }, [off]); tell = m => worker.postMessage(m); see();
    } catch { here(); }

  };
  const SELF = document.currentScript.src; window.orbit = { at: t => tell({ at: t }), get glide() { return glide; } };     // for checking a single moment
  const ready = () => { begin(); siteMotion.on(see); new ResizeObserver(() => tell(box())).observe(globe); addEventListener('resize', () => tell(box())); }; globe.complete ? ready() : globe.addEventListener('load', ready, { once: true });
}
}
