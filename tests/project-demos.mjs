import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { renderProjectDemo, demoKinds } from '../scripts/project-demos.mjs';

export function checkProjectDemos() {
  const site = JSON.parse(readFileSync('content/site.json', 'utf8'));
  const zh = readFileSync('dist/index.html', 'utf8');
  const en = readFileSync('dist/en/index.html', 'utf8');
  const css = readFileSync('dist/styles.css', 'utf8');
  const controller = readFileSync('dist/project-demos.js', 'utf8');
  const seen = new Set();
  for (const w of site.works) {
    assert(demoKinds.includes(w.demo.kind), `Unknown demo for ${w.name}`);
    assert(!seen.has(w.demo.kind), `Duplicate accessible demo ID: ${w.demo.kind}`);
    seen.add(w.demo.kind);
    for (const [locale, page] of [['zh', zh], ['en', en]]) {
      const svg = renderProjectDemo(w, locale);
      assert(page.includes(svg), `Missing ${locale} demo for ${w.name}`);
      assert(svg.includes('role="img"') && svg.includes('<desc'), 'Diagram must have a readable description');
      assert(svg.includes('<animateMotion'), `${w.name} has no guided flow`);
      assert(!svg.includes('undefined') && !svg.includes('NaN'), `Incomplete demo: ${w.name}`);
      for (const label of w.demo[locale].labels) assert(svg.includes(label.replace(/&/g, '&amp;')), `Missing label ${label}`);
    }
  }
  assert.equal((zh.match(/class="project-art project-demo /g) || []).length, site.works.length);
  assert.equal((en.match(/class="project-art project-demo /g) || []).length, site.works.length);
  assert.equal((renderProjectDemo(site.works[0]).match(/class="demo-day"/g) || []).length, 7);
  for (const label of ['Calendar', 'Tasks', 'Notes', 'Schedule']) assert(renderProjectDemo(site.works[1], 'en').includes(`>${label}</text>`));
  assert(zh.includes('/project-demos.js?v='));
  assert(css.includes('.project-demo[data-demo-state="paused"]'));
  assert(css.includes('.project-process .demo-packet{display:none}'));
  assert(css.includes('@media(max-width:600px)'));
  assert.throws(() => renderProjectDemo({ name: 'Unconfigured' }), /Missing project demo/);
  const incomplete = structuredClone(site.works[0]);
  incomplete.demo.en.labels.pop();
  assert.throws(() => renderProjectDemo(incomplete, 'en'), /Missing en demo copy/);
  assert(!/[\u3400-\u9fff]/.test(renderProjectDemo(site.works[0], 'en')), 'English demo is localized without runtime scripts');
  assert.throws(() => renderProjectDemo({ name: 'Unknown', demo: { kind: 'unknown' } }), /Missing project demo/);
  const unsafe = structuredClone(site.works[0]);
  unsafe.demo.zh.labels[0] = '<script>alert("x")</script>';
  unsafe.demo.zh.summary = '" onload="alert(1)';
  assert(!renderProjectDemo(unsafe).includes('<script>'));
  assert(renderProjectDemo(unsafe).includes('&lt;script&gt;'));

  const measurement = renderProjectDemo(site.works.find(w => w.demo.kind === 'measure'));
  for (const part of ['demo-caliper-beam', 'demo-caliper-slider', 'demo-workpiece', 'demo-workpiece-hole', 'demo-measure-value', 'demo-measure-wait']) assert(measurement.includes(part), `Missing recognizable measuring part: ${part}`);
  assert(measurement.includes('cx="163" cy="184" r="51"'), 'Workpiece is tangent to fixed x=112 and closed sliding x=214 jaws');
  assert(css.includes('@keyframes caliper-close') && css.includes('44%,84%{transform:translateX(0)}'));
  assert(css.includes('@keyframes caliper-result{0%,44%,84%,100%{opacity:0}45%,83%{opacity:1}}'), 'Reading appears only during the closed-jaw interval');
  assert(measurement.includes('M82 98H112V223H105L97 211L82 135Z'), 'Fixed outer jaw has a straight inner measuring face; taper stays on the back');
  assert(measurement.includes('M214 118H244V135L229 211L221 223H214Z'), 'Moving outer jaw has an opposing straight inner measuring face');
  const carrot = renderProjectDemo(site.works.find(w => w.demo.kind === 'carrot'));
  for (const part of ['demo-carrot-body', 'demo-carrot-leaves', 'demo-carrot-eyes', 'demo-carrot-face']) assert(carrot.includes(part), `Missing mascot detail: ${part}`);
  assert(!carrot.includes('demo-carrot-limbs') && !carrot.includes('demo-carrot-leg'), 'The original carrot character has no arms or legs');
  assert(!css.includes('carrot-stride'), 'No leftover walking animation for a limbless character');
  assert(carrot.includes('transform="translate(0 12)"'), 'The root, not feet, rests on the ground');
  assert(!carrot.includes('demo-runner"'), 'Do not restore the rejected triangle mascot');
  assert(css.includes('.demo-measure-wait{display:none}'), 'Reduced motion keeps the final measurement readable');

  // Exercise the actual shipped controller with controlled viewport and motion events.
  const docEvents = {}, reduceEvents = {};
  const reduce = { matches: false, addEventListener: (event, fn) => { reduceEvents[event] = fn; } };
  const fakeDemo = () => {
    const svg = { paused: false, pauseAnimations() { this.paused = true; }, unpauseAnimations() { this.paused = false; } };
    return { dataset: {}, svg, querySelector: () => svg };
  };
  const demos = [fakeDemo(), fakeDemo()];
  let callback;
  const document = { hidden: false, querySelectorAll: () => demos, addEventListener: (event, fn) => { docEvents[event] = fn; } };
  vm.runInNewContext(controller, {
    document, matchMedia: () => reduce,
    window: { IntersectionObserver: true },
    IntersectionObserver: class { constructor(cb) { callback = cb; } observe() {} }
  });
  assert(demos.every(d => d.svg.paused && d.dataset.demoState === 'paused'), 'Offscreen demos pause on startup');
  callback([{ target: demos[0], isIntersecting: true }]);
  assert(!demos[0].svg.paused && demos[1].svg.paused, 'Only a visible demo runs');
  reduce.matches = true; reduceEvents.change();
  assert(demos.every(d => d.svg.paused), 'Reduced motion pauses native SVG');
  reduce.matches = false; reduceEvents.change();
  assert(!demos[0].svg.paused, 'Restoring motion resumes the visible demo');
  document.hidden = true; docEvents.visibilitychange();
  assert(demos.every(d => d.svg.paused), 'Background tab pauses all demos');
  document.hidden = false; docEvents.visibilitychange();
  assert(!demos[0].svg.paused && demos[1].svg.paused);
  callback([{ target: demos[0], isIntersecting: false }]);
  assert(demos[0].svg.paused, 'Leaving the viewport pauses motion');
  vm.runInNewContext(controller, { document, matchMedia: () => reduce, window: {} });
  assert(demos.every(d => !d.svg.paused), 'Without IntersectionObserver, visible-page fallback runs');
  console.log(`PASS: ${site.works.length} project-specific stories × 2 languages; 7-day reading; calendar/tasks/notes; escaping; offscreen/background/reduced-motion controller`);
}
