// Ambient canvas: decorative only, no pointer capture, tracking or network calls.
(() => {
  const canvas = document.getElementById('ambient');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const precise = window.matchMedia('(pointer: fine)');
  let width = 1, height = 1, scale = 1, frame = 0, last = 0, particles = [];
  let x = 0, y = 0, tx = 0, ty = 0, strength = 0, targetStrength = 0;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  function resize() {
    scale = Math.min(window.devicePixelRatio || 1, 1.5);
    width = Math.max(1, window.innerWidth);
    height = Math.max(1, window.innerHeight);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    x = tx = width * .73; y = ty = height * .26;
    const num = width < 640 ? 22 : 48;
    // Deterministic distribution avoids distracting, uneven clusters across resizes.
    particles = Array.from({length: num}, (_, i) => ({
      x: ((i * .61803398875 + .07) % 1) * width,
      y: ((i * .41421356237 + .22) % 1) * height,
      phase: i * 1.618, size: i % 7 === 0 ? 1.3 : .7
    }));
    paint(0);
  }
  function glow(cx, cy, radius, color, alpha) {
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    g.addColorStop(0, `rgba(${color},${alpha})`);
    g.addColorStop(.55, `rgba(${color},${alpha * .26})`);
    g.addColorStop(1, `rgba(${color},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
  }
  function paint(time) {
    ctx.clearRect(0, 0, width, height);
    const r = Math.max(180, Math.min(width * .45, 550));
    glow(width * .78, height * .2, r, '93,143,188', .11);
    if (strength > .005) glow(x, y, r, '94,208,185', strength * .14);
    for (const p of particles) {
      const px = p.x + Math.sin(time * .00013 + p.phase) * 14;
      const py = p.y + Math.cos(time * .0001 + p.phase) * 10;
      const near = Math.max(0, 1 - Math.hypot(px - x, py - y) / 145) * strength;
      ctx.beginPath();
      ctx.arc(px, py, p.size + near * 1.4, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(190,221,233,${.095 + near * .42})`;
      ctx.fill();
      if (near > .25) {
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x, y);
        ctx.strokeStyle = `rgba(150,236,213,${(near - .25) * .14})`;
        ctx.lineWidth = .6; ctx.stroke();
      }
    }
  }
  function tick(time) {
    frame = 0;
    if (document.hidden || reduced.matches) return;
    if (time - last >= 30) {
      x += (tx - x) * .12; y += (ty - y) * .12;
      strength += (targetStrength - strength) * .08;
      paint(time); last = time;
    }
    frame = requestAnimationFrame(tick);
  }
  function refresh() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    if (reduced.matches || document.hidden) { strength = targetStrength = 0; paint(0); }
    else frame = requestAnimationFrame(tick);
  }
  window.addEventListener('pointermove', e => {
    if (reduced.matches || !precise.matches || e.pointerType === 'touch') return;
    tx = clamp(e.clientX,0,width); ty = clamp(e.clientY,0,height); targetStrength = 1;
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { targetStrength = 0; });
  window.addEventListener('blur', () => { targetStrength = 0; });
  window.addEventListener('resize', resize, { passive: true });
  document.addEventListener('visibilitychange', refresh);
  reduced.addEventListener?.('change', refresh);
  resize();
  refresh();
})();
