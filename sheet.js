// The CV sheet. A section opens while the mouse is on it and closes when the mouse moves off. A click keeps it open, and another click lets it go.
// When a section above closes, the rest would slide up under the mouse and open the wrong one. So the open section only slides up as far as the mouse stays inside it.
{
const sheet = document.querySelector('.sheet'), gap = sheet.querySelector('.sec'), all = [...sheet.querySelectorAll('details')], kept = new Set();
let over = [], shut = null, timer, slack = 0, run = 0, hold = null, mouse = 0;
addEventListener('pointermove', e => { mouse = e.clientY; }, { passive: true });
const rest = () => document.documentElement.classList.toggle('rest', scrollY < 1); rest(); addEventListener('scroll', rest, { passive: true });      // see .rest in style.css
document.documentElement.style.overflowAnchor = 'none';
const chain = el => { const out = []; for (let d = el?.closest?.('details'); d && sheet.contains(d); d = d.parentElement.closest('details')) out.push(d); return out; };
function show() { for (const d of all) { const want = kept.has(d) || over.includes(d) && d !== shut; if (d.open !== want) d.open = want; d.classList.toggle('kept', kept.has(d)); } }
function steady(head) {                                                  // keep this heading where it is on the screen while the rest folds
  hold = { head, top: head.getBoundingClientRect().top, y: scrollY, end: performance.now() + 800 };
  gap.style.transition = 'none'; const me = ++run;
  const step = () => {
    if (me !== run) return;
    hold.top -= scrollY - hold.y;                                        // the reader's own scrolling still counts
    let off = head.getBoundingClientRect().top - hold.top;
    if (off > .5 && slack > 0) { const use = Math.min(off, slack); slack -= use; off -= use; gap.style.marginTop = slack + 'px'; }
    if (Math.abs(off) > .5) { const was = scrollY; scrollBy({ top: off, behavior: 'instant' }); off -= scrollY - was; if (off < -.5) { slack -= off; gap.style.marginTop = slack + 'px'; } }
    const room = head.parentElement.getBoundingClientRect().bottom - 14 - mouse, back = Math.min(slack, room, slack * .22 + 1);
    if (back > 0) { slack -= back; hold.top -= back; gap.style.marginTop = slack + 'px'; }
    hold.y = scrollY; if (performance.now() < hold.end) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function go(next) {
  if (next.length === over.length && next.every((d, i) => d === over[i])) return;
  over = next; if (shut && !next.includes(shut)) shut = null;
  if (next.length) { sheet.style.minHeight = sheet.offsetHeight + 'px'; steady(next[0].querySelector('summary')); }
  else { run++; slack = 0; gap.style.transition = 'margin .3s ease'; gap.style.marginTop = sheet.style.minHeight = ''; }
  show();
}
const aim = (el, wait) => { clearTimeout(timer); timer = setTimeout(() => go(chain(el)), wait); };
sheet.addEventListener('pointerover', e => { if (e.pointerType !== 'touch') { const c = chain(e.target); aim(e.target, c.length ? 90 : 260); } });
sheet.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') aim(null, 260); });
sheet.addEventListener('click', e => {
  const s = e.target.closest('summary');
  if (!s) { if (!e.target.closest('a') && getSelection().isCollapsed) { for (const k of chain(e.target)) kept.add(k); show(); } return; }   // a click on the text keeps it open too
  e.preventDefault();
  const d = s.parentElement; if (kept.delete(d)) { shut = d; for (const k of d.querySelectorAll('details')) kept.delete(k); } else { shut = null; for (const k of chain(d)) kept.add(k); }
  show();
});
}
