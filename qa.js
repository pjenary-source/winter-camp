import {names} from './calendar.js';
import {icon} from './media.js';
import {optionalMinutes} from './journey.js';
import {localAnswerVoice,playAnswerVoice,requestLocalVoice} from './answer-voice.js';
import {todayStr,configured,requestText} from './web.js';
import {sharedAnswerVoice} from './sync.js';

const requestOnlineVoice=()=>localAnswerVoice()?requestLocalVoice:sharedAnswerVoice();

const icons=['book','math','english'];
const examples=['比喻和拟人怎么区分？','为什么分数相加要先通分？','什么时候用过去时？'];
const art=name=>`<img alt="" src="${icon(name)}" draggable="false">`;
const esc=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const $=selector=>document.querySelector(selector);

function highlightAnswer(answer,highlights){
 if(!Array.isArray(highlights)||typeof answer!=='string')return esc(answer);
 const ranges=highlights.slice(0,3).flatMap(phrase=>{
   if(typeof phrase!=='string'||!phrase.trim())return [];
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
       pending:!entry.claimed
     },...(entry.recent||[]).map(({question},turn)=>({d,s,name,label:question,turn})).reverse()];
   });
 }).flat();
 const pending=records.filter(record=>record.pending).length;
 game.quiet(day);
 root.innerHTML=`<section class="extra-page" aria-labelledby="qa-home-title">
 <div class="qa-home-head"><h1 id="qa-home-title">问答</h1><span>第 ${day+1} 天 · 已领 ${optionalMinutes(book,day)} / 6 分钟</span></div>
 <p>每科每天首次听完回答得 2 分钟</p>
 <div class="qa-map">${names.map((name,s)=>{
   const v=book.optional?.[day]?.[s];
   return `<button class="qa-marker t${s}" type="button" data-extra="${day}-${s}">${art(icons[s])}<b>${name}</b>${v?.claimed?'<small>✓ 已领 2 分钟</small>':''}</button>`;
 }).join('')}</div>
 ${records.length?`<details class="qa-records"${showRecords?' open':''}>
   <summary>问答记录${pending?` <small>${pending} 条待领奖励</small>`:''}</summary>
   <div>${records.map(({d,s,name,label,pending,turn})=>`<button type="button" data-extra="${d}-${s}" data-record data-turn="${turn??''}"><small>第 ${d+1} 天 · ${name}${pending?' · 待领':''}</small><b>${esc(label)}</b></button>`).join('')}</div>
 </details>`:''}
 </section>`;
 scrollTo(0,0);
 root.querySelectorAll('[data-extra]').forEach(button=>button.onclick=()=>{
   const [d,s]=button.dataset.extra.split('-').map(Number);
   const turn=button.dataset.turn;
   void optional(d,s,button.hasAttribute('data-record'),turn?Number(turn):null);
 });
 game.tabs('free');
}
async function optional(d,s,record,turn){
 const entry=((book.optional??={})[d]??={})[s]??={};
 close();
 game.quiet(d);
 root.innerHTML=`<section class="qa-sheet t${s}" aria-labelledby="qa-title">
 <div class="qa-sheet-head"><h1 id="qa-title" tabindex="-1">${names[s]}问答</h1><small>第 ${d+1} 天</small></div>
 <div class="paper"><div id="conversation"></div><p id="qa-status" role="status"></p></div>
 </section>`;
 scrollTo(0,0);
 const area=$('#conversation'),status=$('#qa-status');
 game.backTo('问答',()=>open(record));
 function collect(){
   if(!area.isConnected||book.optional?.[d]?.[s]!==entry)return;
   if(!entry.claimed){entry.claimed=todayStr();saveState();status.textContent='★ 已获得 2 分钟游戏时间！'}
   else status.textContent='✓ 已领 2 分钟';
 }
 function listen(reply,auto=false){
   const latest=reply===entry;
   area.innerHTML=`<div class="qa-reply"><h2>${esc(reply.question)}</h2><p class="qa-answer">${highlightAnswer(reply.answer,reply.highlights)}</p></div><button id="play-reply" class="primary" type="button">▶ 朗读回答</button>`;
   status.textContent=latest?(entry.claimed?'✓ 已领 2 分钟':'完整听完，自动获得 2 分钟。'):'';
   const button=$('#play-reply');
   const text=reply.answer;
   const finish=latest?collect:()=>{status.textContent='已朗读完毕。'};
   const autoplay=auto&&book.expedition?.readAnswers!==false;
   const request=requestOnlineVoice();
   dispose=request?playAnswerVoice(text,button,status,finish,autoplay,request,
     (remaining=text)=>readAloud(remaining,button,status,finish,true,true)):readAloud(text,button,status,finish,autoplay);
 }
 if(record){
   const reply=turn===null?entry:entry.recent?.[turn];
   if(reply?.answer)listen(reply,reply===entry&&d===now()&&!entry.claimed);
   else if(entry.passed&&!entry.claimed){
     area.innerHTML='<button class="primary" type="button">领取原挑战奖励 · 2 分钟</button>';
     area.firstChild.onclick=()=>{collect();area.replaceChildren()};
   }
   return;
 }
 function showWaiting(message){
   area.innerHTML='<div class="qa-wait" aria-hidden="true"><i></i><i></i><i></i></div>';
   status.textContent=message;
 }
 showWaiting('正在打开问答…');
 const ready=await Promise.resolve().then(configured).catch(()=>false);
 if(!area.isConnected)return;
 if(!ready){
   status.textContent='';
   area.innerHTML='<p>请家长先配置 AI，就能提问啦。</p><button id="setup-api" class="primary" type="button">去 AI 设置</button>';
   $('#setup-api').onclick=()=>game.aiSettings(()=>{if(area.isConnected)void optional(d,s,false,null)});
   return;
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
       const {question,answer,highlights}=entry;
       entry.recent=[...(entry.recent||[]),{question,answer,highlights}].slice(-3);
     }
     Object.assign(entry,{question,...reply});
     saveState();
     listen(entry,true);
     $('#qa-title').focus({preventScroll:true});
     scrollTo(0,0);
   }catch{
     if(area.isConnected)compose(draft,'暂时没收到完整讲解，请检查网络和 AI 设置后重试。');
   }
 }
 compose();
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
function readAloud(text,button,status,finish,auto=false,afterOnlineFailure=false){
 const parts=phrases(text);
 const synth=window.speechSynthesis;
 let index=0,current,timer,running=false,retried=false;
 function stop(message){
   running=false;clearTimeout(timer);
   const active=current;current=null;
   if(active)synth.cancel();
   button.textContent=index?'▶ 继续朗读':'▶ 朗读回答';
   if(message)status.textContent=message;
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
   stop((blocked?'浏览器限制了播放，':'')+'朗读没有完成，点上方按钮从这一段继续。');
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
       if(!started||document.hidden||!button.isConnected)return failed();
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
   if(!synth||!window.SpeechSynthesisUtterance)return stop('设备不支持朗读，请使用支持语音合成的浏览器。');
   if(!parts.length)return;
   running=true;retried=false;
   button.textContent='停止朗读';status.textContent=afterOnlineFailure?'在线语音暂不可用，正在启动设备朗读…':'正在启动朗读…';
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
