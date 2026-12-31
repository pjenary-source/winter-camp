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
const maxImages=9;
const maxImageLength=280000;
const art=name=>`<img alt="" src="${icon(name)}" draggable="false">`;
const speaker=`<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 18h8L24 9v30l-10-9H6zM31 15q8 9 0 18m6-24q14 15 0 30"/></svg>`;
const esc=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const $=selector=>document.querySelector(selector);
function questionBubble({question,imageCount=0},images=[]){
 const text=question||(!imageCount?'提问':'');
 return `<article class="qa-question" aria-label="我的问题">${text?`<p>${esc(text)}</p>`:''}${
   images.length?`<div class="qa-question-images">${images.map((src,i)=>`<img src="${esc(src)}" alt="提问图片 ${i+1}">`).join('')}</div>`:
   imageCount?`<small>${esc(imageCount)} 张图片</small>`:''}</article>`;
}

function requestNotice({status,modelStatus}={},hasImages){
 if(status===401)return '家庭账号登录已过期，请重新登录后重试。';
 if(status===413||modelStatus===413)return hasImages?'图片提交超过服务大小限制，请移除几张后重试。':'提交内容超过服务大小限制，可以缩短问题后重试。';
 if(status===429||modelStatus===429)return 'AI 请求太频繁，请稍等片刻再试。';
 if([400,415,422].includes(modelStatus))return hasImages?'AI 模型拒绝了这次图片请求。请确认 AI 设置里的模型支持图片，或换一张图再试。':'AI 模型拒绝了这次请求，请检查 AI 设置后重试。';
 if([401,403].includes(modelStatus))return 'AI 服务验证未通过，请检查 AI 设置里的密钥和模型权限。';
 if(modelStatus>=500)return hasImages?'AI 服务暂时无法处理这次图片请求，请稍后重试。':'AI 服务暂时无法处理这次请求，请稍后重试。';
 return '暂时没收到完整讲解，请检查网络和 AI 设置后重试。';
}

function parentMessages(question,images,history){
 const system={role:'system',content:'你是家长使用的通用 AI 助手。可以讨论不同主题，按用户的要求解答。仅返回 JSON {"answer":"回答正文"}，段落之间用换行。'};
 const encoder=new TextEncoder();
 const turns=[];
 const build=()=>[system,{role:'user',content:turns.length?JSON.stringify({对话:turns,新问题:question}):question}];
 for(const turn of history.slice(-8).reverse()){
   turns.unshift(turn);
   const input=build();
   if(input[1].content.length<=16000&&encoder.encode(JSON.stringify({messages:input})).length<=24000)continue;
   turns.shift();
   break;
 }
 const input=build();
 if(images.length)input[1].content=[{type:'text',text:input[1].content||'请看看这些图片。'},...images.map(url=>({type:'image_url',image_url:{url}}))];
 return input;
}

