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
assert(desk.ops.length>8000);
const [bar,stem]=desk.ops;
const caps=desk.ops.filter((o,i)=>i%3===0);
const second=caps.findIndex(o=>o.y>caps[0].y);
const bottom=desk.ops[second*3],upStem=desk.ops[second*3+1];
assert(bottom.y>upStem.y && upStem.x>stem.x && upStem.x<desk.ops[4].x);
assert(Math.abs(stem.y+stem.h/2-upStem.y-upStem.h/2)<3,'interlocking stems');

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
const graph=html.split('id="creative-flow"')[1].split('</svg>')[0];
assert.equal((graph.match(/<animateMotion /g)||[]).length,14);
for(const name of ['设计','摄影','写作','开发','生成产品','生成工具','生成AI 技能'])assert(graph.includes(name));
assert(css.includes('@keyframes route-switch')&&css.includes('animation-delay:-9s')&&css.includes('animation-delay:-4.5s'));
assert(css.includes('#theme:checked ~ .page')&&html.includes('role="switch"'));
const toggle={checked:false,addEventListener(k,f){this.change=f;}},meta={},store=new Map();
let paused=false,observe;
const doc={getElementById:id=>id==='theme'?toggle:{pauseAnimations(){paused=true},unpauseAnimations(){paused=false}},querySelector:()=>meta,documentElement:{style:{}},addEventListener(){}};
const ctx={document:doc,matchMedia:()=>({matches:false}),localStorage:{setItem:(k,v)=>store.set(k,v),getItem:k=>store.get(k)},window:{IntersectionObserver:true},IntersectionObserver:class{constructor(f){observe=f}observe(){}}};
vm.runInNewContext(flowScript,ctx);
assert(!toggle.checked);toggle.checked=true;toggle.change();assert.equal(meta.content,'#faf8f5');
toggle.checked=false;vm.runInNewContext(flowScript,ctx);assert(toggle.checked);
observe([{isIntersecting:false}]);assert(paused);observe([{isIntersecting:true}]);assert(!paused);
ctx.localStorage.getItem=()=>{throw Error('blocked')};vm.runInNewContext(flowScript,ctx);toggle.checked=false;toggle.change();assert.equal(meta.content,'#171615');
console.log('PASS: interlocking opposing Ts, SVG routing and output timing, native theme switch and stored preference, storage rejection, offscreen pause');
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

// Carrot Run: live status, a single accessible experience link and original code bytes.
const carrot = json.works.find(w=>w.name==='萝卜逃了个逃');
assert.equal(carrot.status,'live');
assert.equal(carrot.experience,'carrot');
assert.equal((html.match(/id="carrot-experience"/g)||[]).length,1);
assert(html.includes('href="/qrcode.webp" class="qr-trigger"'));
assert(html.includes('id="carrot-dialog" aria-labelledby="carrot-title"'));
assert(html.includes('<script src="/qr.js" defer></script>'));
assert.deepEqual(readFileSync('src/qrcode.webp'),readFileSync('dist/qrcode.webp'));
const triggerEvents={}, dialogEvents={}, closeEvents={};
let focused=false;
const qrTrigger={addEventListener(k,f){triggerEvents[k]=f},focus(){focused=true}};
const qrClose={addEventListener(k,f){closeEvents[k]=f}};
const qrDialog={open:false,showModal(){this.open=true},close(){this.open=false;dialogEvents.close()},querySelector(){return qrClose},addEventListener(k,f){dialogEvents[k]=f},getBoundingClientRect(){return {left:10,right:300,top:10,bottom:500}}};
vm.runInNewContext(readFileSync('dist/qr.js','utf8'),{document:{getElementById(id){return id==='carrot-experience'?qrTrigger:qrDialog}}});
let prevented=false;
triggerEvents.click({preventDefault(){prevented=true}});
assert(prevented && qrDialog.open);
closeEvents.click();
assert(!qrDialog.open && focused);
triggerEvents.click({preventDefault(){}});
dialogEvents.click({target:qrDialog,clientX:5,clientY:5});
assert(!qrDialog.open);
console.log('PASS: live Carrot Run, original-code asset, modal open/close, backdrop dismissal and focus return');
