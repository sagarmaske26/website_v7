// Small ink animations along the foot of each page: <canvas class="tale" data-tale="duel"> or "broom".
// The figures are our own drawings of a young wizard and a dark wizard. The owl on the Contact page is in owl.js.
// They are drawn in a background worker, so clicking and scrolling never wait for them. A browser that can't do that draws them in the page.
{
const inWorker = typeof document === 'undefined';
const INK = '#2a1c14', PALE = '#f1e4c6', GOLD = '#e0a02c', GREEN = '#3f8a5c', RUST = '#b5532a', TAU = Math.PI * 2;
const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
const hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const HIGH = 170, again = globalThis.requestAnimationFrame ? f => requestAnimationFrame(f) : f => setTimeout(() => f(performance.now()), 16);

function play(canvas, kind, calm) {
  let c = canvas.getContext('2d'), W = 0, S = 1, time = 0;     // W is the width in drawing units; the strip is always 170 units high
  const shape = (d, fill, line = INK, w = 1.5) => { const p = new Path2D(d); if (fill) { c.fillStyle = fill; c.fill(p); } if (line) { c.strokeStyle = line; c.lineWidth = w; c.stroke(p); } };
  const disc = (x, y, r, fill, line = INK, w = 1.4) => { c.beginPath(); c.arc(x, y, r, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (line) { c.strokeStyle = line; c.lineWidth = w; c.stroke(); } };
  const at = (x, y, turn, flip, draw) => { c.save(); c.translate(x, y); c.rotate(turn); c.scale(flip, 1); draw(); c.restore(); };

  // The young wizard's head, facing right: untidy hair, round glasses.
  function head(x, y, wind) {
    disc(x, y, 7.6, PALE);
    shape(`M${x - 8} ${y + 4}C${x - 12 - wind} ${y - 1} ${x - 11} ${y - 8} ${x - 7} ${y - 9}L${x - 8 - wind} ${y - 14}L${x - 2} ${y - 11}L${x - 1 - wind} ${y - 16}L${x + 3} ${y - 11}L${x + 8 - wind} ${y - 13}L${x + 7} ${y - 7}C${x + 8} ${y - 4} ${x + 4} ${y - 5} ${x + 2} ${y - 4}C${x - 1} ${y - 6} ${x - 4} ${y - 1} ${x - 5} ${y + 4}Z`, INK, INK, .8);
    disc(x + 1.2, y + .2, 2.3, null, INK, 1); disc(x + 6.2, y + .2, 1.9, null, INK, 1); shape(`M${x - 1} ${y}L${x - 4} ${y - .6}M${x + 3} ${y + 4.6}L${x + 6} ${y + 4.3}`, null, INK, 1);
  }
  const scarf = (x, y, t, long) => { const a = Math.sin(t * 5) * 3, b = Math.sin(t * 5 + 1.4) * 4; c.lineCap = 'butt'; const d = `M${x + 5} ${y}C${x} ${y + 4} ${x - 5} ${y + 2} ${x - 8} ${y}C${x - 8 - long * .4} ${y - 2 + a} ${x - 8 - long * .7} ${y + 5 + a} ${x - 8 - long} ${y + 2 + b}`; shape(d, null, INK, 7); shape(d, null, RUST, 4.8); c.setLineDash([3, 5]); shape(d, null, GOLD, 4.8); c.setLineDash([]); c.lineCap = 'round'; };

  function hero(t, lift) {                                           // feet at 0,0
    const s = Math.sin(t * 2.6) * 4;
    shape(`M-6 -56C-20 -44 -26 -24 ${-38 + s} ${-9 + s * .4}L${-27 + s * .6} -10L-23 -2L-8 -3Z`, '#4a3326');
    shape('M-7 -57C-12 -40 -15 -18 -15 0L-4 -2L2 0L9 -2L15 0C13 -20 11 -40 7 -57Z', INK);
    shape('M1 -54C0 -36 1 -18 2 -4M-7 -40C-9 -26 -10 -14 -10 -5', null, '#8b6a50', 1);
    const hx = 23, hy = mix(-30, -55, lift); shape(`M3 -55C10 -54 15 ${hy - 3} ${hx} ${hy - 3.4}L${hx} ${hy + 3.4}C15 ${hy + 9} 9 -42 2 -43Z`, INK); disc(hx + 2, hy, 2.9, PALE, INK, 1.1);
    shape(`M${hx + 3} ${hy}L${hx + 18} ${hy + mix(8, -3, lift)}`, null, INK, 2.6); shape(`M${hx + 5} ${hy}L${hx + 17} ${hy + mix(7.4, -2.8, lift)}`, null, '#9a6a42', 1);
    scarf(0, -58, t, 20); head(1, -68, Math.sin(t * 3) * 1);
    return [hx + 18, hy + mix(8, -3, lift)];
  }
  function dark(t, lift, back) {                                     // the tall one, drawn facing right and then flipped
    const s = Math.sin(t * 2.1) * 5, k = '#1f2b27';
    shape(`M-6 -70C-24 -52 -30 -28 ${-46 + s} -12L${-36 + s} -11L${-40 + s} -1L-26 -6L-20 1L-8 -3Z`, '#33443d');
    shape('M-8 -72C-15 -50 -20 -20 -22 0L-13 -4L-6 1L2 -4L9 1L19 -2C15 -24 13 -50 8 -72Z', k);
    shape('M0 -66C-2 -44 -1 -20 1 -7M-8 -52C-12 -34 -13 -18 -14 -8M7 -46C9 -30 10 -18 11 -7', null, '#71867a', 1);
    const hx = 25, hy = mix(-38, -67, lift); shape(`M3 -71C11 -70 18 ${hy - 4} ${hx} ${hy - 4}L${hx - 1} ${hy + 12}L${hx - 7} ${hy + 7}C12 ${hy + 14} 8 -54 2 -56Z`, k); shape(`M${hx} ${hy - 1}L${hx + 6} ${hy - 2.4}M${hx} ${hy + 1}L${hx + 6} ${hy}`, null, PALE, 2); 
    shape(`M${hx + 4} ${hy - 1}L${hx + 21} ${hy + mix(8, -2, lift)}`, null, INK, 3); shape(`M${hx + 5} ${hy - 1}L${hx + 20} ${hy + mix(7.5, -2, lift)}`, null, PALE, 1.4);
    at(2, -80, back * -.3, 1, () => { shape('M-4 9C-5 5 -8 2 -7.500 -4C-7 -11 2 -13 6 -8.500C8.500 -5 7 -2 7.600 .5C7.800 3 6 3.500 6 5.500C5 8.500 1 8 1 10Z', PALE); shape('M2 -2.600L6.300 -1.400M3.500 4.500L6 4.200', null, INK, 1.2); disc(4.6, -.6, .9, '#a3261c', null); });
    shape('M-9 -70C-7 -78 -6 -75 -1 -71C4 -69 8 -74 9 -71L8 -64L-9 -64Z', k);
    return [hx + 21, hy + mix(8, -2, lift)];
  }
  const rock = (x, id) => at(x, 150, 0, 1, () => { shape(`M-46 9C-44 -1 -34 -2 -28 -6C-18 -12 14 -12 24 -7C32 -3 42 -1 46 9C30 14 -30 14 -46 9Z`, '#c9ad80'); shape('M-30 2L-20 -4M-16 6L-5 -1M6 7L16 0M25 5L31 0', null, INK, 1); shape(`M-58 ${13 + Math.sin(time + id)}C-44 19 -30 13 -16 17S16 19 30 15S50 18 60 13`, null, INK, 1.4); });
  function beam(a, b, col, id) {
    const far = Math.hypot(a[0] - b[0], a[1] - b[1]) / 180, n = Math.ceil(18 * Math.max(1, far)), line = k => { c.beginPath(); for (let i = 0; i <= n; i++) { const t = i / n, w = Math.sin(Math.PI * t) * k; c.lineTo(mix(a[0], b[0], t), mix(a[1], b[1], t) + w * (Math.sin(t * 15 * Math.max(1, far) - time * 16 + id) * 2.4 + Math.sin(t * 31 * Math.max(1, far) + time * 23 + id) * 1.5)); } c.stroke(); };
    c.strokeStyle = col; c.globalAlpha = .22; c.lineWidth = 9; line(1); c.globalAlpha = 1; c.strokeStyle = INK; c.lineWidth = 4.2; line(1); c.strokeStyle = col; c.lineWidth = 2.8; line(1); c.strokeStyle = '#fff6d8'; c.lineWidth = .9; line(1);
  }

  const ball = (x, y, flip) => { const f = Math.sin(time * 38) * 5; at(x, y, 0, flip, () => { shape(`M-2 -2C-8 ${-12 - f} -17 ${-12 - f} -20 ${-7 - f}C-14 ${-7 - f * .5} -9 -3 -3 1ZM2 -2C6 ${-12 - f} 13 ${-13 - f} 16 ${-9 - f}C11 ${-8 - f * .5} 7 -3 3 1Z`, PALE, INK, 1); disc(0, 0, 4.6, GOLD, INK, 1.3); disc(-1.3, -1.5, 1.1, '#fff3c4', null); }); };
  // The broom, with the wizard on it when seat is above 0, and speed lines when fast is.
  function flyer(x, y, tilt, flip, seat, fast) {
    at(x, y, tilt * flip, flip, () => {
      const s = Math.sin(time * 7) * 4, u = Math.sin(time * 7 + 1.3) * 5;
      if (fast > 0) for (let i = 0; i < 3; i++) shape(`M${-82 - i * 9} ${-12 + i * 13}l${(-26 - 8 * Math.sin(time * 6 + i)) * fast} 0`, null, 'rgba(42,28,20,.45)', 1.2);
      shape('M-30 8C-40 -1 -56 -3 -72 2L-66 6L-76 9L-67 12L-74 17L-62 17C-50 19 -38 16 -30 11Z', '#b98344'); shape('M-34 9L-64 4M-34 10L-68 9M-34 11L-62 14', null, INK, .9);
      shape('M-34 9.500L46 -5', null, INK, 4.6); shape('M-30 8.800L45 -5', null, '#9a6a42', 2.2); shape('M-33 5L-31 14', null, GOLD, 2.4);
      if (seat <= 0) return; c.globalAlpha = seat;
      shape(`M7 -29C-12 -32 -28 ${-26 + s} ${-52} ${-25 + u}L${-45} ${-17 + u}L${-50} ${-10 + u}C-32 ${-8 + s} -18 -4 -9 -1Z`, '#4a3326');
      shape('M-11 3C-12 -9 -3 -24 6 -30C13 -29 15 -23 12 -17C7 -9 5 -3 6 2C3 7 -7 8 -11 3Z', INK); shape('M-6 1C4 -1 15 2 17 8C10 13 0 14 -12 17L-14 11C-5 9 0 7 3 6Z', INK); shape('M-12 10.500L-22 13L-20 19L-11 17.500Z', '#5a3a26');
      shape('M8 -27C15 -23 21 -14 27 -6L23 -2C15 -9 9 -15 5 -19Z', INK); disc(27, -3.400, 3, PALE, INK, 1.1); shape('M10 -23C15 -18 19 -12 23 -6', null, '#8b6a50', 1);
      scarf(9, -30, time * 1.4, 32); head(15, -38, 3 + Math.sin(time * 9));
    });
  }

  // A duel on two rocks: the spells meet, push to and fro, and at last the dark wizard goes up in smoke. The smoke
  // turns into a little winged golden ball, which waits there; the broom comes, and the young wizard flies after it, off the page (and on to Research).
  // They fight on and on, and the point where the spells meet follows the cursor. Only a click on the dark wizard ends it
  // (the rest of the story then plays once and the fight begins again). A click on the young one just earns a remark.
  const fight = { t: 0, was: null, slain: false, m: .5, y: 0, said: -9, mouse: null, L: 0, R: 0 };
  const poke = ([x, y]) => {
    const on = at => Math.abs(x - at) < 36 && y > 40 && y < 164;
    if (on(fight.R) && fight.t < 6) fight.slain = true; else if (on(fight.L) && fight.t < 10) fight.said = time;
  };
  function duel() {
    const half = Math.min(Math.max(205, W * .3), W / 2 - 62), L = W / 2 - half, R = W / 2 + half, far = W - L + 170, D = 1 + far / 330, T = 11.2 + D + 1.3;
    const dt = fight.was === null || time < fight.was ? 0 : time - fight.was; fight.was = time; fight.L = L; fight.R = R; fight.t += dt;
    if (calm) fight.t = 5; else if (!fight.slain) fight.t = Math.min(fight.t, 5); else if (fight.t > 2.1 && fight.t < 6) fight.t = 6; if (fight.t >= T) { fight.t -= T; fight.slain = false; }
    const t = fight.t;
    const back = ss(T - 1, T, t), lift = ss(.5, 1.3, t) * (1 - ss(8.5, 9.2, t)), gone = ss(7.5, 8.3, t) * (1 - back), push = ss(6.2, 7.4, t) * (1 - ss(8.4, 8.5, t)), sat = ss(10.45, 10.75, t);
    rock(L, 1); rock(R, 2); let a, b;
    const shown = Math.max(1 - sat, back); c.globalAlpha = shown; at(L, 143 - 12 * ss(10.3, 10.6, t) * (1 - back), 0, 1, () => { a = hero(time, lift); }); c.globalAlpha = 1; a = [L + a[0], 143 + a[1]];
    c.globalAlpha = 1 - gone; at(R + push * 5, 143, push * .07, -1, () => { b = dark(time, lift * (1 - gone), push); }); c.globalAlpha = 1; b = [R + push * 5 - b[0], 143 + b[1]];
    const core = [R, 88], draw = ss(8.2, 9.1, t);                    // his smoke winds itself up into one bright point
    if (gone > 0 && draw < 1 || back > 0) for (let i = 0; i < 26; i++) {
      const k = gone, in_ = back > 0 ? 0 : draw, x = (hash(i) - .5) * 40 * (1 + k) + Math.sin(time * 2 + i) * 3, y = 55 - hash(i + 40) * 84 - 26 * k * hash(i + 9), r = 1 - in_, w = in_ * (3 + 2 * hash(i + 20));
      c.globalAlpha = back > 0 || k < .5 ? Math.sin(Math.PI * Math.min(.98, k)) * .85 : .85;
      disc(core[0] + r * (x * Math.cos(w) - y * Math.sin(w)), core[1] + r * (x * Math.sin(w) + y * Math.cos(w)), (4 + 8 * hash(i + 70)) * (1 - .8 * in_), in_ > .55 + .3 * hash(i + 3) ? GOLD : i % 3 ? '#4f635a' : '#2c3833', INK, .9);
    }
    c.globalAlpha = 1; const glow = ss(8.7, 9.1, t) * (1 - ss(9.1, 9.7, t));
    if (glow > 0) { const r = 8 + 30 * glow, g = c.createRadialGradient(...core, 0, ...core, r); g.addColorStop(0, '#fffbe6'); g.addColorStop(.35, 'rgba(255,214,110,.85)'); g.addColorStop(1, 'rgba(255,180,60,0)'); c.fillStyle = g; c.beginPath(); c.arc(...core, r, 0, TAU); c.fill(); }
    if (t > 9 && back === 0) {
      const k = Math.min(1, Math.max(0, (t - 11.2) / D)), go = k * k * (1.6 - .6 * k) * far, way = q => 112 - 34 * ss(0, 260, q) + 20 * Math.sin(q * .011) * ss(60, 300, q), come = ss(9.3, 10.3, t);
      const x = mix(-110, L + 2, come) + go, y = come < 1 ? mix(60, 112, come) : way(go) + Math.sin(time * 3) * 1.5 * (1 - ss(0, 60, go)), tilt = come < 1 ? .2 * Math.sin(Math.PI * come) : (way(go + 12) - way(Math.max(0, go - 12))) / 24;
      const calmly = ss(9.1, 9.6, t), lead = 1.15 * 16 * Math.log(1 + Math.exp((x + 125 - R) / 16));      // the ball hovers where it was born, and flees only when he is close
      ball(R + lead + 9 * calmly * Math.sin(time * 2.3), 88 - 22 * ss(0, 160, lead) + 12 * calmly * Math.sin(time * 3.9), 1); if (t > 9.3) flyer(x, y, tilt, 1, sat, ss(40, 160, go));
    }
    const says = time - fight.said, loud = ss(0, .18, says) * (1 - ss(1.9, 2.2, says)) * (1 - sat);
    if (loud > 0) at(L + 8, 56, 0, 1, () => { c.globalAlpha = Math.min(1, loud * 1.5); c.scale(.6 + .4 * loud, .6 + .4 * loud); c.font = '600 23px Garamond, Georgia, serif'; const w = c.measureText('Really?').width; shape(`M4 -7L-2 7L16 -7H${w + 12}Q${w + 22} -7 ${w + 22} -17V-32Q${w + 22} -42 ${w + 12} -42H-4Q-14 -42 -14 -32V-17Q-14 -7 -4 -7Z`, '#f9efd6', INK, 1.7); c.fillStyle = INK; c.fillText('Really?', 3, -17); c.globalAlpha = 1; });
    const shot = ss(1.5, 1.9, t); if (shot <= 0 || t > 7.8) return;
    const p = fight.mouse, pull = p ? Math.min(.93, Math.max(.07, (p[0] - a[0]) / (b[0] - a[0]))) + .012 * Math.sin(time * 4.3) : .5 + .13 * Math.sin(time * 1.7) + .05 * Math.sin(time * 4.3), dy = p ? p[1] - a[1] : 0;
    fight.m = mix(fight.m, pull, 1 - Math.exp(-dt * 7)); fight.y = mix(fight.y, dy * Math.exp(-Math.abs(dy) / 80), 1 - Math.exp(-dt * 7));      // near the spells it follows up and down a little too
    const m = mix(fight.m, 1, push), M = [mix(a[0], b[0], m), mix(a[1], b[1], m) + fight.y * (1 - push) + Math.sin(time * 2.3) * 2], to = (p, k) => [mix(p[0], M[0], k), mix(p[1], M[1], k)];
    c.globalAlpha = 1 - ss(7.5, 7.8, t); beam(b, to(b, shot), GREEN, 4); beam(a, to(a, shot), GOLD, 1);
    if (shot === 1) {
      const r = 15 + 3 * Math.sin(time * 19) + 16 * push, g = c.createRadialGradient(...M, 0, ...M, r); g.addColorStop(0, '#fffbe6'); g.addColorStop(.35, 'rgba(255,214,110,.85)'); g.addColorStop(1, 'rgba(255,180,60,0)'); c.fillStyle = g; c.beginPath(); c.arc(...M, r, 0, TAU); c.fill();
      for (let i = 0; i < 16; i++) { const p = (time * (1.1 + hash(i)) + hash(i + 5)) % 1, q = hash(i + Math.floor(time * (1.1 + hash(i)) + hash(i + 5)) * 7) * TAU, d = 5 + 26 * p * (1 + push); shape(`M${M[0] + d * Math.cos(q)} ${M[1] + d * Math.sin(q) + 12 * p * p}l${4 * Math.cos(q)} ${4 * Math.sin(q)}`, null, i % 3 ? '#b8701a' : GREEN, 1.7 * (1 - p) + .4); }
    }
    c.globalAlpha = 1;
  }

  // A flight on a broom after a small winged ball, first one way and then back.
  function broom() {
    const trip = W / 210 + 1.9, n = Math.floor(time / trip), k = (time % trip) / trip, flip = n % 2 ? -1 : 1, x0 = mix(-120, W + 260, k), x = flip > 0 ? x0 : W - x0, path = q => 88 + 26 * Math.sin(q * .011 + n * 2) + 7 * Math.sin(q * .031), y = path(x0), tilt = (path(x0 + 12) - path(x0 - 12)) / 24;
    const q = x0 + 128 + 34 * Math.sin(time * 1.7); ball(flip > 0 ? q : W - q, path(q) - 14 + 15 * Math.sin(time * 3.9), flip); flyer(x, y, tilt, flip, 1, 1);
  }

  const draw = () => { if (!W) return; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, canvas.width, canvas.height); c.setTransform(S, 0, 0, S, 0, 0); c.globalAlpha = 1; c.lineCap = c.lineJoin = 'round'; ({ duel, broom })[kind](); };
  const still = { duel: 5, broom: 2.4 }[kind]; time = calm ? still : kind === 'broom' ? 2 : 0;     // on Research he is already in sight when the page opens
  let seen = false, last = 0, running = false, beat = 0;
  const tick = t => {                                                  // 30 drawings a second, in the same moments as the owl and the weather
    if (!seen) { running = false; return; } again(tick); const now = Math.floor((performance.timeOrigin + t) / 33.34); if (now === beat) return;
    beat = now; time += Math.min(.05, Math.max(0, t - last) / 1000); last = t; draw();
  };
  return {
    size(w, h, d) { if (!w) return; canvas.width = w * d; canvas.height = h * d; S = h * d / HIGH; W = w * d / S; draw(); },
    see(v) { seen = v; if (seen && !running && !calm) { running = true; last = performance.now(); again(tick); } },
    mouse(p) { fight.mouse = p; }, poke, at(t) { time = t; draw(); },
  };
}

if (inWorker) {
  let show;
  onmessage = ({ data: m }) => {
    if (m.canvas) {
      show = play(m.canvas, m.kind, m.calm);
      if (m.kind === 'duel' && globalThis.FontFace) { const f = new FontFace('Garamond', `url(${m.base}fonts/cormorant-garamond-latin-700-normal.woff2)`, { weight: '700' }); f.load().then(() => self.fonts.add(f)).catch(() => {}); }   // for the one word he says
    }
    if (m.w) show.size(m.w, m.h, m.d); for (const k of ['see', 'mouse', 'poke', 'at']) if (k in m) show[k](m[k]);
  };
} else {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, src = document.currentScript.src, base = src ? new URL('.', src).href : '';
  for (let canvas of document.querySelectorAll('canvas.tale')) {
    const kind = canvas.dataset.tale, box = () => ({ w: canvas.clientWidth, h: canvas.clientHeight, d: Math.min(2, devicePixelRatio || 1) }); let tell, inView = true;
    const sized = new ResizeObserver(() => tell(box())), shown = new IntersectionObserver(([v]) => { inView = v.isIntersecting; tell({ see: inView && !document.hidden }); });
    const watch = () => { sized.disconnect(); shown.disconnect(); sized.observe(canvas); shown.observe(canvas); canvas.at = t => tell({ at: t }); };      // at: for checking a single moment
    const here = () => { const show = play(canvas, kind, calm); tell = m => { if (m.w) show.size(m.w, m.h, m.d); for (const k of ['see', 'mouse', 'poke', 'at']) if (k in m) show[k](m[k]); }; tell(box()); watch(); };
    try {
      const worker = new Worker(document.currentScript.src), off = canvas.transferControlToOffscreen();
      worker.onerror = () => { worker.terminate(); const fresh = canvas.cloneNode(); canvas.replaceWith(fresh); canvas = fresh; here(); };
      worker.postMessage({ canvas: off, kind, calm, base, ...box() }, [off]); tell = m => worker.postMessage(m); canvas.inWorker = true; watch();
    } catch { here(); }
    document.addEventListener('visibilitychange', () => tell({ see: inView && !document.hidden }));
    if (kind !== 'duel' || calm) continue;
    const spot = e => { const r = canvas.getBoundingClientRect(), k = HIGH / r.height; return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; };
    for (const n of ['pointermove', 'pointerdown']) addEventListener(n, e => tell({ mouse: spot(e) }), { passive: true });
    document.addEventListener('mouseleave', () => tell({ mouse: null }));
    addEventListener('click', e => { if (!e.target.closest('a')) tell({ poke: spot(e) }); });
  }
}
}
