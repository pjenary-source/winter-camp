export const localAnswerVoice=()=>/^(127\.0\.0\.1|localhost)$/.test(location.hostname);
export const requestLocalVoice=(text,signal)=>fetchAnswerVoice('/api/qa-voice',text,signal);

export async function fetchAnswerVoice(url,text,signal,token){
 const response=await fetch(url,{
   method:'POST',credentials:'omit',cache:'no-store',redirect:'error',
   signal:AbortSignal.any([signal,AbortSignal.timeout(6500)]),
   headers:{'Content-Type':'application/json',...(token&&{Authorization:'Bearer '+token})},
   body:JSON.stringify({text})
 });
 if(!response.ok||!/^audio\/mpeg\b/i.test(response.headers.get('content-type')||''))throw Error('语音不可用');
 const audio=await response.blob();
 if(!audio.size)throw Error('语音为空');
 return audio;
}

export function playAnswerVoice(text,button,status,finish,auto,request,fallback){
 const audio=new Audio();
 let url,active,timer,started,disposeFallback;
 function stop(message){
   clearTimeout(timer);
   active?.abort();active=null;
   audio.pause();
   button.textContent=audio.currentTime>0?'▶ 继续朗读':'▶ 朗读回答';
   if(message)status.textContent=message;
 }
 function release(){
   document.removeEventListener('visibilitychange',visibility);
   window.removeEventListener('pagehide',hide);
   stop();
   if(url){audio.removeAttribute('src');audio.load();URL.revokeObjectURL(url);url=null}
 }
 function failed(){
   if(!active)return;
   release();
   if(button.isConnected&&!document.hidden)disposeFallback=fallback();
 }
 function waitForPlayback(){
   if(!active)return;
   clearTimeout(timer);
   timer=setTimeout(failed,4500);
 }
 audio.onplaying=()=>{
   if(!active)return;
   started=true;clearTimeout(timer);
   status.textContent='正在朗读…';
 };
 audio.onwaiting=waitForPlayback;
 audio.onerror=failed;
 audio.onended=()=>{
   if(!active||!started||!audio.ended||!button.isConnected||document.hidden)return;
   audio.currentTime=0;stop();finish();
 };
 async function play(){
   if(active)return stop('已停止，点上方按钮继续。');
   if(document.hidden||!button.isConnected)return;
   const speech=active=new AbortController();
   started=false;
   button.textContent='停止朗读';
   status.textContent=url?'正在启动朗读…':'正在生成朗读语音…';
   try{
     if(!url){
       const blob=await request(text,speech.signal);
       if(active!==speech)return;
       url=URL.createObjectURL(blob);audio.src=url;
     }
     waitForPlayback();
     await audio.play();
   }catch(error){
     if(active!==speech)return;
     if(error.name==='NotAllowedError')stop('语音已准备好，点上方按钮播放。');
     else failed();
   }
 }
 const hide=()=>{if(active)stop('朗读已暂停，点上方按钮继续。')};
 const visibility=()=>{if(document.hidden)hide()};
 document.addEventListener('visibilitychange',visibility);
 window.addEventListener('pagehide',hide);
 button.onclick=play;
 if(auto)void play();
 return ()=>{if(disposeFallback)disposeFallback();else release()};
}
