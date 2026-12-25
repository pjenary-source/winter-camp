import {debug} from './debug.js';
import {worlds} from './landscape.js';
import {icon,image} from './media.js';
import {names} from './calendar.js';
import {roads,trails,island} from './routes-island.js';

const art=key=>`<img alt="" draggable="false" src="${icon(key)}">`;
const at=(s,i)=>{
 const [x,y]=roads[s][i],[mx,my]=trails[s][i];
 return `style="--x:${x}%;--y:${y}%;--mx:${mx}%;--my:${my}%"`;
};
function lane(s,n,done){
 const start=done?'已完成':'进度';
 const sign=`<button class="iq-sign iq-pos" ${at(s,0)} data-subject="${s}" aria-label="${start}${names[s]}，已完成 ${n} / 5 关">
  ${art(['book','math','english'][s])}<span>${names[s]} <b>${n}/5</b></span></button>`;
 return `<div class="iq-lane iq-${s}" role="group" aria-label="${names[s]}小路">${sign}${Array.from({length:5},(_,i)=>{
   const passed=i<n,next=i===n,active=!passed&&(debug||next);
   const status=passed?'已通过':active?'去挑战':'待解锁';
   return `<button class="iq-node iq-pos ${active?'iq-active':passed?'iq-passed':'iq-soon'}" ${at(s,i+1)} data-node="${s}-${i}"
    aria-label="${names[s]}第 ${i+1} 关，${status}" ${next?'aria-current="step"':''}>
    <span>${i+1}</span>${passed?art('star'):active?'<i></i>':''}
   </button>`;
 }).join('')}</div>`;
}

export function routes(opts){
 const {day,week,steps,done,canOpen,rescued,companion,
  enter,go,chest,detail,atlas,trophies,inspect,now,pending=[],bot}=opts;
 const remaining=done.findIndex(v=>!v),next=steps.findIndex(n=>n>0&&n<5);
 const s=next===-1?remaining:next;
 const progress=steps.reduce((a,b)=>a+b,0);
 const label=debug?'调试砸蛋':opts.summon?'特殊神兽蛋':rescued?'已领取':canOpen?'砸蛋领奖':'神兽蛋';
 const help=canOpen?(rescued?'今日打卡完成':'三把锤子已集齐'):names[s]+' · 第 '+(steps[s]+1)+' 关';
 const previous=pending.filter(d=>d!==day);
 const root=document.querySelector('#root');
 root.innerHTML=`<section class="iq" data-current="${day}" aria-label="雪境探险家 · 第${day+1}天">
   <div class="iq-sea"></div>
   <section id="deck" aria-label="${worlds[week]} · 三路闯关">
     <div class="iq-terrain"></div>
     ${steps.map((n,i)=>lane(i,n,done[i])).join('')}
     <button id="route-chest" class="iq-pos ${canOpen&&(!rescued||opts.summon)?'iq-lit':''}" ${at(0,6)} aria-label="${label}，已打通${done.filter(Boolean).length}条路">
       <img src="${image('egg0')}" alt="神兽蛋"><span class="iq-seals">${done.map((v,i)=>`<i class="${v?'lit':''}" title="${names[i]}${v?'已完成':'未完成'}">🔨</i>`).join('')}</span>
       <strong>${label}</strong>
     </button>
     <button class="buddy" aria-label="${companion?.name||'雪团'}">
       ${companion?`<img src="${image('mini-'+companion.id)}" class="spirit" alt="${companion.name}">`:art(bot||'bot')}<span>${companion?.name||'雪团'}</span>
     </button>
     <output class="iq-message" hidden></output>
   </section>
   <div class="iq-top">
    <button class="nav-back" id="jump" aria-label="返回探险卡片">返回</button>
    <div class="iq-switch">
     <button class="iq-prev" data-level="${day-1}" aria-label="上一天">‹</button>
     <button id="world" aria-label="探险地图，第 ${week+1} 章 ${worlds[week]}，第 ${day+1} 天"><span>${worlds[week]}</span><b>第 ${day+1} 天</b><i>▾</i></button>
     <button class="iq-next" data-level="${day+1}" aria-label="下一天">›</button>
    </div>
   </div>
   ${previous.length?`<button id="iq-rescue">待领取 ${previous.length}　›</button>`:now!==day?'<button id="iq-resume">回到当前关　›</button>':''}
   <div class="iq-bottom">
    <div class="iq-quest">
     <div><small>今日 ${progress} / 15 步</small><strong>${help}</strong></div>
     <button id="iq-start">任务营地<i>›</i></button>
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
 on('#world',atlas);on('#jump',atlas);
 on('.buddy',companion?inspect:()=>note('点击发光的数字开始闯关。'));
 on('#route-chest',()=>debug||canOpen||rescued?chest():note('再打通'+names.filter((_,i)=>!done[i]).join('、')+'小路，就能砸蛋！'));
 on('#iq-start',detail);
 if($('#iq-rescue'))on('#iq-rescue',()=>go(previous[0]));
 if($('#iq-resume'))on('#iq-resume',()=>go(now));
 root.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>nextDay(+b.dataset.level));
 root.querySelectorAll('[data-subject]').forEach(b=>b.onclick=()=>note('请点小路上发光的数字关卡。'));
 root.querySelectorAll('[data-node]').forEach(b=>b.onclick=()=>{
  const [course,i]=b.dataset.node.split('-').map(Number),n=steps[course];
  if(debug||done[course])return enter(course,i);
  if(i===n)return enter(course);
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
