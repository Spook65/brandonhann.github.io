
/** V15.22.1 — fixed-footprint photo wall, all-photo lightbox, and controlled rotation.
 * Sample photographs remain labeled as samples. No outside image services. */
(()=>{'use strict';
 const grid=document.getElementById('gallery-grid'),dlg=document.getElementById('gallery-lightbox');if(!grid||!dlg)return;
 const original=[...grid.querySelectorAll('.gallery-item')];
 const photos=original.map((el,i)=>({src:el.querySelector('img').getAttribute('src'),alt:el.querySelector('img').alt,caption:el.querySelector('.gallery-caption').textContent.trim(),id:i}));
 const empty=document.getElementById('gallery-empty');if(!photos.length)return;empty.hidden=true;grid.closest('.gallery-study').querySelector('.gallery-controls').hidden=false;
 const count=document.getElementById('gallery-count'),photo=document.getElementById('lightbox-image'),caption=document.getElementById('lightbox-caption'),counter=document.getElementById('lightbox-counter');
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 const VISIBLE=Math.min(6,photos.length);let order=photos.map((_,i)=>i),start=0,visible=order.slice(0,VISIBLE),lightboxIndex=0,slots=[],timer=0,hover=false,intersecting=false,activeIndex=0,swipeStart=null,lastFocus=null;
 function visibleOrder(){return Array.from({length:VISIBLE},(_,i)=>order[(start+i)%order.length]);}
 function format(n){return String(n).padStart(2,'0')}
 function updateCount(){const shown=visible.map(x=>x+1).map(format);count.textContent=`${format(start+1)}–${format(((start+VISIBLE-1)%photos.length)+1)} / ${format(photos.length)}`;count.setAttribute('aria-label',`${VISIBLE} of ${photos.length} photographs are visible`)}
 function makeSlot(slotNumber){
  const button=document.createElement('button');button.type='button';button.className='gallery-item gallery-slot';button.dataset.slot=String(slotNumber);
  button.style.setProperty('--weight',String([1.08,1.48,1.16,1.38,1.07,1.45][slotNumber%6]));
  const image=document.createElement('img');image.loading='lazy';image.decoding='async';const label=document.createElement('span');label.className='gallery-caption';button.append(image,label);return button;
 }
 function applyPhoto(slot,photoIndex,{animate=false}={}){
  const p=photos[photoIndex],img=slot.querySelector('img');
  slot.dataset.photo=String(photoIndex);slot.setAttribute('aria-label',`Open photograph ${photoIndex+1} of ${photos.length}: ${p.caption}`);
  if(animate&&!reduced.matches){slot.classList.remove('is-changing');void slot.offsetWidth;slot.classList.add('is-changing');}
  img.src=p.src;img.alt=p.alt;slot.querySelector('.gallery-caption').textContent=p.caption;
 }
 function buildRows(){
  const small=window.matchMedia('(max-width:740px)').matches,columns=small?2:3;
  grid.replaceChildren();slots=[];
  for(let i=0;i<VISIBLE;i+=columns){const row=document.createElement('div');row.className='gallery-row';for(let j=i;j<Math.min(i+columns,VISIBLE);j++){const el=makeSlot(j);applyPhoto(el,visible[j]);row.append(el);slots.push(el)}grid.append(row)}
  updateCount();
 }
 function displayVisible({animate=false}={}){visible=visibleOrder();slots.forEach((slot,i)=>applyPhoto(slot,visible[i],{animate}));updateCount();}
 function setStart(delta){start=(start+delta+order.length)%order.length;displayVisible({animate:true});schedule()}
 function shuffle(){for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}start=0;displayVisible({animate:true});schedule();}
 function rotateOne(){
  if(photos.length<=VISIBLE)return;
  const hidden=order.filter(id=>!visible.includes(id));if(!hidden.length)return;
  const slotIndex=activeIndex++%VISIBLE;const incoming=hidden[(activeIndex-1)%hidden.length];
  // Swap indexes in the order instead of reusing a currently visible picture.
  const outgoing=visible[slotIndex]; const p=order.indexOf(outgoing),q=order.indexOf(incoming);[order[p],order[q]]=[order[q],order[p]];
  visible[slotIndex]=incoming;applyPhoto(slots[slotIndex],incoming,{animate:true});updateCount();
 }
 function canRotate(){return photos.length>VISIBLE&&intersecting&&!document.hidden&&!dlg.open&&!hover&&!grid.contains(document.activeElement)&&!reduced.matches&&window.ReefRouter?.current()==='/memories'}
 function schedule(){clearTimeout(timer);timer=0;if(!canRotate())return;timer=window.setTimeout(()=>{if(canRotate())rotateOne();schedule()},20000)}
 function openPhoto(idx,focus){lightboxIndex=(idx+photos.length)%photos.length;lastFocus=focus||document.activeElement;showPhoto();if(typeof dlg.showModal==='function')dlg.showModal();schedule();}
 function showPhoto(){const p=photos[lightboxIndex];photo.src=p.src;photo.alt=p.alt;caption.textContent=p.caption;counter.textContent=`${format(lightboxIndex+1)} / ${format(photos.length)}`;}
 function navigateLightbox(delta){lightboxIndex=(lightboxIndex+delta+photos.length)%photos.length;showPhoto()}
 document.getElementById('gallery-prev').addEventListener('click',()=>setStart(-1));
 document.getElementById('gallery-next').addEventListener('click',()=>setStart(1));
 document.getElementById('gallery-shuffle')?.addEventListener('click',shuffle);
 document.getElementById('lightbox-prev').addEventListener('click',()=>navigateLightbox(-1));
 document.getElementById('lightbox-next').addEventListener('click',()=>navigateLightbox(1));
 document.getElementById('lightbox-close').addEventListener('click',()=>dlg.close());
 grid.addEventListener('click',e=>{const item=e.target.closest('.gallery-slot');if(item)openPhoto(Number(item.dataset.photo),item)});
 dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
 dlg.addEventListener('close',()=>{lastFocus?.focus?.({preventScroll:true});schedule()});
 document.addEventListener('keydown',e=>{if(!dlg.open)return;if(e.key==='ArrowLeft'){e.preventDefault();navigateLightbox(-1)}if(e.key==='ArrowRight'){e.preventDefault();navigateLightbox(1)}});
 photo.addEventListener('touchstart',e=>{if(e.touches.length===1)swipeStart=e.touches[0].clientX},{passive:true});
 photo.addEventListener('touchend',e=>{if(swipeStart===null)return;const delta=e.changedTouches[0].clientX-swipeStart;swipeStart=null;if(Math.abs(delta)>55)navigateLightbox(delta<0?1:-1)},{passive:true});
 grid.addEventListener('pointerenter',()=>{hover=true;schedule()});grid.addEventListener('pointerleave',()=>{hover=false;schedule()});
 grid.addEventListener('focusin',schedule);grid.addEventListener('focusout',()=>requestAnimationFrame(schedule));
 document.addEventListener('visibilitychange',schedule);window.addEventListener('reef:routechange',schedule);reduced.addEventListener('change',schedule);
 if('IntersectionObserver'in window){new IntersectionObserver(entries=>{intersecting=entries[0].isIntersecting;schedule()},{threshold:.18}).observe(grid)}else{intersecting=true}
 let prevSmall=matchMedia('(max-width:740px)').matches;window.addEventListener('resize',()=>{const small=matchMedia('(max-width:740px)').matches;if(small!==prevSmall){prevSmall=small;buildRows()}},{passive:true});
 buildRows();
 window.ReefGallery=Object.freeze({visible:()=>[...visible],total:photos.length,next:()=>setStart(1),rotateOnce:rotateOne});
})();

