/** Theme colors update immediately; state survives route changes and reloads. */
(()=>{'use strict';
 const toggle=document.getElementById('theme-toggle');if(!toggle)return;
 const key='reef-theme-v1513';let mode=document.documentElement.dataset.theme==='day'?'day':'night';
 const set=(next)=>{
  mode=next;document.documentElement.dataset.theme=next;
  toggle.setAttribute('aria-pressed',String(next==='day'));
  toggle.setAttribute('aria-label',next==='day'?'Switch to night mode':'Switch to daylight mode');
  toggle.title=next==='day'?'Night mode':'Daylight mode';
  const meta=document.querySelector('meta[name="theme-color"]');
  if(meta)meta.content=next==='day'?'#dce5e2':'#10151a';
 };
 toggle.addEventListener('click',()=>{
  const root=document.documentElement;
  root.classList.add('reef-theme-snap');
  set(mode==='day'?'night':'day');
  try{localStorage.setItem(key,mode)}catch{}
  requestAnimationFrame(()=>requestAnimationFrame(()=>root.classList.remove('reef-theme-snap')));
 });
 set(mode);
})();
