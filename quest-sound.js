import {prologueUrl,summonUrl} from './quest-media.js';
import {media} from './media.js';

// Short filtered noise transients over pitched sweeps. A single mixer silences
// queued notes on mute, even when the combat renderer is still finishing a frame.
export function soundtrack(state,save){
 let ctx,bus,noise,voice,disposed=false;
 const muted=()=>!!state().quietQuest;
 function unlock(){
   if(disposed||muted()||!window.AudioContext)return;
   try{
     if(!ctx){
       ctx=new AudioContext();
       bus=ctx.createGain();bus.gain.value=.63;bus.connect(ctx.destination);
       noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
       const samples=noise.getChannelData(0);
       for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
     }
     if(ctx.state==='suspended')ctx.resume().catch(()=>{});
   }catch{ctx=null}
 }
 function sound(name,element){
   if(disposed||muted()||document.hidden)return;
   unlock();if(!ctx)return;
   const now=ctx.currentTime;
   function tone(start,end,length,vol,delay=0,type='sine',attack=.008){
     const v=ctx.createGain(),t=now+delay;
     let src,freq;
     if(type==='air'){
       src=ctx.createBufferSource();src.buffer=noise;src.loop=true;
       const filter=ctx.createBiquadFilter();filter.type='bandpass';filter.Q.value=1.1;
       src.connect(filter);filter.connect(v);freq=filter.frequency;
     }else{
       src=ctx.createOscillator();src.type=type;src.connect(v);freq=src.frequency;
     }
     freq.setValueAtTime(start,t);freq.exponentialRampToValueAtTime(end,t+length*.9);
     v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(vol,t+attack);
     v.gain.exponentialRampToValueAtTime(.0001,t+length);
     v.connect(bus);src.start(t);src.stop(t+length+.01);
   }
   const chime=(f,t=0,v=.13)=>{tone(f,f,1.35,v,t);tone(f*2.01,f*2,1,v*.42,t+.015)};
   switch(name){
     case 'warning':tone(275,410,.23,.11,0,'triangle');tone(275,410,.22,.09,.18,'triangle');break;
     case 'hurt':tone(173,34,.56,.38,0,'triangle');tone(900,91,.55,.55,0,'air');break;
     case 'cast':tone(327,1240,.25,.065,0,'triangle');tone(710,3900,.22,.15,0,'air');break;
     case 'hit':tone(200,52,.18,.23);tone(4200,270,.19,.36,0,'air');break;
     case 'dodge':tone(4100,300,.47,.36,0,'air',.075);break;
     case 'perfect':chime(1047);chime(1568,.09);break;
     case 'impact':tone(136,40,.55,.31);tone(2100,185,.44,.38,0,'air');break;
     case 'skill':
       tone(160,1080,.8,.14,0,'triangle',.2);tone(155,32,1.1,.46,.22);
       if(element===0){
         for(const t of [.17,.39,.61]){tone(5700,130,.39,.56,t,'air');tone(88,42,.32,.32,t)}
       }else if(element===1){
         tone(350,6300,.72,.43,0,'air',.16);
         [784,1175,1568,2349].forEach((f,i)=>chime(f,.17+i*.055,.09));
       }else if(element===2){
         for(let i=0;i<4;i++)tone(3650,220,.32,.56,.13+i*.152,'air',.045);
       }else if(element===3){
         tone(80,440,1.9,.49,0,'air',.25);
         for(let i=0;i<5;i++)tone(2500,100,.51,.42,.17+i*.48,'air');
       }else{tone(240,5100,1,.45,0,'air',.25);chime(784,.3)}
       break;
     case 'win': [392,494,587,784,1175].forEach((f,i)=>chime(f,i*.115));break;
     case 'lose':tone(260,130,.7,.13);tone(196,98,1.6,.17,.25);break;
     case 'dawn':tone(142,65,2.2,.21,0,'triangle',.3);tone(133,1140,2,.18,0,'air',.4);break;
     case 'drop':tone(1330,250,.68,.12);tone(175,50,.45,.28,.52);chime(523,.58);break;
     case 'crack':tone(2100,360,.25,.61,0,'air');tone(270,117,.16,.28);chime(880,.06,.06);break;
     case 'open':tone(130,66,.65,.24);chime(554,0);chime(830,.11);break;
     default:chime(622,0,.06);
   }
 }
 function hush(){if(voice){voice.onended=null;voice.pause();voice=null}}
 function speak(path,onend){
   hush();if(disposed||muted()||document.hidden)return;
   voice=new Audio(typeof path==='number'?prologueUrl(path):path.startsWith('summon-')?summonUrl(path.slice(7)):media('audio/'+path+'.mp3'));
   voice.volume=.9;
   voice.onended=onend||null;
   voice.play().catch(()=>{}); // Subtitles and manual advance always remain available.
 }
 function toggle(){
   state().quietQuest=!muted();save();
   if(muted())hush();else unlock();
   if(bus)bus.gain.value=muted()?0:.63;
   if(!muted())sound('select');
   return muted();
 }
 function visibility(){
   if(document.hidden){hush();ctx?.suspend().catch(()=>{})}
   else if(!muted()&&ctx)ctx.resume().catch(()=>{});
 }
 document.addEventListener('visibilitychange',visibility);
 return {sound,muted,toggle,hush,speak,dispose(){
   disposed=true;document.removeEventListener('visibilitychange',visibility);
   hush();ctx?.close().catch(()=>{});
 }};
}
