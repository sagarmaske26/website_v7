// The illustrated pages share one preference. A visitor can override the default.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 640px)');
  const button = document.querySelector('#motion');
  const listeners = new Set();
  const key = 'sagar-portfolio-motion';
  function read() {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  let choice = read(), rested = false;
  const paused = () => rested || (choice ? choice === 'still' :
    reduce.matches || compact.matches || navigator.connection?.saveData === true);
  const active = () => !paused() && !document.hidden;
  function update() {
    const stop = paused(), label = stop ? 'Play animations' : 'Pause animations';
    document.documentElement.classList.toggle('paused', stop);
    button.setAttribute('aria-label', label);
    button.title = label;
    button.querySelector('span').textContent = stop ? 'Play' : 'Pause';
    for (const fn of listeners) fn(active());
  }
  function on(fn) {
    listeners.add(fn);
    fn(active());
  }
  button.hidden = false;
  button.onclick = () => {
    choice = paused() ? 'play' : 'still';
    rested = false;
    try { localStorage.setItem(key, choice); } catch {}
    update();
  };
  addEventListener('storage', e => {
    if (e.key === key) { choice = read(); rested = false; update(); }
  });
  addEventListener('pageshow', () => { choice = read() || choice; update(); });
  document.addEventListener('visibilitychange', update);
  for (const mq of [compact, reduce]) mq.addEventListener('change', update);
  window.siteMotion = {
    active, on, paused,
    // Rest after the automatic preview. Explicit playback can loop.
    finishPreview() { if (!choice) { rested = true; update(); } }
  };
  update();

  const map = document.querySelector('img[data-animation]');
  if (map) {
    const still = map.getAttribute('src');
    const sync = moving => {
      const next = moving ? map.dataset.animation : still;
      if (next !== map.getAttribute('src')) map.src = next;
    };
    on(sync);
  }
})();
