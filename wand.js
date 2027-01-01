// The cursor is a wand. A click makes it swish and flick, ending in a tiny spark. Click a drawing and it floats.
{
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, root = document.documentElement;
const wand = document.createElement('div'); wand.id = 'wand'; wand.setAttribute('aria-hidden', 'true');
// The wand is as big as a normal mouse arrow. The pointer picture in style.css has the same size.
const SIZE = 24, TIP = SIZE * 4 / 150;
// The tip is at 4,4 in the drawing, and that is the point that clicks.
wand.innerHTML = `<svg viewBox="0 0 150 150" width="${SIZE}" height="${SIZE}" style="display:block;overflow:visible;transform-origin:70.9% 75.8%">
<g transform="translate(4 4) rotate(47) scale(1 1.9)" stroke-linejoin="round" stroke-linecap="round" fill="none">
<path d="M0.0 -0.7L4.0 -1.0L8.0 -1.0L12.0 -0.9L16.0 -0.6L20.0 -0.4L24.0 -0.4L28.0 -0.7L32.0 -1.1L36.0 -1.5L40.0 -1.8L44.0 -1.9L48.0 -2.1L52.0 -2.2L56.0 -2.5L60.0 -2.9L64.0 -3.1L68.0 -3.2L72.0 -3.1L76.0 -2.8L80.0 -2.6L84.0 -2.4L88.0 -2.4L92.0 -2.5L96.0 -2.5L100.0 -2.4L104.0 -2.3L108.0 -2.3L112.0 -3.3L112.0 4.5L108.0 3.7L104.0 3.8L100.0 3.8L96.0 3.7L92.0 3.3L88.0 2.9L84.0 2.4L80.0 2.1L76.0 2.0L72.0 1.9L68.0 1.8L64.0 1.6L60.0 1.4L56.0 1.2L52.0 1.2L48.0 1.4L44.0 1.7L40.0 2.0L36.0 2.1L32.0 2.1L28.0 2.0L24.0 1.8L20.0 1.6L16.0 1.5L12.0 1.4L8.0 1.3L4.0 1.0L0.0 0.7Z" fill="#3a2018" stroke="#1a0d08" stroke-width="1.1"/>
<path d="M10.0 -0.3L16.0 0.0L22.0 0.2L28.0 0.1L34.0 -0.3L40.0 -0.6L46.0 -0.9L52.0 -1.2L58.0 -1.5L64.0 -1.7L70.0 -1.7L76.0 -1.4L82.0 -1.0L88.0 -0.8L94.0 -0.7L100.0 -0.6L106.0 -0.5" stroke="#8a5a40" stroke-width="1"/>
<path d="M112.0 -3.3L114.5 -3.8L117.0 -3.9L119.5 -3.6L122.0 -3.7L124.5 -4.1L127.0 -4.6L129.5 -4.6L132.0 -4.2L134.5 -4.1L137.0 -4.5L139.5 -5.0L142.0 -5.0L144.5 -4.7L147.0 -4.6L149.5 -5.0L152.0 -5.5L154.5 -5.5L157.0 -5.2L159.5 -5.1L162.0 -5.5L164.5 -6.0L167.0 -6.0L169.5 -5.7L172.0 -5.7L174.0 -4.0L174.6 0.0L174.0 4.0L172.0 5.7L169.5 5.7L167.0 6.0L164.5 6.0L162.0 5.5L159.5 5.1L157.0 5.2L154.5 5.5L152.0 5.5L149.5 5.0L147.0 4.6L144.5 4.7L142.0 5.0L139.5 5.0L137.0 4.5L134.5 4.1L132.0 4.2L129.5 4.5L127.0 4.6L124.5 4.2L122.0 3.9L119.5 4.0L117.0 4.5L114.5 4.8L112.0 4.5Z" fill="#2c1711" stroke="#1a0d08" stroke-width="1.2"/>
<path d="M116.0 -1.9L122.0 -1.7L128.0 -2.1L134.0 -1.9L140.0 -2.3L146.0 -2.1L152.0 -2.5L158.0 -2.3L164.0 -2.7" stroke="#6f4431" stroke-width=".9"/>
<path d="M113.0 -4.7C116.5 -1.6 117.0 2.0 121.5 4.3M120.6 -4.3C124.1 -1.5 124.6 1.9 129.1 5.2M128.2 -5.2C131.7 -1.8 132.2 2.3 136.7 5.0M135.8 -4.9C139.3 -1.7 139.8 2.2 144.3 5.4M143.4 -5.4C146.9 -1.9 147.4 2.4 151.9 6.0M151.0 -5.9C154.5 -2.1 155.0 2.7 159.5 5.7M158.6 -5.7C162.1 -2.0 162.6 2.5 167.1 6.6" stroke="#150a06" stroke-width="3.4"/><path d="M113.0 -4.7C116.5 -1.6 117.0 2.0 121.5 4.3M120.6 -4.3C124.1 -1.5 124.6 1.9 129.1 5.2M128.2 -5.2C131.7 -1.8 132.2 2.3 136.7 5.0M135.8 -4.9C139.3 -1.7 139.8 2.2 144.3 5.4M143.4 -5.4C146.9 -1.9 147.4 2.4 151.9 6.0M151.0 -5.9C154.5 -2.1 155.0 2.7 159.5 5.7M158.6 -5.7C162.1 -2.0 162.6 2.5 167.1 6.6" stroke="#7d4f39" stroke-width="1.5"/>
<path d="M164.0 -5.9Q165.6 0 164.0 5.9M167.2 -6.0Q168.8 0 167.2 6.0M170.4 -5.6Q172.0 0 170.4 5.6" stroke="#8a5a40" stroke-width="1"/></g></svg>`;
const pic = wand.firstChild, sky = document.createElement('canvas'); sky.id = 'magic'; sky.setAttribute('aria-hidden', 'true');
document.body.append(sky, wand);
const c = sky.getContext('2d'), BOX = 180; let D = 1, ox = 0, oy = 0;      // the sparks get a small sheet around the click, and none at all in between
const lay = () => { ox = Math.round(x - BOX / 2); oy = Math.round(y - BOX / 2); D = Math.min(2, devicePixelRatio || 1); sky.width = sky.height = BOX * D; sky.style.transform = `translate(${ox}px,${oy}px)`; sky.style.display = 'block'; };

let x = 0, y = 0, cast = null, bits = [], going = false, hide;
// The swing turns about the grip, as a wrist would: [time, sideways, up or down, turn].
// Draw back, sweep up and round, then flick down onto the point. The spark comes as the flick lands.
const LEN = 680, LAND = .8;
const KEYS = [[0, 0, 0, 0], [.14, -5, 5, -9], [.38, 5, -9, 40], [.58, 15, -13, 37], [LAND, 0, 0, 0], [.89, -2, 3, -9], [1, 0, 0, 0]];
function pose(t) {
  let i = 0; while (i < KEYS.length - 2 && t > KEYS[i + 1][0]) i++;
  const a = KEYS[Math.max(0, i - 1)], b = KEYS[i], d = KEYS[i + 1], e = KEYS[Math.min(KEYS.length - 1, i + 2)], w = d[0] - b[0], k = (t - b[0]) / w;
  return [1, 2, 3].map(j => {
    const m0 = i ? (d[j] - a[j]) / (d[0] - a[0]) * w : 0, m1 = i < KEYS.length - 2 ? (e[j] - b[j]) / (e[0] - b[0]) * w : 0;
    return (2 * k ** 3 - 3 * k * k + 1) * b[j] + (k ** 3 - 2 * k * k + k) * m0 + (3 * k * k - 2 * k ** 3) * d[j] + (k ** 3 - k * k) * m1;
  });
}
const put = () => { wand.style.transform = `translate(${x - TIP}px,${y - TIP}px)`; };

function spark(px, py, n = 11) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283, v = .5 + Math.random() * 1.7;
    bits.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - .5, life: 1, fade: .028 + Math.random() * .025, s: .7 + Math.random() * .8, star: i % 4 === 0, k: ['#fff3c4', '#ffce54', '#f59a23', '#e2542b'][i % 4] });
  }
  bits.push({ x: px, y: py, vx: 0, vy: 0, life: 1, fade: .08, flash: true });
}
function loop(now) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, sky.width, sky.height); c.setTransform(D, 0, 0, D, -ox * D, -oy * D);
  if (cast) {
    if ((now - cast.at) / LEN >= LAND) { spark(cast.x, cast.y); cast.hit?.(); cast = null; }
  }
  bits.forEach(p => {
    p.life -= p.fade; if (p.life <= 0) return;
    c.globalAlpha = Math.min(1, p.life * 1.4);
    if (p.flash) { const r = 17 * (1.3 - p.life), g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); g.addColorStop(0, '#fffbe6'); g.addColorStop(.35, 'rgba(255,206,84,.75)'); g.addColorStop(1, 'rgba(255,170,40,0)'); c.fillStyle = g; c.beginPath(); c.arc(p.x, p.y, r, 0, 7); c.fill(); return; }
    p.vx *= .955; p.vy = p.vy * .955 + .04; const px = p.x, py = p.y; p.x += p.vx; p.y += p.vy;
    c.strokeStyle = c.fillStyle = p.k;
    // A dark edge keeps the gold visible on pale paper.
    if (p.star) { const r = p.s * 2.4 * p.life + 1.2; for (const [k, w] of [['#7a3a10', 1.9], [p.k, 1]]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); for (let j = 0; j < 4; j++) { const a = j * .785; c.moveTo(p.x - r * Math.cos(a), p.y - r * Math.sin(a)); c.lineTo(p.x + r * Math.cos(a), p.y + r * Math.sin(a)); } c.stroke(); } }
    else for (const [k, w] of [['#7a3a10', p.s + .8], [p.k, p.s]]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(px - p.vx, py - p.vy); c.lineTo(p.x, p.y); c.stroke(); }
  });
  c.globalAlpha = 1; bits = bits.filter(p => p.life > 0);
  if (cast || bits.length) requestAnimationFrame(loop); else { going = false; sky.style.display = 'none'; }
}
const run = () => { if (!going) { going = true; requestAnimationFrame(loop); } };

