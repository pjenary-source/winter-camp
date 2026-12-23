import {worlds} from './landscape.js';
import {icon,image} from './media.js';
import {names} from './calendar.js';
import {roads,trails,island} from './routes-island.js';

const art=key=>`<img alt="" draggable="false" src="${icon(key)}">`;
const at=(s,i)=>{
 const [x,y]=roads[s][i],[mx,my]=trails[s][i];
 return `style="--x:${x}%;--y:${y}%;--mx:${mx}%;--my:${my}%"`;
};
const speaker=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 17V6L20 3V14M9 10L20 7"/><ellipse cx="6" cy="17" rx="3" ry="2.35" fill="currentColor"/><ellipse cx="17" cy="14" rx="3" ry="2.35" fill="currentColor"/><path class="mute" d="M3 3L21 21"/></svg>`;
function lane(s,n,done){
 const start=done?'回顾':n?'继续':'开始';
 const sign=`<button class="iq-sign iq-pos" ${at(s,0)} data-subject="${s}" aria-label="${start}${names[s]}，已完成 ${n} / 5 关">
  ${art(['book','math','english'][s])}<span>${names[s]} <b>${n}/5</b></span></button>`;
 return `<div class="iq-lane iq-${s}" role="group" aria-label="${names[s]}小路">${sign}${Array.from({length:5},(_,i)=>{
   const passed=i<n,active=i===n;
   const status=passed?'已通过':active?'去挑战':'待解锁';
   return `<button class="iq-node iq-pos ${active?'iq-active':passed?'iq-passed':'iq-soon'}" ${at(s,i+1)} data-node="${s}-${i}"
    aria-label="${names[s]}第 ${i+1} 关，${status}" ${active?'aria-current="step"':''}>
    <span>${i+1}</span>${passed?art('star'):active?'<i></i>':''}
   </button>`;
 }).join('')}</div>`;
}

