(()=>{
 'use strict';
 const reduce=matchMedia('(prefers-reduced-motion:reduce)');
 const root=document.documentElement;
 const arrivalKey='reef-resume-arrival';
 const folder=new URL('.',location.href);
 const viewer=new URL('resume-view.html',folder);
 const interactive=new URL('index.html',folder);
 const standalone=new URL('resume.html',folder);
 let overlay,finishTimer=0,pdfTimer=0,arriving=false,leaving=false;

 function prepareOverlay(){
   if(overlay)return overlay;
   overlay=document.getElementById('route-transition');
   if(!overlay)return null;
   const columns=18,rows=12,tiles=document.createDocumentFragment();
   for(let y=0;y<rows;y++)for(let x=0;x<columns;x++){
     const tile=document.createElement('i');
     const radial=Math.hypot((x-(columns-1)/2)/columns,(y-(rows-1)/2)/rows);
     const delay=Math.round(Math.max(0,(.56-radial)*370)+((x*7+y*11)%4)*12);
     const tint=(x*11+y*7)%9;
     tile.style.setProperty('--reef-delay',delay+'ms');
     tile.style.setProperty('--encounter-ink',tint===0?'#11232d':tint===2?'#08141d':'#02070c');
     tiles.appendChild(tile);
   }
   overlay.replaceChildren(tiles);
   return overlay;
 }
 function end(){
   clearTimeout(finishTimer);
   overlay?.classList.remove('is-running','is-document-transition');
 }
 function reveal(documentTransition=false){
   if(!prepareOverlay())return;
   if(overlay.classList.contains('is-running')){
     end();
     void overlay.offsetWidth;
   }
   overlay.classList.toggle('is-document-transition',documentTransition);
   overlay.classList.add('is-running');
   finishTimer=setTimeout(end,1120);
 }
 function uncover(){
   if(!arriving)return;
   clearTimeout(pdfTimer);
   arriving=false;
   if(!reduce.matches)reveal(true);
   root.classList.remove('reef-document-cover');
 }
 function revealWhenReady(){
   if(!arriving)return;
   if(location.pathname===viewer.pathname&&document.readyState!=='complete'){
     // Keep the PDF's initial blank surface covered while the browser loads it.
     root.classList.add('reef-awaiting-pdf');
     if(!pdfTimer)pdfTimer=setTimeout(uncover,1500);
   }else{
     uncover();
   }
 }
 function arrive(){
   if(arriving||overlay?.classList.contains('is-document-transition')||reduce.matches)return;
   arriving=true;
   root.classList.add('reef-document-cover');
   if(document.readyState!=='loading')revealWhenReady();
 }

 function kind(value){
   if(!value)return '';
   const url=new URL(value,location.href);
   if(url.origin!==folder.origin)return '';
   if(url.pathname===viewer.pathname)return 'viewer';
   if(url.pathname===standalone.pathname)return 'resume';
   if((url.pathname===interactive.pathname||url.pathname===folder.pathname)&&
      /^#(?:\/resume(?:#|$)|resume$|skills$|education$|experience$|projects-on-resume$|leadership$)/.test(url.hash))return 'resume';
   return '';
 }
 function resumePair(from,to){
   const source=kind(from),destination=kind(to);
   return !!source&&!!destination&&source!==destination;
 }
 function markArrival(url){
   try{sessionStorage.setItem(arrivalKey,JSON.stringify({url,time:Date.now()}))}catch{}
 }
 function takeArrival(){
   try{
     const entry=JSON.parse(sessionStorage.getItem(arrivalKey));
     if(!entry)return false;
     if(Date.now()-entry.time>30000){sessionStorage.removeItem(arrivalKey);return false}
     if(entry.url!==location.href)return false;
     sessionStorage.removeItem(arrivalKey);
     return true;
   }catch{return false}
 }
 function skipNative(transition){
   if(!transition)return;
   transition.ready.catch(()=>{});
   transition.skipTransition();
 }

 // The head script runs before the destination's first paint. On a history
 // traversal, pageswap hands the same cover to the incoming document or BFCache entry.
 if(takeArrival())arrive();
 window.addEventListener('pageswap',event=>{
   const {activation,viewTransition}=event;
   const from=activation?.from?.url||location.href;
   const to=activation?.entry?.url;
   if(reduce.matches||(!leaving&&activation?.navigationType!=='traverse')||!resumePair(from,to)){
     skipNative(viewTransition);
     return;
   }
   viewTransition?.ready.catch(()=>{});
   root.classList.add('reef-document-cover');
   markArrival(to);
 });
 window.addEventListener('pagereveal',event=>{
   const activation=window.navigation?.activation;
   if(takeArrival()||(event.viewTransition&&activation?.navigationType==='traverse'&&resumePair(activation.from?.url,location.href)))arrive();
   // Use the shared pixel grid to unveil the live destination.
   skipNative(event.viewTransition);
 });
 window.addEventListener('pageshow',()=>{if(takeArrival())arrive()});
 document.addEventListener('DOMContentLoaded',()=>{
   prepareOverlay();
   revealWhenReady();
 },{once:true});
 window.addEventListener('load',()=>{
   root.classList.remove('reef-awaiting-pdf');
   uncover();
 },{once:true});

 document.addEventListener('click',event=>{
   const link=event.target.closest('a[data-resume-transition],a[data-link]');
   if(!link||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.altKey||event.shiftKey)return;
   if(link.hasAttribute('data-resume-transition')){
     if(reduce.matches||link.hasAttribute('target')||link.hasAttribute('download')||!resumePair(location.href,link.href))return;
     event.preventDefault();
     if(leaving)return;
     leaving=true;
     root.classList.add('reef-document-cover');
     // Two frames allow the solid cover to paint before requesting the next document.
     requestAnimationFrame(()=>requestAnimationFrame(()=>{
       if(!leaving)return;
       if(!reduce.matches)markArrival(link.href);
       location.assign(link.href);
     }));
     return;
   }

   const raw=link.getAttribute('href');
   if(!raw||!window.ReefRouter)return;
   const full=raw.startsWith('#/')?raw.slice(1):raw;
   const [path,anchor='']=full.split('#');
   if(!path.startsWith('/')||path===window.ReefRouter.current())return;
   event.preventDefault();
   event.stopImmediatePropagation();
   if(!reduce.matches)reveal();
   window.ReefRouter.navigate(path,anchor);
 },true);
 function reset(){
   end();
   clearTimeout(pdfTimer);
   pdfTimer=0;
   arriving=false;
   root.classList.remove('reef-document-cover','reef-awaiting-pdf');
 }
 window.addEventListener('pagehide',()=>{leaving=false;reset()});
 reduce.addEventListener('change',()=>{if(reduce.matches)reset()});
})();