const swing = Array.from({ length: 61 }, (_, i) => pose(i / 60));
function swish() {
  const turns = swing.map(p => ({ transform: `translate(${p[0] * .5}px,${p[1] * .5}px) rotate(${p[2]}deg)` }));
  pic.getAnimations().forEach(a => a.cancel()); pic.animate(turns, { duration: LEN, easing: 'linear' });
}
// The pointer itself is a picture in style.css, moved by the browser. The drawn wand takes its place only for the length of a swish.
const rest = () => { clearTimeout(hide); root.classList.remove('wand'); wand.classList.remove('on'); };
addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && wand.classList.contains('on') && Math.hypot(e.clientX - x, e.clientY - y) > 3) rest(); }, { passive: true });

// Links still open at once: the magic never delays a click.
addEventListener('click', e => {
  if (e.detail === 0 || still) return;                         // keyboard, or a reader who asked for less movement
  x = e.clientX; y = e.clientY; clearTimeout(hide);
  root.classList.add('wand'); wand.classList.add('on'); hide = setTimeout(rest, LEN + (e.pointerType === 'mouse' ? 20 : 500));
  const el = e.target.closest?.('.lifts');
  cast = { at: performance.now(), x, y, hit: el && (() => { el.classList.remove('up'); void el.offsetWidth; el.classList.add('up'); el.addEventListener('animationend', () => el.classList.remove('up'), { once: true }); }) };
  put(); lay(); swish(); run();
});
}

// The whiplash code is not public yet: its "View on GitHub" answers with a line instead of a link
for (const b of document.querySelectorAll('.shy')) b.addEventListener('click', () => {
  const said = b.parentElement.querySelector(':scope > .note'), on = !said.firstChild;
  said.innerHTML = on ? 'Manuscript in preparation, so I can’t share much&nbsp;<span class="face">:|</span>' : ''; b.setAttribute('aria-expanded', on);
});
