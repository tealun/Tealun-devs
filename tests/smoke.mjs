import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';

const json = JSON.parse(readFileSync('content/site.json', 'utf8'));
const html = readFileSync('dist/index.html', 'utf8');
const css = readFileSync('dist/styles.css', 'utf8');
const script = readFileSync('dist/ambient.js', 'utf8');
const headers = readFileSync('dist/_headers', 'utf8');
assert.equal(json.works.length, 21);
assert.deepEqual(['products','tools','skills'].map(g => json.works.filter(w => w.group === g).length), [8,7,6]);
assert.equal((html.match(/<article class=/g) || []).length, 21);
assert.equal(new Set(json.works.map(w=>w.name)).size, 21);
for (const w of json.works) assert(html.includes(w.name), w.name);
for (const name of ['TradingBot','TradingUser','Polymarket','Tealun-devs','ESignDelivery','GLPoint','Folio','GuangluWeb','Vishii']) assert(!html.includes(name), name);
assert(html.includes('企业名片 SaaS'));
assert(html.includes('aria-hidden="true"') && html.includes('id="ambient"'));
assert(html.includes('<script src="/ambient.js" defer></script>'));
assert(!/<script(?!\s+src=)/.test(html));
assert(headers.includes("script-src 'self'") && headers.includes("frame-ancestors 'none'"));
assert(!/(unsafe-inline|unsafe-eval)/.test(headers));
assert(css.includes('prefers-reduced-motion: reduce') && css.includes('pointer-events: none') && css.includes(':focus-visible'));
for (const id of ['works','skills','method','about','top']) assert(html.includes('id="'+id+'"'));

function mock(reduce = false, fine = true) {
  const handlers = {}, queued = new Map(), stopColors = [];
  let seq = 0, transform = null, paints = 0;
  const ctx = {
    setTransform(...a) { transform = a; },
    clearRect() { paints++; },
    createRadialGradient() { return { addColorStop(...a) { stopColors.push(a); } }; },
    fillRect(){}, beginPath(){}, arc(){}, fill(){}, moveTo(){}, lineTo(){}, stroke(){}
  };
  const canvas = { getContext(){ return ctx; } };
  const media = {matches: reduce, addEventListener(k,fn){ handlers.media=fn; }};
  const document = {hidden:false, getElementById(){return canvas;}, addEventListener(k,fn){handlers[k]=fn;}, documentElement:{addEventListener(k,fn){handlers[k]=fn;}}};
  const window = {innerWidth:fine?1440:390, innerHeight:844, devicePixelRatio:3, matchMedia(q){return q.includes('reduced')?media:{matches:fine};}, addEventListener(k,fn){handlers[k]=fn;}};
  vm.runInNewContext(script,{window,document,Math,Array,requestAnimationFrame(fn){queued.set(++seq,fn);return seq;},cancelAnimationFrame(id){queued.delete(id);}});
  return { handlers, queued, stopColors, media, document, canvas, tick(time){const [id,fn]=queued.entries().next().value;queued.delete(id);fn(time);}, get transform(){return transform;}, get paints(){return paints;} };
}
const desk = mock();
assert.deepEqual(desk.transform,[1.5,0,0,1.5,0,0]);
assert.equal(desk.canvas.width,2160);
assert.equal(desk.queued.size,1);
desk.handlers.pointermove({pointerType:'mouse',clientX:200,clientY:200});
for (let t=40;t<=240;t+=40) desk.tick(t);
assert(desk.stopColors.some(([_, color])=>color.startsWith('rgba(94,208,185,') && !color.endsWith(',0)')));
desk.document.hidden=true; desk.handlers.visibilitychange();
assert.equal(desk.queued.size,0);
desk.document.hidden=false; desk.handlers.visibilitychange();
assert.equal(desk.queued.size,1);
desk.media.matches=true; desk.handlers.media();
assert.equal(desk.queued.size,0);
const reduced = mock(true);
assert.equal(reduced.queued.size,0);
assert(reduced.paints>=1);
const phone = mock(false,false);
phone.handlers.pointermove({pointerType:'touch',clientX:10,clientY:10});
phone.tick(40);
assert(!phone.stopColors.some(([_,color])=>color.startsWith('rgba(94,208,185,')));
console.log('PASS: 21 unique works, group totals, excluded projects, enterprise card, navigation, CSP, responsive rules, mouse glow, touch exclusion, reduced motion, background pause, DPR cap');
