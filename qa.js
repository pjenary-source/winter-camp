import {names} from './calendar.js';
import {icon} from './media.js';
import {optionalMinutes} from './journey.js';
import {localAnswerVoice,playAnswerVoice,requestLocalVoice} from './answer-voice.js?v=qa-controls';
import {todayStr,configured,requestText} from './web.js';
import {sharedAnswerVoice} from './sync.js';

const requestOnlineVoice=()=>localAnswerVoice()?requestLocalVoice:sharedAnswerVoice();

const icons=['book','math','english'];
const examples=['比喻和拟人怎么区分？','为什么分数相加要先通分？','什么时候用过去时？'];
const calendarDays=28;
const readingSeconds=30;
const art=name=>`<img alt="" src="${icon(name)}" draggable="false">`;
const speaker=`<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 18h8L24 9v30l-10-9H6zM31 15q8 9 0 18m6-24q14 15 0 30"/></svg>`;
const esc=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const $=selector=>document.querySelector(selector);
const questionBubble=question=>`<article class="qa-question" aria-label="我的问题"><p>${esc(question||'提问')}</p></article>`;
const waitingDots='<div class="qa-wait" aria-hidden="true"><i></i><i></i><i></i></div>';
const legacyConversation='legacy';
const pendingReward=entry=>Boolean(entry&&!entry.claimed&&(entry.answer||entry.passed||Object.keys(entry.conversations||{}).length));
const rewardMark=(claimed,pending)=>claimed?'<span class="qa-stamp">已领取</span>':
 pending?'<span class="qa-pending">待领 2 分钟</span>':'';

function conversationTurns(entry,id){
 const saved=Object.values(entry?.conversations?.[id]||{}).sort((a,b)=>a.askedAt-b.askedAt);
 // Older saves only kept a rolling history for each subject and day.
 return id===legacyConversation&&entry?.answer?[...(entry.recent||[]),entry,...saved]:saved;
}

