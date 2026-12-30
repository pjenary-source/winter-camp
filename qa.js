import {names} from './calendar.js';
import {icon} from './media.js';
import {optionalMinutes} from './journey.js';
import {localAnswerVoice,playAnswerVoice,requestLocalVoice} from './answer-voice.js';
import {todayStr,configured,requestText} from './web.js';
import {sharedAnswerVoice} from './sync.js';

const requestOnlineVoice=()=>localAnswerVoice()?requestLocalVoice:sharedAnswerVoice();

const icons=['book','math','english'];
const art=name=>`<img alt="" src="${icon(name)}" draggable="false">`;
const esc=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const $=selector=>document.querySelector(selector);

export function createQuestions({book,game,now,saveState}){
const root=$('#root');
let dispose=()=>{};
function close(){
 dispose();
 dispose=()=>{};
}
function open(){
 close();
 const day=now();
 const previous=Array.from({length:day},(_,d)=>names.map((name,s)=>({d,s,name,entry:book.optional?.[d]?.[s]}))).flat();
 const history=previous.filter(({entry})=>entry?.claimed&&entry.answer).reverse();
 const pending=previous.filter(({entry})=>(entry?.passed||entry?.answer)&&!entry.claimed);
 game.quiet(day);
 root.innerHTML=`<section class="personal extra-page"><h1>问答</h1>
 <div class="summary">${art('lantern')}<div><h2>第 ${day+1} 天　已领 ${optionalMinutes(book,day)} / 6 分钟</h2>提问不限次，每科每天首次听完得 2 分钟</div></div>
 <div class="options">${names.map((name,s)=>{
   const v=book.optional?.[day]?.[s];
   return `<button data-extra="${day}-${s}">${art(icons[s])}${name}<small>${v?.claimed?'✓ 已领 2 分钟 · 继续问':v?.answer?'继续问答 · +2 分钟':v?.passed?'领取 2 分钟':'去提问'}</small></button>`;
 }).join('')}${pending.map(({d,s,name})=>`<button data-extra="${d}-${s}">第 ${d+1} 天 · ${name}　待完成</button>`).join('')}</div>
 ${history.length?`<details class="options"><summary>往日问答 · 重听</summary>${history.map(({d,s,name,entry})=>`<button data-extra="${d}-${s}">第 ${d+1} 天 · ${name}<small>${esc(entry.question.slice(0,12))}</small></button>`).join('')}</details>`:''}
 </section>`;
 scrollTo(0,0);
 root.querySelectorAll('[data-extra]').forEach(b=>b.onclick=()=>optional(...b.dataset.extra.split('-').map(Number)));
 game.tabs('free');
}
async function optional(d,s){
 const entry=((book.optional??={})[d]??={})[s]??={};
 const examples=['比喻和拟人怎么区分？','为什么分数相加要先通分？','什么时候用过去时？'];
 close();
 game.quiet(d);
 root.innerHTML=game.panelHTML(d,names[s]+' · 知识问答',`<section class="qa"><h1>第 ${d+1} 天 · ${names[s]}问答</h1><div id="conversation"></div><p id="qa-status" role="status"></p><div id="composer"></div><button id="qa-back">返回问答</button></section>`);
 scrollTo(0,0);
 const area=$('#conversation'),status=$('#qa-status');
 game.backTo('问答',open);$('#qa-back').onclick=open;
 function collect(){
   if(!area.isConnected||book.optional?.[d]?.[s]!==entry)return;
   if(!entry.claimed){entry.claimed=todayStr();saveState();status.textContent='★ 已获得 2 分钟游戏时间！'}
   else status.textContent='✓ 已领 2 分钟，欢迎继续提问！';
 }
 function listen(auto){
   dispose();
   const history=(entry.recent||[]).map(turn=>`<p class="qa-question">${esc(turn.question)}</p><div class="qa-answer">${esc(turn.answer)}</div>`).join('');
   area.innerHTML=`${history?`<details><summary>前面的问答</summary>${history}</details>`:''}<p class="qa-question">${esc(entry.question)}</p><button id="play-reply" class="primary">▶ 朗读回答</button><div class="qa-answer">${esc(entry.answer)}</div>`;
   status.textContent=entry.claimed?'✓ 已领 2 分钟':'完整听完，自动获得 2 分钟。';
   const button=$('#play-reply');
   button.after(status);
   const text=entry.answer;
   const autoplay=auto&&book.expedition?.readAnswers!==false;
   const request=requestOnlineVoice();
   dispose=request?playAnswerVoice(text,button,status,collect,autoplay,request,
     (remaining=text)=>readAloud(remaining,button,status,collect,true,true)):readAloud(text,button,status,collect,autoplay);
   if(auto)button.scrollIntoView({block:'nearest'});
 }
 if(entry.answer)listen(d===now()&&!entry.claimed);
 if(entry.passed&&!entry.claimed&&!entry.answer){
   area.innerHTML='<button class="primary">领取原挑战奖励 · 2 分钟</button>';
   area.firstChild.onclick=()=>{collect();area.replaceChildren()};
 }
 if(d!==now())return;
 const composer=$('#composer');
 const ready=await Promise.resolve().then(configured).catch(()=>false);
 if(!area.isConnected)return;
 if(!ready){
   composer.innerHTML='<p>请家长先到「我的 → 设置 → AI 设置」配置 API，就能提问啦。</p><button id="setup-api" class="primary">去 AI 设置</button>';
   $('#setup-api').onclick=()=>game.aiSettings(()=>{if(area.isConnected)optional(d,s)});
   return;
 }
 composer.innerHTML=`<label><span></span><textarea maxlength="180" rows="3"></textarea></label><small>请勿发原题、姓名或联系方式。AI 会参考最近的同科问答和薄弱知识点。</small><button id="ask" class="primary">提交问题</button><p role="status"></p>`;
 if(!entry.answer)status.textContent=entry.claimed?'本日奖励已领取。':'不限次数，每科每天首次听完得 2 分钟。';
 const ask=$('#ask'),input=composer.querySelector('textarea'),hint=composer.querySelector('p');
 function reset(){
   input.value='';
   composer.querySelector('span').textContent=entry.answer?'继续追问，或换个知识点':'你对哪个知识点还有疑问？';
   input.placeholder=entry.answer?'比如，能再举个例子吗？':'比如，'+examples[s];
   hint.textContent='';
 }
 reset();
 ask.onclick=async()=>{
   const question=input.value.trim();
   if(ask.disabled)return;
   if(d!==now())return open();
   if(book.expedition?.readAnswers!==false)prepareVoice();
   ask.disabled=input.disabled=true;hint.textContent='正在检查问题…';
   try{
     const {guard,messages,finalAnswer}=await import('./questions.js');
     if(!area.isConnected)return;
     const notice=guard(question);
     if(notice){hint.textContent=notice;return}
     hint.textContent='正在整理讲解…';
     const answer=finalAnswer(await requestText(messages(book,d,s,question)));
     if(!area.isConnected)return;
     if(!answer){hint.textContent='换个知识点问问吧。只讲方法，不代做题。';return}
     if(entry.answer)entry.recent=[...(entry.recent||[]),{question:entry.question,answer:entry.answer}].slice(-3);
     Object.assign(entry,{question,answer});saveState();reset();listen(true);
   }catch{hint.textContent='暂时没收到完整讲解，请检查网络和 AI 设置后重试。'}
   finally{ask.disabled=input.disabled=false}
 };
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
