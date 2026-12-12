// Original warm pixel-field: continuous moving light, enhanced by mouse proximity.
(() => {
  const canvas = document.getElementById('ambient');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const precise = window.matchMedia('(pointer: fine)');
  let width=1,height=1,frame=0,last=0,cells=[],elapsed=0;
  let x=0,y=0,tx=0,ty=0,strength=0,targetStrength=0;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function resize(){
    const scale=Math.min(window.devicePixelRatio||1,1.5);
    width=Math.max(1,canvas.clientWidth||window.innerWidth);
    height=Math.max(1,canvas.clientHeight||window.innerHeight);
    canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);
    ctx.setTransform(scale,0,0,scale,0,0);
    const step=width<640?10:13, row=step*1.65;
    cells=[];
    for(let j=0;j<height/row;j++)for(let i=0;i<width/step;i++){
      const px=i*step+step*.12,py=j*row+row*.14;
      cells.push({px,py,u:px/width,v:py/height,w:step*.54,h:row*.68,phase:((i*37+j*19)%101)/101});
    }
    x=tx=width*.5;y=ty=height*.4;paint(elapsed);
  }
  function paint(time){
    ctx.clearRect(0,0,width,height);
    const t=time*.00024,r=Math.max(85,Math.min(width*.22,300));
    for(const p of cells){
      const {u,v,px,py,w,h,phase}=p;
      // Two curved wave fronts pass through a quiet field, not a single circular spotlight.
      const wave=Math.sin(u*10-v*5+t*2+Math.sin(v*9-t)*1.65);
      const cross=Math.cos(v*12+u*4-t*1.4);
      const crest=Math.pow(Math.max(0,(wave+cross)*.5),3);
      const drift=Math.pow(Math.max(0,Math.sin(u*5+v*6+t*.84)),4)*.16;
      const fade=Math.pow(Math.max(0,1-v),.6);
      const near=Math.max(0,1-Math.hypot(px-x,py-y)/r)**2*strength;
      const a=clamp((.045+crest*.40+drift+phase*.045+near*.65)*fade,0,.78);
      const hue=17+Math.round(crest*13+near*8);
      ctx.fillStyle='hsla('+hue+', '+Math.round(40+near*23)+'%, '+Math.round(42+crest*25+near*15)+'%, '+a.toFixed(3)+')';
      ctx.beginPath();
      ctx.roundRect(px,py,w,h,Math.min(2.5,w/2));
      ctx.fill();
    }
  }
  function tick(time){
    frame=0;
    if(document.hidden||reduced.matches)return;
    if(time-last>=40){
      elapsed+=Math.min(time-last,80);last=time;
      x+=(tx-x)*.17;y+=(ty-y)*.17;strength+=(targetStrength-strength)*.13;
      paint(elapsed);
    }
    frame=requestAnimationFrame(tick);
  }
  function refresh(){
    if(frame)cancelAnimationFrame(frame);frame=0;
    if(document.hidden||reduced.matches){strength=targetStrength=0;paint(0);}
    else{last=0;frame=requestAnimationFrame(tick);}
  }
  window.addEventListener('pointermove',e=>{
    if(reduced.matches||!precise.matches||e.pointerType==='touch')return;
    const rect=canvas.getBoundingClientRect();
    if(e.clientY<rect.top||e.clientY>rect.bottom){targetStrength=0;return;}
    tx=clamp(e.clientX-rect.left,0,width);ty=clamp(e.clientY-rect.top,0,height);targetStrength=1;
  },{passive:true});
  document.documentElement.addEventListener('pointerleave',()=>{targetStrength=0;});
  window.addEventListener('blur',()=>{targetStrength=0;});
  window.addEventListener('resize',resize,{passive:true});
  document.addEventListener('visibilitychange',refresh);
  reduced.addEventListener?.('change',refresh);
  resize();refresh();
})();
