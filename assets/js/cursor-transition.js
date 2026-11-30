
(()=>{'use strict';
 // The tab identity changes only when the browser tab is hidden.
 const favicon=document.createElement('link');favicon.rel='icon';favicon.type='image/svg+xml';favicon.id='reef-tab-icon';document.head.appendChild(favicon);
 const activeSvg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#071820"/><text x="9" y="44" font-family="Georgia,serif" font-size="41" font-weight="bold" fill="#efece5">bh</text><path d="M43 54l9-16 9 16c-6-3-12-3-18 0Z" fill="#9ac9c8"/></svg>`;
 const awaySvg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#071820"/><path d="M5 48c8-2 15-2 22 0s14 2 21 0 11-2 16 0" stroke="#9ac9c8" stroke-width="3" fill="none"/><path d="M18 44 33 12 47 44c-10-6-20-6-29 0Z" fill="#b3c5c1"/><circle cx="50" cy="14" r="5" fill="#ab9ae1"/></svg>`;
 const svgData=s=>'data:image/svg+xml,'+encodeURIComponent(s);
 function syncTab(){
   document.documentElement.toggleAttribute('data-page-hidden',document.hidden);
   if(document.hidden){document.title='The reef awaits · bh.';favicon.href=svgData(awaySvg)}
   else{const route=window.ReefRouter?.current()||'/';const label=route==='/'?'Home':route.slice(1).replace(/^./,c=>c.toUpperCase()).replace(/-/g,' ');document.title=label+' — Brandon Hann';favicon.href=svgData(activeSvg)}
 }
 document.addEventListener('visibilitychange',syncTab);
 window.addEventListener('reef:routechange',()=>{if(!document.hidden)syncTab()});syncTab();
 // Custom pointer, not a decorative follower: the SVG tip at (1,1) is always
 // mapped directly to the real pointing hotspot (clientX, clientY).
 const fine=matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
 if(!fine.matches)return;
 const lightbox=document.getElementById('gallery-lightbox');
 const pointer=document.createElement('span');pointer.className='reef-cursor';pointer.setAttribute('aria-hidden','true');
 pointer.innerHTML=`<svg viewBox="0 0 31 34" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
 <path class="reef-pointer-body" d="M1.3 1.2 L3.9 29.8 C9.1 22.4 17.8 20.6 29 23.4 C23.8 13.1 14 6.4 1.3 1.2 Z" fill="#e5f5eb" stroke="#062933" stroke-width="2" stroke-linejoin="round"/>
 <path d="M5.4 10.5 Q12.2 16.1 20.9 19.9" fill="none" stroke="#66a5ab" stroke-width="1.3" stroke-linecap="round"/>
 <path d="M9.2 25.5 Q15.1 24.1 20.1 27.7" fill="none" stroke="#9ecac6" stroke-width="1.4" opacity=".55"/>
 </svg>`;
 document.body.appendChild(pointer);document.documentElement.classList.add('reef-custom-cursor');
 const wakes=[0,1].map(i=>{const el=document.createElement('span');el.className='reef-wake';el.dataset.wakeIndex=String(i);el.setAttribute('aria-hidden','true');document.body.appendChild(el);return el});
 const points=wakes.map(()=>({x:0,y:0}));let x=0,y=0,initialized=false,raf=0,lastMove=0;
 const hide=()=>{pointer.classList.remove('is-visible','is-pressed');wakes.forEach(w=>w.classList.remove('visible'))};
 const setInteractive=target=>pointer.classList.toggle('is-interactive',!!target?.closest('a,button,summary,input,select,textarea,label,[role="button"]'));
 const draw=now=>{
   raf=0;if(!fine.matches||document.hidden){hide();return}
   let stillMoving=false;
   points.forEach((p,i)=>{
     const target=i===0?{x,y}:points[i-1];const speed=i===0?.26:.17;
     p.x+=(target.x-p.x)*speed;p.y+=(target.y-p.y)*speed;
     wakes[i].style.transform=`translate3d(${Math.round(p.x-8)}px,${Math.round(p.y+12)}px,0)`;
     stillMoving=stillMoving||Math.abs(target.x-p.x)+Math.abs(target.y-p.y)>1;
   });
   if(now-lastMove>250)wakes.forEach(w=>w.classList.remove('visible'));
   if(stillMoving||now-lastMove<290)raf=requestAnimationFrame(draw);
 };
 const move=e=>{
   if(!fine.matches||(e.pointerType!=='mouse'&&e.pointerType!=='pen'))return;
   // Keep the hotspot current while CSS displays the static cursor in the top layer.
   x=e.clientX;y=e.clientY;
   pointer.style.transform=`translate3d(${x}px,${y}px,0)`;
   pointer.classList.add('is-visible');
   if(lightbox?.open)return;
   setInteractive(e.target);
   if(!initialized){points.forEach(p=>{p.x=x;p.y=y});initialized=true;}
   lastMove=performance.now();wakes.forEach(w=>w.classList.add('visible'));
   if(!raf)raf=requestAnimationFrame(draw);
 };
 document.addEventListener('pointermove',move,{passive:true});
 document.addEventListener('pointerdown',e=>{
   if(e.button!==0||e.pointerType==='touch'||!fine.matches)return;
   move(e);
   if(lightbox?.open)return;
   pointer.classList.add('is-pressed');
   const ripple=document.createElement('span');ripple.className='reef-click-echo';ripple.style.left=e.clientX+'px';ripple.style.top=e.clientY+'px';ripple.setAttribute('aria-hidden','true');document.body.appendChild(ripple);
   ripple.addEventListener('animationend',()=>ripple.remove(),{once:true});
 },{passive:true});
 if(lightbox){
   new MutationObserver(()=>{
     if(lightbox.open){
       if(raf)cancelAnimationFrame(raf);
       raf=0;initialized=false;
       pointer.classList.remove('is-pressed');
       wakes.forEach(w=>w.classList.remove('visible'));
       document.querySelectorAll('.reef-click-echo').forEach(echo=>echo.remove());
     }else{
       setInteractive(document.elementFromPoint(x,y));
     }
   }).observe(lightbox,{attributes:true,attributeFilter:['open']});
 }
 document.addEventListener('pointerup',()=>pointer.classList.remove('is-pressed'),{passive:true});
 document.addEventListener('pointercancel',()=>pointer.classList.remove('is-pressed'),{passive:true});
 document.addEventListener('mouseout',e=>{if(!e.relatedTarget)hide()});
 window.addEventListener('blur',hide);document.addEventListener('visibilitychange',()=>{if(document.hidden)hide()});
 window.addEventListener('pagehide',()=>{if(raf)cancelAnimationFrame(raf);hide()});
 fine.addEventListener('change',()=>{document.documentElement.classList.toggle('reef-custom-cursor',fine.matches);if(!fine.matches)hide()});
})();
