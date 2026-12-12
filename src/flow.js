// Animated signal routing: inputs → PDCA hub → selected output → feedback.
(() => {
  const graph=document.getElementById('creative-flow');
  if(!graph)return;
  const phaseLabel=document.getElementById('flow-phase-label');
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  const paths=[...Array.from({length:3},(_,i)=>document.getElementById('in-'+i)),...Array.from({length:3},(_,i)=>document.getElementById('out-'+i)),document.getElementById('feedback-wire')];
  if(paths.some(p=>!p||typeof p.getTotalLength!=='function')) return;
  const lengths=paths.map(p=>p.getTotalLength());
  const signals=Array.from(graph.querySelectorAll('.flow-signal'));
  const phases=['PLAN','DO','CHECK','ACT'];
  let frame=0,elapsed=0,last=0,visible=true;
  function pos(i,pathId,progress,opacity){
    const p=paths[pathId].getPointAtLength(lengths[pathId]*progress),s=signals[i];
    s.setAttribute('cx',p.x);s.setAttribute('cy',p.y);s.setAttribute('opacity',opacity);
  }
  function render(t){
    const phase=Math.floor(t/2200)%4,route=Math.floor(t/4400)%3;
    graph.setAttribute('data-phase',phase);graph.setAttribute('data-route',route);phaseLabel.textContent=phases[phase];
    for(let i=0;i<6;i++){const n=(t/1900+(i%2)*.49+Math.floor(i/2)*.18)%1;pos(i,Math.floor(i/2),n,Math.min(1,n*10,(1-n)*10));}
    for(let i=6;i<10;i++){const n=(t/1600+(i-6)*.22)%1;pos(i,3+route,n,Math.min(1,n*12,(1-n)*12));}
    pos(10,6,(t/4400)%1,.75);
  }
  function tick(ts){frame=0;if(document.hidden||reduced.matches||!visible)return;
    if(last)elapsed+=Math.min(80,ts-last);last=ts;render(elapsed);frame=requestAnimationFrame(tick);
  }
  function sync(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;
    if(reduced.matches){render(0);for(const s of signals)s.setAttribute('opacity',0);return;}
    if(!document.hidden&&visible)frame=requestAnimationFrame(tick);
  }
  if(typeof IntersectionObserver==='function'){
    new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();},{rootMargin:'80px'}).observe(graph);
  }
  reduced.addEventListener?.('change',sync);
  document.addEventListener('visibilitychange',sync);render(0);sync();
})();
