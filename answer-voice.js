export const localAnswerVoice=()=>/^(127\.0\.0\.1|localhost)$/.test(location.hostname);
export const requestLocalVoice=(text,signal)=>fetchAnswerVoice('/api/qa-voice',text,signal);

export async function fetchAnswerVoice(url,text,signal,token){
 const options={
   method:'POST',credentials:'omit',cache:'no-store',redirect:'error',
   signal:AbortSignal.any([signal,AbortSignal.timeout(6500)]),
   headers:{'Content-Type':'application/json',...(token&&{Authorization:'Bearer '+token})},
   body:JSON.stringify({text})
 };
 let response=await fetch(url,options);
 if(response.status===429){
   await response.body?.cancel();
   await new Promise(resolve=>setTimeout(resolve,1000));
   response=await fetch(url,options);
 }
 if(!response.ok||!/^audio\/mpeg\b/i.test(response.headers.get('content-type')||''))throw Error('语音不可用');
 const audio=await response.blob();
 if(!audio.size)throw Error('语音为空');
 return audio;
}

function speakingParts(text){
 if(text.length<=48||!Intl.Segmenter)return [text];
 const segmenter=new Intl.Segmenter('zh-CN',{granularity:'sentence'});
 const sentences=Array.from(segmenter.segment(text),({segment})=>segment);
 const first=sentences.shift();
 // A natural clause can start a long opening sentence sooner.
 const opening=first.length>60?first.slice(0,60).match(/^.{24,}[，,；;]/us)?.[0]:null;
 if(opening)sentences.unshift(first.slice(opening.length));
 const parts=[opening||first];
 let rest='';
 for(const sentence of sentences){
   if(rest&&rest.length+sentence.length>80){parts.push(rest);rest=''}
   rest+=sentence;
 }
 if(rest.trim())parts.push(rest);
 return parts;
}

export function playAnswerVoice(text,button,status,finish,auto,request,fallback,{control=(label,active)=>{button.textContent=active?label:'▶ '+label},tryDeviceOnBlock=false}={}){
 const parts=speakingParts(text);
 const audio=new Audio();
 const urls=[];
 let index=0,loaded=-1,pending,active,timer,started,disposeFallback;
 function prepare(part,speech){
   if(urls[part])return Promise.resolve(urls[part]);
   if(pending?.part===part&&pending.speech===speech)return pending.promise;
   const promise=request(parts[part],speech.signal).then(blob=>{
     if(active===speech)return urls[part]=URL.createObjectURL(blob);
   });
   // Prefetch can fail during playback. Handle the result when its turn arrives.
   void promise.catch(()=>{});
   pending={part,speech,promise};
   return promise;
 }
 function stop(message){
   clearTimeout(timer);
   active?.abort();active=null;pending=null;
   audio.pause();
   control(index||audio.currentTime>0?'继续朗读':'朗读回答',false);
   if(message)status.textContent=message;
 }
 function release(){
   document.removeEventListener('visibilitychange',visibility);
   window.removeEventListener('pagehide',hide);
   stop();
   audio.removeAttribute('src');audio.load();
   urls.forEach(url=>URL.revokeObjectURL(url));urls.length=0;
 }
 function retryOnline(){
   disposeFallback?.();disposeFallback=null;
   button.onclick=play;
   play();
 }
 function failed(blocked=false){
   if(!active)return;
   if(blocked)stop();
   else release();
   if(button.isConnected&&!document.hidden)disposeFallback=fallback(parts.slice(index).join(''),blocked?retryOnline:undefined);
 }
 function waitForPlayback(){
   if(!active)return;
   clearTimeout(timer);
   timer=setTimeout(failed,4500);
 }
 audio.onplaying=()=>{
   if(!active)return;
   started=true;clearTimeout(timer);
   status.textContent=parts.length===1?'正在朗读…':`正在朗读 ${index+1} / ${parts.length}…`;
   if(index+1<parts.length)void prepare(index+1,active);
 };
 audio.onwaiting=waitForPlayback;
 audio.onerror=()=>failed();
 audio.onended=()=>{
   if(!active||!started||!audio.ended||!button.isConnected||document.hidden)return;
   audio.currentTime=0;
   if(++index<parts.length){void playPart(active);return}
   index=0;stop();finish();
 };
 async function playPart(speech){
   started=false;
   clearTimeout(timer);
   status.textContent=urls[index]?'正在启动朗读…':'正在生成朗读语音…';
   try{
     if(loaded!==index){
       // Keep cached playback inside the click gesture on browsers that require it.
       const url=urls[index]||await prepare(index,speech);
       if(active!==speech)return;
       loaded=index;audio.src=url;
     }
     waitForPlayback();
     await audio.play();
   }catch(error){
     if(active!==speech)return;
     if(error.name==='NotAllowedError'&&tryDeviceOnBlock)failed(true);
     else if(error.name==='NotAllowedError')stop('语音已准备好，点上方按钮播放。');
     else failed();
   }
 }
 function play(){
   if(active)return stop('已停止，点上方按钮继续。');
   if(document.hidden||!button.isConnected)return;
   active=new AbortController();
   control('停止朗读',true);
   void playPart(active);
 }
 const hide=()=>{if(active)stop('朗读已暂停，点上方按钮继续。')};
 const visibility=()=>{if(document.hidden)hide()};
 document.addEventListener('visibilitychange',visibility);
 window.addEventListener('pagehide',hide);
 button.onclick=play;
 if(auto)void play();
 return ()=>{disposeFallback?.();release()};
}
