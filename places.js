// A dot on the CV page's globe for each item with data-at="latitude,longitude". It shines while the mouse is on that item.
// The globe's size and place must match size() in weather.js, and see() there: a globe seen from above 60 E, 5 N.
{
const RAD = Math.PI / 180, items = [...document.querySelectorAll('[data-at]')].map(el => {
  const dot = document.createElement('i'); dot.className = 'spot'; dot.style.setProperty('--dot', el.dataset.dot); dot.setAttribute('aria-hidden', 'true'); document.getElementById('weather').after(dot);
  const on = v => () => dot.classList.toggle('lit', v); el.addEventListener('pointerenter', on(true)); el.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') on(false)(); });
  addEventListener('pointerdown', e => { if (!el.contains(e.target)) on(false)(); });                            // on a touch screen it stays lit until a tap elsewhere
  return { dot, at: el.dataset.at.split(',').map(Number) };
});
function place() {
  const W = innerWidth === document.documentElement.clientWidth ? innerWidth : document.documentElement.clientWidth, H = document.getElementById('weather').clientHeight, beside = W >= 640;
  const R = (beside ? Math.min(H * .36, W * .31) : Math.min(W * .48, H * .4)) / 408 * 400, X = W * (beside ? .66 : .5), Y = H * (beside ? .445 : .52);
  for (const { dot, at: [lat, lon] } of items) { const a = (lon - 60) * RAD, p = lat * RAD, t = 5 * RAD; dot.style.left = X + R * Math.cos(p) * Math.sin(a) + 'px'; dot.style.top = Y - R * (Math.cos(t) * Math.sin(p) - Math.sin(t) * Math.cos(p) * Math.cos(a)) + 'px'; }
}
place(); new ResizeObserver(place).observe(document.getElementById('weather'));
}
