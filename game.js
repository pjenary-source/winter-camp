import {needsLogin} from './sync.js';
import {account,aiSettings} from './web.js';
import {debug,parentSettings,hasParentPassword,verifyParentPassword,grading,setDebugCode,setGrade} from './debug.js';
import {prizes as hatchery} from './prize.js';
import {routes} from './routes.js';
import {received,minutes,mistakes,localDate} from './journey.js';
import {icon,image} from './media.js';
import {constellation,mansions,guardians} from './beasts.js';
import {landscape,worlds} from './landscape.js';
import {names,pathsFor} from './calendar.js';
const art=(key,cls='')=>`<img class="${cls}" src="${icon(key)}" alt="" draggable="false">`;
const days=Array.from({length:28},(_,i)=>i);
const skins=['bot','aqua','blue','violet','gold'];
const $=s=>document.querySelector(s);
const all=s=>document.querySelectorAll(s);
const pad=n=>String(n).padStart(2,'0');
let audio,loop,track=-1;
const playing=new Set();
const tunes=[[72,76,79,83,81,79,76,74,67,72,76,79,74,72,69,67],[74,81,78,76,74,69,71,73,74,78,81,85,83,81,78,76],[69,76,79,83,84,83,79,76,72,79,83,86,84,79,76,72],[71,78,81,85,86,85,81,78,74,81,83,90,86,83,81,78]];
function tone(note,duration,volume){
 if(!audio||audio.state!=='running')return;
 const t=audio.currentTime,o=audio.createOscillator(),g=audio.createGain();
 o.frequency.value=440*2**((note-69)/12);
 o.connect(g).connect(audio.destination);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(volume,t+.05);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
 playing.add(o);o.onended=()=>playing.delete(o);
 o.start(t);o.stop(t+duration);
}
function music(w,on){
 if(loop&&track===w&&on)return;
 clearInterval(loop);loop=null;track=w;
 for(const note of playing)note.stop();
 playing.clear();
 if(!on||!window.AudioContext)return;
 audio??=new AudioContext();audio.resume().catch(()=>{});
 let n=0;
 const beat=()=>{
  const note=tunes[w][n];
  if(n%4===0){tone(note-24,3.6,.039);tone(note-17,3,.015)}
  tone(note,1.9,.032);n=(n+1)%16;
 };
 beat();loop=setInterval(beat,[565,438,668,830][w]);
}
export function expedition({book,steps,save,completed,count,now,unlocked,lock,choose,cancel,enter,detail,log,repair,free,parentChat}){
 // A synced profile may replace the expedition preferences.
 const state=()=>book.expedition??={};
 const mask=$('#popup'),background=$('#land'),root=$('#root'),header=$('#page-header');
 let selected=0,world=-1;
 const beasts=constellation({state,save,count,steps,popup,close,bot:()=>bot(),
   refresh:()=>$('#deck')?map(selected):$('#pack-page')?pack():atlas(selected)});
 const bot=()=>skins.includes(state().skin)?state().skin:'bot';
 const progress=()=>days.reduce((n,d)=>n+count(d),0);
 const wins=()=>days.filter(d=>count(d)===3).length;
 const enabled=()=>!!state().sound&&!mask.open&&document.body.classList.contains('exploring')&&!document.hidden&&!$('#quest,#reward-stage');
 function sound(){music(world,enabled())}
 document.addEventListener('visibilitychange',sound);
 document.addEventListener('pointerdown',()=>{if(enabled()&&audio?.state==='suspended')audio.resume()});
 function scenery(d){
  const w=Math.floor(d/7);
  if(world!==w){
   world=w;document.body.dataset.zone=w;
   background.innerHTML=landscape(w)+'<div class="flakes">'+Array.from({length:45},(_,i)=>`<i style="left:${(i*77)%101}%;animation-duration:${9+i%9}s;animation-delay:-${i*2.83}s;scale:${.45+(i%5)/4}"></i>`).join('')+'</div>';
  }
 }
 function close(){beasts.hush();if(mask.open)mask.close()}
 mask.addEventListener('close',()=>{if(!mask.open){mask.oncancel=null;mask.replaceChildren();sound()}});
 function popup(title,body,onDismiss=close){
   beasts.hush();
   const symbol=title==='探险地图'?'compass':title==='神兽背包'?'pack':title==='成就馆'?'medal':'chest';
   mask.innerHTML=`<div class="row"><h2><img src="${icon(symbol)}" alt="">${title}</h2><button aria-label="关闭" id="dismiss">×</button></div>${body}`;
   mask.scrollTop=0;
   $('#dismiss').onclick=onDismiss;
   mask.oncancel=onDismiss===close?null:event=>{event.preventDefault();onDismiss()};
   if(!mask.open)mask.showModal();sound();
 }
 function bindSnowball(button){
   let taps=0,last=0;
   button.onclick=()=>{
     const time=performance.now();
     if(time-last>1200)taps=0;
     last=time;
     if(++taps<5)return;
     taps=0;
     popup('雪团设置','<div class="settings-menu"><button id="ai-settings" type="button">AI 设置　›</button><button id="debug-settings" type="button">调试设置　›</button></div>');
     $('#ai-settings').onclick=()=>aiSettings();
     $('#debug-settings').onclick=debugSettings;
   };
 }
 function debugSettings(){
   popup('调试设置',`<form id="debug-form"><label>调试口令<input id="debug-code" type="password" inputmode="numeric" autocomplete="off"></label><button class="primary">确定</button><p role="status"></p></form>`);
   const form=$('#debug-form'),input=$('#debug-code');
   form.onsubmit=event=>{
     event.preventDefault();
     const value=input.value;
     input.value='';
     if(!setDebugCode(value))form.querySelector('[role=status]').textContent=debug?'调试模式已开启。':'调试模式已关闭。';
   };
 }
 mask.onclick=e=>{if(e.target===mask){
  const r=mask.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom){
   const dismiss=$('#dismiss');
   if(dismiss)dismiss.click();else close();
  }
 }};
 function showLock(){
   const d=now(),missing=names.filter((_,s)=>!completed(d,s)).join('、');
   popup('关卡尚未解锁',`<p>${missing?'先完成第 '+(d+1)+' 天的'+missing+'，下一天会在次日开放。':'今天已完成打卡。明天再来开启下一天吧！'}</p><button id="gate" class="primary">查看第 ${d+1} 天</button>`);
   $('#gate').onclick=()=>go(d);
 }
 function go(d){
   d=Math.min(27,Math.max(0,d));
   if(!unlocked(d))return showLock();
   close();choose(d);
 }
 function hammers(d){
   return '<span class="hammers" role="img" aria-label="已获得 '+count(d)+' 把锤子">'+names.map((name,s)=>`<span title="${name}" class="${completed(d,s)?'lit':''}">🔨</span>`).join('')+'</span>';
 }
 const {pending,open:challenge,prepare,weekly}=hatchery({root,book,state,beasts,save,close,choose,repair,sound});
 function simulate(d){
   const w=Math.floor(d/7),last=d%7===6;
   const n=grading()==='right'?0:grading()==='wrong'?15:mistakes(book,d).length;
   prepare(d,`<div class="simulation"><label>第 ${d+1} 天 · 模拟错题数
   <select id="miss-count">${Array.from({length:16},(_,i)=>`<option value="${i}" ${i===n?'selected':''}>${i} 题 · ${45-i*2} 分钟</option>`).join('')}</select></label>
   <button id="simulate" class="primary">集齐三锤 · 重新砸蛋</button>
   ${last?'<button id="simulate-week">直接测试每周特殊蛋</button><small>本周前六天模拟全对。修复时可切换到全部算对。</small>':''}</div>`);
   function run(weekly){
     const x=state(),errors=+$('#miss-count').value;
     for(let day=last?w*7:d;day<=d;day++){
       const record=(book.holidayRewards??={})[day]={medals:{},finished:{},misses:{}};
       for(let s=0;s<3;s++){
         const key=pathsFor(day,s)[0][0];
         (book[key]??={}).done=record.finished[s]=localDate();
         const wrong=day===d?Math.min(5,Math.max(0,errors-5*s)):0;
         record.medals[s]=wrong?'silver':'gold';
         for(let i=0;i<wrong;i++)(record.misses[s]??={})['q'+i]=true;
       }
       const opened=day<d||weekly;
       (x.rescues??={})[day]={step:opened?4:0,hits:opened?3:0};
       if(opened)(x.claims??={})[day]={minutes:minutes(book,day),date:localDate()};
       else delete x.claims?.[day];
     }
     if(last){delete x.special?.[d];delete x.summoned?.[guardians[w].id]}
     save();challenge(d);
   }
   $('#simulate').onclick=()=>run(false);
   if(last)$('#simulate-week').onclick=()=>run(true);
 }
 function level(d,pos){

  const middle=!pos,side=middle?'center':pos<0?'prev':'next';

  const special=d%7===6;

  const icon=['cabin','pine','compass','lantern','pack','snowman','chest','gondola','compass','snowman','pack','lantern','pine','chest','lantern','book','cabin','compass','snowman','gondola','chest','compass','lantern','pack','pine','gondola','medal','chest'][d];

  const outside=d<0||d>27;

  const sealed=!outside&&!unlocked(d);

  const label=outside?(d<0?'探险地图':'成就馆'):'第 '+(d+1)+' 天';

  const done=!outside&&count(d)===3,won=received(book,d);
  const pet=done&&beasts.owns(mansions[d])?mansions[d]:null;
  const chief=special&&done&&beasts.owns(guardians[Math.floor(d/7)])?guardians[Math.floor(d/7)]:null;
  const action=outside?'查看':sealed?(now()+1===d&&count(now())===3?'明日开放':'未解锁'):pending(d)?'去领奖':done?'回顾探险':count(d)?'继续探险':'开始探险';
  return `<button class="level ${side} ${outside?'extra':sealed?'sealed':''}" data-level="${d}" aria-label="${label}，${action}">
    <span class="ear"></span><span class="cap">${label}</span>
    ${done?'<span class="tick">✓</span>':''}<span class="tile">
    ${pet?`<img class="model" alt="${pet.name}" src="${image('mini-'+pet.id)}">`:done?`<img class="model" alt="神兽蛋" src="${image('egg0')}">`:art(outside?d<0?'compass':'medal':icon,'model')}
    ${chief?`<img class="bonus-pet" alt="${chief.name}" src="${image('mini-'+chief.id)}">`:''}
    ${outside?'<span class="complete">'+wins()+' / 28 天</span>':done||won?`<b class="card-time">${won?'已领':'待领'} ${won||minutes(book,d)} 分钟</b>`:hammers(d)}</span>
    <span class="start">${sealed?'<i class="padlock"></i> ':''}${action}${sealed?'':'　›'}</span></button>`;
 }
 function overview(){
   popup('探险地图',worlds.map((name,w)=>`<section class="route"><b>0${w+1}　${name}</b><div class="days">${days.slice(w*7,w*7+7).map(d=>`<button data-day="${d}" ${lock(d)} class="${d===selected?'on':count(d)===3?'done':''}">${pad(d+1)}<br>${pending(d)?'待领':count(d)===3?'✓':unlocked(d)?'●':'<i class="padlock"></i>'}</button>`).join('')}</div></section>`).join(''));
   all('#popup [data-day]').forEach(b=>b.onclick=()=>atlas(+b.dataset.day));
 }
 function atlas(d=now()){
   header.hidden=true;
   cancel();close();selected=d;scenery(d);document.body.classList.add('exploring');sound();
   root.innerHTML=`<section id="calendar">
   <div class="hud"><div><button id="world">第 ${world+1} 章　${worlds[world]}<span class="chapter-chevron" aria-hidden="true"></span></button></div>${d===now()?'':'<div><button id="jump">回当前关</button></div>'}</div>
   <div class="title"><h1>雪境探险家</h1><b>寒假冒险　·　已点亮 ${wins()} / 28 天</b></div>
   <section id="cards" aria-label="左右切换天数">${level(d-1,-1)}${level(d+1,1)}${level(d,0)}
    <button class="arrow left" aria-label="上一天">‹</button><button class="arrow right" aria-label="下一天">›</button>
   </section>
   <div class="waypoints">${days.slice(world*7,world*7+7).map(i=>`<button data-walk="${i}" ${lock(i)} aria-label="第${i+1}天" class="${i===d?'selected':count(i)===3?'earned':''}">${i+1}</button>`).join('')}</div>
   <button class="home-guide snowball" type="button" aria-label="雪团">${art(bot())}</button></section>`;
   tabs('home-tab');
   bindSnowball($('.home-guide'));
   $('#world').onclick=overview;
   if($('#jump'))$('#jump').onclick=()=>atlas();
   all('[data-walk]').forEach(b=>b.onclick=()=>atlas(+b.dataset.walk));
   all('[data-level]').forEach(b=>b.onclick=()=>+b.dataset.level===d?go(d):slide(+b.dataset.level));
   $('.arrow.left').onclick=()=>slide(d-1);$('.arrow.right').onclick=()=>slide(d+1);
   const cards=$('#cards');
   let start;
   cards.ondragstart=()=>false;
   cards.onpointerdown=e=>{if(e.button===0&&e.isPrimary)start=e.clientX};
   cards.onpointercancel=()=>{start=null};
   cards.onpointerup=e=>{
     if(start!=null&&Math.abs(e.clientX-start)>38){
       const block=e=>e.stopPropagation();
       cards.addEventListener('click',block,{capture:true,once:true});
       setTimeout(()=>cards.removeEventListener('click',block,true),350);
       slide(d+(e.clientX<start?1:-1));
     }
     start=null;
   };
 }
 function slide(n){
   if(n<0)return overview();
   if(n>27)return trophies();
   if(!unlocked(n))return showLock();
   atlas(n);
 }
 function tabs(active){
   header.hidden=true;
   root.insertAdjacentHTML('beforeend',`<nav class="dock" aria-label="主导航"><button id="home-tab">${art('compass')}探险</button><button id="free">${art('lantern')}问答</button><button id="mine">${art('bot')}我的</button></nav>`);
   $('#'+active).setAttribute('aria-current','page');
   $('#home-tab').onclick=()=>atlas();
   $('#free').onclick=free;
   $('#mine').onclick=profile;
 }
 function profile(){
   cancel();if(!unlocked(selected))selected=now();
   quiet(selected);
   root.innerHTML=`<section class="personal"><h1>我的</h1>
    <div class="summary"><button class="snowball" type="button" aria-label="雪团">${art(bot())}</button><div><h2>雪境探险家</h2>打卡 ${wins()} 天</div></div>
    <div class="options"><div id="route-account"></div>
    <button id="bag">${art('pack')}神兽背包<small>${beasts.tally()} / 32</small></button>
    <button id="history">${art('book')}学习手记</button>
    <button id="stars">${art('medal')}成就馆</button>
    <button id="settings">${art('compass')}设置</button></div></section>`;
   $('.personal').style.setProperty('--avatar','url("'+icon(bot())+'")');
   if(!debug)accountButton();tabs('mine');scrollTo(0,0);
   bindSnowball($('.summary .snowball'));
   $('#bag').onclick=pack;$('#history').onclick=()=>log();$('#stars').onclick=trophies;
   $('#settings').onclick=settings;
 }
 if(debug){
   const button=document.createElement('button');
   button.id='lab-mode';button.textContent='调试';
   button.onclick=()=>{
     popup('调试判题','<div class="settings-menu"><label>判题方式 <select id="grading"><option value="normal">正常判题</option><option value="right">全部算对</option><option value="wrong">全部算错</option></select></label><button id="debug-settings" type="button">调试设置　›</button></div>');
     const mode=$('#grading');
     mode.value=grading();mode.onchange=()=>setGrade(mode.value);
     $('#debug-settings').onclick=debugSettings;
   };document.body.append(button);
 }
 function settings(){
   popup('设置',`<div class="audio-prefs">${[['sound','背景音乐'],['speech','神兽语音'],['thunder','天罚音效'],['readAnswers','问答自动朗读']].map(([key,label])=>`<label>${label}<input type="checkbox" data-sound="${key}" ${(key==='sound'?state().sound:state()[key]!==false)?'checked':''}></label>`).join('')}<button id="parent-settings" type="button">家长设置　›</button></div>`);
   $('#parent-settings').onclick=openParentSettings;
   all('[data-sound]').forEach(b=>b.onchange=()=>{state()[b.dataset.sound]=b.checked;save();sound()});
 }
 function openParentSettings(){
   function showMenu(verified){
     popup('家长设置',`<div class="settings-menu"><button id="parent-password-settings" type="button">${verified?'修改密码':'家长密码'}　›</button><button id="parent-ai-chat" type="button">${verified?'答疑解惑':'AI 问答'}　›</button></div>`);
     const returnToMenu=()=>showMenu(verified);
     $('#parent-password-settings').onclick=()=>parentSettings((title,body)=>popup(title,body,returnToMenu));
     $('#parent-ai-chat').onclick=()=>{
       if(verified&&hasParentPassword()){
         close();
         parentChat(()=>{profile();returnToMenu()});
       }
       else if(hasParentPassword())openParentSettings();
       else{close();free()}
     };
   }
   if(!hasParentPassword())return showMenu(false);
   popup('家长设置','<form id="parent-access-form" class="settings-menu"><label>家长密码<input id="parent-access-password" type="password" autocomplete="current-password" required></label><button class="primary">确定</button><p role="status"></p></form>');
   const form=$('#parent-access-form'),input=$('#parent-access-password'),button=form.querySelector('button'),status=form.querySelector('[role=status]');
   form.onsubmit=async event=>{
     event.preventDefault();
     if(button.disabled)return;
     button.disabled=true;
     try{
       const valid=await verifyParentPassword(input.value);
       if(!form.isConnected||!mask.open)return;
       if(valid){input.value='';showMenu(true);return}
       status.textContent='家长密码不正确。';
       input.select();
     }catch{status.textContent='无法验证家长密码，请重试。'}
     finally{button.disabled=false}
   };
 }
 function backTo(destination,goBack){
   const button=$('#explore');
   button.setAttribute('aria-label','返回'+destination);
   button.onclick=goBack;
   header.hidden=false;
 }
 function panelHTML(day,label,body){
   const s=names.findIndex(name=>label.startsWith(name));
   const tag=s===-1?'探险档案':names[s]+' · 第 '+(day+1)+' 天';
   const topic=s===-1?label:label.split('·').at(-1).trim();
   return `<section class="panel t${s}"><div class="ribbon">${art(['book','math','english'][s]||'book')}<div><small>${tag}</small><b id="study-panel-title">${topic}</b></div></div>
 <article class="paper" tabindex="0" aria-labelledby="study-panel-title">${body}</article>
 <aside class="guide">${beasts.guide(day)}</aside></section>`;
 }
 function pack(){
   cancel();quiet(selected);
   root.innerHTML='<section id="pack-page"><h1 id="pack-title">神兽背包</h1><div id="pets" role="region" aria-labelledby="pack-title" tabindex="0"></div></section>';
   beasts.book(world,$('#pets'));backTo('我的',profile);scrollTo(0,0);
 }
 async function trophies(){
  const {evidence}=await import('./evidence.js');
  const badges=evidence(book);
  popup('成就馆',`<div class="outfit">${art('medal')}<div><h2>累计 ${progress()} / 84 把锤子</h2>已点亮 ${wins()} / 28 天。每打通一条小路获得一把锤子，重做不重复发放。</div></div>
   <h3>学习勋章</h3>${['独立答对','讲清理由','换题会用'].map((name,i)=>`<div class="honor">${art(['compass','book','star'][i],badges[i].length?'':'locked')}<div><b>${name}　·　${badges[i].length?badges[i].length+' 天':'待点亮'}</b><p>${['任一原互动任务全部首次选对','小课换题口述获得三项认可','同科同专题在不同日期，两堂小课首次口述均无提示满分'][i]}</p></div></div>`).join('')}
   <button id="notes" class="primary">查看学习手记</button>`);
  $('#notes').onclick=()=>{close();log()};
 }
 function openStudy(s,i){if(!unlocked(selected))return showLock();close();enter(s,i)}
 function map(d){
   header.hidden=true;
   beasts.hush();selected=d;scenery(d);document.body.classList.add('exploring');sound();
   const companion=beasts.companion(d);
   routes({
     day:d,week:world,now:now(),steps:names.map((_,s)=>steps(d,s)),done:names.map((_,s)=>completed(d,s)),
     summon:weekly(d)&&!!state().claims?.[d],canOpen:count(d)===3,rescued:!pending(d)&&count(d)===3,available:unlocked,pending:days.filter(pending),
     companion,bot:bot(),
     enter:openStudy,go,chest:()=>debug?simulate(d):challenge(d),detail,atlas:()=>atlas(d),trophies,
     inspect:()=>beasts.inspect(companion)
   });
 }

 function accountButton(){
   $('#route-account').innerHTML='<button class="leave" id="parent">'+(needsLogin()?'账号登录':'账号管理')+'</button>';
   if(!needsLogin()&&book.explorerName)$('.personal .summary h2').textContent='雪镜探险家-'+book.explorerName;
   $('#parent').onclick=()=>account(()=>{selected=now();profile()});
 }
 document.addEventListener('keydown',e=>{
  if(($('#deck')||$('#cards'))&&!mask.open&&!$('#quest')&&!e.defaultPrevented&&document.body.classList.contains('exploring')&&['ArrowRight','ArrowLeft'].includes(e.key)){
    e.preventDefault();($('#cards')?slide:go)(selected+(e.key==='ArrowRight'?1:-1));
  }
 });
 function quiet(d){header.hidden=true;beasts.hush();selected=d;scenery(d);document.body.classList.remove('exploring');music(world,false)}
 return {beasts,aiSettings,backTo,panelHTML,profile,tabs,steps,challenge,map,quiet,atlas,bot,hammers,showLock};
}
