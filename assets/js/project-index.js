/** V15.11 — compact portfolio index; one owner for active project and filters. */
(()=>{
 'use strict';
 const items=[...document.querySelectorAll('.index-item')];
 const filterButtons=[...document.querySelectorAll('.filter-button')];
 const indexCounter=document.getElementById('index-counter');

 const prefersReduced=matchMedia('(prefers-reduced-motion: reduce)');
 let openId=null,category='all';
 const requestProgress=()=>window.dispatchEvent(new Event('reef:layoutchange'));
 function openRow(row,{cue=true}={}){
   const next=row?.id||null;
   const previous=openId;
   if(next===previous)return;
   for(const item of items){
     const active=item.id===next;
     item.classList.toggle('is-open',active);
     const btn=item.querySelector('.index-toggle'),panel=item.querySelector('.index-collapse');
     btn.setAttribute('aria-expanded',String(active));
     panel.setAttribute('aria-hidden',String(!active));
     panel.inert=!active;
   }
   openId=next;
   if(cue)window.ReefCues?.play(next?'open':'close'); // Only one cue on switch: no doubled sounds.
   requestProgress();setTimeout(requestProgress,prefersReduced.matches?0:320);
 }
 for(const row of items){
   const btn=row.querySelector('.index-toggle');
   btn.addEventListener('click',()=>openRow(openId===row.id?null:row));
 }
 function filterTo(choice){
   category=choice;
   let count=0;
   for(const row of items){
     const visible=category==='all'||row.dataset.category===category;
     row.hidden=!visible;if(visible)count++;
   }
   if(openId&&!items.some(row=>row.id===openId&&!row.hidden))openRow(null,{cue:false});
   for(const btn of filterButtons){const active=btn.dataset.filter===category;btn.classList.toggle('is-active',active);btn.setAttribute('aria-pressed',String(active))}
   indexCounter.textContent=`${String(count).padStart(2,'0')} of ${String(items.length).padStart(2,'0')} projects`;
   requestProgress();
 }
 filterButtons.forEach(btn=>btn.addEventListener('click',()=>{filterTo(btn.dataset.filter)}));
 // Keep progress accurate even as accordion height animates, without a render loop.

 // Native back/forward within same-document anchored sections remains intact.
 filterTo('all');
 function openLinkedProject(){
   if(window.ReefRouter?.current()!=='/portfolio')return;
   const anchor=location.hash.split('#').at(-1);
   const row=items.find(item=>item.id===anchor);
   if(row){if(row.hidden)filterTo('all');openRow(row,{cue:false});}
 }
 window.addEventListener('reef:routechange',openLinkedProject);
 openLinkedProject();

})();