function conversations(entry){
 const ids=new Set(Object.keys(entry?.conversations||{}));
 if(entry?.answer)ids.add(legacyConversation);
 return [...ids].map(id=>({id,turns:conversationTurns(entry,id)}))
   .sort((a,b)=>(b.turns.at(-1)?.askedAt||0)-(a.turns.at(-1)?.askedAt||0));
}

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
function open(recordDay=null){
 close();
 const day=now();
 const recordsByDay=Array.from({length:day+1},(_,d)=>
   names.flatMap((name,s)=>{
     const entry=book.optional?.[d]?.[s];
     const history=conversations(entry);
     if(!history.length&&entry?.passed&&!entry.claimed)history.push({id:'',turns:[]});
     return history.map(({id,turns},index)=>{
       const pending=!entry.claimed&&index===0;
       const claimed=entry.claimed&&(entry.claimedConversation??legacyConversation)===id;
       return {s,name,id,count:turns.length,label:turns[0]?.question||(turns.length?'AI 讲解':'原挑战奖励'),
         updated:turns.at(-1)?.askedAt||0,pending,mark:rewardMark(claimed,pending)};
     });
   }).sort((a,b)=>Number(b.pending)-Number(a.pending)||b.updated-a.updated));
 const pending=recordsByDay.flat().filter(record=>record.pending).length;
 game.quiet(day);
 root.innerHTML=`<section class="extra-page" aria-labelledby="qa-home-title">
 <div class="qa-home-head"><h1 id="qa-home-title">问答</h1><span>第 ${day+1} 天 · 已领 ${optionalMinutes(book,day)} / 6 分钟</span></div>
 <p>每科每天首次完成问答可得 2 分钟</p>
 <div class="qa-map">${names.map((name,s)=>{
   const v=book.optional?.[day]?.[s];
   return `<button class="qa-marker t${s}" type="button" data-extra="${day}-${s}"${pendingReward(v)?' data-pending':''}>${art(icons[s])}<b>${name}</b>${rewardMark(v?.claimed,pendingReward(v))}</button>`;
 }).join('')}</div>
 <button id="qa-open-records" type="button">问答记录${pending?` <span class="qa-pending">${pending} 条待领</span>`:''}</button>
 <dialog class="qa-records" aria-labelledby="qa-records-title">
   <div class="qa-records-head"><h2 id="qa-records-title">问答记录</h2><button id="qa-close-records" type="button" aria-label="关闭问答记录">×</button></div>
   <div class="qa-records-body">
     <div class="qa-record-days" role="group" aria-label="按天查看问答记录">
       ${Array.from({length:calendarDays},(_,d)=>{
         const records=recordsByDay[d];
         const hasPending=records?.some(record=>record.pending);
         const label=`第 ${d+1} 天${d===day?'，当前天':''}${d>day?'，未解锁':`，${records.length} 条记录`}${hasPending?'，有奖励待领':''}`;
         return `<button type="button" data-record-day="${d}" aria-label="${label}" aria-controls="qa-record-day" aria-pressed="false"${d===day?' aria-current="date"':''}${d>day?' disabled':''}${records?.length?' data-has-records':''}${hasPending?' data-has-pending':''}>${d+1}</button>`;
       }).join('')}
     </div>
     <section id="qa-record-day" aria-labelledby="qa-record-day-title">
       <div class="qa-record-day-head"><h3 id="qa-record-day-title"></h3><small id="qa-record-count" aria-live="polite"></small></div>
       <div class="qa-record-list"></div>
     </section>
   </div>
 </dialog>
 </section>`;
 scrollTo(0,0);
 const dialog=root.querySelector('.qa-records');
 const dates=[...dialog.querySelectorAll('[data-record-day]')];
 const list=dialog.querySelector('.qa-record-list');
 function selectDay(d){
   const records=recordsByDay[d];
   dates.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===d)));
   $('#qa-record-day-title').textContent=`第 ${d+1} 天`;
   $('#qa-record-count').textContent=`${records.length} 条记录`;
   list.innerHTML=records.length?records.map(({s,name,id,label,mark,count})=>
     `<button type="button" data-extra="${d}-${s}" data-record="${esc(id)}"><small>${name}${count>1?` · ${count} 轮`:''}</small><b>${esc(label)}</b>${mark}</button>`
   ).join(''):'<p class="qa-record-empty">这一天还没有问答记录</p>';
   list.scrollTop=0;
 }
 function showRecords(d){
   selectDay(d);
   dialog.showModal();
 }
 dates.forEach(button=>button.onclick=()=>selectDay(Number(button.dataset.recordDay)));
 list.onclick=event=>{
   const button=event.target.closest('[data-record]');
   if(!button)return;
   const [d,s]=button.dataset.extra.split('-').map(Number);
   void optional(d,s,button.dataset.record,true);
 };
 $('#qa-open-records').onclick=()=>showRecords(day);
 $('#qa-close-records').onclick=()=>dialog.close();
 if(recordDay!==null)showRecords(Math.min(recordDay,day));
 root.querySelectorAll('.qa-marker').forEach(button=>button.onclick=()=>{
   const [d,s]=button.dataset.extra.split('-').map(Number);
   const id=button.hasAttribute('data-pending')?conversations(book.optional?.[d]?.[s])[0]?.id??'':null;
   void optional(d,s,id,false);
 });
 game.tabs('free');
}
async function optional(d,s,conversationId,fromRecords){
 const subjectEntry=()=>book.optional?.[d]?.[s];
 const savedTurns=()=>conversationTurns(subjectEntry(),conversationId);
 close();
 game.quiet(d);
 root.innerHTML=`<section class="qa-sheet t${s}" aria-labelledby="qa-title">
 <div class="qa-sheet-head"><div class="qa-heading"><h1 id="qa-title" tabindex="-1">${names[s]}问答</h1><p id="qa-voice-status" role="status"></p></div><small>第 ${d+1} 天</small></div>
 <div class="paper"><div id="conversation"></div><p id="qa-status" role="status"></p><p id="qa-reward-status" role="status"></p><p id="qa-read-reward" hidden></p><div id="qa-composer" hidden><div class="qa-composer-controls"></div></div><button id="qa-followup" class="primary" type="button" hidden>继续追问 <span aria-hidden="true">→</span></button></div>
 </section>`;
 scrollTo(0,0);
 const area=$('#conversation'),status=$('#qa-status'),followup=$('#qa-followup'),reading=$('#qa-read-reward');
 const composer=$('#qa-composer'),controls=composer.firstElementChild;
 const voiceStatus=$('#qa-voice-status'),rewardStatus=$('#qa-reward-status');
 const keyboard=liftComposer(composer);
 const voiceQueue=[];
 let ready=false;
 let activeSpeaker;
 let stopVoice=()=>{};
 function stopPlayback(){
   stopVoice();
   stopVoice=()=>{};
   activeSpeaker=undefined;
 }
 function playNext(){
   if(area.isConnected&&!document.hidden&&!activeSpeaker?.classList.contains('is-playing'))voiceQueue.shift()?.();
 }
 dispose=()=>{
   voiceQueue.length=0;
   stopPlayback();
   keyboard.dispose();
 };
 followup.onclick=()=>void openComposer(true);
 game.backTo('问答',()=>open(fromRecords?d:null));
 function collect(byReading=false){
   const entry=subjectEntry();
   if(!area.isConnected||!entry||entry.claimed)return false;
   entry.claimed=todayStr();
   if(conversationId)entry.claimedConversation=conversationId;
   rewardStatus.textContent=byReading?'★ 阅读完成，已获得 2 分钟游戏时间！':'★ 已获得 2 分钟游戏时间！';
   return true;
 }
 function enableTranscript(){
   area.classList.add('qa-transcript');
   area.setAttribute('role','region');
   area.setAttribute('aria-label','问答对话');
   area.tabIndex=0;
 }
 function scrollToLatest(){
   const last=area.lastElementChild;
   if(last)area.scrollTop+=last.getBoundingClientRect().top-area.getBoundingClientRect().top;
 }
 function renderTurn(turn,reply,index){
   const label=completionLabel(reply);
   const paragraphs=highlightAnswer(reply.answer,reply.highlights).split(/\r?\n+/).filter(line=>line.trim());
   turn.className='qa-turn';
   turn.innerHTML=`
       ${questionBubble(reply.question)}
       <article class="qa-reply" aria-label="AI 讲解">
         <div class="qa-answer"><button class="qa-speaker" type="button" aria-label="朗读回答" title="朗读回答">${speaker}</button>
           ${paragraphs.map(line=>`<p>${line}</p>`).join('')}
         </div>
         <span class="qa-stamp"${label?'':' hidden'}>${label}</span>
       </article>`;
   const button=turn.querySelector('.qa-speaker');
   const stamp=turn.querySelector('.qa-stamp');
   function play(){
     const queued=voiceQueue.indexOf(play);
     if(queued!==-1)voiceQueue.splice(queued,1);
     stopPlayback();
     activeSpeaker=button;
     const stop=listen(reply,index,button,stamp);
     stopVoice=()=>{stop();button.onclick=play};
   }
   button.onclick=play;
   return play;
 }
 function showConversation(auto=false,atLatest=false){
   enableTranscript();
   const actions=savedTurns().map((reply,index)=>{
     const turn=document.createElement('div');
     area.append(turn);
     return renderTurn(turn,reply,index);
   });
   rewardStatus.textContent=subjectEntry()?.claimed?'✓ 已领 2 分钟':'听完一条回答，即可获得 2 分钟。';
   followup.hidden=d!==now();
   if(atLatest)scrollToLatest();
   if(auto&&book.expedition?.readAnswers!==false)actions.at(-1)?.();
 }
 function listen({question,answer:text,replyId},index,button,stamp){
   function savedReply(){
     if(!area.isConnected)return;
     const turns=savedTurns();
     const reply=replyId?turns.find(turn=>turn.replyId===replyId):turns[index];
     if(reply?.question===question&&reply?.answer===text)return reply;
   }
   let timer=null;
   function stopReading(){
     clearInterval(timer);timer=null;
     reading.hidden=true;
   }
   function complete(byReading){
     stopReading();
     if(voiceQueue.length)queueMicrotask(playNext);
     const reply=savedReply();
     if(!reply)return;
     const newStamp=!completionLabel(reply);
     if(newStamp){
       reply.replyId??=crypto.randomUUID();
       reply.completion={replyId:reply.replyId,method:byReading?'reading':'listening'};
       stamp.textContent=completionLabel(reply);
       stamp.hidden=false;
       stamp.classList.add('is-stamping');
     }
     const rewarded=collect(byReading);
     if(newStamp||rewarded)saveState();
     voiceStatus.textContent=byReading?'已读完':'已朗读完毕';
     if(!rewarded)rewardStatus.textContent='✓ 已领 2 分钟';
   }
   const finish=()=>complete(false);
   function unavailable(){
     if(voiceQueue.length)queueMicrotask(playNext);
     if(subjectEntry()?.claimed||timer!==null||!button.isConnected)return;
     let remaining=readingSeconds;
     const update=()=>{reading.textContent=`语音暂不可用，留在此页阅读 ${remaining} 秒即可获得 2 分钟。`};
     reading.hidden=false;update();
     timer=setInterval(()=>{
       if(subjectEntry()?.claimed||!savedReply())return stopReading();
       if(document.hidden)return;
       if(--remaining>0)return update();
       complete(true);
     },1000);
   }
   const request=requestOnlineVoice();
   const control=(label,active)=>{
     button.setAttribute('aria-label',label);button.title=label;
     button.classList.toggle('is-playing',active);
   };
   const device=(remaining,afterOnlineFailure,retryOnline)=>
     readAloud(remaining,button,voiceStatus,finish,true,afterOnlineFailure,control,unavailable,retryOnline);
   function startVoice(){
     return request?playAnswerVoice(text,button,voiceStatus,finish,true,request,
       (remaining=text,retryOnline)=>device(remaining,true,retryOnline||retryVoice),
       {control,tryDeviceOnBlock:true}):device(text,false);
   }
   function retryVoice(){stopVoice();stopVoice=startVoice()}
   let stopVoice=startVoice();
   return ()=>{stopVoice();stopReading()};
 }
 if(conversationId!==null){
   const entry=subjectEntry();
   if(savedTurns().length)showConversation(!fromRecords&&d===now()&&!entry.claimed,!fromRecords);
   else if(entry?.passed&&!entry.claimed){
     area.innerHTML='<button class="primary" type="button">领取原挑战奖励 · 2 分钟</button>';
     area.firstChild.onclick=()=>{
       if(!collect())return;
       saveState();
       area.innerHTML='<span class="qa-stamp is-stamping">已领取</span>';
     };
   }
   return;
 }
 function showWaiting(message,question){
   keyboard.reset();
   composer.hidden=true;
   controls.replaceChildren();
   status.textContent=message;
   if(question){
     enableTranscript();
     area.insertAdjacentHTML('beforeend',`<div class="qa-turn qa-pending-turn">${questionBubble(question)}${waitingDots}</div>`);
     scrollToLatest();
   }else if(conversationId===null){
     area.innerHTML=waitingDots;
   }
 }
 async function openComposer(focus=false){
   if(d!==now())return open();
   followup.hidden=true;
   if(!ready){
     showWaiting('正在打开问答…');
     try{
       const available=configured();
       ready=typeof available==='boolean'?available:await available;
     }catch{ready=false}
     if(!area.isConnected)return;
     if(!ready){
       status.textContent='';
       if(conversationId===null)area.replaceChildren();
       composer.hidden=false;
       controls.innerHTML='<p>请家长先配置 AI，就能提问啦。</p><button id="setup-api" class="primary" type="button">去 AI 设置</button>';
       $('#setup-api').onclick=()=>game.aiSettings(()=>{if(area.isConnected)void openComposer(focus)});
       return;
     }
   }
   compose();
   if(focus){
     keyboard.prepare();
     $('#qa-input').focus({preventScroll:true});
   }
 }
 function compose(draft='',notice=''){
   area.querySelector('.qa-pending-turn')?.remove();
   if(conversationId===null){
     area.replaceChildren();
     area.classList.remove('qa-transcript');
   }
   composer.hidden=false;
   const label=conversationId?'你还想弄明白哪一步？':'你对哪个知识点还有疑问？';
   controls.innerHTML=`<form id="composer"><label for="qa-input"${conversationId?' hidden':''}>${label}</label>
   <textarea id="qa-input" aria-label="${label}" maxlength="180" rows="${conversationId?2:3}" aria-describedby="qa-status" placeholder="${conversationId?'输入追问…':'比如，'+examples[s]}"></textarea>
   <button id="ask" class="primary" type="submit">${conversationId?'提交':'提交问题'}</button></form>`;
   const form=$('#composer'),input=$('#qa-input');
   input.value=draft;
   $('#ask').onpointerdown=event=>{if(document.activeElement===input)event.preventDefault()};
   status.textContent=notice;
   if(conversationId)area.scrollTop=area.scrollHeight;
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
   showWaiting('正在检查问题…',question);
   try{
     const {answeredExercises,guard,messages,finalReply}=await import('./questions.js');
     if(!area.isConnected)return;
     const exercises=answeredExercises(book,d,s);
     const notice=guard(question,exercises);
     if(notice)return compose(draft,notice);
     status.textContent='AI 正在整理讲解…';
     const raw=await requestText(messages(book,d,s,question,savedTurns(),exercises));
     if(!area.isConnected)return;
     const reply=finalReply(raw);
     if(!reply?.answer)return compose(draft,'换个知识点问问吧。只讲方法，不代做题。');
     const history=savedTurns();
     const previous=history.at(-1);
     conversationId??=crypto.randomUUID();
     const entry=((book.optional??={})[d]??={})[s]??={};
     const turns=(entry.conversations??={})[conversationId]??={};
     const replyId=crypto.randomUUID();
     const askedAt=Math.max(Date.now(),(previous?.askedAt||0)+1);
     const saved=turns[replyId]={question,...reply,replyId,askedAt};
     saveState();
     const play=renderTurn(area.querySelector('.qa-pending-turn'),saved,history.length);
     status.textContent='';
     followup.hidden=d!==now();
     scrollToLatest();
     if(!rewardStatus.textContent)rewardStatus.textContent=entry.claimed?'✓ 已领 2 分钟':'听完一条回答，即可获得 2 分钟。';
     if(book.expedition?.readAnswers!==false){
       voiceQueue.push(play);
       playNext();
     }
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

function liftComposer(composer){
 const viewport=window.visualViewport;
 const keyboard=navigator.virtualKeyboard;
 let lift=0,frame=0,ownsOverlay=false;
 function setLift(next){
   if(lift===next)return;
   lift=next;
   composer.toggleAttribute('data-lifted',lift>0);
   if(lift)composer.style.setProperty('--qa-composer-lift',`${lift}px`);
   else composer.style.removeProperty('--qa-composer-lift');
 }
 function reset(){
   cancelAnimationFrame(frame);
   frame=0;
   setLift(0);
   if(ownsOverlay){keyboard.overlaysContent=false;ownsOverlay=false}
 }
 function update(){
   frame=0;
   if(composer.hidden||!composer.isConnected)return;
   if(!lift&&!composer.contains(document.activeElement))return;
   // The slot stays in the card. Only its controls are translated.
   const rect=composer.getBoundingClientRect();
   const layoutHeight=document.documentElement.clientHeight;
   const bounds=keyboard?.boundingRect;
   const viewportShrank=viewport&&viewport.height*viewport.scale<layoutHeight-50;
   const keyboardOverlaps=keyboard?.overlaysContent&&bounds?.height&&bounds.right>rect.left&&bounds.left<rect.right;
   const visibleBottom=viewportShrank?viewport.offsetTop+viewport.height:keyboardOverlaps?bounds.top:layoutHeight;
   const overlap=rect.bottom-visibleBottom;
   setLift(overlap>0?Math.ceil(overlap+8):0);
 }
 function schedule(){
   if(!frame)frame=requestAnimationFrame(update);
 }
 function prepare(){
   if(keyboard&&!keyboard.overlaysContent){keyboard.overlaysContent=true;ownsOverlay=true}
 }
 function focus(event){
   if(event.target.id!=='qa-input')return;
   prepare();
   schedule();
 }
 composer.addEventListener('focusin',focus);
 composer.addEventListener('focusout',schedule);
 window.addEventListener('resize',schedule);
 viewport?.addEventListener('resize',schedule);
 viewport?.addEventListener('scroll',schedule);
 keyboard?.addEventListener('geometrychange',schedule);
 return {prepare,reset,dispose(){
   reset();
   composer.removeEventListener('focusin',focus);
   composer.removeEventListener('focusout',schedule);
   window.removeEventListener('resize',schedule);
   viewport?.removeEventListener('resize',schedule);
   viewport?.removeEventListener('scroll',schedule);
   keyboard?.removeEventListener('geometrychange',schedule);
 }};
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
