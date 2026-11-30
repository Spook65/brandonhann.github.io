
(()=>{'use strict';
 const toggle=document.getElementById('radio-queue-toggle');
 const tracks=document.getElementById('radio-tracks');
 if(!toggle||!tracks)return;
 toggle.addEventListener('click',()=>{
  const opening=tracks.hidden;
  tracks.hidden=!opening;
  toggle.setAttribute('aria-expanded',String(opening));
 });
})();
