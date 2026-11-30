/** Short original UI feedback, triggered only by project clicks. */
(()=>{
 'use strict';
 const sound={ctx:null,mix:null};
 const AudioContextConstructor=window.AudioContext||window.webkitAudioContext;
 function playCue(which){
   const music=document.getElementById('radio-audio');
   if(!AudioContextConstructor||music.paused||music.ended)return;
   try{
    if(!sound.ctx){sound.ctx=new AudioContextConstructor();sound.mix=sound.ctx.createGain();sound.mix.gain.value=.68;sound.mix.connect(sound.ctx.destination)}
    if(sound.ctx.state!=='running')sound.ctx.resume().catch(()=>{});
    const ctx=sound.ctx;const now=ctx.currentTime+.006;
    const notes=which==='open'?[{f:620,t:0,d:.072},{f:890,t:.055,d:.09}]:[{f:790,t:0,d:.060},{f:510,t:.047,d:.08}];
    for(const note of notes){
      const osc=ctx.createOscillator();const gain=ctx.createGain();const filter=ctx.createBiquadFilter();
      osc.type='square';osc.frequency.setValueAtTime(note.f,now+note.t);
      filter.type='lowpass';filter.frequency.value=1750;filter.Q.value=.55;
      const peak=.014;
      gain.gain.setValueAtTime(.0001,now+note.t);
      gain.gain.linearRampToValueAtTime(peak,now+note.t+.003);
      gain.gain.exponentialRampToValueAtTime(.0001,now+note.t+note.d);
      osc.connect(filter).connect(gain).connect(sound.mix);
      osc.start(now+note.t);osc.stop(now+note.t+note.d+.015);
      osc.onended=()=>{osc.disconnect();filter.disconnect();gain.disconnect()};
    }
   }catch(err){/* Noncritical enhancement: site remains functional without audio. */}
 }

 window.ReefCues=Object.freeze({play:playCue});
})();
