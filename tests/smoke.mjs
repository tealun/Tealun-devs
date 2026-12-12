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

assert(css.includes('Tealun Matrix') && css.includes('/tealun-matrix.woff'));
assert.equal(readFileSync('dist/tealun-matrix.woff').subarray(0,4).toString(), 'wOFF');
function mock(reduce = false, fine = true) {
  const handlers = {}, queued = new Map();
  let seq = 0, transform = null, paints = 0, operations=[], color='';
  const ctx = {
    setTransform(...a) { transform = a; },
    clearRect() { paints++; operations=[]; },
    set fillStyle(value){color=value;},
    fillRect(x,y,w,h){operations.push({x,y,w,h,color});}
  };
  const canvas = { getContext(){ return ctx; }, getBoundingClientRect(){return {top:0,left:0,bottom:844};} };
  const media = {matches: reduce, addEventListener(k,fn){ handlers.media=fn; }};
  const document = {hidden:false, getElementById(){return canvas;}, addEventListener(k,fn){handlers[k]=fn;}, documentElement:{addEventListener(k,fn){handlers[k]=fn;}}};
  const window = {innerWidth:fine?1440:390, innerHeight:844, devicePixelRatio:3, matchMedia(q){return q.includes('reduced')?media:{matches:fine};}, addEventListener(k,fn){handlers[k]=fn;}};
  vm.runInNewContext(script,{window,document,Math,Array,Float32Array,requestAnimationFrame(fn){queued.set(++seq,fn);return seq;},cancelAnimationFrame(id){queued.delete(id);}});
  return { handlers, queued, media, document, canvas, tick(time){const [id,fn]=queued.entries().next().value;queued.delete(id);fn(time);}, get transform(){return transform;}, get paints(){return paints;}, get ops(){return operations;} };
}
const desk=mock(), control=mock();
assert.deepEqual(desk.transform,[1.5,0,0,1.5,0,0]);
assert.equal(desk.canvas.width,2160);
assert.equal(desk.queued.size,1);
assert(desk.ops.length>10000);
const [bar,stem]=desk.ops;
assert(bar.w>stem.w && stem.h>bar.h && stem.x>bar.x && stem.y>bar.y,'T profile');
const brightness = c=>Number(c.match(/rgb\((\d+),/)[1]);
const region=(ops,x,y,r)=>ops.filter(o=>Math.hypot(o.x-x,o.y-y)<r);
const mean = ops=>ops.reduce((a,o)=>a+brightness(o.color),0)/ops.length;
for (let t=40;t<=280;t+=40){
  desk.handlers.pointermove({pointerType:'mouse',clientX:180+(t-40)*3,clientY:320});
  desk.tick(t); control.tick(t);
}
assert(mean(region(desk.ops,350,320,80))>mean(region(control.ops,350,320,80))+8,'continuous trailing brightness at previous cursor position');
desk.handlers.pointerleave();
for(let t=320;t<=560;t+=40){desk.tick(t);control.tick(t);}
assert(mean(region(desk.ops,400,320,150))>mean(region(control.ops,400,320,150))+3,'light persists after pointer leaves');
desk.document.hidden=true;desk.handlers.visibilitychange();assert.equal(desk.queued.size,0);
desk.document.hidden=false;desk.handlers.visibilitychange();assert.equal(desk.queued.size,1);
desk.media.matches=true;desk.handlers.media();assert.equal(desk.queued.size,0);
const reduced=mock(true);assert.equal(reduced.queued.size,0);assert(reduced.paints>=1);
const phone=mock(false,false),phoneControl=mock(false,false);
phone.handlers.pointermove({pointerType:'touch',clientX:10,clientY:10});
phone.tick(40);phoneControl.tick(40);
assert.deepEqual(phone.ops,phoneControl.ops);
const old=phone.ops;for(let t=80;t<=2040;t+=40)phone.tick(t);
assert.notDeepEqual(phone.ops,old,'autonomous mobile light wave');
console.log('PASS: all 21 projects; CSP and font asset; T tile silhouette; desktop pointer trail, persistence, touch exclusion; mobile continuous wave; reduced motion, hidden pause, DPR cap');
const flowScript=readFileSync('dist/flow.js','utf8');
assert(html.includes('id="creative-flow"')&&html.includes('id="feedback-wire"')&&html.includes('<script src="/flow.js" defer></script>'));
assert(html.indexOf('id="method"')<html.indexOf('id="works"'));
const flowSignals=Array.from({length:11},()=>({attrs:{},setAttribute(k,v){this.attrs[k]=v;}}));
const flowGraph={attrs:{},setAttribute(k,v){this.attrs[k]=v;},querySelectorAll(){return flowSignals;}};
const phaseLabel={textContent:''},handlers={},queue=new Map();
const motion={matches:false,addEventListener(k,f){handlers.motion=f;}};
const flowDoc={hidden:false,getElementById(id){if(id==='creative-flow')return flowGraph;if(id==='flow-phase-label')return phaseLabel;return {getTotalLength(){return 100;},getPointAtLength(n){return {x:n,y:n/2};}};},addEventListener(k,f){handlers[k]=f;}};
let flowSeq=0,observerCallback;
vm.runInNewContext(flowScript,{document:flowDoc,window:{matchMedia(){return motion;}},Math,Array,IntersectionObserver:class{constructor(cb){observerCallback=cb;} observe(){}},requestAnimationFrame(f){queue.set(++flowSeq,f);return flowSeq;},cancelAnimationFrame(id){queue.delete(id);}});
assert.equal(phaseLabel.textContent,'PLAN');
for(let t=40;t<=4800;t+=40){const [id,fn]=queue.entries().next().value;queue.delete(id);fn(t);}
assert.equal(phaseLabel.textContent,'CHECK');assert.equal(flowGraph.attrs['data-route'],1);
assert(flowSignals.every(s=>Number.isFinite(s.attrs.cx)&&Number.isFinite(s.attrs.cy)));
observerCallback([{isIntersecting:false}]);assert.equal(queue.size,0);
observerCallback([{isIntersecting:true}]);assert.equal(queue.size,1);
motion.matches=true;handlers.motion();assert.equal(queue.size,0);assert(flowSignals.every(s=>s.attrs.opacity===0));
console.log('PASS: animated process graph, phase and output cycling, particle positioning, offscreen pause, reduced motion');
for(const size of ['mobile','desktop'])for(const phase of ['a','b']){
  const filename='copper-'+size+'-'+phase+'.png';
  assert(html.includes('/'+filename));assert.equal(readFileSync('dist/'+filename).subarray(1,4).toString(),'PNG');
}
assert(html.includes('class="hero-copper"')&&html.includes('<picture class="copper-frame'));
assert(css.includes('#ambient.matrix-ready ~ .hero-copper{display:none}')&&css.includes('.hero-copper{z-index:0'));
assert(script.indexOf("canvas.classList?.add('matrix-ready')")>script.lastIndexOf('resize();refresh();'));
console.log('PASS: no-script copper image fallback, positive layer order, full canvas revealed only after first paint');
const animatedIcons=[...html.matchAll(/<svg class="project-symbol"[\s\S]*?<\/svg>/g)].map(m=>m[0]);
assert.equal(animatedIcons.length,6,'all six illustrated projects retain icons');
for(const icon of animatedIcons){
  const trails=[...icon.matchAll(/class="icon-trail" d="([^"]+)"/g)].map(m=>m[1]);
  const motion=[...icon.matchAll(/<animateMotion path="([^"]+)"/g)].map(m=>m[1]);
  assert(trails.length>=3);assert.deepEqual(trails,motion,'light and trail follow same path');
  assert(icon.includes('class="icon-lines"')&&icon.includes('repeatCount="indefinite"'));
}
assert(css.includes('@keyframes icon-breathe')&&css.includes('@keyframes line-breathe')&&css.includes('.project-symbol .icon-signals{display:none}'));
console.log('PASS: six illustrated projects, 19 native path-following signals and aligned luminous trails, breathing lines, reduced-motion fallback');