async function prepareImage(file){
 const url=URL.createObjectURL(file);
 try{
   const image=new Image();
   image.src=url;
   await image.decode();
   const canvas=document.createElement('canvas');
   const ctx=canvas.getContext('2d',{alpha:false});
   let scale=Math.min(1,1600/Math.max(image.naturalWidth,image.naturalHeight));
   for(let attempt=0;attempt<6;attempt++,scale*=.75){
     canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));
     canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));
     ctx.fillStyle='#fff';
     ctx.fillRect(0,0,canvas.width,canvas.height);
     ctx.drawImage(image,0,0,canvas.width,canvas.height);
     for(const quality of [.86,.72,.58]){
       const src=canvas.toDataURL('image/jpeg',quality);
       if(src.startsWith('data:image/jpeg;base64,')&&src.length<=maxImageLength)return src;
     }
   }
   throw Error('图片无法压缩');
 }finally{URL.revokeObjectURL(url)}
}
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
       const first=turns[0];
       return {s,name,id,count:turns.length,label:first?.question||(first?.imageCount?`图片提问 · ${first.imageCount} 张`:(turns.length?'AI 讲解':'原挑战奖励')),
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
async function optional(d,s,conversationId,fromRecords,parentBack){
 const parentMode=Boolean(parentBack);
 const parentHistory=[];
 const subjectEntry=()=>book.optional?.[d]?.[s];
 const savedTurns=()=>conversationTurns(subjectEntry(),conversationId);
 close();
 game.quiet(d);
 root.innerHTML=`<section class="qa-sheet t${s}" aria-labelledby="qa-title">
 <div class="qa-sheet-head"><div class="qa-heading"><h1 id="qa-title" tabindex="-1">${parentMode?'家长 AI 问答':names[s]+'问答'}</h1><p id="qa-voice-status" role="status"></p></div>${parentMode?'':`<small>第 ${d+1} 天</small>`}</div>
 <div class="paper"><div id="conversation"></div><p id="qa-status" role="status"></p><p id="qa-reward-status" role="status"></p><p id="qa-read-reward" hidden></p><div id="qa-composer" hidden><div class="qa-composer-controls"></div></div><button id="qa-followup" class="primary" type="button" hidden>继续追问 <span aria-hidden="true">→</span></button></div>
 </section>`;
 scrollTo(0,0);
 const area=$('#conversation'),status=$('#qa-status'),followup=$('#qa-followup'),reading=$('#qa-read-reward');
 const composer=$('#qa-composer'),controls=composer.firstElementChild;
 const voiceStatus=$('#qa-voice-status'),rewardStatus=$('#qa-reward-status');
 const keyboard=liftComposer(composer,area);
 let previousScrollMax=0;
 const transcriptSize=new ResizeObserver(()=>{
   const max=area.scrollHeight-area.clientHeight;
   if(area.scrollTop>=Math.min(previousScrollMax,max)-2)scrollToLatest();
   previousScrollMax=max;
 });
 transcriptSize.observe(area);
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
   transcriptSize.disconnect();
 };
 followup.onclick=()=>void openComposer(true);
 game.backTo(parentMode?'家长设置':'问答',parentBack??(()=>open(fromRecords?d:null)));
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
   area.scrollTop=area.scrollHeight;
   previousScrollMax=area.scrollHeight-area.clientHeight;
 }
 function renderTurn(turn,reply,index,images){
   const label=completionLabel(reply);
   const paragraphs=highlightAnswer(reply.answer,reply.highlights).split(/\r?\n+/).filter(line=>line.trim());
   turn.className='qa-turn';
   turn.innerHTML=`
       ${questionBubble(reply,images)}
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
 function showConversation(auto=false){
   enableTranscript();
   const actions=savedTurns().map((reply,index)=>{
     const turn=document.createElement('div');
     area.append(turn);
     return renderTurn(turn,reply,index);
   });
   rewardStatus.textContent=subjectEntry()?.claimed?'✓ 已领 2 分钟':'听完一条回答，即可获得 2 分钟。';
   followup.hidden=d!==now();
   scrollToLatest();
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
     const atBottom=area.scrollHeight-area.clientHeight-area.scrollTop<=2;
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
     if(atBottom)scrollToLatest();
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
   if(savedTurns().length)showConversation(!fromRecords&&d===now()&&!entry.claimed);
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
 function showWaiting(message,question,images){
   keyboard.reset();
   composer.hidden=true;
   controls.replaceChildren();
   status.removeAttribute('data-qa-notice');
   status.textContent=message;
   if(question){
     enableTranscript();
     area.insertAdjacentHTML('beforeend',`<div class="qa-turn qa-pending-turn">${questionBubble(question,images)}${waitingDots}</div>`);
     scrollToLatest();
   }else if(conversationId===null){
     area.innerHTML=waitingDots;
   }
 }
 async function openComposer(focus=false){
   if(!parentMode&&d!==now())return open();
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
       controls.innerHTML='<p id="qa-unconfigured">请家长先配置 AI，就能提问啦。</p>';
       return;
     }
   }
   compose();
   if(focus)$('#qa-input').focus({preventScroll:true});
 }
 function compose(draft='',images=[],notice=''){
   area.querySelector('.qa-pending-turn')?.remove();
   if(conversationId===null&&!parentHistory.length){
     area.replaceChildren();
     area.classList.remove('qa-transcript');
   }
   composer.hidden=false;
   const ongoing=Boolean(conversationId||parentHistory.length);
   const label=parentMode?'输入你的问题':ongoing?'你还想弄明白哪一步？':'你对哪个知识点还有疑问？';
   controls.innerHTML=`<form id="composer"><label for="qa-input"${ongoing?' hidden':''}>${label}</label>
   <div class="qa-attachments" hidden><div class="qa-previews" aria-label="待发送的图片"></div><small id="qa-image-count" aria-live="polite"></small></div>
   <div class="qa-input-wrap">
     <textarea id="qa-input" aria-label="${label}" maxlength="${parentMode?3000:180}" rows="${ongoing?2:3}" aria-describedby="qa-status" placeholder="${parentMode?'输入问题…':ongoing?'输入追问…':'比如，'+examples[s]}"></textarea>
     <div class="qa-composer-actions">
       <div class="qa-image-picker">
         <button id="qa-add-image" type="button" aria-label="添加图片" aria-expanded="false" aria-controls="qa-image-options">+</button>
         <div id="qa-image-options" role="group" aria-label="选择图片来源" hidden>
           <button type="button" data-picker="qa-camera">拍照</button>
           <button type="button" data-picker="qa-album">选相册</button>
         </div>
       </div>
       <button id="ask" class="primary" type="submit" disabled>${parentMode?'发送':ongoing?'提交':'提交问题'}</button>
     </div>
   </div>
   <input id="qa-camera" type="file" accept="image/*" capture="environment" hidden>
   <input id="qa-album" type="file" accept="image/*" multiple hidden></form>`;
   const form=$('#composer'),input=$('#qa-input'),ask=$('#ask'),add=$('#qa-add-image'),options=$('#qa-image-options');
   const attachments=form.querySelector('.qa-attachments'),previews=attachments.firstElementChild,count=$('#qa-image-count');
   let loading=false;
   input.value=draft;
   ask.onpointerdown=event=>{if(document.activeElement===input)event.preventDefault()};
   status.toggleAttribute('data-qa-notice',Boolean(notice));
   status.textContent=notice;
   function update(){
     ask.disabled=loading||(!input.value.trim()&&!images.length);
     add.disabled=loading||images.length>=maxImages;
   }
   function showPreviews(focusIndex){
     previews.innerHTML=images.map((src,i)=>`<div class="qa-preview"><img src="${esc(src)}" alt="图片 ${i+1}"><button type="button" data-remove-image="${i}" aria-label="移除图片 ${i+1}">×</button></div>`).join('');
     attachments.hidden=!images.length;
     count.textContent=images.length?`${images.length} / ${maxImages} 张`:'';
     update();
     if(focusIndex!==undefined)(previews.children[Math.min(focusIndex,images.length-1)]?.lastElementChild??add).focus({preventScroll:true});
   }
   function toggleOptions(open){
     options.hidden=!open;
     add.setAttribute('aria-expanded',String(open));
   }
   add.onclick=()=>toggleOptions(options.hidden);
   form.querySelector('.qa-image-picker').onfocusout=event=>{
     if(event.relatedTarget&&!event.currentTarget.contains(event.relatedTarget))toggleOptions(false);
   };
   form.onkeydown=event=>{
     if(event.key==='Escape'&&!options.hidden){event.preventDefault();toggleOptions(false);add.focus()}
   };
   options.onclick=event=>{
     const picker=event.target.closest('[data-picker]');
     if(!picker)return;
     toggleOptions(false);
     add.focus({preventScroll:true});
     form.querySelector('#'+picker.dataset.picker).click();
   };
   async function addFiles(event){
     const picker=event.target,files=[...picker.files];
     picker.value='';
     if(loading||!files.length)return;
     loading=true;
     update();
     status.removeAttribute('data-qa-notice');
     status.textContent='正在处理图片…';
     let failed=false,full=false;
     for(const file of files){
       if(images.length>=maxImages){full=true;break}
       try{images.push(await prepareImage(file))}
       catch{failed=true}
       if(!form.isConnected)return;
     }
     loading=false;
     showPreviews();
     previews.scrollLeft=previews.scrollWidth;
     status.toggleAttribute('data-qa-notice',failed||full);
     status.textContent=[failed?'有图片无法读取，请换一张。':'',full?'一次最多发送 9 张图片。':''].filter(Boolean).join('');
     if(ongoing)scrollToLatest();
   }
   form.querySelectorAll('input[type=file]').forEach(picker=>picker.onchange=addFiles);
   previews.onclick=event=>{
     const button=event.target.closest('[data-remove-image]');
     if(!button)return;
     const index=Number(button.dataset.removeImage);
     images.splice(index,1);
     if(!loading&&status.textContent==='一次最多发送 9 张图片。'){
       status.removeAttribute('data-qa-notice');
       status.textContent='';
     }
     showPreviews(index);
   };
   input.oninput=update;
   showPreviews();
   if(ongoing)scrollToLatest();
   form.onsubmit=event=>{
     event.preventDefault();
     if(form.isConnected&&!ask.disabled)void submit(input.value,images);
   };
 }
 async function submit(draft,images){
   if(!parentMode&&d!==now())return open();
   const question=draft.trim();
   const imageCount=images.length;
   if(!parentMode&&book.expedition?.readAnswers!==false)prepareVoice();
   showWaiting(parentMode?'AI 正在回复…':'正在检查问题…',{question,imageCount},images);
   try{
     if(parentMode){
       const raw=await requestText(parentMessages(question,images,parentHistory));
       if(!area.isConnected)return;
       let answer;
       try{
         const clean=raw.trim().replace(/^<(think|analysis|reasoning)>[\s\S]*?<\/\1>\s*/i,'').replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,'');
         answer=JSON.parse(clean)?.answer;
       }catch{}
       if(typeof answer!=='string'||!answer.trim())return compose(draft,images,'AI 没有返回可显示的回复，原问题已保留。');
       parentHistory.push({question,answer});
       const turn=area.querySelector('.qa-pending-turn');
       turn.classList.remove('qa-pending-turn');
       turn.querySelector('.qa-wait').outerHTML=`<article class="qa-reply" aria-label="AI 回复"><div class="qa-answer">${
         answer.trim().split(/\r?\n+/).map(line=>`<p>${esc(line)}</p>`).join('')}</div></article>`;
       compose();
       return;
     }
     const {answeredExercises,guard,messages,finalReply,refusalNotice}=await import('./questions.js');
     if(!area.isConnected)return;
     const notice=guard(question,imageCount>0);
     if(notice)return compose(draft,images,notice);
     const exercises=answeredExercises(book,d,s);
     status.textContent='AI 正在整理讲解…';
     const raw=await requestText(messages(book,d,s,question,savedTurns(),exercises,images));
     if(!area.isConnected)return;
     let reply;
     try{reply=finalReply(raw)}catch{
       return compose(draft,images,'AI 服务已响应，但返回的讲解无法显示。原问题已保留，可以重试。');
     }
     if(reply.refused)return compose(draft,images,refusalNotice(reply,s));
     const history=savedTurns();
     const previous=history.at(-1);
     conversationId??=crypto.randomUUID();
     const entry=((book.optional??={})[d]??={})[s]??={};
     const turns=(entry.conversations??={})[conversationId]??={};
     const replyId=crypto.randomUUID();
     const askedAt=Math.max(Date.now(),(previous?.askedAt||0)+1);
     const saved=turns[replyId]={question,...(imageCount&&{imageCount}),...reply,replyId,askedAt};
     saveState();
     const play=renderTurn(area.querySelector('.qa-pending-turn'),saved,history.length,images);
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
   }catch(error){
     if(area.isConnected)compose(draft,images,requestNotice(error,imageCount>0));
   }
 }
 await openComposer();
}
return {open,close,openParent:goBack=>void optional(now(),0,null,false,goBack)};
}

function liftComposer(composer,transcript){
 const viewport=window.visualViewport;
 const card=composer.parentElement;
 let lift=0,frame=0;
 function setLift(next){
   if(lift===next)return;
   const atBottom=transcript.scrollHeight-transcript.clientHeight-transcript.scrollTop<=2;
   lift=next;
   composer.toggleAttribute('data-lifted',lift>0);
   if(lift)card.style.setProperty('--qa-composer-lift',`${lift}px`);
   else card.style.removeProperty('--qa-composer-lift');
   if(atBottom)transcript.scrollTop=transcript.scrollHeight;
 }
 function reset(){
   cancelAnimationFrame(frame);
   frame=0;
   setLift(0);
 }
 function update(){
   frame=0;
   if(!viewport||composer.hidden||!composer.isConnected)return;
   if(!lift&&!composer.contains(document.activeElement))return;
   // Browsers that resize the layout viewport already move the composer with the card.
   const rect=composer.getBoundingClientRect();
   const layoutHeight=document.documentElement.clientHeight;
   const viewportShrank=viewport.height*viewport.scale<layoutHeight-50;
   const overlap=viewportShrank?rect.bottom-viewport.offsetTop-viewport.height:0;
   setLift(overlap>0?Math.ceil(overlap+8):0);
 }
 function schedule(){
   if(!frame)frame=requestAnimationFrame(update);
 }
 composer.addEventListener('focusin',schedule);
 composer.addEventListener('focusout',schedule);
 window.addEventListener('resize',schedule);
 viewport?.addEventListener('resize',schedule);
 viewport?.addEventListener('scroll',schedule);
 return {reset,dispose(){
   reset();
   composer.removeEventListener('focusin',schedule);
   composer.removeEventListener('focusout',schedule);
   window.removeEventListener('resize',schedule);
   viewport?.removeEventListener('resize',schedule);
   viewport?.removeEventListener('scroll',schedule);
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