export function routes(opts){
 const {day,week,steps,done,canOpen,rescued,replay,companion,tally,totalStars,muted,
  enter,go,chest,detail,atlas,bag,trophies,album,log,sound,inspect,now,pending=[],bot,decor}=opts;
 const remaining=done.findIndex(v=>!v),next=steps.findIndex(n=>n>0&&n<5);
 const s=next===-1?remaining:next;
 const progress=steps.reduce((a,b)=>a+b,0);
 const label=opts.summon?'召唤'+opts.summon:rescued?(replay?(day?'再战一次':'重温剧情'):'已救回'):canOpen?'打开宝箱':'宝箱关';
 const help=opts.summon?'七个部位已集齐':rescued?'今日救援已完成':canOpen?'三路已通 · 星宿救援':names[s]+' · 第 '+(steps[s]+1)+' 关';
 const cta=opts.summon?'召唤本尊':rescued?(day<27?'下一天':'看图鉴'):canOpen?'打开宝箱':steps[s]?'继续挑战':'开始挑战';
 const previous=pending.filter(d=>d!==day);
 const root=document.querySelector('#root');
 root.innerHTML=`<section class="iq" data-current="${day}" aria-label="雪境探险家 · 第${day+1}天">
   <div class="iq-sea"></div>
   <section id="deck" aria-label="${worlds[week]} · 三路闯关">
     <div class="iq-terrain"></div>
     ${steps.map((n,i)=>lane(i,n,done[i])).join('')}
     <button id="route-chest" class="iq-pos ${canOpen&&(!rescued||opts.summon)?'iq-lit':''}" ${at(0,6)} aria-label="${label}，已打通${done.filter(Boolean).length}条路">
       ${art('chest')}<span class="iq-seals">${done.map((v,i)=>`<i class="${v?'lit':''}" title="${names[i]}${v?'已完成':'未完成'}">★</i>`).join('')}</span>
       <strong>${label}</strong>
     </button>
     <button class="buddy" aria-label="${companion?.name||'雪团换装'}">
       ${companion?`<img src="${image('mini-'+companion.id)}" class="spirit" alt="${companion.name}">`:art(bot||'bot')}<span>${companion?.name||'雪团'}</span>
     </button>
     ${['pine','snowman','lantern','cabin'].includes(decor)?`<div class="iq-decor">${art(decor)}</div>`:''}
     <output class="iq-message" hidden></output>
   </section>
   <div class="iq-top">
    <button class="iq-title" id="jump" title="回到当前关" aria-label="雪境探险家，回到当前关">${art('compass')}<span>雪境<em>探险家</em></span></button>
    <div class="iq-switch">
     <button class="iq-prev" data-level="${day-1}" aria-label="上一天">‹</button>
     <button id="world" aria-label="探险地图，第 ${week+1} 章 ${worlds[week]}，第 ${day+1} 天"><span>${worlds[week]}</span><b>第 ${day+1} 天</b><i>▾</i></button>
     <button class="iq-next" data-level="${day+1}" aria-label="下一天">›</button>
    </div>
    <div class="iq-controls">
     <button id="stars" aria-label="成就馆，已获得${totalStars}颗星，共 84 颗">${art('star')}${totalStars}<small>/ 84</small></button>
     <button id="music" aria-label="地图音乐" aria-pressed="${!muted}">${speaker}</button>
     <span id="route-account"></span>
    </div>
   </div>
   ${previous.length?`<button id="iq-rescue">待救援 ${previous.length}　›</button>`:now!==day?'<button id="iq-resume">回到当前关　›</button>':''}
   <div class="iq-bottom">
    <nav aria-label="探险工具">
     <button id="camp-detail">${art('cabin')}<span>任务营地</span></button>
     <button id="bestiary">${art('lantern')}<span>神兽图鉴</span><b>${tally} / 32</b></button>
     <button id="history">${art('book')}<span>手记</span></button>
     <button id="route-pack">${art('pack')}<span>背包</span></button>
    </nav>
    <div class="iq-quest">
     <div><small>今日 ${progress} / 15 步</small><strong>${help}</strong></div>
     <button id="iq-start">${cta}<i>›</i></button>
    </div>
   </div>
 </section>`;

 const $=selector=>root.querySelector(selector);
 const on=(selector,fn)=>$(selector).onclick=()=>fn();
 const nextDay=d=>d<0?atlas():d>27?trophies():go(d);
 const deck=$('#deck');
 // The route map keeps a single set of interactive controls when the device rotates.
 let vertical;
 function terrain(){
   if(!deck.isConnected)return;
   const v=getComputedStyle(deck).getPropertyValue('--vertical').trim()==='1';
   if(v===vertical)return;
   vertical=v;
   $('.iq-terrain').innerHTML=island(v,done);
 }
 terrain();
 new ResizeObserver(terrain).observe(deck);
 const message=$('.iq-message');
 let timer;
 function note(text){
   message.textContent=text;message.hidden=false;
   clearTimeout(timer);
   timer=setTimeout(()=>message.hidden=true,2200);
 }
 on('#world',atlas);on('#jump',()=>go(now));on('#stars',trophies);
 on('#music',()=>$('#music').setAttribute('aria-pressed',String(!sound())));
 on('#camp-detail',detail);on('#bestiary',album);on('#history',log);on('#route-pack',bag);
 on('.buddy',companion?inspect:bag);
 on('#route-chest',()=>canOpen||rescued?chest():note('再打通'+names.filter((_,i)=>!done[i]).join('、')+'小路，就能开宝箱！'));
 on('#iq-start',()=>opts.summon?chest():rescued?(day<27?go(day+1):album()):canOpen?chest():enter(s));
 if($('#iq-rescue'))on('#iq-rescue',()=>go(previous[0]));
 if($('#iq-resume'))on('#iq-resume',()=>go(now));
 root.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>nextDay(+b.dataset.level));
 root.querySelectorAll('[data-subject]').forEach(b=>b.onclick=()=>enter(+b.dataset.subject));
 root.querySelectorAll('[data-node]').forEach(b=>b.onclick=()=>{
  const [course,i]=b.dataset.node.split('-').map(Number),n=steps[course];
  if(done[course]||i===n)return enter(course);
  note(names[course]+'第 '+(i+1)+' 关'+(i<n?'已通过':'尚未解锁')+'，请先挑战第 '+(n+1)+' 关。');
 });
 let start;
 deck.ondragstart=e=>e.preventDefault();
 deck.onpointerdown=e=>{if(e.button===0&&e.isPrimary)start=[e.clientX,e.clientY]};
 deck.onpointercancel=()=>{start=null};
 deck.onpointerup=e=>{
   if(!start)return;
   const dx=e.clientX-start[0],dy=e.clientY-start[1];
   start=null;
   if(Math.abs(dx)>Math.max(45,1.6*Math.abs(dy))){
    nextDay(day+(dx<0?1:-1));
    if(deck.isConnected){
      const block=e=>e.stopPropagation();
      deck.addEventListener('click',block,{capture:true,once:true});
      setTimeout(()=>deck.removeEventListener('click',block,true),350);
    }
   }
 };
}
