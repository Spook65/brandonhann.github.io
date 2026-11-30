// A single, event-driven light reveal on existing pixels. No animation loop.
(() => {
  const hero=document.querySelector('.hero');
  const light=hero?.querySelector('.scene-light');
  if(!hero || !light || !window.matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)').matches)return;
  let frame=0,desiredX=0,desiredY=0;
  const paint=()=>{frame=0;light.style.setProperty('--light-x',desiredX+'px');light.style.setProperty('--light-y',desiredY+'px')};
  hero.addEventListener('pointermove',(event)=>{
    const rect=hero.getBoundingClientRect();
    const x=event.clientX-rect.left,y=event.clientY-rect.top;
    // Reserve the skyline and boat. The interaction happens in underwater space.
    if(y<rect.height*.30){light.classList.remove('visible');return;}
    desiredX=x;desiredY=y;light.classList.add('visible');
    if(!frame)frame=requestAnimationFrame(paint);
  },{passive:true});
  hero.addEventListener('pointerleave',()=>{light.classList.remove('visible');if(frame){cancelAnimationFrame(frame);frame=0;}},{passive:true});
  window.addEventListener('pagehide',()=>{if(frame)cancelAnimationFrame(frame)},{once:true});
})();

// V15.1: boat hotspot is computed from original pixel coordinates and object-fit: cover.
// Reuses existing pointer movement; no extra render loop or new geometry.
(()=>{
 const hero=document.querySelector('.hero'), glow=hero?.querySelector('.boat-glow');
 if(!hero||!glow||!matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)').matches)return;
 const images=[[1672,941,268,116],[941,1672,194,275]];
 let near=false;
 function update(event){
   const box=hero.getBoundingClientRect();
   const mobile=matchMedia('(max-width:740px)').matches;
   const [iw,ih,cx,cy]=images[Number(mobile)];
   const scale=Math.max(box.width/iw,box.height/ih);
   const x=(iw*scale-box.width)/2, y=(ih*scale-box.height)/2;
   const px=cx*scale-x,py=cy*scale-y;
   const close=Math.hypot(event.clientX-box.left-px,event.clientY-box.top-py)<Math.max(60,90*scale);
   if(close!==near){near=close;glow.classList.toggle('near',close)}
 }
 hero.addEventListener('pointermove',update,{passive:true});
 hero.addEventListener('pointerleave',()=>{near=false;glow.classList.remove('near')},{passive:true});
 window.addEventListener('blur',()=>{near=false;glow.classList.remove('near')});
})();

// V15.2: pointer only, no autoplay, no sound, no extra draw loop.
(() => {
  const hero=document.getElementById('home');
  const reticle=document.getElementById('sonar-reticle');
  if(!hero||!reticle||!matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)').matches)return;
  const blockers=[...hero.querySelectorAll('.small-intro,.hero h1,.hero-text p,.hero-foot a')];
  let frame=0,x=-100,y=-100,active=false;
  const reset=()=>{active=false;hero.classList.remove('sonar-active');if(frame){cancelAnimationFrame(frame);frame=0;}};
  const draw=()=>{frame=0;reticle.style.transform=`translate3d(${Math.round(x-13.5)}px,${Math.round(y-13.5)}px,0)`;};
  function move(event){
    if(event.pointerType && event.pointerType!=='mouse' && event.pointerType!=='pen'){reset();return;}
    const rect=hero.getBoundingClientRect();
    x=event.clientX-rect.left;y=event.clientY-rect.top;
    const inWater=y>=rect.height*.30;
    const onContent=blockers.some(el=>{const r=el.getBoundingClientRect();return event.clientX>=r.left-12&&event.clientX<=r.right+12&&event.clientY>=r.top-12&&event.clientY<=r.bottom+12});
    const onInteractive=!!event.target.closest('a,button,summary,input,textarea,select');
    const next=inWater&&!onContent&&!onInteractive;
    if(next!==active){active=next;hero.classList.toggle('sonar-active',active)}
    if(active&&!frame)frame=requestAnimationFrame(draw);
  }
  hero.addEventListener('pointermove',move,{passive:true});
  hero.addEventListener('pointerleave',reset,{passive:true});
  hero.addEventListener('pointercancel',reset,{passive:true});
  window.addEventListener('blur',reset);
  window.addEventListener('scroll',reset,{passive:true});
  window.addEventListener('pagehide',reset,{once:true});
})();

