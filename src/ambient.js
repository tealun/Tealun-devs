// A light-carrying velocity field on a matrix of original T-shaped copper tiles.
// Semi-Lagrangian advection and diffusion transport light after the pointer moves.
(() => {
  const canvas = document.getElementById('ambient');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const precise = window.matchMedia('(pointer: fine)');
  let width=1,height=1,cols=1,rows=1,dx=1,dy=1,frame=0,last=0,time=0;
  let dye, nextDye, vx, vy, nextX, nextY, cells=[];
  let cursor=null, previous=null, strokes=[], active=false;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const mix=(a,b,t)=>a+(b-a)*t;
  // Quantised copper tones keep draw cost low and make the metal highlights distinct.
  const stops=[[0,[43,34,29]],[.22,[71,43,31]],[.42,[132,70,43]],[.62,[203,118,68]],[.83,[236,171,115]],[1,[255,226,192]]];
  const palette=stops=>Array.from({length:64},(_,i)=>{
    const t=i/63;let k=1;while(k<stops.length-1&&t>stops[k][0])k++;
    const [a,c]=stops[k-1],[b,d]=stops[k], f=(t-a)/(b-a);
    return 'rgb('+c.map((n,j)=>Math.round(mix(n,d[j],f))).join(',')+')';
  });
  const dark=palette(stops);
  const light=palette([[0,[245,237,228]],[.25,[233,214,194]],[.55,[209,147,103]],[.8,[185,92,46]],[1,[124,55,25]]]);
  const theme=document.getElementById('theme');
  // Two rows interlock: the upper and lower caps are offset by half a
  // pitch. The two stems share the middle band and face each other.
  function tile(i,j){
    const down=j%2===0, sx=dx/2, sy=dy*2/3;
    const offset=Math.floor(j/2)%2;
    const x=(i-1)*dx+(down?offset:1-offset)*sx;
    const y=(j-j%2)*dy, gap=.105*Math.min(sx,sy);
    const bar=[x+gap,y+(down?0:2*sy)+gap,dx-2*gap,sy-2*gap];
    const stem=[x+sx/2+gap,y+sy+(down?-gap:gap),sx-2*gap,sy];
    return {bar,stem};
  }
  function resize(){
    const scale=Math.min(window.devicePixelRatio||1,1.5);
    width=Math.max(1,canvas.clientWidth||window.innerWidth);
    height=Math.max(1,canvas.clientHeight||window.innerHeight);
    canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale);
    ctx.setTransform(scale,0,0,scale,0,0);
    const pitch=width<640?16:Math.max(19,width/90);
    cols=Math.ceil(width/pitch)+2;rows=2*Math.ceil(height/(1.92*pitch));
    dx=width/(cols-2);dy=height/rows;
    const n=cols*rows;
    dye=new Float32Array(n);nextDye=new Float32Array(n);
    vx=new Float32Array(n);vy=new Float32Array(n);nextX=new Float32Array(n);nextY=new Float32Array(n);
    cells=Array.from({length:n},(_,i)=>({
      ...tile(i%cols,Math.floor(i/cols)),
      u:(i%cols-.5)/(cols-2),v:(Math.floor(i/cols)+.5)/rows,
      grain:((i*137+Math.floor(i/cols)*31)%103)/103
    }));
    cursor=previous=null;strokes=[];active=false;paint();
  }
  function sample(field,x,y){
    x=clamp(x,0,cols-1);y=clamp(y,0,rows-1);
    const a=Math.floor(x),b=Math.floor(y),i=b*cols+a;
    const aa=Math.min(a+1,cols-1),bb=Math.min(b+1,rows-1);
    return mix(mix(field[i],field[b*cols+aa],x-a),mix(field[bb*cols+a],field[bb*cols+aa],x-a),y-b);
  }
  function inject(x,y,dirX,dirY,power){
    const r=width<640?9:13;
    const x0=Math.max(0,Math.floor(x-r)),x1=Math.min(cols-1,Math.ceil(x+r));
    const y0=Math.max(0,Math.floor(y-r)),y1=Math.min(rows-1,Math.ceil(y+r));
    for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){
      const ox=i-x,oy=j-y, dist=(ox*ox+oy*oy)/(r*r);
      if(dist>1)continue;
      const a=Math.exp(-dist*5)*power,k=j*cols+i;
      dye[k]=Math.min(1.7,dye[k]+a*.48);
      vx[k]=clamp(vx[k]+(dirX*.22-oy*.09)*a,-3.5,3.5);
      vy[k]=clamp(vy[k]+(dirY*.22+ox*.09)*a,-3.5,3.5);
    }
  }
  function update(){
    // Paint every segment, not just the current cursor spot; fast swipes leave a continuous wake.
    for(const s of strokes){
      const x0=s.a.x/dx+1,y0=s.a.y/dy,x1=s.b.x/dx+1,y1=s.b.y/dy;
      const ux=x1-x0,uy=y1-y0,len=Math.hypot(ux,uy),n=Math.min(18,Math.max(1,Math.ceil(len/2.2)));
      for(let j=1;j<=n;j++)inject(mix(x0,x1,j/n),mix(y0,y1,j/n),clamp(ux,-9,9),clamp(uy,-9,9),.65);
    }
    strokes=[];
    if(active&&cursor)inject(cursor.x/dx+1,cursor.y/dy,0,0,.14);
    // Curl-like background currents advect the injected light and momentum.
    const t=time*.00048;
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const k=j*cols+i,u=i/cols,v=j/rows;
      const fx=Math.sin(v*8+t+Math.cos(u*6-t*.6))*.53+vx[k];
      const fy=Math.cos(u*8-t*.7+Math.sin(v*7+t))*.43+vy[k];
      const sx=i-fx,sy=j-fy;
      const l=k-(i>0?1:0),r=k+(i<cols-1?1:0),up=k-(j>0?cols:0),dn=k+(j<rows-1?cols:0);
      const diff=(dye[l]+dye[r]+dye[up]+dye[dn])*.25;
      nextDye[k]=(sample(dye,sx,sy)*.84+diff*.16)*.967;
      nextX[k]=sample(vx,sx,sy)*.93;nextY[k]=sample(vy,sx,sy)*.93;
    }
    [dye,nextDye]=[nextDye,dye];[vx,nextX]=[nextX,vx];[vy,nextY]=[nextY,vy];
  }
  function paint(){
    ctx.clearRect(0,0,width,height);
    const t=time*.00032;
    const colors=theme?.checked?light:dark;
    for(let k=0;k<cells.length;k++){
      const {bar,stem,u,v,grain}=cells[k];
      // Long, warped ribbons of light move diagonally through the entire copper surface.
      const q=u*4.7+v*3.5+1.1*Math.sin(v*6.1+t*.95)+.45*Math.cos(u*9-v*7+t*.63);
      const wave=Math.sin(q+t*.82);
      const first=Math.pow(Math.max(0,wave),3.1);
      const second=Math.pow(Math.max(0,Math.cos(u*6.2-v*4.5+t*.67+Math.sin(v*5-t*.6))),4);
      const fade=clamp((1-v)*1.9,.10,1);
      const base=.085+grain*.095+(.54*first+.28*second)*fade;
      const glow=clamp(base+dye[k]*.68,0,1);
      const idx=Math.round(glow*63);
      ctx.fillStyle=colors[idx];
      ctx.fillRect(...bar);ctx.fillRect(...stem);
      ctx.fillStyle=colors[clamp(idx+(theme?.checked?-6:6),0,63)];
      ctx.fillRect(bar[0],bar[1],bar[2],.7);
    }
  }
  let inView=true;
  function tick(ts){
    frame=0;if(!inView||document.hidden||reduced.matches)return;
    if(ts-last>=33){time+=Math.min(ts-last,66);last=ts;update();paint();}
    frame=requestAnimationFrame(tick);
  }
  function refresh(){
    if(frame)cancelAnimationFrame(frame);frame=0;
    active=false;previous=null;strokes=[];
    if(!inView||document.hidden||reduced.matches){dye.fill(0);vx.fill(0);vy.fill(0);paint();}
    else{last=0;frame=requestAnimationFrame(tick);}
  }
  window.addEventListener('pointermove',e=>{
    if(reduced.matches||!precise.matches||e.pointerType==='touch')return;
    const rect=canvas.getBoundingClientRect();
    if(e.clientY<rect.top||e.clientY>rect.bottom||e.clientX<rect.left||e.clientX>rect.left+width){active=false;previous=null;return;}
    cursor={x:e.clientX-rect.left,y:e.clientY-rect.top};
    strokes.push({a:previous||cursor,b:cursor});if(strokes.length>32)strokes.shift();
    previous=cursor;active=true;
  },{passive:true});
  const leave=()=>{active=false;previous=null;};
  document.documentElement.addEventListener('pointerleave',leave);
  window.addEventListener('blur',leave);
  window.addEventListener('resize',resize,{passive:true});
  document.addEventListener('visibilitychange',refresh);
  reduced.addEventListener?.('change',refresh);
  theme?.addEventListener?.("change",paint);
  resize();refresh();
  if(typeof IntersectionObserver==='function'){
    new IntersectionObserver(([entry])=>{
      if(inView!==entry.isIntersecting){inView=entry.isIntersecting;refresh();}
    }).observe(canvas);
  }
  // Reveal the canvas only after a successful first paint; static copper remains visible otherwise.
  canvas.classList?.add('matrix-ready');
})();
