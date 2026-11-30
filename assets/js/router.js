/** V15.12 — tiny history router. All views stay mounted; radio lives in the shell. */
(()=>{
 'use strict';
 const pages=new Map([...document.querySelectorAll('.route-page')].map(el=>[el.dataset.route,el]));
 const nav=[...document.querySelectorAll('#nav-links a[data-link]')];
 const header=document.getElementById('header'),menu=document.getElementById('menu-toggle'),links=document.getElementById('nav-links'),fill=document.getElementById('progress-fill');
 const mobileNav=matchMedia('(max-width:740px)');
 // All supported hosts serve a static document; no server-side route rewrites.
 const hashRoutes=true;
 let current='/', pendingFrame=0;
 const rememberedScroll=new Map();
 const canonical=path=>pages.has(path.replace(/\/$/,'')||'/')?(path.replace(/\/$/,'')||'/'):'/';
 const aliases=Object.freeze({hero:['/','home'],about:['/','featured'],projects:['/portfolio','portfolio-index'],resume:['/resume',''],skills:['/resume','skills'],contact:['/','site-footer'],beyond:['/memories',''],contributions:['/portfolio','portfolio-index'],'project-cuda-mandelbrot':['/portfolio','project-cura'],'project-performance-lab':['/portfolio','project-oddworks'],'project-systems-grid':['/portfolio','portfolio-index'],'project-mapetite':['/portfolio','project-mapetite']});
 const decode=value=>{try{return decodeURIComponent(value)}catch{return ''}};
 function routeAnchor(path,anchor){
   const el=anchor&&document.getElementById(anchor);
   return el&&(pages.get(path)?.contains(el)||anchor==='site-footer'||anchor==='main-content')?anchor:'';
 }
 function parseHash(hash,active='/'){
   const raw=hash.replace(/^#/,'');
   if(raw.startsWith('/')){const [p,a='']=raw.split('#');const path=canonical(p);return {path,anchor:routeAnchor(path,decode(a))}}
   const id=decode(raw);
   if(Object.hasOwn(aliases,id)){const [path,anchor]=aliases[id];return {path,anchor}}
   if(id==='main-content'||id==='site-footer')return {path:active,anchor:id};
   const el=id&&document.getElementById(id);const route=el?.closest?.('.route-page')?.dataset.route;
   return route&&pages.has(route)?{path:route,anchor:id}:{path:'/',anchor:''};
 }
 let seenHash=location.hash;
 function urlFor(path,anchor=''){return '#'+path+(anchor?'#'+encodeURIComponent(anchor):'')}
 function syncFromLocation(){if(location.hash===seenHash)return;seenHash=location.hash;const dest=parseHash(seenHash,current);display(dest.path,{anchor:dest.anchor,restore:!dest.anchor})}
 function setMenu(open,{restoreFocus=false}={}){
   open=mobileNav.matches&&open;
   header.classList.toggle('open',open);
   links.inert=mobileNav.matches&&!open;
   menu.setAttribute('aria-expanded',String(open));
   menu.setAttribute('aria-label',open?'Close navigation menu':'Open navigation menu');
   if(open)links.querySelector('a')?.focus();
   else if(restoreFocus)menu.focus({preventScroll:true});
 }
 function updateProgress(){pendingFrame=0;header.classList.toggle('scrolled',window.scrollY>20||current!=='/');const length=Math.max(0,document.documentElement.scrollHeight-innerHeight);fill.style.transform=`scaleX(${length?Math.min(1,Math.max(0,scrollY/length)):0})`}
 function scheduleProgress(){if(!pendingFrame)pendingFrame=requestAnimationFrame(updateProgress)}
 function display(path,{restore=false,anchor='',focus=false}={}){
   current=canonical(path);for(const [key,page] of pages){page.hidden=key!==current;page.setAttribute('aria-hidden',String(key!==current))}
   document.body.dataset.page=current==='/'?'home':current.slice(1);
   nav.forEach(link=>{if((hashRoutes?(link.getAttribute('href').replace(/^#/,'')||'/'):new URL(link.href,location.href).pathname)===current)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current')});
   setMenu(false,{restoreFocus:!focus&&mobileNav.matches&&links.contains(document.activeElement)});
   document.title=(current==='/'?'Home':current.slice(1)[0].toUpperCase()+current.slice(2))+' — Brandon Hann';
   if(anchor){
     // An explicit destination is a user-requested scroll, not a route reset.
     requestAnimationFrame(()=>{
       window.scrollTo({top:0,behavior:'instant'});
       requestAnimationFrame(()=>document.getElementById(anchor)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth',block:'start'}));
     });
   }
   else {requestAnimationFrame(()=>window.scrollTo({top:restore?rememberedScroll.get(current)||0:0,behavior:'instant'}))}
   requestAnimationFrame(()=>{scheduleProgress();window.dispatchEvent(new Event('reef:routechange'))});
   if(focus){const h=pages.get(current)?.querySelector('h1');if(h){h.setAttribute('tabindex','-1');h.focus({preventScroll:true})}}
 }
 function navigate(path,anchor=''){
   path=canonical(path);rememberedScroll.set(current,window.scrollY);
   anchor=routeAnchor(path,anchor);
   const next=urlFor(path,anchor);
   if(location.hash!==next){if(location.protocol==='file:'){location.hash=next}else{try{history.pushState({reef:true},'',next)}catch{location.hash=next}}}
   seenHash=location.hash;
   display(path,{anchor,focus:true});
 }
 document.addEventListener('click',e=>{
   const target=e.target.closest('a[data-link],a[data-scroll-target]');if(!target||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
   const raw=target.getAttribute('href')||'';
   if(!raw.startsWith('#/')&&!raw.startsWith('/'))return;
   const dest=parseHash(raw.startsWith('#')?raw:'#'+raw,current);
   e.preventDefault();navigate(dest.path,target.dataset.scrollTarget||dest.anchor);
 });
 document.querySelectorAll('a[data-link]').forEach(a=>{const href=a.getAttribute('href');if(href&&href.startsWith('/'))a.setAttribute('href','#'+href)});
 const skip=document.querySelector('.skip-link');
 skip?.addEventListener('click',e=>{e.preventDefault();const main=document.getElementById('main-content');main.setAttribute('tabindex','-1');main.focus();main.scrollIntoView({behavior:'instant'});});
 menu.addEventListener('click',()=>setMenu(!header.classList.contains('open')));
 document.addEventListener('keydown',e=>{
   if(e.key!=='Escape'||e.defaultPrevented||!header.classList.contains('open'))return;
   e.preventDefault();
   setMenu(false,{restoreFocus:true});
 });
 document.addEventListener('focusin',e=>{
   if(header.classList.contains('open')&&e.target!==menu&&!links.contains(e.target))setMenu(false);
 });
 document.addEventListener('pointerdown',e=>{
   if(header.classList.contains('open')&&!header.contains(e.target))setMenu(false,{restoreFocus:links.contains(document.activeElement)});
 });
 mobileNav.addEventListener('change',()=>{
   const navFocused=links.contains(document.activeElement);
   const toggleFocused=document.activeElement===menu;
   setMenu(false,{restoreFocus:mobileNav.matches&&navFocused});
   if(!mobileNav.matches&&toggleFocused)(nav.find(link=>link.hasAttribute('aria-current'))||nav[0])?.focus({preventScroll:true});
 });
 window.addEventListener('popstate',syncFromLocation);
 window.addEventListener('hashchange',syncFromLocation);
 window.addEventListener('scroll',scheduleProgress,{passive:true});window.addEventListener('resize',scheduleProgress);
 window.addEventListener('reef:layoutchange',scheduleProgress);
 if('ResizeObserver'in window){const ro=new ResizeObserver(scheduleProgress);pages.forEach(p=>ro.observe(p))}
 history.scrollRestoration='manual';
 // The retired Guardian entry point always opens Home. Keep other query values.
 const entry=new URL(location.href);
 const retiredGuardian=entry.searchParams.getAll('experience').includes('guardian');
 if(retiredGuardian){
   entry.searchParams.delete('experience');
   entry.hash='#/';
   try{history.replaceState(history.state,'',entry.href)}catch{}
   seenHash=location.hash;
 }
 const initial=retiredGuardian?{path:'/',anchor:''}:parseHash(location.hash);
 display(initial.path,{anchor:initial.anchor,restore:false});
 window.ReefRouter=Object.freeze({navigate,current:()=>current});
})();
