// Check only a small marker after load. Keep the current document if offline.
(() => {
  const release = document.currentScript.dataset.release;
  async function check() {
    try {
      const r = await fetch('release.txt', { cache: 'no-cache' });
      if (!r.ok) return;
      const latest = (await r.text()).trim();
      if (!/^\d{8,14}$/.test(latest) || latest <= release) return;
      const key = 'portfolio-update:' + location.pathname;
      if (sessionStorage.getItem(key) === latest) return;
      sessionStorage.setItem(key, latest);
      location.reload();
    } catch {}
  }
  addEventListener('pageshow', () => setTimeout(check, 1200));
})();
