// Small 3D buildings in ink and watercolour: <canvas class="hall" data-hall="iitbbs"> or "pune". They turn gently, and follow the mouse.
// Each one is made of blocks that never overlap, so a simple rule (what lies behind is painted first) is always right.
{
const INK = '#2a1c14', TAU = Math.PI * 2, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const tone = (hex, k) => `rgb(${[1, 3, 5].map(i => Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k)))})`;
const row = (n, a, b, v0, v1, kind, fill = .55) => Array.from({ length: n }, (_, i) => { const s = (b - a) / n; return [a + s * (i + .5 - fill / 2), v0, a + s * (i + .5 + fill / 2), v1, kind]; });
const box = (x0, x1, y0, y1, z0, z1, col, more = {}) => ({ x0, x1, y0, y1, z0, z1, col, ...more });
const both = (a, b, f) => [f(a, b), f(-b, -a)];

// The main building of IIT Bhubaneswar: white steps climbing to a dome, glass in the middle, a porch with columns.
function iitbbs() {
  const W = '#f0e4d0', G = '#47727c', out = [];
  out.push(box(-22, 22, 0, 7, -12, 9, W, { front: [...row(4, -21.5, -11, 1, 2.8, G, .5), ...row(4, -21.5, -11, 4.2, 6, G, .5), ...row(4, 11, 21.5, 1, 2.8, G, .5), ...row(4, 11, 21.5, 4.2, 6, G, .5)], side: [...row(7, -11.5, 8.5, 1, 2.8, G, .5), ...row(7, -11.5, 8.5, 4.2, 6, G, .5)] }));
  out.push(box(-10.5, 10.5, 0, 11, 9, 13, W, { front: [[-8.6, 0, 8.6, 7.2, '#3b4a4c'], [-6.6, 0, -5.5, 7.2, W], [-2.4, 0, -1.3, 7.2, W], [1.3, 0, 2.4, 7.2, W], [5.5, 0, 6.6, 7.2, W], ...row(5, -9, 9, 8.4, 9.9, G, .5)], side: [[9.8, 0, 12.2, 6.6, '#3b4a4c']] }));
  out.push(...both(17, 22, (a, b) => box(a, b, 7, 24, -7, 3, W, { front: [[a + 1, 9, b - 1, 13.6, G], [a + 1, 16, b - 1, 20.6, G]], side: [[-4.5, 9, .5, 13.6, G], [-4.5, 16, .5, 20.6, G]] })));
  [[7, 11, 7.4], [11, 15, 5.6], [15, 19, 3.8], [19, 23, 2]].forEach(([y0, y1, z]) => out.push(box(-17, 17, y0, y1, -12, z, W, { front: [...row(3, -16.6, -8.8, y0 + 1.1, y0 + 2.8, G, .74), ...row(3, 8.8, 16.6, y0 + 1.1, y0 + 2.8, G, .74)] })));
  out.push(box(-8.7, 8.7, 11, 17.4, 7.4, 11, W, { front: row(6, -7.6, 7.6, 12.2, 16.2, G, .74), side: [[8.2, 12.4, 10.2, 16, G]] }));
  out.push(box(-6.5, 6.5, 17.4, 26, 3.8, 8, W, { front: row(4, -5.2, 5.2, 19.2, 23.2, G, .84), side: [[4.8, 19.4, 7, 23, G]] }));
  out.push(box(-9.5, 9.5, 23, 26, -10, 2, W, { side: row(4, -9, 1.5, 23.8, 25.2, G, .5) }));
  out.push({ dome: 6.3, x0: -6.3, x1: 6.3, y0: 26, y1: 34.5, z0: -8, z1: 2, zc: -3, xc: 0, col: '#cfc2a6' });
  return { parts: out, mid: [0, 15, 1], wide: 50, grow: 1 };
}
// The main building of Pune University, once the Governor's house: dark basalt, rows of round arches and a tall Italian tower with a flag.
function pune() {
  const B = '#9c8a7a', D = '#40342f', R = '#a9583a', T = '#c9b59a', out = [], roof = (x0, x1, y0, y1, z0, z1, along) => ({ roof: along, x0, x1, y0, y1, z0, z1, col: R });
  out.push(box(-27, 27, 0, 12, -7, 4, B, { band: [6], front: [...row(4, -18, -8.5, .8, 4.9, D + 'a', .62), ...row(4, -18, -8.5, 6.9, 10.6, D + 'a', .5), ...row(4, 8.5, 18, .8, 4.9, D + 'a', .62), ...row(4, 8.5, 18, 6.9, 10.6, D + 'a', .5)], side: [...row(4, -6.5, 3.5, .8, 4.9, D + 'a', .6), ...row(4, -6.5, 3.5, 6.9, 10.6, D + 'a', .5)], trim: T }));
  out.push(roof(-27.6, 27.6, 12, 15.4, -7.6, 4.6, 'x'));
  out.push(...both(18, 27, (a, b) => box(a, b, 0, 12, 4.6, 8.5, B, { band: [6], trim: T, front: [...row(3, a + .6, b - .6, .8, 4.9, D + 'a', .6), ...row(3, a + .6, b - .6, 6.9, 10.6, D + 'a', .5)], side: [[5.6, .8, 7.6, 4.9, D + 'a'], [5.8, 6.9, 7.4, 10.6, D + 'a']] })));
  out.push(...both(17.5, 27.5, (a, b) => roof(a, b, 12, 15, 4.6, 9, 'z')));
  out.push(box(-1.5, 8.5, 0, 13, 4.6, 9.5, B, { band: [6.4], trim: T, front: [...row(3, -1, 8, .6, 5.4, D + 'a', .7), ...row(3, -1, 8, 7.4, 11.6, D + 'a', .55)], side: [[5.8, .6, 8.4, 5.4, D + 'a']] }), roof(-2, 9, 13, 16.4, 4.6, 10, 'z'));
  out.push(box(-8.5, -2, 0, 24, 4.6, 11, B, { band: [6.4, 13, 18], trim: T, front: [[-6.6, .6, -3.9, 5, D + 'a'], [-6, 8, -4.500, 11.6, D + 'a'], [-6, 14.2, -4.500, 17, D + 'a'], ...row(3, -8, -2.500, 19, 22.8, D + 'a', .68)], side: [[7, 8, 8.600, 11.6, D + 'a'], [7, 14.2, 8.600, 17, D + 'a'], ...row(3, 5.2, 10.4, 19, 22.8, D + 'a', .68)] }));
  out.push(box(-9.3, -1.2, 24, 25.4, 4.6, 11.8, T), { roof: 'hip', x0: -8.700, x1: -1.800, y0: 25.4, y1: 28.6, z0: 4.8, z1: 11.2, col: R, flag: true });
  return { parts: out, mid: [0, 14, 3], wide: 60, grow: 1 };
}
// The main building of IIT Bombay: long wings behind tall fins, a higher middle with a concrete lattice, a roof of shells and a pink canopy.
function iitb() {
  const W = '#efe3cf', D = '#5d5a56', G = '#7f9aa0', P = '#d8978a', out = [], grid = (n, a, b, rows, k, fill) => rows.flatMap(([v0, v1]) => row(n, a, b, v0, v1, k, fill));
  const wing = (a, b) => [[a + .6, .3, b - .6, 2.9, '#4b4642'], ...grid(9, a + .4, b - .4, [[4.2, 9.2], [10.4, 15.6]], D, .5)], end = grid(4, -6.5, 3.5, [[1.5, 4], [5.5, 8], [9.5, 12], [13, 15.4]], G, .45);
  out.push(...both(9.5, 28, (a, b) => box(a, b, 0, 17, -7, 4, W, { front: wing(a, b), side: end })));
  out.push(box(-9.5, 9.5, 0, 21, -7, 5.5, W, { front: [...grid(5, -9, -2.4, [[3, 5.4], [6, 8.4], [9, 11.4], [12, 14.4], [15, 17.4], [18, 20.2]], D, .76), [-1.900, 3, -.6, 20.2, G], ...row(5, -.3, 4, 3, 20.2, '#8b857c', .4), ...grid(4, 4.2, 9, [[3, 5.4], [6, 8.4], [9, 11.4], [12, 14.4], [15, 17.4], [18, 20.2]], D, .76)] }));
  out.push({ shells: 5, x0: -11, x1: 11, y0: 21, y1: 24, z0: -8, z1: 7, col: '#dccdb2' });
  out.push(box(-2.6, -1.6, 0, 4.4, 9, 10, W), box(5.600, 6.600, 0, 4.4, 9, 10, W), box(-5, 9.5, 4.4, 5.4, 5.8, 14, P));
  return { parts: out, mid: [0, 11, 2], wide: 60, grow: 1 };
}

for (const canvas of document.querySelectorAll('canvas.hall')) {
  const c = canvas.getContext('2d'), { parts, mid, wide } = { iitbbs, pune, iitb }[canvas.dataset.hall]();
  let W = 0, H = 0, S = 1, time = 0, yaw = .5, want = null;
  function paint() {
    if (!W) return; const sy = Math.sin(yaw), cy = Math.cos(yaw), tip = .36, sp = Math.sin(tip), cp = Math.cos(tip);
    const P = (x, y, z) => { const a = x - mid[0], b = y - mid[1], d = z - mid[2], u = a * cy - d * sy, w = a * sy + d * cy; return [W / 2 + u * S, H / 2 - (b * cp - w * sp) * S]; };
    const poly = (p, fill, line = 1) => { c.beginPath(); for (const q of p) c.lineTo(...q); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (line) { c.lineWidth = line; c.strokeStyle = INK; c.stroke(); } };
    const fine = Math.max(.7, W / 190), hair = fine * .55;
    c.setTransform(canvas.width / W, 0, 0, canvas.width / W, 0, 0); c.clearRect(0, 0, W, H); c.lineJoin = c.lineCap = 'round';
    // the ground: a wash of grass and a few pen strokes
    c.save(); c.translate(...P(0, 0, 0)); c.scale(1, .37); c.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * TAU, r = wide * .5 * S * (1 + .05 * Math.sin(a * 5 + 1) + .035 * Math.sin(a * 11)); c.lineTo(r * Math.cos(a), r * Math.sin(a)); } c.fillStyle = 'rgba(126,145,92,.5)'; c.fill(); c.restore();
    // a block comes before another when it lies on the far side of it
    const todo = new Set(parts), behind = (a, b) => a.y1 <= b.y0 || a.z1 <= b.z0 && cy > 0 || a.z0 >= b.z1 && cy < 0 || a.x1 <= b.x0 && sy > 0 || a.x0 >= b.x1 && sy < 0;
    const before = (a, b) => behind(a, b) && !behind(b, a) || behind(a, b) && a.z1 <= b.z0;
    while (todo.size) { let pick = null; for (const a of todo) { let free = true; for (const b of todo) if (b !== a && before(b, a)) { free = false; break; } if (free) { pick = a; break; } } pick = pick || todo.values().next().value; todo.delete(pick); block(pick); }
    function block(b) {
      const { x0, x1, y0, y1, z0, z1, col } = b;
      if (b.dome) {
        const r = b.dome, ring = (q, y) => Array.from({ length: 29 }, (_, i) => P(b.xc + q * Math.cos(i / 28 * TAU), y, b.zc + q * Math.sin(i / 28 * TAU))), lip = y0 + 1.8, all = [...ring(r, y0), ...ring(r, lip)];
        poly(hull(all), tone(col, .86), fine); poly(ring(r, lip), tone(col, 1.1), hair);
        const top = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI / 2; top.push(...ring(r * .9 * Math.cos(a), lip + (y1 - lip) * Math.sin(a))); } const edge = hull(top); poly(edge, tone(col, 1.04), fine);
        c.save(); c.beginPath(); for (const q of edge) c.lineTo(...q); c.clip(); const [u, v] = P(0, lip + 3, b.zc), g = c.createLinearGradient(u - r * S, v, u + r * S, v); g.addColorStop(0, 'rgba(255,250,230,.5)'); g.addColorStop(.5, 'rgba(255,250,230,0)'); g.addColorStop(1, 'rgba(60,45,30,.35)'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
        for (let k = 0; k < 10; k++) { const a = k / 10 * TAU + .2, w = Math.sin(a) * cy + Math.cos(a) * sy; if (w < -.1) continue; c.beginPath(); for (let i = 0; i <= 8; i++) { const e = i / 8 * Math.PI / 2; c.lineTo(...P(b.xc + r * .9 * Math.cos(e) * Math.cos(a), lip + (y1 - lip) * Math.sin(e), b.zc + r * .9 * Math.cos(e) * Math.sin(a))); } c.lineWidth = hair; c.strokeStyle = 'rgba(42,28,20,.55)'; c.stroke(); }
        return;
      }
      if (b.shells) {                                                  // a row of shallow concrete vaults
        const n = b.shells, N = n * 8, curve = z => Array.from({ length: N + 1 }, (_, i) => P(x0 + (x1 - x0) * i / N, y0 + .8 + (y1 - y0 - .8) * Math.abs(Math.sin(i / 8 * Math.PI)), z)), f = curve(z1), k = curve(z0);
        for (let j = 0; j < N; j++) { const i = sy > 0 ? j : N - 1 - j; poly([k[i], k[i + 1], f[i + 1], f[i]], tone(col, .92 + .2 * Math.abs(Math.sin((i + .5) / 8 * Math.PI))), 0); }
        for (const l of [f, k]) { c.beginPath(); for (const q of l) c.lineTo(...q); c.lineWidth = fine; c.strokeStyle = INK; c.stroke(); } for (let i = 0; i <= n; i++) { c.beginPath(); c.moveTo(...k[i * 8]); c.lineTo(...f[i * 8]); c.lineWidth = hair; c.stroke(); }
        poly([...f, P(x1, y0, z1), P(x0, y0, z1)], tone(col, 1), fine); return;
      }
      if (b.roof) {
        const xm = (x0 + x1) / 2, zm = (z0 + z1) / 2, e = b.roof === 'x' ? [[x0 + (z1 - z0) / 2, zm], [x1 - (z1 - z0) / 2, zm]] : b.roof === 'z' ? [[xm, z0], [xm, z1 - 1.2]] : [[xm, zm], [xm, zm]];
        const A = P(x0, y0, z0), B = P(x1, y0, z0), C = P(x1, y0, z1), E = P(x0, y0, z1), [M, N] = e.map(([x, z]) => P(x, y1, z)), f = b.roof === 'z' ? [[[B, C, N, M], sy, .84], [[A, E, N, M], -sy, 1], [[E, C, N], cy, .94]] : [[[E, C, N, M], cy, 1], [[B, C, N], sy, .84], [[A, E, M], -sy, .94]];
        for (const [p, w, k] of f.sort((m, n) => m[1] - n[1])) if (w > -.35) poly(p, tone(col, k), fine * .9);
        if (b.flag) { const [u, v] = M, h = 7.5 * S, s = Math.sin(time * 4) * S * .5; c.lineWidth = fine; c.beginPath(); c.moveTo(u, v); c.lineTo(u, v - h); c.stroke(); c.beginPath(); c.moveTo(u, v - h); c.quadraticCurveTo(u + 2.400 * S, v - h - s, u + 5.2 * S, v - h + 1 * S + s); c.lineTo(u + 5 * S, v - h + 3.600 * S + s); c.quadraticCurveTo(u + 2.400 * S, v - h + 2.800 * S - s, u, v - h + 3.200 * S); c.closePath(); c.fillStyle = '#d98a2b'; c.fill(); c.lineWidth = hair; c.stroke(); }
        return;
      }
      poly([P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)], tone(col, 1.07), fine * .9);
      const face = (Q, a0, a1, shade, marks = []) => {
        poly([Q(a0, y0), Q(a1, y0), Q(a1, y1), Q(a0, y1)], tone(col, shade), fine);
        for (const v of b.band || []) { c.strokeStyle = tone(b.trim || col, shade); c.lineWidth = fine * 1.3; c.beginPath(); c.moveTo(...Q(a0, v)); c.lineTo(...Q(a1, v)); c.stroke(); }
        for (const [u0, v0, u1, v1, kind] of marks) {
          const arch = kind.length > 7, k = arch ? kind.slice(0, 7) : kind, r = (u1 - u0) / 2, p = [Q(u0, v0), Q(u1, v0)];
          if (arch) for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI; p.push(Q(u0 + r + r * Math.cos(a), v1 - r + r * Math.sin(a))); } else p.push(Q(u1, v1), Q(u0, v1));
          poly(p, tone(k, shade), hair); if (arch && b.trim) { c.beginPath(); for (const q of p.slice(2)) c.lineTo(...q); c.strokeStyle = tone(b.trim, shade); c.lineWidth = fine * .8; c.stroke(); }
        }
      };
      if (sy > 0) face((a, v) => P(x1, v, a), z0, z1, .8, b.side); else if (sy < 0) face((a, v) => P(x0, v, a), z0, z1, .9, b.side);
      if (cy > 0) face((a, v) => P(a, v, z1), x0, x1, 1, b.front);
    }
  }
  function hull(p) { p = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1]); const half = q => { const o = []; for (const s of q) { while (o.length > 1) { const [a, b] = o.slice(-2); if ((b[0] - a[0]) * (s[1] - a[1]) - (b[1] - a[1]) * (s[0] - a[0]) > 0) break; o.pop(); } o.push(s); } o.pop(); return o; }; return [...half(p), ...half([...p].reverse())]; }
  const size = () => { W = canvas.clientWidth; H = canvas.clientHeight; if (!W) return; const d = Math.min(3, Math.max(2, devicePixelRatio || 1)); canvas.width = W * d; canvas.height = H * d; S = Math.min(W / (wide * 1.1), H / 50); paint(); };
  new ResizeObserver(size).observe(canvas); size(); canvas.at = y => { yaw = y; paint(); };
  if (calm) continue;
  const home = canvas.closest('li') || canvas; home.addEventListener('pointermove', e => { const r = canvas.getBoundingClientRect(); want = Math.max(-.8, Math.min(.8, (e.clientX - r.left - r.width / 2) / 220)); }, { passive: true }); home.addEventListener('pointerleave', () => { want = null; });
  let seen = false, running = false, last = 0;
  const tick = t => { if (!seen) { running = false; return; } const dt = Math.min(.05, (t - last) / 1000); last = t; time += dt; yaw += ((want ?? .5 * Math.sin(time * .55 + 1.3)) - yaw) * Math.min(1, dt * 3); paint(); requestAnimationFrame(tick); };
  new IntersectionObserver(([v]) => { seen = v.isIntersecting; if (seen && !running) { running = true; last = performance.now(); requestAnimationFrame(tick); } }).observe(canvas);
}
}
