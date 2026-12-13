// Interlocking T-shaped metal field with a light-carrying fluid trail.
(() => {
  const canvas=document.getElementById('ambient');if(!canvas)return;
  const ctx=canvas.getContext('2d');if(!ctx)return;
  const root=document.documentElement,theme=document.getElementById('theme');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'),precise=matchMedia('(pointer: fine)');
  let width=1,height=1,frame=0,last=0,time=0,inView=true,cells=[],dye,nextDye,pointer=null,previous=null,strokes=[];
  const angle=24*Math.PI/180,cos=Math.cos(angle),sin=Math.sin(angle);
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
  const presets={
    spectrum:{dark:[[49,68,66],[83,123,116],[92,119,151],[116,101,145]],light:[[224,232,229],[169,199,190],[164,188,217],[187,174,213]]},
    jade:{dark:[[35,60,55],[57,101,89],[80,143,124],[120,190,163]],light:[[229,239,235],[179,211,199],[126,184,161],[74,139,116]]},
    ice:{dark:[[36,48,63],[58,80,109],[82,116,157],[130,164,202]],light:[[232,237,244],[188,205,226],[133,164,202],[83,125,174]]},
    violet:{dark:[[51,43,61],[80,63,96],[116,91,137],[159,126,180]],light:[[239,234,243],[207,192,218],[168,143,187],[123,91,150]]},
    copper:{dark:[[48,35,28],[86,50,34],[139,76,46],[201,123,75]],light:[[244,234,225],[224,196,172],[196,143,105],[161,91,54]]}
  };
  const copper=[204,126,86],rgb=c=>'rgb('+c.map(Math.round).join(',')+')',blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
  function shadeAt(u,v,light){const p=(presets[root.dataset.palette||'spectrum']||presets.spectrum)[light?'light':'dark'];const x=clamp((u*.63+v*.37+.12*Math.sin(u*7+v*5+time*.00035)),0,1)*(p.length-1),i=Math.min(p.length-2,Math.floor(x));return blend(p[i],p[i+1],x-i);}
  function resize(){
    const scale=Math.min(devicePixelRatio||1,1.5);
    width=Math.max(1,canvas.clientWidth||innerWidth);
    height=Math.max(1,canvas.clientHeight||innerHeight);
    canvas.width=Math.round(width*scale);
    canvas.height=Math.round(height*scale);
    ctx.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);

    const pitch=width<640?26:34;
    const band=pitch*.32,gap=pitch*.035,pairHeight=3*band;
    const halfWidth=(width*cos+height*sin)/2;
    const halfHeight=(width*sin+height*cos)/2;
    const columns=Math.ceil(halfWidth/pitch)+1;
    const pairs=Math.ceil(halfHeight/pairHeight);
    cells=[];
    // Opposing stems alternate across the middle band, between the two rows of caps.
    for(let pair=-pairs;pair<pairs;pair++){
      const y=pair*pairHeight;
      for(let row=0;row<2;row++){
        const offset=((pair&1)^row)*pitch/2;
        for(let col=-columns;col<columns;col++){
          const x=col*pitch+offset;
          const bar=[x+gap,y+row*2*band+gap,pitch-2*gap,band-2*gap];
          const stem=[x+pitch/4+gap,y+band+(row?gap:-2*gap),pitch/2-2*gap,band+gap];
          const tileX=x+pitch/2,tileY=y+(row?2:1)*band;
          const cx=width/2+tileX*cos-tileY*sin,cy=height/2+tileX*sin+tileY*cos;
          cells.push({bar,stem,cx,cy,u:cx/width,v:cy/height});
        }
      }
    }
    dye=new Float32Array(cells.length);
    nextDye=new Float32Array(cells.length);
    paint();
  }
  function inject(px,py,power){const radius=width<640?90:125;for(let k=0;k<cells.length;k++){const q=cells[k],d=Math.hypot(q.cx-px,q.cy-py);if(d<radius)dye[k]=Math.min(1.25,dye[k]+Math.exp(-Math.pow(d/radius,2)*4)*power);}}
  function update(){for(const s of strokes){const dx=s.b.x-s.a.x,dy=s.b.y-s.a.y,n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/18));for(let i=0;i<=n;i++)inject(mix(s.a.x,s.b.x,i/n),mix(s.a.y,s.b.y,i/n),.24);}strokes=[];if(pointer)inject(pointer.x,pointer.y,.025);for(let k=0;k<dye.length;k++){const left=dye[k-1]??dye[k],right=dye[k+1]??dye[k];nextDye[k]=(dye[k]*.88+(left+right)*.06)*.965;}[dye,nextDye]=[nextDye,dye];}
  function drawT({bar,stem},color,glow){
    ctx.fillStyle=rgb(color);
    ctx.fillRect(...bar);
    ctx.fillRect(...stem);
    if(glow>.05){
      ctx.globalAlpha=Math.min(.5,glow*.42);
      ctx.fillStyle='rgb(232,153,104)';
      ctx.fillRect(bar[0],bar[1],bar[2],bar[3]*.3);
      ctx.globalAlpha=1;
    }
  }
  function paint(){
    ctx.clearRect(0,0,width,height);
    const light=!!theme?.checked;
    ctx.save();
    ctx.translate(width/2,height/2);
    ctx.rotate(angle);
    for(let k=0;k<cells.length;k++){
      const q=cells[k],base=shadeAt(q.u,q.v,light);
      const wave=.08+.12*Math.max(0,Math.sin(q.u*8-q.v*6+time*.0007));
      const active=clamp(dye[k],0,1);
      const metal=blend(base,light?[255,255,255]:[196,211,217],wave);
      drawT(q,blend(metal,copper,active*.82),active);
    }
    ctx.restore();
  }
  function tick(ts){frame=0;if(!inView||document.hidden||reduced.matches)return;if(ts-last>32){time+=Math.min(64,ts-last);last=ts;update();paint();}frame=requestAnimationFrame(tick);}
  function refresh(){if(frame)cancelAnimationFrame(frame);frame=0;previous=null;strokes=[];if(!inView||document.hidden||reduced.matches){dye?.fill(0);paint();return;}last=0;frame=requestAnimationFrame(tick);}
  addEventListener('pointermove',e=>{if(reduced.matches||!precise.matches||e.pointerType==='touch')return;const r=canvas.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom){pointer=previous=null;return;}pointer={x:e.clientX-r.left,y:e.clientY-r.top};strokes.push({a:previous||pointer,b:pointer});if(strokes.length>36)strokes.shift();previous=pointer;},{passive:true});
  document.documentElement.addEventListener('pointerleave',()=>{pointer=previous=null;});addEventListener('blur',()=>{pointer=previous=null;});addEventListener('resize',resize,{passive:true});addEventListener('tealun:palette',paint);theme?.addEventListener?.('change',paint);document.addEventListener('visibilitychange',refresh);reduced.addEventListener?.('change',refresh);
  resize();refresh();if(typeof IntersectionObserver==='function')new IntersectionObserver(([entry])=>{if(inView!==entry.isIntersecting){inView=entry.isIntersecting;refresh();}}).observe(canvas);canvas.classList?.add('matrix-ready');
})();
