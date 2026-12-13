// Theme, palette and flow animation controller.
(() => {
  const root=document.documentElement;
  const toggle=document.getElementById('theme');
  const meta=document.querySelector('meta[name="theme-color"]');
  const system=matchMedia('(prefers-color-scheme: light)');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const themeKey='tealun.theme.mode',paletteKey='tealun.palette';
  const themes=new Set(['system','dark','light']);
  const palettes=new Set(['spectrum','jade','ice','violet','copper']);
  let themeMode='system',palette='spectrum';
  try{const t=localStorage.getItem(themeKey),p=localStorage.getItem(paletteKey);if(themes.has(t))themeMode=t;if(palettes.has(p))palette=p;}catch{}
  const isLight=()=>themeMode==='light'||(themeMode==='system'&&system.matches);
  function applyTheme(){
    const light=isLight();root.dataset.themeMode=themeMode;
    if(toggle){const changed=toggle.checked!==light;toggle.checked=light;if(changed)toggle.dispatchEvent(new Event('change'));}
    root.style.colorScheme=light?'light':'dark';
    if(meta)meta.content=light?'#faf8f5':'#171615';
    document.querySelectorAll('[data-theme-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.themeMode===themeMode)));
  }
  function applyPalette(next){
    palette=palettes.has(next)?next:'spectrum';root.dataset.palette=palette;
    document.querySelectorAll('[data-palette]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.palette===palette)));
    try{localStorage.setItem(paletteKey,palette);}catch{}
    dispatchEvent(new CustomEvent('tealun:palette',{detail:{palette}}));
  }
  document.querySelectorAll('[data-theme-mode]').forEach(b=>b.addEventListener('click',()=>{themeMode=b.dataset.themeMode;try{localStorage.setItem(themeKey,themeMode);}catch{}applyTheme();b.closest('details')?.removeAttribute('open');}));
  document.querySelectorAll('[data-palette]').forEach(b=>b.addEventListener('click',()=>{applyPalette(b.dataset.palette);b.closest('details')?.removeAttribute('open');}));
  system.addEventListener?.('change',()=>{if(themeMode==='system')applyTheme();});
  applyPalette(palette);applyTheme();
  const graph=document.getElementById('creative-flow');let visible=true;
  function sync(){if(!graph)return;if(reduce.matches||document.hidden||!visible)graph.pauseAnimations?.();else graph.unpauseAnimations?.();}
  if(graph&&'IntersectionObserver'in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();},{rootMargin:'90px'}).observe(graph);
  document.addEventListener('visibilitychange',sync);reduce.addEventListener?.('change',sync);sync();
})();
