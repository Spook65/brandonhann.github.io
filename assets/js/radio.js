
(()=>{
 const tracks=[{"src": "assets/audio/7c8dbd891d49bf05.mp3", "title": "Moonlit Departure", "description": "Soft keys / night voyage", "duration": 49.5, "bytes": 793329}, {"src": "assets/audio/985f27829a2bf4b8.mp3", "title": "Blue Hour Signals", "description": "Dreamy / slow discoveries", "duration": 54.8, "bytes": 879011}, {"src": "assets/audio/9a8af56ed4d95196.mp3", "title": "Little Lanterns", "description": "Pixel lullaby / warm current", "duration": 42.4, "bytes": 679226}];
 const $=id=>document.getElementById(id);
 const audio=$('radio-audio'), trigger=$('radio-trigger'),shell=$('radio-shell'),panel=$('radio-player');
 const play=$('radio-play'), state=$('radio-state'), error=$('radio-error');
 const volume=$('radio-volume'), savedRadioKey='reef-radio-state';
 let selected=0, seeking=false, playAttempt=0;
 const consentMessage=$('radio-consent');
 const fmt=s=>Number.isFinite(s)?`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`:'0:00';
 function sync(){
   const active=!audio.paused&&!audio.ended;
   panel.classList.toggle('is-playing',active);
   trigger.classList.toggle('is-playing',active);
   $('home').classList.toggle('radio-playing',active);
   $('radio-indicator').classList.toggle('is-playing',active);
   play.textContent=active?'Ⅱ':'▶';play.setAttribute('aria-label',active?'Pause':'Play');
   state.textContent=active?'on air':'ready to listen';
   consentMessage.hidden=active;
   const duration=Number.isFinite(audio.duration)?audio.duration:tracks[selected].duration;
   $('radio-time-total').textContent=fmt(duration);
   $('radio-time-now').textContent=fmt(audio.currentTime);
   if(!seeking)$('radio-seek').value=duration?audio.currentTime/duration*100:0;
 }
 function select(i,continuePlaying=false){
   playAttempt++;
   selected=(i+tracks.length)%tracks.length;
   audio.pause();
   const t=tracks[selected];audio.src=t.src;
   $('radio-song-title').textContent=t.title;$('radio-song-caption').textContent=t.description;
   error.hidden=true;
   [...$('radio-tracks').children].forEach((el,index)=>el.setAttribute('aria-current',String(index===selected)));
   sync();if(continuePlaying)start();
 }
 async function start(){
   const attempt=++playAttempt;
   error.hidden=true;
   try{
     await audio.play();
   }catch(e){
     if(attempt!==playAttempt||e.name==='AbortError')return;
     error.textContent=e.name==='NotAllowedError'?'Playback was blocked. Use Play to try again.':'Audio could not be loaded. Try another track.';
     error.hidden=false;
   }
   if(attempt===playAttempt)sync();
 }
 function setOpen(open,restoreFocus=true){shell.hidden=!open;trigger.setAttribute('aria-expanded',String(open));trigger.setAttribute('aria-label',open?'Close Midnight Reef Radio':'Open Midnight Reef Radio');if(open)$('radio-close').focus();else if(restoreFocus)trigger.focus()}
 tracks.forEach((t,i)=>{
  const b=document.createElement('button');b.className='radio-track-button';b.type='button';b.setAttribute('aria-current',String(i===0));
  const num=document.createElement('span');num.className='radio-track-number';num.textContent=String(i+1).padStart(2,'0');
  const name=document.createElement('span');name.textContent=t.title;
  const len=document.createElement('span');len.textContent=fmt(t.duration);
  b.append(num,name,len);b.addEventListener('click',()=>select(i,true));$('radio-tracks').append(b);
 });
 trigger.addEventListener('click',()=>setOpen(shell.hidden));$('radio-close').addEventListener('click',()=>setOpen(false));
 play.addEventListener('click',()=>{if(audio.paused)start();else{playAttempt++;audio.pause();}});
 $('radio-prev').addEventListener('click',()=>select(selected-1,!audio.paused));
 $('radio-next').addEventListener('click',()=>select(selected+1,!audio.paused));
 function setVolume(level){
   audio.volume=level;
   volume.value=Math.round(level*100);
   $('radio-volume-label').textContent=volume.value+'%';
 }
 volume.addEventListener('input',()=>setVolume(Number(volume.value)/100));
 $('radio-seek').addEventListener('pointerdown',()=>seeking=true);
 $('radio-seek').addEventListener('change',e=>{const d=audio.duration;if(Number.isFinite(d)&&d>0)audio.currentTime=d*Number(e.target.value)/100;seeking=false;sync()});
 for(const event of ['timeupdate','loadedmetadata','play','pause','ended','volumechange'])audio.addEventListener(event,sync);
 audio.addEventListener('ended',()=>select(selected+1,true));
 audio.addEventListener('error',()=>{if(!audio.currentSrc)return;error.hidden=false;sync()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented&&!shell.hidden){e.preventDefault();setOpen(false);}});
 document.addEventListener('pointerdown',e=>{if(!shell.hidden&&!shell.contains(e.target)&&!trigger.contains(e.target))setOpen(false,false)});
 function restoreRadio(initial=false){
   let saved;
   try{saved=JSON.parse(sessionStorage.getItem(savedRadioKey))}catch{}
   const index=tracks.findIndex(track=>track.src===saved?.track);
   if(initial||index>=0&&index!==selected)select(index<0?0:index);
   if(Number.isFinite(saved?.volume)&&saved.volume>=0&&saved.volume<=1)setVolume(saved.volume);
   else if(initial)setVolume(.45);
   if(index>=0&&Number.isFinite(saved.time)&&saved.time>=0){
     audio.currentTime=Math.min(saved.time,tracks[index].duration);
   }
   sync();
 }
 window.addEventListener('pagehide',()=>{
   playAttempt++;audio.pause();
   try{
     sessionStorage.setItem(savedRadioKey,JSON.stringify({track:tracks[selected].src,time:audio.currentTime,volume:audio.volume}));
   }catch{}
 });
 window.addEventListener('pageshow',event=>{if(event.persisted)restoreRadio()});
 restoreRadio(true);
})();
