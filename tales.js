// Small ink animations along the foot of each page: <canvas class="tale" data-tale="duel">, "broom" or "platform".
// The figures are our own drawings of a young wizard and a dark wizard. The owl on the Contact page is in owl.js.
// They are drawn in a background worker, so clicking and scrolling never wait for them. A browser that can't do that draws them in the page.
{
const inWorker = typeof document === 'undefined';
const INK = '#2a1c14', PALE = '#f1e4c6', GOLD = '#e0a02c', GREEN = '#3f8a5c', RUST = '#b5532a', TAU = Math.PI * 2;
const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
const hash = n => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const HIGH = 170, again = globalThis.requestAnimationFrame ? f => requestAnimationFrame(f) : f => setTimeout(() => f(performance.now()), 16);

function play(canvas, kind, calm, report = () => {}) {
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

  // Lower the shoulders while the knees fold forward and boots slide back.
  function kneel(k, long) {
    if(k<=0)return;
    const height=long?31:24, color=long?'#1f2b27':'#423631';
    for(const side of [1,-1]){
      const hip=[side*5,-height+11*k], knee=[side*5+(side===1?15:10)*k,-13+8*k];
      const ankle=[side*5-15*k,-4];
      limb([hip,knee,ankle],9,color);
      limb([ankle,[ankle[0]-8*k,-3]],5,'#553822');
    }
  }
  function hero(t,lift,k,look) {
    kneel(k,false);
    const s=Math.sin(t*2.6)*4;
    c.save(); c.translate(0,22*k);
    const hem=-31*k;
    shape(`M-6 -56C-20 -44 -26 ${-24-15*k} ${-38+s} ${-9+s*.4+hem*.7}L-27 ${-10+hem*.72}L-23 ${-2+hem}L-8 ${-3+hem}Z`,'#4a3326');
    shape(`M-7 -57Q-15 -36 -15 ${hem}L-4 ${hem-2}L2 ${hem}L9 ${hem-2}L${15+4*k} ${hem}Q12 -40 7 -57Z`,INK);
    shape(`M1 -54L2 ${hem-4}M-7 -40L-10 ${hem-5}`,null,'#8b6a50',1);
    const hx = 23, hy = mix(-30, -55, lift); shape(`M3 -55C10 -54 15 ${hy - 3} ${hx} ${hy - 3.4}L${hx} ${hy + 3.4}C15 ${hy + 9} 9 -42 2 -43Z`, INK); disc(hx + 2, hy, 2.9, PALE, INK, 1.1);
    shape(`M${hx + 3} ${hy}L${hx + 18} ${hy + mix(8, -3, lift)}`, null, INK, 2.6); shape(`M${hx + 5} ${hy}L${hx + 17} ${hy + mix(7.4, -2.8, lift)}`, null, '#9a6a42', 1);
    scarf(0, -58, t, 20); if(look<.1) head(1,-68,Math.sin(t*3));
    else at(1-2*look,-68-2*look,-.16*look,1,()=>{
      // Turn the glasses and eyes towards the viewer.
      c.scale(1+.21*look,1+.21*look);
      disc(0,0,8,PALE);
      shape('M-8 1L-11 -6L-8 -5L-9 -12L-4 -9L-2 -15L2 -10L8 -13L7 -8L11 -9L8 0L5 -5L2 -3L-2 -6L-5 -3L-7 -4Z',INK);
      const offset=3*(1-look);
      for(const side of [-1,1]){
        const x=offset+3.6*side;
        disc(x,0,2.9,PALE,INK,1.1);disc(x,.1,.95,INK,null);
      }
      shape('M-1 0H1M-5 -4L-2 -5M2 -4H5M-2 5L2 4',null,INK,1.15);
    });
    c.restore();
    return [hx + 18, 22*k + hy + mix(8, -3, lift)];
  }
  function dark(t, lift, back, drop) {
    kneel(drop,true);
    c.save();c.translate(0,29*drop);
    const s=Math.sin(t*2.1)*5,k='#1f2b27', hem=-38*drop;
    shape(`M-6 -70Q-24 -53 ${-46+s} ${-12+hem*.77}L-36 ${-10+hem}L-27 ${hem}L-8 ${hem-3}Z`,'#33443d');
    shape(`M-8 -72Q-17 -46 -22 ${hem}L-13 ${hem-4}L-6 ${hem+1}L2 ${hem-4}L9 ${hem+1}L21 ${hem}Q14 -44 8 -72Z`,k);
    shape(`M0 -66L1 ${hem-7}M-8 -52L-14 ${hem-8}M7 -51L11 ${hem-7}`,null,'#71867a',1);
    const hx = 25, hy = mix(-38, -67, lift); shape(`M3 -71C11 -70 18 ${hy - 4} ${hx} ${hy - 4}L${hx - 1} ${hy + 12}L${hx - 7} ${hy + 7}C12 ${hy + 14} 8 -54 2 -56Z`, k); shape(`M${hx} ${hy - 1}L${hx + 6} ${hy - 2.4}M${hx} ${hy + 1}L${hx + 6} ${hy}`, null, PALE, 2); 
    shape(`M${hx + 4} ${hy - 1}L${hx + 21} ${hy + mix(8, -2, lift)}`, null, INK, 3); shape(`M${hx + 5} ${hy - 1}L${hx + 20} ${hy + mix(7.5, -2, lift)}`, null, PALE, 1.4);
    at(2, -80, back * -.3 + drop*.85, 1, () => { shape('M-4 9C-5 5 -8 2 -7.500 -4C-7 -11 2 -13 6 -8.500C8.500 -5 7 -2 7.600 .5C7.800 3 6 3.500 6 5.500C5 8.500 1 8 1 10Z', PALE); shape('M2 -2.600L6.300 -1.400M3.500 4.500L6 4.200', null, INK, 1.2); disc(4.6, -.6, .9, '#a3261c', null); });
    shape('M-9 -70C-7 -78 -6 -75 -1 -71C4 -69 8 -74 9 -71L8 -64L-9 -64Z', k);
    c.restore();
    return [hx + 21, 29*drop + hy + mix(8, -2, lift)];
  }
  const rock = (x, id) => at(x, 150, 0, 1, () => { shape(`M-46 9C-44 -1 -34 -2 -28 -6C-18 -12 14 -12 24 -7C32 -3 42 -1 46 9C30 14 -30 14 -46 9Z`, '#c9ad80'); shape('M-30 2L-20 -4M-16 6L-5 -1M6 7L16 0M25 5L31 0', null, INK, 1); shape(`M-58 ${13 + Math.sin(time + id)}C-44 19 -30 13 -16 17S16 19 30 15S50 18 60 13`, null, INK, 1.4); });
  function beam(a, b, col, id) {
    const far = Math.hypot(a[0] - b[0], a[1] - b[1]) / 180, n = Math.ceil(18 * Math.max(1, far)), line = k => { c.beginPath(); for (let i = 0; i <= n; i++) { const t = i / n, w = Math.sin(Math.PI * t) * k; c.lineTo(mix(a[0], b[0], t), mix(a[1], b[1], t) + w * (Math.sin(t * 15 * Math.max(1, far) - time * 16 + id) * 2.4 + Math.sin(t * 31 * Math.max(1, far) + time * 23 + id) * 1.5)); } c.stroke(); };
    c.strokeStyle = col; c.globalAlpha = .22; c.lineWidth = 9; line(1); c.globalAlpha = 1; c.strokeStyle = INK; c.lineWidth = 4.2; line(1); c.strokeStyle = col; c.lineWidth = 2.8; line(1); c.strokeStyle = '#fff6d8'; c.lineWidth = .9; line(1);
  }

  const ball = (x, y, flip) => { const f = Math.sin((time + (action?.t || 0)) * 38) * 5; at(x, y, 0, flip, () => { shape(`M-2 -2C-8 ${-12 - f} -17 ${-12 - f} -20 ${-7 - f}C-14 ${-7 - f * .5} -9 -3 -3 1ZM2 -2C6 ${-12 - f} 13 ${-13 - f} 16 ${-9 - f}C11 ${-8 - f * .5} 7 -3 3 1Z`, PALE, INK, 1); disc(0, 0, 4.6, GOLD, INK, 1.3); disc(-1.3, -1.5, 1.1, '#fff3c4', null); }); };
  // The broom, with the wizard on it when seat is above 0, and speed lines when fast is.
  function flyer(x, y, tilt, flip, seat, fast, pose) {
    at(x, y, tilt * flip, flip, () => {
      const s = Math.sin(time * 7) * 4, u = Math.sin(time * 7 + 1.3) * 5;
      if (fast > 0) for (let i = 0; i < 3; i++) shape(`M${-82 - i * 9} ${-12 + i * 13}l${(-26 - 8 * Math.sin(time * 6 + i)) * fast} 0`, null, 'rgba(42,28,20,.45)', 1.2);
      if (!pose?.riderOnly) {
      shape('M-30 8C-40 -1 -56 -3 -72 2L-66 6L-76 9L-67 12L-74 17L-62 17C-50 19 -38 16 -30 11Z', '#b98344'); shape('M-34 9L-64 4M-34 10L-68 9M-34 11L-62 14', null, INK, .9);
      shape('M-34 9.500L46 -5', null, INK, 4.6); shape('M-30 8.800L45 -5', null, '#9a6a42', 2.2); shape('M-33 5L-31 14', null, GOLD, 2.4);
      }
      if (seat <= 0) return; c.globalAlpha = seat;
      shape(`M7 -29C-12 -32 -28 ${-26 + s} ${-52} ${-25 + u}L${-45} ${-17 + u}L${-50} ${-10 + u}C-32 ${-8 + s} -18 -4 -9 -1Z`, '#4a3326');
      shape('M-11 3C-12 -9 -3 -24 6 -30C13 -29 15 -23 12 -17C7 -9 5 -3 6 2C3 7 -7 8 -11 3Z', INK); shape('M-6 1C4 -1 15 2 17 8C10 13 0 14 -12 17L-14 11C-5 9 0 7 3 6Z', INK); shape('M-12 10.500L-22 13L-20 19L-11 17.500Z', '#5a3a26');
      if (!pose) shape('M8 -27C15 -23 21 -14 27 -6L23 -2C15 -9 9 -15 5 -19Z', INK); if (!pose) { disc(27, -3.400, 3, PALE, INK, 1.1); shape('M10 -23C15 -18 19 -12 23 -6', null, '#8b6a50', 1); }
      scarf(9, -30, (time + (pose?.t || 0)) * 1.4, 32);
      if (pose?.look) {
        const {turn, pitch} = pose.look;
        at(15 - 6*turn, -38 - 2*turn, pitch, turn > .5 ? -1 : 1, () => head(0,0,2));
      } else head(15, -38, 3 + Math.sin(time * 9));
      if (pose) {
        const rub = pose.rub || 0, reach = pose.reach || 0;
        const palm = [27 + reach*12 - rub*(18 + 3*Math.sin(pose.t*18)), -3.4 - reach*26.6 - rub*47];
        limb([[8,-24],[17 + reach*6 - rub*21,-13 - reach*11 - rub*22],palm],5,'#463124');
        disc(...palm,3.5,PALE,INK,1);
      }
    });
  }

  // A duel on two rocks: the spells meet, push to and fro, and at last the dark wizard goes up in smoke. The smoke
  // turns into a little winged golden ball, which waits there; the broom comes, and the young wizard flies after it, off the page (and on to Research).
  // They fight on and on, and the point where the spells meet follows the cursor. Only a click on the dark wizard ends it
  // (the rest of the story then plays once and the fight begins again). A click on the young one just earns a remark.
  const fight = { t: 0, was: null, slain: false, m: .5, y: 0, said: -9, mouse: null, L: 0, R: 0 };
  const poke = ([x,y]) => {
    if(kind!=='duel'||fight.slain||y<38||y>164)return;
    const right=Math.abs(x-fight.R)<37, left=Math.abs(x-fight.L)<37;
    if(!left&&!right)return;
    fight.slain=right;
    fight.t=right?5.45:5;
    fight.said=time;
    fight.once=!seen;
    calm=false;
    wake();
  };
  function duel() {
    const half = Math.min(Math.max(205, W * .3), W / 2 - 62), L = W / 2 - half, R = W / 2 + half, far = W - L + 170, D = 1 + far / 330, T = 11.2 + D + 1.3;
    const dt = fight.was === null || time < fight.was ? 0 : time - fight.was; fight.was = time; fight.L = L; fight.R = R; fight.t += dt;
    if (calm) fight.t = 5; else if (!fight.slain) fight.t = Math.min(fight.t, 5); if (fight.t >= T) { fight.t = fight.once?5:fight.t-T; fight.slain=false; fight.once=false; }
    const age=time-fight.said;
    if(!fight.slain && age>=2.85)fight.once=false;
    const knee=fight.slain?0:ss(0,.43,age)*(1-ss(2.22,2.8,age));
    const glance=ss(.4,.72,age)*(1-ss(1.98,2.25,age))*knee;
    const t = fight.t;
    const back = ss(T - 1, T, t), lift = ss(.5, 1.3, t) * (1 - ss(8.5, 9.2, t)), gone = ss(7.5, 8.3, t) * (1 - back), push = ss(6.2, 7.4, t) * (1 - ss(8.4, 8.5, t)), sat = ss(10.45, 10.75, t);
    rock(L, 1); rock(R, 2); let a, b;
    const shown = Math.max(1 - sat, back); c.globalAlpha = shown; at(L, 143 - 12 * ss(10.3, 10.6, t) * (1 - back), 0, 1, () => { a = hero(time,lift,knee,glance); }); c.globalAlpha = 1; a = [L + a[0], 143 + a[1]];
    const drop=ss(6.48,7.06,t)*(1-back);
    c.globalAlpha=1-gone;
    at(R+push*5,143,0,-1,()=>{ b=dark(time,lift*(1-gone)*(1-.73*drop),push,drop); });
    c.globalAlpha=1;b=[R+push*5-b[0],143+b[1]];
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
    const word=fight.slain?"Yes!":"Really?", says=age-(fight.slain?0:.42), loud=ss(0,.18,says)*(1-ss(1.6,1.9,says)) * (1 - sat);
    if (loud > 0) at(L + 8, 56 + 17*knee, 0, 1, () => { c.globalAlpha = Math.min(1, loud * 1.5); c.scale(.6 + .4 * loud, .6 + .4 * loud); c.font = '600 23px Garamond, Georgia, serif'; const w = c.measureText(word).width; shape(`M4 -7L-2 7L16 -7H${w + 12}Q${w + 22} -7 ${w + 22} -17V-32Q${w + 22} -42 ${w + 12} -42H-4Q-14 -42 -14 -32V-17Q-14 -7 -4 -7Z`, '#f9efd6', INK, 1.7); c.fillStyle = INK; c.fillText(word, 3, -17); c.globalAlpha = 1; });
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
  // Both scenes return to the same point on the route, even with autoplay off.
  const fallEnd=5.8, burstAt=1.72, catchEnd=burstAt+1.1;
  function shine(x,y,power){
    if(power<=0)return;
    const radius=12+34*power;
    const glow=c.createRadialGradient(x,y,0,x,y,radius);
    glow.addColorStop(0,'#fffde0'); glow.addColorStop(.25,'#ffde52db');
    glow.addColorStop(.6,'#ffaf2790'); glow.addColorStop(1,'#ffb12400');
    disc(x,y,radius,glow,null);
  }
  function burst(x,y,t){
    if(t<0||t>.72)return;
    const u=t/.72;
    c.save(); c.globalAlpha=(1-u)**2;
    disc(x,y,8+48*Math.sqrt(u),null,'#fff5b5',3);
    for(let i=0;i<16;i++){
      const a=i*TAU/16, r=(38+hash(i)*55)*(1-(1-u)**3);
      const dx=Math.cos(a),dy=Math.sin(a);
      const px=x+r*dx, py=y+r*dy+18*u*u;
      shape(`M${px} ${py}l${dx*10} ${dy*10}`,null,i%2?GOLD:'#fff8cf',2);
      disc(px,py,2,'#fff5b5','#b46a0b',.8);
    }
    c.restore();
  }
  let action = null;
  function broom() {
    const trip = W / 210 + 1.9, n = Math.floor(time / trip), k = (time % trip) / trip, flip = n % 2 ? -1 : 1, x0 = mix(-120, W + 260, k), x = flip > 0 ? x0 : W - x0, path = q => 88 + 26 * Math.sin(q * .011 + n * 2) + 7 * Math.sin(q * .031), y = path(x0), tilt = (path(x0 + 12) - path(x0 - 12)) / 24;
    const q = x0 + 128 + 34 * Math.sin(time * 1.7);
    const bx = flip > 0 ? q : W-q, by = path(q)-14+15*Math.sin(time*3.9);
    if (!action) {
      ball(bx,by,flip); flyer(x,y,tilt,flip,1,1);
      report([W,x+flip*(9+23*Math.sin(tilt)),y-22,bx,by]);
      return;
    }
    const t=action.t, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
    if (action.type==='fall') {
      const drop=Math.min(1,t/.55), up=ss(2.08,2.85,t), away=1-up;
      const off=ss(0,.55,t)*away, shake=ss(.72,1,t)*(1-ss(1.83,2.06,t));
      const land=clamp(x-35*flip,40,W-40);
      const ry=mix(y,145,drop*drop*away)-10*Math.abs(Math.sin((t-.55)*13))*ss(.55,.59,t)*(1-ss(.59,.9,t))-42*Math.sin(up*Math.PI);
      // A long looping detour, then a low pass close to the rider's shoulder.
      const wait=ss(2.1,2.86,t)*(1-ss(5.1,fallEnd,t));
      const anchor=clamp(x,92,W-92);
      const hoverX=mix(x,anchor,wait), hoverY=mix(y,94+4*Math.sin(t*5),wait);
      const loop=Math.min(340,W*.37), local=d=>clamp(anchor+d*flip,24,W-24);
      const knots=[[0,bx,by],[.85,local(loop),39],[1.65,local(loop*.72),129],
        [2.65,local(-55),30],[3.65,local(-loop),105],[4.35,local(-160),36],
        [4.95,local(-43),38],[5.32,local(52),65],[fallEnd,bx,by]];
      let j=0;
      while(j<knots.length-2&&knots[j+1][0]<t)j++;
      const a=knots[j],b=knots[j+1],u=(t-a[0])/(b[0]-a[0]);
      const curve=i=>{
        const m=(b[i]-(knots[j-1]||a)[i])/2,n=((knots[j+2]||b)[i]-a[i])/2;
        return mix(a[i],b[i],u*u*(3-2*u))+u*(1-u)*((1-u)*m-u*n);
      };
      const px=curve(1), py=clamp(curve(2),16,154);
      const turn=ss(3.22,3.47,t)*(1-ss(4.85,5.14,t));
      const pitch=wait*(-.56*Math.sin((t-2.86)*5.5));
      if(t>=2.85){
        flyer(hoverX,hoverY,mix(tilt,-.08,wait),flip,1,ss(5.25,fallEnd,t),{look:{turn,pitch},t});
        ball(px,py,b[1]>=a[1]?1:-1);
        return;
      }
      ball(px,py,b[1]>=a[1]?1:-1);
      flyer(mix(hoverX,clamp(x+80*flip,64,W-64),off),mix(hoverY,75+6*Math.sin(t*4),off),mix(mix(tilt,-.08,wait),-.12,off),flip,0,0);
      const rx=mix(hoverX,land,off);
      flyer(rx,ry+(hoverY-y)*up,mix(tilt,-.08,wait)*(1-off)-.82*Math.sin(drop*Math.PI)+.18*off,flip,1,0,{riderOnly:true,rub:shake,t});
      if(t>.54&&t<.93) for(let j=-2;j<=2;j++){
        const u=(t-.54)/.39; disc(rx+j*(9+10*u),155-14*Math.sin(Math.PI*u),3*(1-u),PALE,INK,.7);
      }
      if(shake>.2) at(rx,ry-68+2*Math.sin(t*8),-.13,1,()=>{
        shape('M-4 -4C-5 -12 8 -11 5 -4Q4 -2 0 1L0 3',null,INK,2.3); disc(0,8,1.5,INK,null);
      });
    } else {
      const arrive=ss(0,.7,t), release=ss(burstAt,catchEnd,t), close=arrive*(1-release);
      const charge=ss(.05,burstAt,t), escape=t-burstAt;
      const tremor=charge*charge*(1-ss(0,.12,escape));
      const jitterX=3.6*tremor*Math.sin(t*35), jitterY=3*tremor*Math.sin(t*27);
      const kick=ss(0,.15,escape)*(1-ss(.15,.75,escape));
      const rx=mix(x,bx-39*flip,close)+jitterX-22*flip*kick;
      const ry=mix(y,by+30,close)+jitterY+9*kick;
      flyer(rx,ry,tilt*(1-close)-.34*kick,flip,1,0,{reach:close,t});
      // The ball stays at the click point while the outstretched hand approaches.
      const jump=ss(0,.29,escape)*(1-ss(.29,1.1,escape));
      const lateral=(flip>0?W-bx:bx)>96?flip:-flip;
      const px=bx+jitterX+lateral*85*jump;
      const py=by+jitterY+(by>63?-1:1)*38*Math.sin(Math.PI*ss(0,1.1,escape));
      const power=charge*(1-ss(0,.48,escape));
      shine(px,py,power);
      burst(bx,by,escape);
      ball(px,py,flip);
      disc(px,py,4*power,'#fffade',null);
    }
  }

  // The run at the platform wall: trolley and all, straight through the bricks to the other platform, where a red steam train waits.
  const limb = (pts, w, col) => { const d = 'M' + pts.map(p => p.join(' ')).join('L'); shape(d, null, INK, w + 2.6); shape(d, null, col, w); };
  function runner(x, pace, roll, y, k, turn = 1, scratch = 0) {                               // feet at x, y, pushing the trolley to the right; k is the size
    const f = roll / 13, hop = pace * Math.abs(Math.sin(f)) * 3.5, lean = .1 + .2 * pace;
    at(x, y, 0, 1, () => {
      c.scale(k, k); const hip = [-2, -29 - hop], leg = (q, col) => { const a = pace * .95 * Math.sin(q) + .05, k = pace * (.35 + 1.05 * Math.max(0, Math.cos(q + .5))) + .06, knee = [hip[0] + 15 * Math.sin(a), hip[1] + 15 * Math.cos(a)], foot = [knee[0] + 15 * Math.sin(a - k), Math.min(-1.5, knee[1] + 15 * Math.cos(a - k))]; limb([hip, knee, foot], 5, col); limb([foot, [foot[0] + 5, foot[1] + .6]], 3.2, '#6b4630'); };
      leg(f + Math.PI, '#39424c');
      at(hip[0], hip[1], lean, 1, () => {
        const s = Math.sin(time * 9) * 4 * pace; shape(`M-6 -22C-13 -12 ${-15 - 12 * pace} ${-3 + s} ${-12 - 18 * pace} ${6 + s}L${-7 - 8 * pace} ${8 + s * .5}L7 5C9 -6 9 -18 6 -27Z`, '#4a3326'); shape('M-6 -27C-9 -14 -8 -4 -6 3L7 3C9 -8 9 -20 6 -28Z', INK);
      });
      leg(f, '#4d5966'); const up = [hip[0] + 25 * Math.sin(lean), hip[1] - 25 * Math.cos(lean)];
      trolley(roll, hop * .35, pace); const rub = scratch * 2 * Math.sin(time * 16), hand = [mix(35, up[0] + 15 + rub, scratch), mix(-37, up[1] - 16, scratch)], arm = () => { limb([[up[0] + 1, up[1] + 3], [mix(up[0] + 11, up[0] + 19, scratch), mix(up[1] + 15, up[1] + 1, scratch)], hand], 4.6, '#3a2920'); disc(hand[0] + .5, hand[1], 2.8, PALE, INK, 1.1); };
      if (!scratch) arm(); scarf(up[0], up[1] - 2, time * (1 + pace), 12 + 18 * pace); at(up[0] + 4 + turn, up[1] - 11, .1 * scratch, Math.abs(turn) < .3 ? .3 * (turn < 0 ? -1 : 1) : turn, () => head(0, 0, 1 + 3 * pace)); if (scratch) arm();
      if (scratch > 0) { c.globalAlpha = scratch; at(up[0] + 7, up[1] - 37 - 3 * scratch + Math.sin(time * 3), .12, 1, () => { shape('M-4 -5C-4 -12 6 -12 5 -5C4.500 -1 0 -1 0 4', null, INK, 2.6); disc(0, 9, 1.700, INK, null); }); c.globalAlpha = 1; }
    });
  }
  function trolley(roll, hop, pace) {
    const j = Math.sin(time * 21) * pace * .8; shape('M34 -39L41 -9M31 -40L37 -38', null, INK, 4.2); shape('M34 -39L41 -9', null, '#b9a27a', 1.7); shape('M38 -11L99 -11L99 -7L39 -7Z', '#b9a27a', INK, 1.3);
    for (const w of [49, 89]) { disc(w, -5.5, 5.5, '#5a4a3c', INK, 1.5); for (let i = 0; i < 3; i++) { const a = roll / 5.5 + i * TAU / 3; shape(`M${w} -5.5l${4.4 * Math.cos(a)} ${4.4 * Math.sin(a)}`, null, PALE, 1); } }
    at(0, -hop + j * .4, 0, 1, () => {
      shape('M43 -35L96 -35L96 -11L43 -11Z', '#8a5734', INK, 1.5); shape('M43 -28.500L96 -28.500', null, INK, 1); for (const s of [52, 84]) { shape(`M${s} -35L${s + 4} -35L${s + 4} -11L${s} -11Z`, '#5d3a24', INK, .9); } shape('M67 -31L73 -31L73 -25L67 -25Z', GOLD, INK, 1);
      for (const [a, b] of [[43, -35], [92, -35], [43, -15], [92, -15]]) shape(`M${a} ${b}h4v4h-4Z`, GOLD, INK, .8);
      shape('M45 -48L73 -48L73 -35L45 -35Z', '#3f6672', INK, 1.4); shape('M55 -48C55 -52 63 -52 63 -48M50 -48L50 -35M68 -48L68 -35', null, INK, 1.1);
      at(58, -48, j * .05 - .05 * pace, 1, () => { shape('M-16 1C-8 -4 8 -4 16 1C8 4 -8 4 -16 1Z', '#2f2a3a', INK, 1.2); shape('M-9 0C-6 -9 -4 -17 -8 -25C-2 -23 1 -21 2 -17C4 -10 6 -5 9 0C4 2 -4 2 -9 0Z', '#2f2a3a', INK, 1.2); shape('M-8.300 -3C-3 -.8 3 -.8 8 -3', null, GOLD, 2); });
      at(85, -35, j * .04, 1, () => {                                  // the owl in its cage
        shape('M-10 0L-10 -14C-10 -27 10 -27 10 -14L10 0Z', 'rgba(241,228,198,.6)', INK, 1.4); shape('M-5 -2C-8 -10 -5 -18 0 -18C5 -18 8 -10 5 -2Z', '#fbf6ea', INK, 1.1); disc(-1.500, -13.500, 1.500, GOLD, INK, .7); disc(2.700, -13.500, 1.500, GOLD, INK, .7); shape('M.4 -12L1.600 -10L-.4 -10Z', INK, null); shape('M-3 -7l1.500 1.500M1 -7l1.500 1.500M-1 -4l1.500 1.500', null, INK, .7);
        shape('M-5 0L-5 -22M0 0L0 -24M5 0L5 -22M-10 -9L10 -9', null, INK, .7); shape('M-11 0L11 0', null, GOLD, 2.4); disc(0, -25.500, 2.200, null, GOLD, 1.300);
      });
    });
  }
  function train(x, roll, face, clock, cars = 1) {                     // its back end at x; 262 long, and 134 more for each further carriage
    const red = '#a63a2a', deep = '#7c2a20', wheel = (q, r, col = '#3a3330') => { disc(q, 149 - r, r, col, INK, 1.500); disc(q, 149 - r, r * .3, GOLD, INK, .8); for (let i = 0; i < 4; i++) { const a = roll / r + i * TAU / 4; shape(`M${q} ${149 - r}l${r * .85 * Math.cos(a)} ${r * .85 * Math.sin(a)}`, null, '#b9a27a', .9); } };
    for (let n = 0; n < cars; n++) at(x + n * 134, 0, 0, 1, () => {
      shape('M0 138L124 138L124 82L0 82Z', red); shape('M-3 82C6 74 118 74 127 82Z', '#4a3a34'); shape('M0 118L124 118M0 88L124 88', null, GOLD, 1.300);
      for (const q of [34, 60, 86]) { shape(`M${q} 93h19v19h-19Z`, '#f6dfa0', INK, 1.300); if (n === 0 && q === 60 && face > 0) { c.save(); c.globalAlpha *= face; c.beginPath(); c.rect(q + .7, 93.700, 17.600, 17.600); c.clip(); head(q + 8, 106, 0); c.restore(); } shape(`M${q + 9.500} 93v5`, null, INK, .8); }
      shape('M9 90h16v46h-16Z', deep, INK, 1.300); shape('M12 94h10v15h-10Z', '#f6dfa0', INK, 1); disc(22, 118, 1.300, GOLD, INK, .6); shape('M108 94h10v40h-10Z', deep, INK, 1.100);
      for (const q of [18, 38, 88, 108]) wheel(q, 7); shape('M124 132L134 132', null, INK, 3.500);
    });
    x += (cars - 1) * 134; at(x, 0, 0, 1, () => {
      shape('M134 138L134 90L170 90L170 138Z', deep); shape('M130 90C140 83 166 83 174 90Z', '#4a3a34'); shape('M142 96h19v16h-19Z', '#f6dfa0', INK, 1.300);                // cab
      shape('M170 98L236 98C243 102 243 124 236 128L170 128Z', red); for (const q of [186, 204, 222]) shape(`M${q} 98v30`, null, GOLD, 1.700); disc(238, 113, 12, '#4a3a34', INK, 1.500); disc(239.500, 113, 2, GOLD, INK, .7);   // boiler
      shape('M222 98L224 78L219 72L239 72L234 78L236 98Z', '#3a3330'); shape('M220 75h18', null, GOLD, 1.600); shape('M198 98C198 88 212 88 212 98Z', GOLD, INK, 1.300); shape('M180 98v-7h6v7Z', GOLD, INK, 1.100);
      shape('M134 128L246 128L246 138L134 138Z', '#4a3a34'); shape('M246 130L260 148L238 148Z', deep); disc(250, 126, 3.600, '#f6dfa0', INK, 1.100);
      for (const q of [156, 181, 206]) wheel(q, 11.500, red); wheel(231, 7); const a = roll / 11.500, px = 6.500 * Math.cos(a), py = 6.500 * Math.sin(a); limb([[156 + px, 137.500 + py], [206 + px, 137.500 + py]], 2, '#d9c9a4');
    });
    for (let i = 0; i < 7; i++) { const k = (clock * .42 + i / 7) % 1; c.globalAlpha *= 1; const keep = c.globalAlpha; c.globalAlpha = keep * .8 * Math.sin(Math.PI * Math.min(1, k * 1.050)) ** .6; disc(x + 229 - 50 * k * (1 + Math.min(1.500, roll / 160)) + 4 * Math.sin(i * 2 + time), 68 - 46 * k, 4 + 11 * k, PALE, INK, .9); c.globalAlpha = keep; }
  }
  // The others on the far platform: four people, over and over. [place from wall to train, depth, size, facing, coat, skin, hair, head, hand]
  const CROWD = [[.1, .1, .88, 1, '#6a4a6e', '#f1d9b8', '#a5522a', 'witch', ''], [.36, .75, .94, -1, '#3d4a66', '#9a6440', '#1d130d', 'tall', 'case'], [.56, .45, .66, -1, '#a8742f', '#9a6440', '#1d130d', 'mop', 'owl'], [.84, .3, .68, 1, '#2f4f73', '#e8c39a', '#c08a3a', 'long', 'trunk']];
  function person([, , k, flip, coat, skin, hair, top, hand], x, y, n, wave) {
    const sway = Math.sin(time * 1.7 + n * 2.1);
    at(x, y, 0, flip, () => {
      c.scale(k, k);
      if (hand === 'trunk') { shape('M14 -17h30v17h-30Z', '#8a5734', INK, 1.5); shape('M21 -17v17M37 -17v17', null, INK, 1.2); shape('M26 -12h6v5h-6Z', GOLD, INK, .9); }
      if (hand === 'cat') { shape('M17 0C15 -9 19 -14 23 -13L24 -18L27 -15L31 -18L31 -11C33 -6 32 -2 32 0Z', '#b9763a', INK, 1.3); shape(`M18 -1C10 0 9 -7 ${12 + sway * 2} -11`, null, INK, 2); }
      shape('M-7 -3h6v3h-7ZM2 -3h6l1 3h-7Z', '#3a2a20', INK, 1.1);
      shape(`M-7 -45C-12 -32 ${-14 + sway * .6} -14 ${-13 + sway * .6} -3L13 -3C14 -16 12 -33 7 -45Z`, coat, INK, 1.6); shape('M2 -43C4 -30 4 -16 4 -4M4 -32h2M4 -24h2', null, INK, 1);
      const a = [3, -40], up = wave * (1 + .12 * Math.sin(time * 9 + n)), h = [mix(11, 15 + 3 * Math.sin(time * 9 + n), wave), mix(-21, -60, Math.min(1, up))]; limb([a, [mix(9, 13, wave), mix(-31, -45, wave)], h], 4.2, coat); disc(h[0], h[1] - .5, 2.5, skin, INK, 1);
      if (hand === 'case' && wave < .5) { shape('M5 -18h17v12h-17Z', '#6b4630', INK, 1.3); shape('M10 -18c0 -4 7 -4 7 0', null, INK, 1.3); }
      if (hand === 'owl') { shape('M14 -19C14 -31 28 -31 28 -19L28 -9L14 -9Z', 'rgba(241,228,198,.7)', INK, 1.2); shape('M17 -10C15 -17 18 -22 21 -22C24 -22 27 -17 25 -10Z', '#9b7a55', INK, 1); disc(19.700, -18, 1.100, GOLD, INK, .6); disc(22.700, -18, 1.100, GOLD, INK, .6); }
      at(1, -46, .05 * sway, 1, () => {
        if (top === 'long') shape('M-8 -10C-11 -2 -10 6 -8 9L6 7C4 0 6 -8 5 -12Z', hair, INK, 1.2); disc(0, -6.500, 6.800, skin, INK, 1.4);
        if (top === 'bun') { disc(-7, -11, 3.500, hair, INK, 1); } shape('M-7 -3C-9 -12 -3 -15 2 -14C6 -13.500 8 -10 6.500 -8C2 -8 -2 -9 -3.500 -6C-4 -4 -5 -3 -7 -3Z', hair, INK, 1); if (top === 'mop') shape('M-6 -12l-2 -4l4 2l1 -4l3 3l3 -3l1 4Z', hair, INK, .9);
        if (top === 'tall') shape('M-10 -11L-7 -11L-7.500 -27L7.500 -27L7 -11L10 -11L10 -9L-10 -9Z', '#2c2622', INK, 1.3); if (top === 'bowler') shape('M-10 -10C-8 -11 -7 -11 -6.500 -11C-7 -21 7 -21 6.500 -11L10 -10L10 -8.500L-10 -8.500Z', '#2c2622', INK, 1.3);
        if (top === 'witch') { shape('M-13 -9C-6 -13 6 -13 13 -9C6 -7 -6 -7 -13 -9Z', '#33415a', INK, 1.3); shape('M-7 -11C-5 -18 -4 -26 -9 -32C0 -31 4 -22 7 -11Z', '#33415a', INK, 1.3); }
        disc(3.600, -6.500, .9, INK, null); shape('M2.500 -3l3 -.2', null, INK, .9);
      });
    });
  }
  // A bank of steam drawn as one cloud: every puff's edge first, then every puff. Each is [x, y, r].
  const steam = puffs => { puffs = puffs.filter(p => p[2] > 3.2); c.fillStyle = INK; for (const [x, y, r] of puffs) { c.beginPath(); c.arc(x, y, r + 1.3, 0, TAU); c.fill(); } puffs.forEach(([x, y, r], i) => disc(x, y, r, i % 4 ? PALE : '#eadbb9', null)); puffs.forEach(([x, y, r], i) => { if (i * 7 % 5 || r < 7) return; c.beginPath(); c.arc(x, y, r * .72, 3.5, 5.3); c.strokeStyle = 'rgba(42,28,20,.4)'; c.lineWidth = 1; c.stroke(); }); };

  // Parts that never move are drawn once, on sheets of their own, and then only laid down: [left, top, width, height].
  const sheets = {}, unit = () => S, blank = (w, h) => { const k = inWorker ? new OffscreenCanvas(1, 1) : document.createElement('canvas'); k.width = Math.ceil(w); k.height = Math.ceil(h); return k; };
  function once(name, [x, y, w, h], paint, more = 0) {
    const x0 = Math.floor(x * S), y0 = Math.floor(y * S), key = [W, S, x0, more].join(); let s = sheets[name];
    if (!s || s.key !== key) {
      const k = s?.k; s = sheets[name] = { key, k: k || blank(1, 1) }; s.k.width = Math.ceil(w * S) + 1; s.k.height = Math.ceil(h * S) + 1;
      const keep = c; c = s.k.getContext('2d'); c.setTransform(S, 0, 0, S, -x0, -y0); c.lineCap = c.lineJoin = 'round'; paint(); c = keep;
    }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(s.k, x0, y0); c.restore();
  }
  // Only the wall control can start a crossing. Keep ambient time separate
  // from the journey so resizing or leaving the tab cannot open the gate.
  let crossing=null;
  function platform() {
    const wall = Math.round(Math.min(400, Math.max(165, W * .39))), L = wall - 21, R = wall + 21, v = 135, K = .7, cars = Math.min(9, Math.max(1, Math.ceil(((W - R - 340) / K - 262) / 134) + 1)), long = (262 + 134 * (cars - 1)) * K, back0 = W - long - 14, pull = 23 * Math.max(1, long / 420);
    // S is the waiting spot. T0 marks the start of the run.
    const S = Math.max(14, L - 132), stroll = W > 900 ? 92 : 72, Ta = (S + 150) / stroll, T0 = Ta + 4.3, stop = R + 34, cruise = (stop - S - 60) / v + .2, T1 = T0 + cruise + 120 / v, door = Math.max(stop, back0 - 22), walk = (door - stop) / (W > 900 ? 62 : 46);
    const look = 2.6, T2 = T1 + look, T3 = T2 + walk, off = Math.sqrt((long + 110) / pull), T4 = T3 + 2.9, T = T4 + off + 2.4, elapsed = crossing===null ? 0 : time-crossing;
    if(crossing!==null && elapsed>=T-T0+.35){
      crossing=null; time=0;
      report('ready');
    }
    const t = crossing===null ? Ta + (time+2.72)%4.25 : T0 + elapsed - .35, q = Math.min(Math.max(0, t - T0), T1 - T0);
    const ran = q < .4 ? v * q * q / .8 : q < cruise ? v * (q - .2) : stop - S - 60 + 60 * (1 - (1 - (q - cruise) / (120 / v)) ** 2), on = walk ? ss(T2, T3, t) : 0, came = t < Ta ? t * stroll : S + 150, roll = came + ran + on * (door - stop), x = roll - 150;
    const pace = Math.max(.5 * (1 - ss(Ta - .25, Ta, t)), ss(T0, T0 + .25, t) * (1 - ss(T0 + cruise - .1, T1, t)), walk ? .5 * ss(T2, T2 + .4, t) * (1 - ss(T3 - .5, T3, t)) : 0), tc = T0 + (R - 120 - S) / v + .2;      // the steam starts to lift as the trolley comes through
    const u = crossing===null ? t-Ta : 4.2, side = (a, b) => ss(a, a + .22, u) - ss(b, b + .22, u), turn = 1 - 2 * (side(.95, 1.75) + side(2.4, 3.5)), scratch = side(2.5, 3.45) < .02 ? 0 : side(2.5, 3.45);                              // right, left, right, left again with a scratch of the head
    const aboard = t > T3 + 1.5, go = Math.max(0, t - T4), gone = pull * go * go, again = ss(T - 1.5, T - .5, t);      // the steam starts to lift as the trolley comes through
    once('back', [0, 0, W, 170], () => {
    shape(`M0 24H${W}M0 29H${W}`, null, 'rgba(42,28,20,.4)', 1); for (let i = 0; i < W / 22; i++) shape(`M${i * 22} 29l11 -5l11 5`, null, 'rgba(42,28,20,.3)', .8);
    for (let p = L - 78; p > -10; p -= 132) { shape(`M${p} 140V44M${p - 15} 29C${p - 12} 38 ${p - 4} 40 ${p} 48C${p + 4} 40 ${p + 12} 38 ${p + 15} 29`, null, 'rgba(42,28,20,.5)', 2.2); }
    { const p = L - 40; if (p > 24) { shape(`M${p} 24v9`, null, INK, 1.5); disc(p, 45, 12, PALE, INK, 1.8); shape(`M${p} 45l0 -8M${p} 45l-6.500 -2`, null, INK, 1.6); disc(p, 45, 1.3, INK, null); for (let i = 0; i < 12; i++) shape(`M${p + 9 * Math.cos(i * TAU / 12)} ${45 + 9 * Math.sin(i * TAU / 12)}l${1.8 * Math.cos(i * TAU / 12)} ${1.8 * Math.sin(i * TAU / 12)}`, null, INK, .8); } }
    const g = c.createLinearGradient(R, 0, W, 0); g.addColorStop(0, 'rgba(236,170,80,.32)'); g.addColorStop(1, 'rgba(236,170,80,.06)'); c.fillStyle = g; c.fillRect(R, 29, W - R, 121);
    });
    c.save(); c.beginPath(); c.rect(R - 4, 0, W, 170); c.clip();
    const d = again > 0 ? 0 : gone; c.globalAlpha = again > 0 ? ss(.75, 1, again) : 1;                                              // the train, further off and so smaller
    if (c.globalAlpha > 0 && d < long + 200) at(0, 133 - 149 * K, 0, 1, () => { c.scale(K, K); train((back0 + d) / K, d / K, aboard && !again ? ss(T3 + 1.7, T3 + 2.2, t) : 0, time, cars); }); c.globalAlpha = 1; c.restore();
    once('floor', [0, 130, W, 31], () => {
    shape(`M0 132H${W}V150H0Z`, '#e3cb9f', null); shape(`M0 132H${W}`, null, INK, 1.2); shape(`M0 150H${W}V158H0Z`, '#d2b78a', INK, 1.4); for (let i = 0; i < W / 26; i++) shape(`M${i * 26 + 9} 150v8M${i * 26 + 16} 132l-7 18`, null, 'rgba(42,28,20,.3)', .8);
    });
    const span = Math.max(back0 + 120, W - 70) - R - 40, sets = Math.max(1, Math.round(span / 250)), some = Array.from({ length: sets }, (_, s) => CROWD.map(p => [(p[0] + s) / sets, ...p.slice(1)])).flat(), farewell = ss(T4 - .5, T4 + .3, t) * (1 - ss(T - 2.2, T - 1.7, t)), hello = ss(T1 + .5, T1 + .9, t) * (1 - ss(T1 + 2, T1 + 2.4, t));
    const hide = i => 1 - ss(0, 1, (t - tc - .25 - (W > 900 ? 2.3 : 1.5) * i) / 1.1) + ss(0, 1, (t - T + 1.9 - .5 * (1 - i)) / .9), feet = 149, size = mix(1, .86, on), heroY = mix(feet, 143, on);
    const stamp = (p, n, x, y) => {                                     // each of the four is drawn once, standing, and the one who waves twice; then only stamped
      const up = p[7] === 'witch' && Math.max(farewell, hello) > .5 ? 1 + Math.floor(time * 5 + n) % 2 : 0, name = `who${n % 4}${up}`, w = 46, h = 84, u = unit(); let s = sheets[name];
      if (s?.key !== u) { s = sheets[name] = { key: u, k: blank(2 * w * u, h * u) }; const keep = [c, time]; c = s.k.getContext('2d'); c.setTransform(u, 0, 0, u, w * u, (h - 4) * u); c.lineCap = c.lineJoin = 'round'; time = up === 2 ? .17 : .52; person(p, 0, 0, 0, up ? 1 : 0); [c, time] = keep; }
      c.save(); c.translate(x, y); if (Math.floor(n / 4) % 2) c.scale(-1, 1); c.drawImage(s.k, -w, 4 - h, 2 * w, h); c.restore();
    };
    const queue = some.map((p, n) => [135 + 11 * p[1], () => stamp(p, n, R + 40 + p[0] * span, 135 + 11 * p[1])]);
    const touch = ss(L - 104, L - 90, x) * (1 - ss(R + 6, R + 34, x)), seen = t > tc + .2 && t < T - .4; if (!aboard) queue.push([heroY, () => { runner(x, pace, roll, heroY, size, turn, scratch); if (pace > .6) for (let i = 0; i < 3; i++) shape(`M${x - 26 - i * 7} ${104 + i * 14}h${-18 - 7 * Math.sin(time * 7 + i)}`, null, 'rgba(42,28,20,.4)', 1.2); }]);
    const bank = [], N = Math.round((W - R) / (W > 900 ? 10 : 7)); for (let i = 0; i < N; i++) { const a = (i + .5) / N; for (let j = 0; j < 3; j++) { const h = hash(i * 3 + j), k = Math.min(1, hide(a * .8 + .3 * hash(i * 5 + j * 11))), up = 1 - k; if (k <= 0) continue; bank.push([R - 2 + a * (W - R - 52) + 7 * (h - .5) + 3 * Math.sin(time * .9 + i + j) + 22 * up, 138 - j * (23 + 5 * Math.sin(i * .55) + 4 * Math.sin(i * .21 + 1) + 7 * a) - 10 * hash(i + j * 9) - 34 * up + 2 * Math.sin(time * 1.3 + i * 2 + j), (14.5 + 8 * h * h) * (k ** .6) * (j === 2 ? .85 : 1)]); } }
    if (seen || !bank.length) { c.save(); c.beginPath(); c.rect(0, 0, W, 170); c.clip(); queue.sort((a, b) => a[0] - b[0]).forEach(q => q[1]()); c.restore(); } else if (!aboard) queue[queue.length - 1][1]();
    c.save(); c.beginPath(); c.rect(R - 3, 0, W, 170); c.clip(); if (bank.length === 3 * N && t < tc) once('steam', [R - 3, 0, W - R + 3, 170], () => steam(bank), Math.floor(time * 10)); else steam(bank); c.restore();      // while it only hangs there, ten drawings a second are enough
    if (touch > 0 && x > L - 118 && !aboard) { c.save(); c.beginPath(); c.rect(R - 3, 0, W, 170); c.clip(); runner(x, pace, roll, heroY, size, turn, scratch); c.restore(); }              // he comes out in front of the steam
    // the wall, its bricks rippling while someone is inside it
    if (touch > 0) for (const [e, s] of [[L, -1], [R, 1]]) { const k = c.createRadialGradient(e, 112, 0, e, 112, 46); k.addColorStop(0, `rgba(255,226,140,${.9 * touch})`); k.addColorStop(1, 'rgba(255,190,80,0)'); c.fillStyle = k; c.beginPath(); c.ellipse(e, 112, 30, 46, 0, 0, TAU); c.fill(); for (let i = 0; i < 3; i++) { const u = (time * 1.5 + i / 3) % 1; c.globalAlpha = touch * (1 - u); c.beginPath(); c.ellipse(e, 112, 5 + 17 * u, 12 + 32 * u, 0, s < 0 ? Math.PI / 2 : -Math.PI / 2, s < 0 ? Math.PI * 1.5 : Math.PI / 2); c.lineWidth = 1.5; c.strokeStyle = '#b8701a'; c.stroke(); c.globalAlpha = 1; } }
    const bricks = () => {
    const wave = y => touch * 3.2 * Math.sin(y * .16 - time * 13) * Math.exp(-(((y - 112) / 34) ** 2)), edge = (e, a, b) => { let d = ''; for (let i = 0; i <= 22; i++) { const y = mix(a, b, i / 22); d += `L${(e + wave(y)).toFixed(1)} ${y.toFixed(1)}`; } return d; }, face = 'M' + edge(L, 32, 156).slice(1) + edge(R, 156, 32) + 'Z';
    shape(face, '#b36a4b', INK, 2); c.save(); c.clip(new Path2D(face));
    for (let r = 0; r < 16; r++) { const y = 32 + r * 7.8, w = wave(y + 4); for (let k = -1; k < 4; k++) { const a = L + k * 14 + (r % 2 ? 7 : 0) + w; shape(`M${a} ${y}h14v7.8h-14Z`, ['#b36a4b', '#a65d40', '#bf7a58', '#9c563c'][Math.floor(hash(r * 7 + k) * 4)], 'rgba(60,30,18,.75)', .9); } } c.fillStyle = 'rgba(42,28,20,.2)'; c.fillRect(R - 9, 30, 14, 130); c.restore();
    shape(`M${L - 5} 25h52v8h-52Z`, '#cdb389', INK, 1.6); shape(`M${L - 4} 151h50v7h-50Z`, '#cdb389', INK, 1.5);
    // the platform's number, on a small enamel sign
    disc(wall, 60, 18.5, '#f9efd6', INK, 1.8); disc(wall, 60, 15.6, null, '#8f2a1a', 1.3); c.fillStyle = '#20130b'; c.textAlign = 'center'; c.font = '700 27px "Times New Roman", Times, serif';
    c.fillText('9', wall - 5.5, 69); c.font = '700 12.5px "Times New Roman", Times, serif'; c.fillText('3', wall + 7, 58.5); c.fillText('4', wall + 7, 71); shape(`M${wall + 3} 60.400h8`, null, '#20130b', 1.3); c.textAlign = 'start';
    };
    if (touch > 0) bricks(); else once('wall', [L - 9, 20, 62, 142], bricks);
    // one more puff as he climbs in
    const puff = ss(T3 + .5, T3 + 1.3, t) * (1 - ss(T3 + 1.7, T3 + 2.7, t)); if (puff > 0) { const P = []; for (let i = 0; i < 22; i++) { const a = hash(i + 2); P.push([door - 22 + a * 112 + 4 * Math.sin(time * 1.5 + i), 142 - hash(i + 31) * 66 - 18 * ss(T3 + 1.3, T3 + 2.7, t), (9 + 11 * hash(i + 60)) * ss(a * .35, .65 + a * .35, puff)]); } steam(P); }
  }

  const draw = () => { if (!W) return; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, canvas.width, canvas.height); c.setTransform(S, 0, 0, S, 0, 0); c.globalAlpha = 1; c.lineCap = c.lineJoin = 'round'; ({ duel, broom, platform })[kind](); };
  const still = { duel: 5, broom: 2.4, platform: 0 }[kind]; time = calm ? still : kind === 'broom' ? 2 : 0;     // on Research he is already in sight when the page opens
  let seen = false, last = 0, running = false, beat = 0;
  const tick = t => {                                                  // 15 fps for the illustrated footer
    if (!seen && !action && !fight.once) { running = false; return; } const now = Math.floor((performance.timeOrigin + t) / 66.67); if (now === beat) { again(tick); return; }
    beat = now;
    const dt=Math.min(.12,Math.max(0,t-last)/1000); last=t;
    if(action){
      action.t+=dt;
      if(action.t >= (action.type==='fall'?fallEnd:catchEnd)) action=null;
    } else time+=dt;
    draw();
    if(running)again(tick);
  };
  function wake(){
    if(!running){running=true;last=performance.now();again(tick)}
  }
  return {
    guide(){
      if(kind==='platform' && crossing===null)crossing=time;
    },
    gesture(type){
      if(kind!=='broom')return;
      if(action)return;
      action={type,t:0};
      report(null);
      wake();
    },
    size(w, h, d) { if (!w || !h || (S === h * d / HIGH && W === w * d / S)) return; canvas.width = w * d; canvas.height = h * d; S = h * d / HIGH; W = w * d / S; draw(); },
    see(v) { seen = v; fight.once=false; if(!v && action){action=null;draw()} if (seen) calm = false; if (seen && !running) { running = true; last = performance.now(); again(tick); } },
    mouse(p) { fight.mouse = p; }, poke, at(t) { time = t; draw(); },
  };
}

if (inWorker) {
  let show;
  onmessage = ({ data: m }) => {
    if (m.canvas) {
      show = play(m.canvas, m.kind, m.calm, points => postMessage({points}));
      if (m.kind === 'duel' && globalThis.FontFace) { const f = new FontFace('Garamond', `url(${m.base}fonts/cormorant-garamond-latin-700-normal.woff2?v=a89a36da)`, { weight: '700' }); f.load().then(() => self.fonts.add(f)).catch(() => {}); }   // for the one word he says
    }
    if (m.w) show.size(m.w, m.h, m.d); for (const k of ['see', 'mouse', 'poke', 'at', 'gesture', 'guide']) if (k in m) show[k](m[k]);
  };
} else {
  const calm = siteMotion.paused(), src = document.currentScript.src, base = src ? new URL('.', src).href : '';
  for (let canvas of document.querySelectorAll('canvas.tale')) {
    const kind = canvas.dataset.tale, gate = kind==='platform' && canvas.parentElement.querySelector('.gate');
    const box = () => ({ w: canvas.clientWidth, h: canvas.clientHeight, d: Math.min(2, devicePixelRatio || 1) }); let tell, inView = false;
    const playing = () => inView && siteMotion.active() &&
      (kind !== 'platform' || !document.querySelector('.sheet .sec[open]'));
    const sync = () => {
      if(!gate)return tell?.({ see:playing() });
      gate.disabled=!inView || document.hidden || !!document.querySelector('.sheet .sec[open]');
      if(!siteMotion.paused())delete gate.dataset.once;
      if(gate.dataset.busy)gate.setAttribute('aria-disabled','true');
      tell?.({see:!gate.disabled && (siteMotion.active() || !!gate.dataset.once)});
    };
    const sized = new ResizeObserver(() => {placeGate();tell(box())}), shown = new IntersectionObserver(([v]) => { inView = v.isIntersecting; sync(); });
    const placeGate = () => {
      if(!gate||!canvas.clientHeight)return;
      const scale=canvas.clientHeight/HIGH;
      const wall=Math.round(Math.min(400,Math.max(165,canvas.clientWidth/scale*.39)));
      gate.style.left=wall*scale+'px';
      gate.style.width=Math.max(44,scale*46)+'px';
    };
    const watch = () => { placeGate(); sized.disconnect(); shown.disconnect(); sized.observe(canvas); shown.observe(canvas); canvas.at = t => tell({ at: t }); };      // at: for checking a single moment
    let targets=null;
    const receive = p => {
      if(kind==='broom')targets=p;
      if(gate && p==='ready'){
        delete gate.dataset.busy; delete gate.dataset.once; sync();
        gate.removeAttribute('aria-disabled');
      }
    };
    const here = () => { const show = play(canvas, kind, calm, receive); tell = m => { if (m.w) show.size(m.w, m.h, m.d); for (const k of ['see', 'mouse', 'poke', 'at', 'gesture', 'guide']) if (k in m) show[k](m[k]); }; tell(box()); watch(); };
    try {
      const worker = new Worker(document.currentScript.src), off = canvas.transferControlToOffscreen();
      if(kind==='broom'||gate)worker.onmessage=e=>receive(e.data.points);
      worker.onerror = () => { worker.terminate(); const fresh = canvas.cloneNode(); canvas.replaceWith(fresh); canvas = fresh; here(); };
      worker.postMessage({ canvas: off, kind, calm, base, ...box() }, [off]); tell = m => worker.postMessage(m); canvas.inWorker = true; watch();
    } catch { here(); }
    siteMotion.on(sync);
    if (kind === 'platform') document.addEventListener('toggle', sync, true);
    if(gate)gate.onclick=()=>{
      if(gate.disabled || gate.dataset.busy)return;
      gate.dataset.busy='1';
      // A tap in still mode plays just the requested journey.
      if(siteMotion.paused())gate.dataset.once='1';
      tell({guide:true});
      sync();
    };
    if(kind==='broom'){
      let hit=null;
      // Leave the canvas transparent to links and scrolling. Test only the two drawings.
      addEventListener('pointerdown',e=>{
        hit=null;
        if(!targets||!e.isPrimary||e.button!==0||e.target.closest('a,button,input,textarea,select'))return;
        const r=canvas.getBoundingClientRect(), scale=HIGH/r.height;
        const [,x,y,bx,by]=targets, px=(e.clientX-r.left)*scale,py=(e.clientY-r.top)*scale;
        const pad=e.pointerType==='touch'?21*scale:0;
        const near=(a,b,w,h)=>Math.hypot((px-a)/Math.max(w,pad),(py-b)/Math.max(h,pad))<=1;
        const type=near(bx,by,26,20)?'catch':near(x,y,32,38)?'fall':null;
        if(!type)return;
        hit=[e.clientX,e.clientY];
        tell({gesture:type});
      },{passive:true,capture:true});
      addEventListener('click',e=>{
        if(hit&&e.detail&&Math.hypot(e.clientX-hit[0],e.clientY-hit[1])<16){
          e.preventDefault();e.stopPropagation();
        }
        hit=null;
      },true);
    }
    if (kind !== 'duel') continue;
    const spot = e => { const r = canvas.getBoundingClientRect(), k = HIGH / r.height; return [(e.clientX - r.left) * k, (e.clientY - r.top) * k]; };
    for (const n of ['pointermove', 'pointerdown']) addEventListener(n, e => playing() && tell({ mouse: spot(e) }), { passive: true });
    document.addEventListener('mouseleave', () => tell({ mouse: null }));
    addEventListener('click', e => { if (inView && !e.target.closest('a,button')) tell({ poke: spot(e) }); });
  }
}
}
