/** V15.16 — Suspended credential: small 2D Verlet/PBD model, no external dependency.
 * The object and the rope share one physical anchor. Runs only while moving and visible.
 * Inspired by the *technique*, not copied implementation, of xu-yaoting/hanging-pass (MIT).
 */
(()=>{
'use strict';
const stage=document.getElementById('badge-stage');
const mover=document.getElementById('badge-mover');
const pass=document.getElementById('dive-pass');
const svg=document.getElementById('lanyard-svg');
const attachments=mover?.querySelectorAll('.clip-attachment');
const left=document.getElementById('lanyard-left'),right=document.getElementById('lanyard-right');
const stitchLeft=document.getElementById('lary-stitch-left'),stitchRight=document.getElementById('lary-stitch-right');
const weaveLeft=document.getElementById('ribbon-weave-left'),weaveRight=document.getElementById('ribbon-weave-right');
if(!stage||!mover||!pass||!svg||!left||!right||attachments.length!==2)return;
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
const state={center:0,restY:0,anchorY:-78,length:0,x:0,y:0,px:0,py:0,angle:0,frame:0,drag:false,id:null,startClientX:0,startClientY:0,startX:0,startY:0,lastX:0,lastY:0,lastTime:0,launchX:0,launchY:0,moved:false,suppressClick:false,quiet:0,lastFrame:0};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const classic=new URLSearchParams(location.search).get('badge')==='classic';
document.documentElement.dataset.badgeMode=classic?'classic':'physical';
const depth={yaw:0,pitch:0,vyaw:0,vpitch:0,roll:0,vroll:0};

function size(){
 state.center=stage.clientWidth*.5;
 state.restY=parseFloat(getComputedStyle(mover).top)||130;
 state.anchorY=stage.clientWidth<370?-59:-84;
 state.length=state.restY-48-state.anchorY;
 if(!state.drag){state.x=state.px=state.center;state.y=state.py=state.restY;state.angle=0}
 render();
}
function strapCurve(side,endpoint){
 // The visual SVG uses CSS pixels. The simulation keeps its own fixed anchor.
 const ax=state.center+side*Math.min(82,state.center*.40);
 const ay=-12; // Tuck the upper ends behind the header.
 const {x:ex,y:ey}=endpoint,dx=ex-ax,dy=ey-ay;
 const sag=clamp(Math.abs(dx)*.13,2,26);
 return [[ax,ay],[ax+dx*.12,ay+dy*.36+sag],[ex-dx*.15,ey-dy*.33+sag],[ex,ey]];
}
const pathPoint=point=>point.map(value=>value.toFixed(2)).join(' ');
function strapPath([p0,p1,p2,p3]){
 return `M${pathPoint(p0)} C${pathPoint(p1)} ${pathPoint(p2)} ${pathPoint(p3)}`;
}
function ribbonOutline([p0,p1,p2,p3],side){
 // The ribbon twists along the curve and folds into the ring at its tip.
 const pos=(t)=>{const u=1-t;return [u*u*u*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t*t*t*p3[0],u*u*u*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t*t*t*p3[1]]};
 const upper=[],lower=[];
 for(let i=0;i<=24;i++){
   const t=i/24,p=pos(t),a=pos(Math.max(0,t-.008)),b=pos(Math.min(1,t+.008));
   const len=Math.max(.01,Math.hypot(b[0]-a[0],b[1]-a[1]));
   const nx=-(b[1]-a[1])/len,ny=(b[0]-a[0])/len;
   const twist=.64+.36*Math.cos(Math.PI*2*t+side*.65+clamp((state.x-state.center)/240,-.8,.8));
   const width=(6.9+2*Math.sin(Math.PI*t))*Math.max(.43,twist)*(1-.5*t**4);
   upper.push([p[0]+nx*width,p[1]+ny*width]);lower.push([p[0]-nx*width,p[1]-ny*width]);
 }
 return `M${upper.map(pathPoint).join(' L')} L${lower.reverse().map(pathPoint).join(' L')} Z`;
}
function render(){
 const dx=state.x-state.center,dy=state.y-state.restY;
 mover.style.setProperty('--x',dx.toFixed(2)+'px');
 mover.style.setProperty('--y',dy.toFixed(2)+'px');
 mover.style.setProperty('--rot',state.angle.toFixed(2)+'deg');
 if(!classic){
   stage.style.setProperty('--yaw',depth.yaw.toFixed(2)+'deg');
   stage.style.setProperty('--material-roll',depth.roll.toFixed(2)+'deg');
   stage.style.setProperty('--pitch',depth.pitch.toFixed(2)+'deg');
   stage.style.setProperty('--specular',Math.round(clamp(50+depth.yaw*1.15,18,82))+'%');
   stage.style.setProperty('--specular-strength',(Math.min(.44,.16+Math.abs(depth.yaw)*.011+Math.abs(depth.pitch)*.004)).toFixed(3));
 }
 if(!state.center||!visible())return;
 const screenToSvg=svg.getScreenCTM()?.inverse();
 if(!screenToSvg)return;
 // Measure the real ring after moving it, including the resting cant and swing.
 const curves=[...attachments].map((attachment,index)=>{
   const {left,top}=attachment.getBoundingClientRect();
   const point=new DOMPoint(left,top).matrixTransform(screenToSvg);
   return strapCurve(index===0?-1:1,point);
 });
 const [leftCurve,rightCurve]=curves;
 const lp=strapPath(leftCurve),rp=strapPath(rightCurve);
 left.setAttribute('d',classic?lp:ribbonOutline(leftCurve,-1));
 right.setAttribute('d',classic?rp:ribbonOutline(rightCurve,1));
 if(stitchLeft)stitchLeft.setAttribute('d',lp);
 if(stitchRight)stitchRight.setAttribute('d',rp);
 if(weaveLeft)weaveLeft.setAttribute('d',classic?'':left.getAttribute('d'));
 if(weaveRight)weaveRight.setAttribute('d',classic?'':right.getAttribute('d'));
}
function stop(){if(state.frame)cancelAnimationFrame(state.frame);state.frame=0;state.lastFrame=0;}
function reset(){stop();state.drag=false;stage.classList.remove('dragging');state.x=state.px=state.center;state.y=state.py=state.restY;state.angle=state.quiet=0;depth.yaw=depth.pitch=depth.vyaw=depth.vpitch=depth.roll=depth.vroll=0;render();}
function visible(){return document.visibilityState==='visible'&&document.body.dataset.page==='portfolio'&&!stage.closest('[hidden]')}
function tick(now){
 state.frame=0;
 if(state.drag||reduce.matches||!visible())return;
 const elapsed=state.lastFrame?Math.min(34,now-state.lastFrame):16.67;
 state.lastFrame=now;
 const steps=Math.max(1,Math.min(3,Math.ceil(elapsed/16.67)));
 for(let n=0;n<steps;n++){
   const vx=(state.x-state.px)*.983,vy=(state.y-state.py)*.983;
   const oldX=state.x,oldY=state.y;
   state.x+=vx;state.y+=vy+1400/3600;
   state.px=oldX;state.py=oldY;
   // Position-based distance constraint: the strap is taut at its full length.
   const dx=state.x-state.center,dy=state.y-48-state.anchorY;
   const len=Math.max(.001,Math.hypot(dx,dy));
   state.x=state.center+dx/len*state.length;
   state.y=state.anchorY+48+dy/len*state.length;
 }
 const vx=state.x-state.px;
 const dx=state.x-state.center;
 const target=clamp(-Math.atan2(dx,state.y-48-state.anchorY)*180/Math.PI*.38+vx*.65,-27,27);
 state.angle+=(target-state.angle)*.13;
 if(!classic){
   const targetYaw=clamp(-dx*.12+vx*1.0,-23,23);
   const targetPitch=clamp(-(state.y-state.restY)*.075,-13,13);
   depth.vyaw=(depth.vyaw+(targetYaw-depth.yaw)*.072)*.83;
   depth.vpitch=(depth.vpitch+(targetPitch-depth.pitch)*.085)*.84;
   depth.yaw=clamp(depth.yaw+depth.vyaw,-27,27);
   depth.pitch=clamp(depth.pitch+depth.vpitch,-16,16);
   const targetRoll=clamp(-dx*.04+vx*.36,-7,7);
   depth.vroll=(depth.vroll+(targetRoll-depth.roll)*.06)*.78;
   depth.roll=clamp(depth.roll+depth.vroll,-9,9);
 }
 render();
 if(Math.abs(dx)<.40&&Math.abs(state.y-state.restY)<.4&&Math.abs(vx)<.20&&Math.abs(state.angle)<.35)state.quiet++;
 else state.quiet=0;
 if(state.quiet>17){reset();return}
 state.frame=requestAnimationFrame(tick);
}
function start(){stop();state.quiet=0;if(!reduce.matches&&visible())state.frame=requestAnimationFrame(tick);}
function limitGrab(x,y){
 let dx=x-state.center,dy=y-48-state.anchorY;
 const length=Math.hypot(dx,dy);
 if(length>state.length*1.035){const scale=state.length*1.035/length;dx*=scale;dy*=scale}
 return {x:state.center+dx,y:state.anchorY+48+dy};
}
pass.addEventListener('pointerdown',e=>{
 if(reduce.matches||e.button!==0||!visible())return;
 stop();state.drag=true;state.id=e.pointerId;state.startClientX=e.clientX;state.startClientY=e.clientY;state.startX=state.x;state.startY=state.y;state.lastX=state.x;state.lastY=state.y;state.lastTime=performance.now();state.launchX=state.launchY=0;state.moved=false;
 pass.setPointerCapture(e.pointerId);stage.classList.add('dragging');
});
pass.addEventListener('pointermove',e=>{
 if(!state.drag||e.pointerId!==state.id)return;
 const dx=e.clientX-state.startClientX,dy=e.clientY-state.startClientY;
 if(Math.abs(dx)+Math.abs(dy)>6)state.moved=true;
 const now=performance.now(),dt=Math.max(8,now-state.lastTime);
 const pt=limitGrab(state.startX+dx,state.startY+dy);
 state.launchX=clamp((pt.x-state.lastX)*16.67/dt,-27,27);
 state.launchY=clamp((pt.y-state.lastY)*16.67/dt,-24,24);
 state.x=pt.x;state.y=pt.y;
 state.angle=clamp(-(state.x-state.center)*.14,-28,28);
 if(!classic){
   const ax=stage.getBoundingClientRect();
   const localX=e.clientX-ax.left-state.x;
   depth.yaw=clamp(-(state.x-state.center)*.17+state.launchX*.28+localX*.03,-26,26);
   depth.pitch=clamp((state.y-state.restY)*-.09+state.launchY*.20,-15,15);
   depth.roll=clamp(-state.launchX*.16,-5,5);
 }
 state.lastX=state.x;state.lastY=state.y;state.lastTime=now;
 render();
});
function release(e,cancelled=false){
 if(!state.drag||e.pointerId!==state.id)return;
 state.drag=false;state.id=null;stage.classList.remove('dragging');
 if(state.moved||cancelled){
   state.suppressClick=true;
   const heldFor=performance.now()-state.lastTime;
   const momentum=heldFor>140?0:1;
   state.px=state.x-state.launchX*.80*momentum;
   state.py=state.y-state.launchY*.65*momentum;
   if(!classic){depth.vyaw=clamp(state.launchX*.13,-3.6,3.6);depth.vpitch=clamp(state.launchY*.1,-2.5,2.5)}
   start();
 }else{state.suppressClick=false;reset()}
}
pass.addEventListener('pointerup',e=>release(e));
pass.addEventListener('pointerleave',()=>{
 if(classic||state.drag||state.frame||reduce.matches)return;
 depth.yaw=depth.pitch=depth.roll=0;render();
});
pass.addEventListener('pointermove',e=>{
 if(classic||state.drag||state.frame||reduce.matches||e.pointerType==='touch')return;
 const box=pass.getBoundingClientRect(),xp=(e.clientX-box.left)/box.width-.5,yp=(e.clientY-box.top)/box.height-.5;
 depth.yaw=clamp(xp*11,-6,6);depth.pitch=clamp(-yp*8,-4,4);render();
});
pass.addEventListener('pointercancel',e=>release(e,true));
pass.addEventListener('lostpointercapture',e=>{if(state.drag&&state.id===e.pointerId)release(e,true)});
function flip(){const flipped=!pass.classList.contains('is-flipped');pass.classList.toggle('is-flipped',flipped);pass.setAttribute('aria-pressed',String(flipped));pass.setAttribute('aria-label',flipped?'Show front of Midnight Reef pass':'Turn over Midnight Reef pass')}
pass.addEventListener('click',e=>{if(state.suppressClick){e.preventDefault();state.suppressClick=false;return}flip()});
pass.addEventListener('keydown',e=>{if(e.key==='Escape'&&pass.classList.contains('is-flipped')){flip();e.preventDefault()}});
window.addEventListener('resize',()=>{stop();size()},{passive:true});
window.addEventListener('reef:routechange',()=>{if(!visible())reset();else size()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else if(visible())reset()});
reduce.addEventListener('change',()=>reset());
if('ResizeObserver' in window)new ResizeObserver(()=>{if(!state.drag)size()}).observe(stage);
requestAnimationFrame(size);
})();
