// The Contact page's owl. It sits in a tree by the sea. Point at an email address and it flies over, drops down,
// takes the letter in its claws and carries it off, then comes home.
// Point at the owl itself and it sidles along the branch, away from you; follow it and it hops over the cursor. Click it and it bites.
// Click the land under the tree: each click digs, the third brings up worms, and the owl comes down to eat them.
// On the CV page (an <a class="post">) it hovers under the menu instead, with the letter that opens the plain CV in its claws.
{
const INK = '#2a1c14', PALE = '#f1e4c6', GOLD = '#e0a02c', RUST = '#b5532a', TAU = Math.PI * 2;
const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
const links = [...document.querySelectorAll('.mail a')], main = document.querySelector('main'), plain = document.querySelector('a.post');
const sheet = (w, h, z) => { const k = document.createElement('canvas'); k.setAttribute('aria-hidden', 'true'); k.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px;pointer-events:none;z-index:${z}`; document.body.append(k); return k; };
const TW = 280, TH = 300, BOX = 200, tree = plain || sheet(TW, TH, 0), bird = sheet(BOX, BOX, 3), post = plain || sheet(60, 50, 2), land = plain || sheet(280, 150, 2);
let c;                                                               // the sheet being drawn on
const shape = (d, fill, line = INK, w = 1.5) => { const p = new Path2D(d); if (fill) { c.fillStyle = fill; c.fill(p); } if (line) { c.strokeStyle = line; c.lineWidth = w; c.stroke(p); } };
const disc = (x, y, r, fill, line = INK, w = 1.4) => { c.beginPath(); c.arc(x, y, r, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (line) { c.strokeStyle = line; c.lineWidth = w; c.stroke(); } };
const at = (x, y, turn, size, draw) => { c.save(); c.translate(x, y); c.rotate(turn); c.scale(size, size); draw(); c.restore(); };
const open = (k, w, h, x, y, s) => { const d = Math.min(2, devicePixelRatio || 1); if (k.width !== w * d) { k.width = w * d; k.height = h * d; } c = k.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, k.width, k.height); c.setTransform(d * s, 0, 0, d * s, d * x, d * y); c.lineCap = c.lineJoin = 'round'; };

const letter = () => { shape('M-19 -12L19 -12L19 12L-19 12Z', '#f7ecd2'); shape('M-19 -12L0 2L19 -12M-19 12L-5 -1M19 12L5 -1', null, INK, 1.1); disc(0, 1, 4.2, RUST, INK, 1); };

// An old bent tree on a rock at the right of the page. It is drawn mirrored, so the owl's branch reaches in to the left.
function drawTree(s) {
  open(tree, TW, TH, TW / 2, TH - 24, s); c.scale(-1, 1);
  shape('M-78 16C-74 2 -56 1 -46 -5C-30 -13 26 -12 42 -5C58 0 74 3 80 16C48 23 -50 23 -78 16Z', '#c9ad80'); shape('M-52 8L-40 0M-28 13L-14 4M10 14L22 5M44 11L54 4', null, INK, 1.1); shape('M-94 20C-74 27 -52 19 -30 24S16 27 38 22S76 26 96 19', null, INK, 1.4);
  const puff = (x, y, r, k) => { disc(x, y, r, k, null); c.beginPath(); c.arc(x, y, r, Math.PI * .86, TAU * 1.03); c.strokeStyle = INK; c.lineWidth = 1.9; c.stroke(); shape(`M${x + r * .35} ${y - r * .1}l${r * .3} ${-r * .3}M${x + r * .1} ${y + r * .05}l${r * .3} ${-r * .3}`, null, INK, .9); };
  for (const [x, y, r] of [[-62, -170, 21], [-34, -196, 25], [2, -208, 26], [34, -194, 22], [-78, -148, 17]]) puff(x, y, r, '#a98f45');
  shape('M-22 -4C-12 -16 -10 -34 -14 -56C-18 -80 -12 -98 -20 -116C-28 -132 -48 -136 -62 -150L-57 -155C-42 -145 -28 -143 -17 -132C-16 -148 -12 -164 -2 -184L4 -181C-1 -162 -2 -146 1 -130C14 -142 24 -156 30 -174L36 -171C32 -150 22 -130 8 -116C26 -118 46 -116 62 -123C74 -128 84 -126 98 -131L99 -126C86 -121 78 -119 68 -115C50 -107 26 -106 10 -98C8 -78 12 -62 10 -44C9 -26 14 -14 26 -4C16 -8 10 -6 4 -3C-2 -9 -10 -8 -22 -4Z', '#70503a', INK, 2);
  shape('M-8 -14C-3 -36 -8 -58 -5 -84M2 -20C1 -40 4 -56 1 -76M-6 -100C-8 -112 -14 -122 -22 -130M14 -106C30 -111 46 -110 58 -115M-1 -140C0 -152 1 -162 3 -170', null, INK, 1); disc(-1, -66, 4.400, '#3c281c', INK, 1.2);
  for (const [x, y, r] of [[-70, -152, 15], [-48, -164, 17], [-16, -184, 18], [14, -186, 17], [33, -176, 15], [96, -137, 11], [106, -128, 9]]) puff(x, y, r, '#c2a654');
}

function sitting(t, look) {                                          // claws at 0,0
  const lid = ss(.0, .07, t % 4.3) * ss(.2, .12, t % 4.3) , breath = Math.sin(t * 2) * .5, hx = look[0] * 2.4, hy = -46 + look[1] * 1.2;
  shape('M-9 -8L-12 13L-5 11L0 16L5 11L10 13L8 -8Z', '#d8c49c');
  shape(`M0 -40C-17 -40 ${-20 - breath} -22 -16 -9C-12 1 12 1 16 -9C${20 + breath} -22 17 -40 0 -40Z`, PALE);
  for (let i = 0; i < 11; i++) { const r = i < 3 ? 0 : i < 7 ? 1 : 2, n = [3, 4, 4][r], j = i - [0, 3, 7][r]; shape(`M${(j - (n - 1) / 2) * 6 - 1.5} ${-27 + r * 7}q1.500 2.600 3 0`, null, INK, 1); }
  shape('M-14 -33C-22 -22 -20 -8 -11 1C-9 -10 -9 -24 -14 -33ZM14 -33C22 -22 20 -8 11 1C9 -10 9 -24 14 -33Z', '#e2d0a8'); shape('M-16 -20C-16 -14 -15 -9 -13 -5M16 -20C16 -14 15 -9 13 -5', null, INK, 1);
  shape('M-7 0L-7 4M-4 0L-4 4.500M4 0L4 4.500M7 0L7 4', null, '#b98344', 2.400);
  shape(`M${hx * .6 - 13} ${hy - 6}C${hx * .6 - 13} ${hy - 17} ${hx * .6 + 13} ${hy - 17} ${hx * .6 + 13} ${hy - 6}C${hx * .6 + 16} ${hy + 10} ${hx * .6 - 16} ${hy + 10} ${hx * .6 - 13} ${hy - 6}Z`, PALE);
  for (const k of [-1, 1]) { const x = hx + k * 5.800, y = hy - 2; disc(x, y, 5, '#fbf2dc', INK, 1); disc(x, y, 3.700, GOLD, INK, .8); disc(x + look[0] * 1.300, y + look[1] * 1.200, 1.700, INK, null); if (lid > .05) { c.beginPath(); c.arc(x, y, 4.400, Math.PI, TAU); c.fillStyle = '#d8c49c'; c.fill(); shape(`M${x - 4.4} ${y}L${x + 4.4} ${y}`, null, INK, 1); } }
  shape(`M${hx - 2} ${hy + 1.500}L${hx + 2} ${hy + 1.500}L${hx} ${hy + 6}Z`, '#5a3a26', INK, .9);
}
let jaw = 0;                                                         // how far the beak is open, for a bite
function flying(beat, held, sway) {                                  // the body's middle is at 0,0
  const f = Math.sin(beat) + .2, g = Math.sin(beat - .7) + .2, N = 7;
  const wing = far => {                                              // s runs from shoulder to tip, p from the front edge to the feather ends
    const P = (s, p) => `${(7 - 15 * s + 5 * Math.sin(Math.PI * s) - p * 25 * (1 - .35 * s)).toFixed(1)} ${(-4 - 50 * (f * s * .6 + g * s * s * .4) + p * 8).toFixed(1)}`; let d = 'M' + P(0, 0);
    for (let i = 1; i <= 6; i++) d += 'L' + P(i / 6, 0); for (let i = N; i > 0; i--) d += `Q${P((i - .1) / N, 1.12)} ${P((i - .8) / N, 1)}L${P((i - 1) / N, .8)}`; shape(d + 'Z', far ? '#d8c49c' : PALE);
    if (!far) { let e = ''; for (let i = 1; i < N; i++) e += `M${P(i / N, .42)}L${P(i / N, .78)}`; shape(e, null, INK, .9); }
  };
  c.save(); c.translate(9, -3); wing(true); c.restore();
  shape('M-28 4L-50 5L-46 10L-52 13L-44 16L-26 13Z', PALE); shape('M-32 8L-46 9M-32 11L-43 13', null, INK, .9);
  shape('M-2 14L1 25M5 14L7 25M-1 25L3 25M5 25L9 25', null, '#b98344', 2.400);
  shape('M20 -8C6 -16 -18 -10 -30 5C-28 15 -8 20 8 15C20 11 25 2 20 -8Z', PALE);
  for (let i = 0; i < 9; i++) shape(`M${-14 + (i % 5) * 6} ${5 + (i / 5 | 0) * 5}q1.500 2.400 3 0`, null, INK, 1);
  if (held) at(4, 25, sway, 1, () => at(0, 12, 0, 1, letter));
  disc(21, -9, 11.500, PALE); shape('M14 -17C17 -14 20 -12 22 -9C25 -13 28 -15 31 -15', null, INK, 1); disc(18.500, -9, 3.500, GOLD, INK, 1.1); disc(27, -9.400, 3, GOLD, INK, 1.1); disc(19.300, -9, 1.500, INK, null); disc(27.600, -9.400, 1.400, INK, null); if (jaw > 0) { c.save(); c.translate(24, -5); shape(`M-3 -2L9 ${-1 - jaw * 4}L7 ${2 - jaw * 2}L-2 1Z`, '#5a3a26', INK, .9); shape(`M-2 1L6 ${3 + jaw * 3}L-2 4Z`, '#7a5236', INK, .9); c.restore(); } else shape('M22 -6.500L25 -6.700L24 -2.500Z', '#5a3a26', INK, .9);
  c.save(); c.translate(-2, 1); wing(false); c.restore();
}

function animateOwl(step) {
  let visible = !plain, frame = 0, last = 0;
  function tick(t) {
    if (t - last >= 32) {
      step(Math.min(.08, (t - last) / 1000));
      last = t;
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (!visible || !siteMotion.active()) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
  if (plain) new IntersectionObserver(([v]) => {
    visible = v.isIntersecting;
    sync();
  }).observe(plain);
  siteMotion.on(sync);
}
if (plain) {
  bird.style.position = 'absolute'; bird.style.zIndex = 5; let size = 1, x = 0, y = 0, now = 0, soft = 1, held = false;
  const place = () => { const W = innerWidth, n = document.querySelector('nav').getBoundingClientRect(); size = W < 640 ? .66 : Math.min(1.05, Math.max(.86, W / 1300)); x = document.documentElement.clientWidth - (W < 640 ? 52 : 74) * size - (W < 640 ? 0 : 8); y = W < 640 ? document.querySelector('.ways').getBoundingClientRect().top + scrollY + 26 : n.bottom + scrollY + 52 * size; };
  const step = dt => {
    now += dt; soft += ((held ? .12 : 1) - soft) * Math.min(1, dt * 7);                                                          // it steadies when you reach for the letter
    const X = x + Math.sin(now * .9) * 5 * size * soft, Y = y + Math.sin(now * 1.7) * 5 * size * soft, sway = Math.sin(now * 2.1) * .09 * soft, beat = now * 11;
    bird.style.transform = `translate(${X - BOX / 2}px,${Y - BOX / 2}px)`; open(bird, BOX, BOX, BOX / 2, BOX / 2, size); c.scale(-1, 1); c.rotate(-.2); flying(beat, false, 0);
    plain.style.transform = `translate(${X - 10 * size}px,${Y + 15 * size}px) translateX(-50%) rotate(${sway}rad) scale(${size})`;
  };
  for (const [on, off] of [['pointerenter', 'pointerleave'], ['focus', 'blur']]) { plain.addEventListener(on, () => { held = true; }); plain.addEventListener(off, () => { held = false; }); }
  place(); step(.14); addEventListener('resize', () => { place(); step(0); }); document.fonts?.ready.then(() => { place(); step(0); });
  animateOwl(step);
} else {
const hello = document.querySelector('.hello'), hush = () => hello?.classList.add('off');     // the owl's first words: gone for good once you reach it, or it flies
hello?.addEventListener('pointerenter', hush);
let W, H, size, nest = [0, 0], now = 0, state = 'sit', since = 0, long = 1, from = [0, 0], spot = [0, 0], flip = 1, goal = null, near = null, eye = [.3, .2], mouse = null, branch = 1, off = 0, hop = null, rest = 0, away = 0, bite = [0, 0], side = 1, root = [0, 0], hole = 0, digs = 0, since3 = 0, eaten = 0, fill = 0, crumbs = [], dirty = false;
function place() {
  W = innerWidth; H = innerHeight; const box = links.map(a => a.getBoundingClientRect()), low = box.at(-1).bottom + scrollY;
  let foot = H * .8 + Math.min(26, H * .03), s, x;
  if (W * .965 - 365 > Math.max(...box.map(b => b.right))) { s = Math.min(1.05, Math.max(.72, foot / 520)); x = W - 112 * s - Math.max(8, W * .035); }                       // the addresses are far to the left
  else { s = (foot - low - 12) / 236; if (s < .75) { foot = Math.min(H - 24, low + 12 + 236 * .75); s = (foot - low - 12) / 236; } s = Math.max(.5, Math.min(1.05, s, W / 480)); x = W - 10 - 98 * s; }
  x = Math.round(x); size = Math.max(.72, Math.min(1, s * 1.05));
  tree.style.transform = `translate(${x - TW / 2}px,${foot - TH + 24 - 16 * s}px)`; drawTree(s);
  root = [x, foot - 16 * s]; land.style.transform = `translate(${root[0] - 140}px,${root[1] - 110}px)`;
  branch = s; nest = [x - 66 * s, foot - 16 * s - 121 * s];
  if (hello) hello.style.transform = `translate(${nest[0] - 30 * size}px,${nest[1] - 44 * size}px) translate(-100%,-62%)`;
}
const target = () => { const r = goal.getBoundingClientRect(); return [Math.min(W - 30 * size, r.right + 36 * size), r.top + r.height / 2]; };
const turn = name => { hush(); state = name; since = now; from = [...spot]; };
function call(link) { near = link; if (siteMotion.paused() || state !== 'sit' && state !== 'go') return; if (state === 'go' && goal === link) return; goal = link; if (state === 'sit') spot = [spot[0], spot[1] - 24 * size]; off = 0; hop = null; turn('go'); const t = target(); long = Math.min(2, Math.max(.75, Math.hypot(t[0] - spot[0], t[1] - spot[1]) / 430)); }
for (const a of links) { a.addEventListener('pointerenter', () => call(a)); a.addEventListener('focus', () => call(a)); a.addEventListener('pointerleave', () => { near = null; }); a.addEventListener('blur', () => { near = null; }); }
addEventListener('pointermove', e => { mouse = [e.clientX, e.clientY]; }, { passive: true });
addEventListener('click', e => {                                     // a click on the owl, or just where it was a moment ago
  if (siteMotion.paused() || state !== 'sit' || e.target.closest('a,button')) return; const x = e.clientX, y = e.clientY, on = o => Math.hypot(x - nest[0] - o * branch, (y - nest[1] + 28 * size) * .85) < 46 * size;
  if (!on(off) && !on(0)) return; e.stopPropagation(); hush(); bite = [x, y]; side = spot[0] <= x ? 1 : -1; if (Math.abs(spot[0] - x) < 12 * size) side = off > 0 ? -1 : 1; off = 0; hop = null; goal = null; spot = [spot[0], spot[1] - 24 * size]; turn('lunge');
}, true);
// digging: the hole sits in the land at hole, 3 (in the tree's own units, from the foot of the trunk)
addEventListener('click', e => {
  if (siteMotion.paused() || e.target.closest('button')) return;
  if (e.target.closest('a,button')) return; const u = (e.clientX - root[0]) / branch, v = (e.clientY - root[1]) / branch;
  if (Math.abs(u) > 92 || v < -16 || v > 28 || digs > 2) return;
  if (!digs) { hole = Math.max(-58, Math.min(52, u)); if (Math.abs(hole) < 36) hole = hole < 0 ? -36 : 36; fill = eaten = 0; }
  digs++; if (digs === 3) since3 = now;
  for (let i = 0; i < 16; i++) crumbs.push([hole + (Math.random() - .5) * 12, 2, (Math.random() - .5) * 90, -70 - Math.random() * 110, 1.2 + Math.random() * 2.2, 0]);
});
const worm = (d, w) => { const p = new Path2D(d); c.strokeStyle = INK; c.lineWidth = w + 2.4; c.stroke(p); c.strokeStyle = '#d9857c'; c.lineWidth = w; c.stroke(p); c.strokeStyle = '#a9544e'; c.lineWidth = w; c.lineCap = 'butt'; c.setLineDash([.9, 3.4]); c.stroke(p); c.setLineDash([]); c.lineCap = 'round'; };
function ground(dt) {
  if (!digs && !crumbs.length) { if (dirty) { dirty = false; open(land, 280, 150, 140, 110, branch); } return; }
  dirty = true; open(land, 280, 150, 140, 110, branch); const up = digs === 3 ? now - since3 : 0;
  if (eaten === 2 && (state === 'sit' || state === 'back')) { fill += dt / 1.2; if (fill >= 1) { digs = 0; fill = eaten = 0; } }
  const r = [0, 6, 9, 12][digs] * (1 - fill);
  if (r > 0) { for (const k of [-1, -.55, .5, 1]) disc(hole + k * (r + 3), 4 - Math.abs(k) * 1.5, 2.6 + r * .14, '#a5845a', INK, 1); c.beginPath(); c.ellipse(hole, 3, r, r * .36, 0, 0, TAU); c.fillStyle = '#3a2618'; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.3; c.stroke(); }
  c.save(); c.beginPath(); c.rect(-140, -110, 280, 114); c.clip();
  for (let i = eaten; i < 2; i++) {                                  // the first looks out at the second click; both come up at the third
    const k = digs === 2 && i === 0 ? .3 : ss(i * .25, .7 + i * .25, up); if (k <= 0) continue; const way = i ? 1 : -1; let d = '';
    for (let j = 0; j <= 10; j++) { const u = j * 3 * k; d += `${j ? 'L' : 'M'}${(hole + way * (3 + u * .45) + Math.sin(u * .32 - now * 7 + i * 2) * 2.6 * Math.min(1, u / 8)).toFixed(1)} ${(5 - u * .95 + u * u * .012 + Math.cos(now * 5 + i) * .8).toFixed(1)}`; } worm(d, 4);
  }
  c.restore();
  for (const p of crumbs) { p[3] += 420 * dt; p[0] += p[2] * dt; p[1] += p[3] * dt; p[5] += dt; disc(p[0], p[1], p[4], '#8a6742', INK, .8); } crumbs = crumbs.filter(p => p[1] < 12 && p[5] < 2);
}
const curve = (a, b, d, t) => [0, 1].map(i => (1 - t) ** 2 * a[i] + 2 * t * (1 - t) * b[i] + t * t * d[i]);

function step(dt) {
  now += dt; ground(dt); const t = now - since, old = [...spot]; let beat = now * 15, held = false, tilt = 0, note = 0, air = false, lean = 0, dangle = 0; const vx0 = step.vx || 0; jaw = 0;
  if (state === 'sit' && digs === 3 && eaten < 2 && now - since3 > 1.1) { spot = [spot[0], spot[1] - 24 * size]; off = 0; hop = null; turn('dive'); }
  const meal = [root[0] + hole * branch - 30 * size, root[1] - 34 * branch];          // hovering beside the hole, beak above it
  if (state === 'sit') {
    const body = [nest[0] + off * branch, nest[1] + 10 * size - 38 * size], far = mouse ? Math.hypot(mouse[0] - body[0], (mouse[1] - body[1]) * .85) : 1e3; rest -= dt; if (far < 46 * size) hush();
    if (!hop && rest <= 0) {                                         // the branch runs from about -28 to +30 around the owl's place
      const to = far < 46 * size ? (off ? -Math.sign(off) * 27 : mouse[0] < body[0] ? 27 : -27) : 0;
      away = far < 84 * size ? 0 : away + dt;
      if (to) hop = { a: off, b: to, at: now, long: off ? .55 : .26, high: off ? 62 : 9 }; else if (off && away > .8) hop = { a: off, b: 0, at: now, long: .4, high: 7 };
    }
    let lift = 0, k0 = 0; if (hop) { k0 = Math.min(1, (now - hop.at) / hop.long); off = mix(hop.a, hop.b, ss(0, 1, k0)); lift = Math.sin(Math.PI * k0) * hop.high * size; flip = hop.b > hop.a ? 1 : -1; air = hop.high > 30 && k0 > .08 && k0 < .92; lean = Math.sin(Math.PI * k0) * .16 * flip; if (k0 >= 1) { off = hop.b; hop = null; rest = .4; } }
    spot = [nest[0] + off * branch, nest[1] - (off < 0 ? -off * .2 : -off * .1) * branch - lift - (air ? 24 * size : 0)]; const m = mouse || [W, H * .5], dx = m[0] - nest[0], dy = m[1] - nest[1] + 46, l = Math.hypot(dx, dy) || 1, k = Math.min(1, dt * 6); eye = [mix(eye[0], dx / l, k), mix(eye[1], dy / l, k)];
  } else if (state === 'go') {                                       // up from the branch to a point above the address
    const [x, y] = target(), up = [x - 4 * size, y - 92 * size], k = ss(0, 1, t / long); spot = curve(from, [mix(from[0], up[0], .35), Math.min(from[1], up[1]) - 50 * size], up, k); note = ss(.25, .55, t); if (t >= long) turn('drop');
  } else if (state === 'drop') {                                     // down with the legs out
    const [x, y] = target(), k = ss(0, 1, t / .42); spot = [x - 4 * size, mix(y - 92 * size, y - 37 * size, k)]; beat = now * 22; note = 1; if (t >= .6) turn('away');
  } else if (state === 'away') {                                     // off with the letter
    held = true; const end = [W + 110, Math.max(60, H * .2)], d = Math.max(1.5, (W - from[0]) / 420), k = t / d; spot = curve(from, [mix(from[0], W, .3), from[1] - 10], end, k * k * (1.6 - .6 * k)); if (k >= 1) turn('gone');
  } else if (state === 'gone') { if (t > 1.4) { spot = [W + 110, H * .34]; turn('home'); } }
  else if (state === 'dive') {                                       // down to the worms
    const k1 = Math.min(1, t / .9); spot = curve(from, [from[0] - 70 * size, mix(from[1], meal[1], .3)], meal, ss(0, 1, k1)); flip = vx0 < -40 ? -1 : 1; if (k1 >= 1) turn('eat');
  } else if (state === 'eat') {                                      // one, then the other: dip, pull it up, swallow
    const n = Math.floor(t / .95), q = t - n * .95, dip = ss(0, .2, q) * (1 - ss(.24, .45, q)); flip = 1; spot = [meal[0] + (n ? 5 : -3) * size, meal[1] + dip * 19 * branch]; jaw = q < .22 ? ss(0, .18, q) : q < .8 ? .25 + .25 * Math.abs(Math.sin(q * 16)) : 0; if (q > .22 && eaten <= n && n < 2) eaten = n + 1; dangle = q > .22 && q < .85 ? 1 - ss(.45, .85, q) : 0; if (n >= 2) { side = -1; dangle = jaw = 0; turn('back'); }
  } else if (state === 'lunge') {                                      // straight at the cursor, beak open
    const k1 = Math.min(1, t / .2), end = [bite[0] - 30 * side * size, bite[1] + 9 * size]; spot = [0, 1].map(i => mix(from[i], end[i], k1 * k1)); jaw = k1; flip = side; if (k1 >= 1) { turn('nip'); const w = document.querySelector('#wand svg'); w?.animate?.([0, -9, 8, -8, 7, -4, 0].map((r, i) => ({ rotate: `${r}deg`, translate: `${i % 2 ? 3 : -2}px ${i % 2 ? -2 : 2}px` })), { duration: 520 }); }
  } else if (state === 'nip') {                                      // two sharp bites
    spot = [bite[0] - (30 - Math.abs(Math.sin(t * 12)) * 4) * side * size, bite[1] + (9 + Math.sin(t * 40) * 1.5) * size]; jaw = Math.abs(Math.cos(t * 12)); beat = now * 24; if (t > .56) { turn('over'); }
  } else if (state === 'over') {                                     // up and over the cursor, down on its far side
    const far2 = Math.max(40 * size, Math.min(W - 40 * size, bite[0] + 92 * side * size)), k1 = Math.min(1, t / .62); spot = curve(from, [bite[0], bite[1] - 190 * size], [far2, bite[1] - 20 * size], ss(0, 1, k1)); flip = side; if (k1 >= 1) turn('back');
  } else if (state === 'back') {                                     // round again and home to the branch
    const end = [nest[0], nest[1] - 24 * size], k1 = Math.min(1, t / .95); spot = curve(from, [from[0] + 60 * side * size, Math.min(from[1], end[1]) - 130 * size], end, ss(0, 1, k1)); if (k1 >= 1) { state = 'sit'; since = now; off = 0; rest = .9; spot = [...nest]; if (near) call(near); }
  } else if (state === 'home') { const d = Math.max(1.7, (W - nest[0]) / 400), end = [nest[0], nest[1] - 24 * size], k = Math.min(1, t / d); spot = curve([W + 110, H * .34], [mix(nest[0], W, .3), nest[1] - 90 * size], end, 1 - (1 - k) ** 1.7); if (k >= 1) { state = 'sit'; since = now; if (near) call(near); } }
  if (state === 'gone') { bird.style.visibility = post.style.visibility = 'hidden'; return; }
  bird.style.visibility = 'visible'; const vx = step.vx = (spot[0] - old[0]) / (dt || 1), vy = (spot[1] - old[1]) / (dt || 1);
  if (state === 'sit') { if (!air) flip = 1; } else if (state === 'home') flip = -1; else if (state === 'back') flip = vx > 0 ? 1 : -1; else if (state === 'go' || state === 'drop' || state === 'away') flip = state === 'go' && vx < -30 ? -1 : 1;
  tilt = state === 'eat' ? .3 : state === 'lunge' || state === 'nip' ? .12 : state === 'drop' ? -.28 : Math.max(-.4, Math.min(.3, vy / 900));
  bird.style.transform = `translate(${spot[0] - BOX / 2}px,${spot[1] - BOX / 2}px)`; open(bird, BOX, BOX, BOX / 2, BOX / 2, size);
  if (state === 'sit' && !air) { c.rotate(lean); sitting(now, eye); } else { c.scale(flip, 1); c.rotate(tilt); c.translate(0, Math.sin(beat) * -2.5); flying(beat, held, -tilt + Math.sin(now * 5) * .1); }
  if (dangle > 0) { c.setTransform(1, 0, 0, 1, 0, 0); const d = bird.width / BOX * size, L = 24 * dangle; c.setTransform(d, 0, 0, d, bird.width / 2 + 32 * d, bird.width / 2 + 9 * d); let p = ''; for (let j = 0; j <= 8; j++) { const u = j / 8 * L; p += `${j ? 'L' : 'M'}${(Math.sin(u * .3 - now * 14) * 3 * Math.min(1, u / 8)).toFixed(1)} ${u.toFixed(1)}`; } worm(p, 4); }
  if (state === 'nip') { const r = t % .262 / .262; c.setTransform(1, 0, 0, 1, 0, 0); const d = bird.width / BOX, q = (BOX / 2 + (bite[0] - spot[0])) * d, v = (BOX / 2 + (bite[1] - spot[1])) * d; c.globalAlpha = 1 - r; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .3, u = (8 + r * 8) * size * d, e = (13 + r * 10) * size * d; c.beginPath(); c.moveTo(q + Math.cos(a) * u, v + Math.sin(a) * u); c.lineTo(q + Math.cos(a) * e, v + Math.sin(a) * e); c.strokeStyle = RUST; c.lineWidth = 2 * d; c.stroke(); } c.globalAlpha = 1; }
  if (note > 0 && goal) { const [x, y] = target(); post.style.visibility = 'visible'; post.style.transform = `translate(${x - 30}px,${y - 25}px)`; open(post, 60, 50, 30, 25, size * note * (1 + .18 * Math.sin(Math.PI * note))); c.rotate((1 - note) * -.5); letter(); } else post.style.visibility = 'hidden';
}
place(); step(0); addEventListener('resize', () => { place(); step(0); }); document.fonts?.ready.then(() => { place(); step(0); });
window.owl = { step, get root() { return [...root, branch]; }, get digs() { return [digs, eaten]; }, get state() { return state; }, get off() { return off; }, get spot() { return [...spot]; }, get nest() { return [...nest]; }, size: () => size };                // for checking a single moment
animateOwl(step);
}
}
