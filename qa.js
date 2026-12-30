import {names} from './calendar.js';
import {icon} from './media.js';
import {optionalMinutes} from './journey.js';
import {localAnswerVoice,playAnswerVoice,requestLocalVoice} from './answer-voice.js?v=qa-controls';
import {todayStr,configured,requestText} from './web.js';
import {sharedAnswerVoice} from './sync.js';

const requestOnlineVoice=()=>localAnswerVoice()?requestLocalVoice:sharedAnswerVoice();

const icons=['book','math','english'];
const examples=['比喻和拟人怎么区分？','为什么分数相加要先通分？','什么时候用过去时？'];
const readingSeconds=30;
const art=name=>`<img alt="" src="${icon(name)}" draggable="false">`;
const speaker=`<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 18h8L24 9v30l-10-9H6zM31 15q8 9 0 18m6-24q14 15 0 30"/></svg>`;
const esc=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const $=selector=>document.querySelector(selector);
const pendingReward=entry=>Boolean((entry?.answer||entry?.passed)&&!entry.claimed);
const rewardMark=entry=>entry?.claimed?'<span class="qa-stamp">已领取</span>':
 pendingReward(entry)?'<span class="qa-pending">待领 2 分钟</span>':'';

function completionLabel(reply){
 if(!reply.replyId||reply.completion?.replyId!==reply.replyId)return '';
 return reply.completion.method==='reading'?'已读完':'已听完';
}

function highlightAnswer(answer,highlights){
 if(!Array.isArray(highlights)||typeof answer!=='string')return esc(answer);
 const ranges=highlights.slice(0,3).flatMap(phrase=>{
   if(typeof phrase!=='string'||!phrase.trim()||/[\r\n]/.test(phrase))return [];
   const start=answer.indexOf(phrase);
   return start<0?[]:[{start,end:start+phrase.length}];
 }).sort((a,b)=>a.start-b.start||b.end-a.end);
 let html='',offset=0;
 for(const {start,end} of ranges){
   if(start<offset)continue;
   html+=esc(answer.slice(offset,start))+`<mark>${esc(answer.slice(start,end))}</mark>`;
   offset=end;
 }
 return html+esc(answer.slice(offset));
}

