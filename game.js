import {account} from './web.js?v=family-settings-3';
import {landscape,worlds} from './landscape.js';
import {names} from './course.js';
import {independentlySolved} from './attempts.js';
import {focus,lessonId} from './focus.js';
const art=(key,cls='')=>`<img class="${cls}" src="./${key}.png" alt="" draggable="false">`;
const days=Array.from({length:28},(_,i)=>i);
const prizes=['aqua','blue','violet','gold'];
const skins=['bot',...prizes];
const colors=['落日橙','松林绿','冰川蓝','极光紫','星光金'];
const decor=['pine','snowman','lantern','cabin'];
const challenges=[
 ['雪林送信','The young guide speaks ___ and draws a ___ map. 两个空都想表达“清楚”，怎么填？','clear / clearly|clearly / clear|clearly / clearly',1,'第一空说话说得怎样，第二空说地图是什么样。用手指一指两个空各在描述谁。'],
 ['缆车补给','送走原有饮用水的 1/3，又送走余下的 1/4，最后还剩 36 瓶。第二次送走了几瓶？','12|18|9',0,'第二次送走 1 份后，留下的 36 瓶对应几份？只求第二次的量，需要倒推到最开始吗？'],
 ['小镇广播','广播稿写着“周六受访的 80 位游客中，约六成愿意再来”。哪条标题保留了调查范围和数据的准确程度？','全镇六成游客愿意重游|周六受访游客中恰有 48 人愿再来|周六受访游客中约六成愿再来',2,'先圈受访的是谁，再检查标题有没有把估计数变成确数。'],
 ['山顶交接','The key to these rooms ___ a blue tag. The keys to this room ___ red tags. 哪组填法和理由都对？','have / has，看 rooms 和 room|has / have，看 key 和 keys|has / has，看第一把钥匙',1,'哪样东西挂着标签？先盖住 to these rooms 和 to this room，再读两句。']
];
const subjectsArt=['book','math','english'];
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
// Stars represent check-ins. Evidence badges require a first try or an explanation.
export function evidence(book){
 const independent=[],explained=[],transfer=[],seen=new Map();
 for(const d of days){
  const t=focus[d],v=book[lessonId(d)]?.reviews?.length?book[lessonId(d)]:book['focus-'+d];
  const first=v?.reviews?.[0];
  if(independentlySolved(book,d)) independent.push(d);
  if(v?.reviews?.some(r=>r.score===3))explained.push(d);
  if(first?.score===3&&!first.hint&&first.date){
   const skill=t.subject+'-'+t.skill;
   if(!seen.has(skill))seen.set(skill,new Map());
   const dates=seen.get(skill);
   if(!dates.has(first.date))dates.set(first.date,d);
  }
 }
 for(const dates of seen.values()){
  for(const date of [...dates.keys()].sort().slice(1))transfer.push(dates.get(date));
 }
 return [independent,explained,transfer];
}
export function expedition({book,save,completed,count,now,unlocked,lock,choose,enter,detail,log}){
 const state=book.expedition??={};
 const mask=$('#popup'),background=$('#land'),root=$('#root');
 let selected=0,world=-1;
 const bot=()=>skins.includes(state.skin)?state.skin:'bot';
 const progress=()=>days.reduce((n,d)=>n+count(d),0);
 const wins=()=>days.filter(d=>count(d)===3).length;
 const enabled=()=>!!state.sound&&document.body.classList.contains('exploring')&&!document.hidden;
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
 function close(){if(mask.open)mask.close()}
 mask.addEventListener('close',()=>{if(!mask.open)mask.replaceChildren()});
 function popup(title,body){
   const icon=title==='探险地图'?'compass':title==='探险背包'?'pack':title==='成就馆'?'medal':'chest';
   mask.innerHTML=`<div class="row"><h2>${art(icon)}${title}</h2><button aria-label="关闭" id="dismiss">×</button></div>${body}`;
   mask.scrollTop=0;
   $('#dismiss').onclick=close;
   if(!mask.open)mask.showModal();
 }
 mask.onclick=e=>{if(e.target===mask){
  const r=mask.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();
 }};
 function showLock(){
   const d=now(),missing=names.filter((_,s)=>!completed(d,s)).join('、');
   popup('关卡尚未解锁',`<div class="outfit">${art(bot())}<div><h3>第 ${d+1} 天 · 已完成 ${count(d)} / 3 科</h3><p>先完成${missing}打卡，${d===27?'就能结营了！':'就能解锁第 '+(d+2)+' 天。'}</p></div></div><button id="gate" class="primary">去第 ${d+1} 天</button>`);
   $('#gate').onclick=()=>{go(d);detail()};
 }
 function go(d){
   d=Math.min(27,Math.max(0,d));
   if(!unlocked(d))return showLock();
   close();choose(d);
 }
 function stars(d){
   return '<span class="stars" aria-label="已完成 '+count(d)+' 科">'+names.map((name,s)=>`<span title="${name}" class="${completed(d,s)?'lit':''}">${art('star')}</span>`).join('')+'</span>';
 }
 function atlas(){
  popup('探险地图',`<p>完成当天语文、数学、英语打卡，立即解锁下一天。</p>${worlds.map((name,i)=>`<section class="route"><div class="row"><b>0${i+1}　${name}</b><button data-box="${i}" ${lock(i*7+6)}>${art('chest')}${state['box'+i]?'已收集':'宝箱挑战'}</button></div><div class="days">${days.slice(i*7,i*7+7).map(d=>`<button data-day="${d}" ${lock(d)} class="${selected===d?'on':count(d)===3?'done':''}" aria-label="第${d+1}天，${unlocked(d)?'已完成'+count(d)+'科':'未解锁'}">${pad(d+1)}<br>${unlocked(d)?'●'.repeat(count(d))+'○'.repeat(3-count(d)):'<i class="padlock"></i>'}</button>`).join('')}</div></section>`).join('')}
   <button id="today" class="primary">回到当前关 · 第 ${now()+1} 天</button>`);
  all('#popup [data-day]').forEach(b=>b.onclick=()=>go(+b.dataset.day));
  all('[data-box]').forEach(b=>b.onclick=()=>treasure(+b.dataset.box));
  $('#today').onclick=()=>go(now());
 }
 function bag(){
  popup('探险背包',`<div class="outfit">${art(bot())}<div><h2>雪团 · ${colors[skins.indexOf(bot())]}</h2><p>每章末日完成三科，再过宝箱挑战，解锁新配色。</p></div></div>
  <h3>伙伴换装</h3><div class="shelf">${skins.map((k,i)=>`<button data-skin="${k}" aria-pressed="${bot()===k}" ${i&&!state['box'+(i-1)]?'disabled':''}>${art(k)}${colors[i]}<small>${!i||state['box'+(i-1)]?bot()===k?'穿戴中':'已拥有':'第'+i+'章'}</small></button>`).join('')}</div>
  <h3>营地装饰</h3><div class="shelf">${decor.map((k,i)=>`<button data-decor="${k}" aria-pressed="${state.decor===k}" ${progress()<[1,6,15,30][i]?'disabled':''}>${art(k)}${['雪松','雪人','营灯','木屋'][i]}<small>${state.decor===k?'收起':[1,6,15,30][i]+' 星'}</small></button>`).join('')}</div>`);
  function refresh(){save();if($('#deck'))map(selected);bag()}
  all('[data-skin]').forEach(b=>b.onclick=()=>{state.skin=b.dataset.skin;refresh()});
  all('[data-decor]').forEach(b=>b.onclick=()=>{state.decor=state.decor===b.dataset.decor?null:b.dataset.decor;refresh()});
 }
 function trophies(){
  const badges=evidence(book);
  popup('成就馆',`<div class="outfit">${art('medal')}<div><h2>${progress()} / 84 颗星</h2>已点亮 ${wins()} / 28 天。每天语数英各一星，重做不重复发星。</div></div>
   <h3>学习勋章</h3>${['独立答对','讲清理由','换题会用'].map((name,i)=>`<div class="honor">${art(['compass','book','star'][i],badges[i].length?'':'locked')}<div><b>${name}　·　${badges[i].length?badges[i].length+' 天':'待点亮'}</b><p>${['任一原互动任务全部首次选对','小课换题口述获得三项认可','同科同专题在不同日期，两堂小课首次口述均无提示满分'][i]}</p></div></div>`).join('')}
   <button id="notes" class="primary">查看学习手记</button>`);
  $('#notes').onclick=()=>{close();log()};
 }
 function treasure(w){
   const d=w*7+6, [title,question,choices,key,lesson]=challenges[w];
   if(!unlocked(d))return showLock();
   if(state['box'+w]){
     popup('已打开 · '+worlds[w],`<div class="outfit">${art(prizes[w])}<b>已获得雪团的${colors[w+1]}装扮</b></div><button class="primary" id="wear">打开背包</button>`);
     $('#wear').onclick=bag;return;
   }
   if(count(d)<3){
    popup(title,`<div class="outfit">${art('chest')}<p>先完成第 ${d+1} 天的三科任务，再来挑战。已完成 ${count(d)} / 3 科。</p></div><button id="gate" class="primary">去第 ${d+1} 天</button>`);
    $('#gate').onclick=()=>{go(d);detail()};return;
   }
   popup('宝箱挑战 · '+title,`<p>${question}</p><div class="choices">${choices.split('|').map(text=>'<button>'+text+'</button>').join('')}</div><p role="status"></p>`);
   all('#popup .choices button').forEach((b,i)=>b.onclick=()=>{
    if(i!==key){b.className='no';$('#popup [role=status]').textContent=lesson;return}
    state['box'+w]=true;save();if(state.sound)tone(84,1,.09);treasure(w);
   });
 }
 function openStudy(s){close();enter(s)}
 function level(d,pos){
  const middle=!pos,side=middle?'center':pos<0?'prev':'next';
  const special=d%7===6;
  const icon=['cabin','pine','compass','lantern','pack','snowman','chest','gondola','compass','snowman','pack','lantern','pine','chest','lantern','book','cabin','compass','snowman','gondola','chest','compass','lantern','pack','pine','gondola','medal','chest'][d];
  const outside=d<0||d>27;
  const sealed=!outside&&!unlocked(d);
  const label=outside?(d<0?'探险地图':'成就馆'):'第 '+(d+1)+' 天';
  return `<button class="level ${side} ${outside?'extra':sealed?'sealed':''}" data-level="${d}" aria-label="${label}${sealed?'，查看解锁条件':middle?'，打开任务':''}">
    <span class="ear"></span><span class="cap">${label}</span><span class="tile">
    ${art(outside?d<0?'compass':'medal':icon,'model')}
    ${outside?'<span class="complete">'+wins()+' / 28 天</span>':stars(d)}</span>
    <span class="start">${sealed?'<i class="padlock"></i> 未解锁':(outside?'查看':middle?count(d)===3?special?'打开宝箱':'回顾任务':count(d)?'继续探险':'开始探险':special?'宝箱关':'第 '+(d+1)+' 关')+'　›'}</span></button>`;
 }
 function map(d){
  selected=d;scenery(d);document.body.classList.add('exploring');sound();
  root.innerHTML=`<div class="hud"><div><button id="stars">${art('star')} ${progress()}</button><button id="world">第 ${world+1} 章　${worlds[world]} ﹀</button></div>
   <div><button id="music" aria-label="背景音乐" aria-pressed="${!!state.sound}">♫</button><button id="jump">当前关</button><button id="history">手记</button></div></div>
   <div class="title"><h1>雪境探险家</h1><b>寒假冒险　·　已点亮 ${wins()} / 28 天</b></div>
   <section id="deck" aria-label="左右切换天数">${level(d-1,-1)}${level(d+1,1)}${level(d,0)}
    <button class="arrow left" aria-label="上一天">‹</button><button class="arrow right" aria-label="下一天">›</button>
   </section>
   <div class="waypoints">${days.slice(world*7,world*7+7).map(i=>`<button data-walk="${i}" ${lock(i)} aria-label="第${i+1}天${unlocked(i)?'':'，未解锁'}" class="${i===d?'selected':count(i)===3?'earned':''}">${i%7===6?art('chest'):i+1}</button>`).join('')}</div>
   <button class="buddy" aria-label="雪团换装">${art(bot())}</button>
   ${decor.includes(state.decor)?art(state.decor,'decoration'):''}
   <nav class="dock">${['探险地图',...names,'成就馆','背包'].map((label,i)=>`<button>${art(['compass',...subjectsArt,'medal','pack'][i])}${label}${i>0&&i<=3&&completed(d,i-1)?'<em>✓</em>':''}</button>`).join('')}</nav>
   <button class="leave" id="parent">账号管理</button>`;
  $('#parent').onclick=()=>account(()=>{if($('#deck'))choose(now())});
  $('#music').onclick=e=>{state.sound=!state.sound;save();sound();e.currentTarget.setAttribute('aria-pressed',String(state.sound))};
  $('#world').onclick=atlas;$('#stars').onclick=trophies;$('#jump').onclick=()=>go(now());$('#history').onclick=log;$('.buddy').onclick=bag;
  all('.dock button').forEach((b,i)=>b.onclick=[atlas,()=>openStudy(0),()=>openStudy(1),()=>openStudy(2),trophies,bag][i]);
  all('[data-walk]').forEach(b=>b.onclick=()=>go(+b.dataset.walk));
  const slide=n=>n<0?atlas():n>27?trophies():go(n);
  const select=n=>n===d?d%7===6&&count(d)===3?treasure(world):detail():slide(n);
  all('[data-level]').forEach(b=>b.onclick=()=>select(+b.dataset.level));
  $('.arrow.left').onclick=()=>slide(d-1);$('.arrow.right').onclick=()=>slide(d+1);
  const deck=$('#deck');let start;
  deck.onpointerdown=e=>{if(e.button===0)start=e.clientX};
  deck.onpointercancel=()=>{start=null};
  deck.onpointerup=e=>{
    if(start!=null&&Math.abs(e.clientX-start)>38){
      const delta=e.clientX<start?1:-1;
      deck.addEventListener('click',e=>e.stopPropagation(),{capture:true,once:true});
      slide(d+delta);
    }
    start=null;
  };
 }
 document.addEventListener('keydown',e=>{
  if(!mask.open&&document.body.classList.contains('exploring')&&['ArrowRight','ArrowLeft'].includes(e.key)){
    e.preventDefault();go(selected+(e.key==='ArrowRight'?1:-1));
  }
 });
 function quiet(d){selected=d;scenery(d);document.body.classList.remove('exploring');music(world,false)}
 return {map,quiet,treasure,bot,stars,showLock};
}
