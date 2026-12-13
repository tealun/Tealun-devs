// Pause both CSS and native SVG motion when a story is offscreen or motion is reduced.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const demos = [...document.querySelectorAll('.project-demo')];
  const visible = new Set();
  const sync = (demo) => {
    const paused = reduce.matches || document.hidden || !visible.has(demo);
    demo.dataset.demoState = paused ? 'paused' : 'running';
    const svg = demo.querySelector('svg');
    if (paused) svg?.pauseAnimations?.();
    else svg?.unpauseAnimations?.();
  };
  const syncAll = () => demos.forEach(sync);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(({ target, isIntersecting }) => {
        if (isIntersecting) visible.add(target);
        else visible.delete(target);
        sync(target);
      });
    }, { rootMargin: '80px' });
    demos.forEach(demo => observer.observe(demo));
  } else demos.forEach(demo => visible.add(demo));
  document.addEventListener('visibilitychange', syncAll);
  reduce.addEventListener?.('change', syncAll);
  syncAll();
})();