export function createQuestions({book,game,now,saveState}){
const root=$('#root');
let dispose=()=>{};
function close(){
 dispose();
 dispose=()=>{};
}
function open(showRecords=false){
 close();
 const day=now();
 const records=Array.from({length:day+1},(_,i)=>{
   const d=day-i;
   return names.flatMap((name,s)=>{
     const entry=book.optional?.[d]?.[s];
     if(!entry?.answer&&(!entry?.passed||entry.claimed))return [];
     return [{
       d,s,name,label:entry.question||(entry.answer?'讲解':'原挑战奖励'),
       pending:pendingReward(entry),mark:rewardMark(entry)
     },...(entry.recent||[]).map((reply,turn)=>{
       const label=completionLabel(reply);
       return {d,s,name,label:reply.question,turn,mark:label?`<span class="qa-stamp">${label}</span>`:''};
     }).reverse()];
   });
 }).flat().sort((a,b)=>Number(Boolean(b.pending))-Number(Boolean(a.pending)));
 const pending=records.filter(record=>record.pending).length;
 game.quiet(day);
 root.innerHTML=`<section class="extra-page" aria-labelledby="qa-home-title">
 <div class="qa-home-head"><h1 id="qa-home-title">问答</h1><span>第 ${day+1} 天 · 已领 ${optionalMinutes(book,day)} / 6 分钟</span></div>
 <p>每科每天首次完成问答可得 2 分钟</p>
 <div class="qa-map">${names.map((name,s)=>{
   const v=book.optional?.[day]?.[s];
   return `<button class="qa-marker t${s}" type="button" data-extra="${day}-${s}"${pendingReward(v)?' data-pending':''}>${art(icons[s])}<b>${name}</b>${rewardMark(v)}</button>`;
 }).join('')}</div>
 ${records.length?`<button id="qa-open-records" type="button">问答记录${pending?` <span class="qa-pending">${pending} 条待领</span>`:''}</button>
 <dialog class="qa-records" aria-labelledby="qa-records-title">
   <div class="qa-records-head"><h2 id="qa-records-title">问答记录</h2><button id="qa-close-records" type="button" aria-label="关闭问答记录">×</button></div>
   <div class="qa-record-list">${records.map(({d,s,name,label,mark,turn})=>`<button type="button" data-extra="${d}-${s}" data-record data-turn="${turn??''}"><small>第 ${d+1} 天 · ${name}</small><b>${esc(label)}</b>${mark}</button>`).join('')}</div>
 </dialog>`:''}
 </section>`;
 scrollTo(0,0);
 const dialog=root.querySelector('.qa-records');
 if(dialog){
   $('#qa-open-records').onclick=()=>dialog.showModal();
   $('#qa-close-records').onclick=()=>dialog.close();
   if(showRecords)dialog.showModal();
 }
 root.querySelectorAll('[data-extra]').forEach(button=>button.onclick=()=>{
   const [d,s]=button.dataset.extra.split('-').map(Number);
   const turn=button.dataset.turn;
   const record=button.hasAttribute('data-record');
   void optional(d,s,record||button.hasAttribute('data-pending'),turn?Number(turn):null,record);
 });
 game.tabs('free');
}
async function optional(d,s,review,turn,fromRecords){
 const entry=((book.optional??={})[d]??={})[s]??={};
 close();
 game.quiet(d);
 root.innerHTML=`<section class="qa-sheet t${s}" aria-labelledby="qa-title">
 <div class="qa-sheet-head"><h1 id="qa-title" tabindex="-1">${names[s]}问答</h1><small>第 ${d+1} 天</small></div>
 <div class="paper"><div id="conversation"></div><p id="qa-status" role="status"></p><button id="qa-followup" class="primary" type="button" hidden>继续追问 <span aria-hidden="true">→</span></button></div>
 </section>`;
 scrollTo(0,0);
 const area=$('#conversation'),status=$('#qa-status'),followup=$('#qa-followup');
 let ready=false;
 followup.onclick=()=>void openComposer(true);
 game.backTo('问答',()=>open(fromRecords));
 const current=()=>area.isConnected&&book.optional?.[d]?.[s]===entry;
 function collect(byReading=false){
   if(!current()||entry.claimed)return false;
   entry.claimed=todayStr();
   status.textContent=byReading?'★ 阅读完成，已获得 2 分钟游戏时间！':'★ 已获得 2 分钟游戏时间！';
   return true;
 }
 function listen(reply,auto=false){
   const latest=reply===entry;
   const {question,answer:text,replyId}=reply;
   const label=completionLabel(reply);
   const paragraphs=highlightAnswer(text,reply.highlights).split(/\r?\n+/).filter(line=>line.trim());
   area.innerHTML=`<article class="qa-reply">
     <div class="qa-reply-head"><div><small>你的问题</small><h2 title="${esc(question)}">${esc(question)}</h2></div>
       <button id="play-reply" class="qa-speaker" type="button" aria-label="朗读回答" title="朗读回答">${speaker}</button></div>
     <div class="qa-explanation"><div class="qa-explanation-head"><h3 id="qa-explanation-title">AI 讲解</h3><span class="qa-stamp" id="qa-reply-stamp"${label?'':' hidden'}>${label}</span></div>
       <div class="qa-answer" role="region" aria-labelledby="qa-explanation-title" tabindex="0">${paragraphs.map(line=>`<p>${line}</p>`).join('')}</div></div>
     <p id="qa-read-reward" hidden></p>
   </article>`;
   status.textContent=latest?(entry.claimed?'✓ 已领 2 分钟':'完整听完，自动获得 2 分钟。'):'';
   followup.hidden=!latest||d!==now();
   const button=$('#play-reply');
   const reading=$('#qa-read-reward'),stamp=$('#qa-reply-stamp');
   let timer=null;
   function stopReading(){
     clearInterval(timer);timer=null;
     reading.hidden=true;
   }
   function complete(byReading){
     stopReading();
     const saved=latest?entry:entry.recent?.[turn];
     if(!current()||saved?.question!==question||saved?.answer!==text||(replyId&&saved.replyId!==replyId))return;
     const newStamp=!completionLabel(saved);
     if(newStamp){
       saved.replyId??=crypto.randomUUID();
       saved.completion={replyId:saved.replyId,method:byReading?'reading':'listening'};
       stamp.textContent=completionLabel(saved);
       stamp.hidden=false;
       stamp.classList.add('is-stamping');
     }
     const rewarded=latest&&collect(byReading);
     if(newStamp||rewarded)saveState();
     if(!rewarded)status.textContent=latest?'已朗读完毕 · 今日已领 2 分钟。':'已朗读完毕。';
   }
   const finish=()=>complete(false);
   function unavailable(){
     if(!latest||entry.claimed||timer!==null||!button.isConnected)return;
     let remaining=readingSeconds;
     const update=()=>{reading.textContent=`语音暂不可用，留在此页阅读 ${remaining} 秒即可获得 2 分钟。`};
     reading.hidden=false;update();
     timer=setInterval(()=>{
       if(!button.isConnected||entry.claimed||entry.answer!==text)return stopReading();
       if(document.hidden)return;
       if(--remaining>0)return update();
       complete(true);
     },1000);
   }
   const autoplay=auto&&book.expedition?.readAnswers!==false;
   const request=requestOnlineVoice();
   const control=(label,active)=>{
     button.setAttribute('aria-label',label);button.title=label;
     button.classList.toggle('is-playing',active);
   };
   const device=(remaining,auto,afterOnlineFailure,retryOnline)=>
     readAloud(remaining,button,status,finish,auto,afterOnlineFailure,control,unavailable,retryOnline);
   function startVoice(auto){
     return request?playAnswerVoice(text,button,status,finish,auto,request,
       (remaining=text,retryOnline)=>device(remaining,true,true,retryOnline||retryVoice),
       {control,tryDeviceOnBlock:true}):device(text,auto,false);
   }
   function retryVoice(){stopVoice();stopVoice=startVoice(true)}
   let stopVoice=startVoice(autoplay);
   dispose=()=>{stopVoice();stopReading()};
 }
 if(review){
   const reply=turn===null?entry:entry.recent?.[turn];
   if(reply?.answer)listen(reply,reply===entry&&d===now()&&!entry.claimed);
   else if(entry.passed&&!entry.claimed){
     area.innerHTML='<button class="primary" type="button">领取原挑战奖励 · 2 分钟</button>';
     area.firstChild.onclick=()=>{
       if(!collect())return;
       saveState();
       area.innerHTML='<span class="qa-stamp is-stamping">已领取</span>';
     };
   }
   return;
 }
 function showWaiting(message){
   area.innerHTML='<div class="qa-wait" aria-hidden="true"><i></i><i></i><i></i></div>';
   status.textContent=message;
 }
 async function openComposer(focus=false){
   if(d!==now())return open();
   close();
   followup.hidden=true;
   if(!ready){
     showWaiting('正在打开问答…');
     ready=await Promise.resolve().then(configured).catch(()=>false);
     if(!area.isConnected)return;
     if(!ready){
       status.textContent='';
       area.innerHTML='<p>请家长先配置 AI，就能提问啦。</p><button id="setup-api" class="primary" type="button">去 AI 设置</button>';
       $('#setup-api').onclick=()=>game.aiSettings(()=>{if(area.isConnected)void openComposer()});
       return;
     }
   }
   compose();
   if(focus)$('#qa-input').focus();
 }
 function compose(draft='',notice=''){
   area.innerHTML=`<form id="composer"><label for="qa-input">${entry.answer?'继续追问，或换个知识点':'你对哪个知识点还有疑问？'}</label>
   <textarea id="qa-input" maxlength="180" rows="3" aria-describedby="qa-input-help qa-status" placeholder="${entry.answer?'比如，能再举个例子吗？':'比如，'+examples[s]}"></textarea>
   <small id="qa-input-help">请勿输入原题、姓名或联系方式。</small>
   <button id="ask" class="primary" type="submit">提交问题</button></form>`;
   const form=$('#composer'),input=$('#qa-input');
   input.value=draft;
   status.textContent=notice;
   form.onsubmit=event=>{
     event.preventDefault();
     if(form.isConnected)void submit(input.value);
   };
 }
 async function submit(draft){
   if(d!==now())return open();
   const question=draft.trim();
   if(!question){
     status.textContent='先写下你的问题吧。';
     $('#qa-input').focus();
     return;
   }
   if(book.expedition?.readAnswers!==false)prepareVoice();
   showWaiting('正在检查问题…');
   try{
     const {guard,messages,finalReply,finalAnswer}=await import('./questions.js');
     if(!area.isConnected)return;
     const notice=guard(question);
     if(notice)return compose(draft,notice);
     status.textContent='AI 正在整理讲解…';
     const raw=await requestText(messages(book,d,s,question));
     if(!area.isConnected)return;
     const reply=finalReply?finalReply(raw):{answer:finalAnswer(raw),highlights:[]};
     if(!reply?.answer)return compose(draft,'换个知识点问问吧。只讲方法，不代做题。');
     if(entry.answer){
       const {question,answer,highlights,replyId,completion}=entry;
       entry.recent=[...(entry.recent||[]),{question,answer,highlights,replyId,completion}].slice(-3);
     }
     Object.assign(entry,{question,...reply,replyId:crypto.randomUUID()});
     delete entry.completion;
     saveState();
     listen(entry,true);
     $('#qa-title').focus({preventScroll:true});
     scrollTo(0,0);
   }catch{
     if(area.isConnected)compose(draft,'暂时没收到完整讲解，请检查网络和 AI 设置后重试。');
   }
 }
 await openComposer();
}
return {open,close};
}

