// CSS controls the theme even without storage. SVG animates without JS.
(() => {
  const toggle = document.getElementById('theme');
  const meta = document.querySelector('meta[name="theme-color"]');
  const key = 'tealun.theme';
  try { toggle.checked = localStorage.getItem(key) === 'light'; } catch {}
  function reflect() {
    if (meta) meta.content = toggle.checked ? '#faf8f5' : '#171615';
    document.documentElement.style.colorScheme = toggle.checked ? 'light' : 'dark';
  }
  reflect();
  toggle.addEventListener('change', () => {
    reflect();
    try { localStorage.setItem(key, toggle.checked ? 'light' : 'dark'); } catch {}
  });
  const graph = document.getElementById('creative-flow');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = true;
  function sync() {
    if (reduce.matches || document.hidden || !visible) graph.pauseAnimations?.();
    else graph.unpauseAnimations?.();
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }, {rootMargin:'90px'}).observe(graph);
  }
  document.addEventListener('visibilitychange', sync);
  reduce.addEventListener?.('change', sync);
  sync();
})();