// 在提交问题的点击事件中让浏览器开始加载语音列表。
function prepareVoice(){
 try{
   const synth=window.speechSynthesis;
   synth?.getVoices?.();
   if(synth?.paused)synth.resume();
 }catch{} // 设备不支持时仍然可以提问。
}
function phrases(text){
 const parts=[];
 for(let sentence of text.match(/[^。！？；!?;\n]+[。！？；!?;]*/gu)||[]){
   sentence=sentence.trim();
   while(sentence.length>26){
     const head=sentence.slice(0,26);
     const split=Math.max(head.lastIndexOf('，'),head.lastIndexOf(','),head.lastIndexOf(' '));
     const end=split>=8?split+1:26;
     parts.push(sentence.slice(0,end));sentence=sentence.slice(end).trimStart();
   }
   if(sentence)parts.push(sentence);
 }
 // 标点单独成段时，有些语音引擎不发送开始或结束事件。
 return parts.filter(part=>/[\p{L}\p{N}]/u.test(part));
}
function readAloud(text,button,status,finish,auto,afterOnlineFailure,control,unavailable,retryOnline){
 const parts=phrases(text);
 const synth=window.speechSynthesis;
 let index=0,current,timer,running=false,retried=false;
 function stop(message){
   running=false;clearTimeout(timer);
   const active=current;current=null;
   if(active)synth.cancel();
   control(index?'继续朗读':'朗读回答',false);
   if(message)status.textContent=message;
 }
 function giveUp(message){
   stop(message);
   if(retryOnline)button.onclick=retryOnline;
   unavailable();
 }
 function failed(reason){
   const blocked=reason==='not-allowed';
   if(!blocked&&!retried&&!document.hidden&&button.isConnected){
     retried=true;
     clearTimeout(timer);current=null;synth.cancel();
     status.textContent='朗读中断，正在重试这一段…';
     timer=setTimeout(next,350);
     return;
   }
   giveUp(blocked?'浏览器暂时无法自动播放，可点喇叭重试。':'朗读暂时无法完成，可点喇叭重试。');
 }
 function next(){
   if(!running||!button.isConnected)return stop();
   if(document.hidden)return hide();
   try{
     const u=current=new SpeechSynthesisUtterance(parts[index]);
     u.lang='zh-CN';u.rate=.95;
     const voice=synth.getVoices?.().find(v=>v.localService&&/^zh[-_](cn|hans)/i.test(v.lang));
     if(voice)u.voice=voice;
     let started=false;
     timer=setTimeout(()=>failed('timeout'),4000);
     u.onstart=u.onboundary=()=>{
       if(current!==u)return;
       started=true;clearTimeout(timer);
       status.textContent='正在朗读 '+(index+1)+' / '+parts.length+'…';
       timer=setTimeout(()=>failed('timeout'),22000);
     };
     u.onerror=e=>{if(current===u)failed(e.error)};
     u.onend=()=>{
       if(current!==u)return;
       if(document.hidden)return hide();
       if(!button.isConnected)return stop();
       if(!started)return failed();
       clearTimeout(timer);current=null;retried=false;
       // 部分手机在 onend 中立即提交下一句会丢失播放请求。
       if(++index<parts.length){timer=setTimeout(next,80);return}
       index=0;stop();finish();
     };
     if(synth.paused)synth.resume();
     synth.speak(u);
   }catch{failed()}
 }
 function play(){
   if(running)return stop('已停止。再次播放会从这一段继续。');
   if(!synth||!window.SpeechSynthesisUtterance||!parts.length)return giveUp('设备语音不可用。');
   running=true;retried=false;
   control('停止朗读',true);status.textContent=afterOnlineFailure?'正在尝试设备朗读…':'正在启动朗读…';
   next();
 }
 const hide=()=>{if(running)stop('朗读已暂停，点上方按钮继续。')};
 const visibility=()=>{if(document.hidden)hide()};
 document.addEventListener('visibilitychange',visibility);
 window.addEventListener('pagehide',hide);
 button.onclick=play;
 if(auto)play();
 return ()=>{document.removeEventListener('visibilitychange',visibility);window.removeEventListener('pagehide',hide);stop()};
}
