import {rewardAudio} from './actors.js';
import {icon,image} from './media.js';
import {mansions,guardians} from './beasts.js';
import {mistakes,weekErrors,minutes,claimed,localDate} from './journey.js';

const art=(key,alt='')=>`<img src="${image(key)}" alt="${alt}" draggable="false">`;
const bolt='<svg class="reward-bolt" hidden viewBox="0 0 200 200" aria-hidden="true"><path d="M129 0L82 54 105 49 68 99 97 91 83 145 136 67 105 74 144 30 117 35Z M99 57L51 38 61 58 19 60 65 64 58 46Z M115 82L160 67 149 96 190 106 155 92 170 60Z"/></svg>';
const sparks=Array.from({length:12},(_,i)=>`<i style="--angle:${i*30}deg;--flight:${i%3*18}px"></i>`).join('');

export function prizes({root,book,state,beasts,save,close,choose,repair,sound}){
 let dispose=()=>{};
 const weekly=d=>d%7===6&&(beasts.summonable(Math.floor(d/7))||(state().special?.[d]?.hatched&&!state().special[d].claimed));
 const pending=d=>beasts.stage(d)>=0&&(!claimed(book,d)||weekly(d));
 function leave(){
   dispose();
   close();
 }
 function mount(d){
   leave();
   const controller=new AbortController(),{signal}=controller;
   dispose=()=>controller.abort();
   root.innerHTML=`<section id="reward-stage" class="reward-stage" aria-label="神兽奖励场景" tabindex="-1">
     <div class="reward-top"><button type="button" class="nav-back reward-back" aria-label="返回探索地图">返回</button><div class="reward-hud"></div></div>
     <div class="reward-figure"></div><div class="reward-controls"></div><div class="reward-overlay" hidden></div>
   </section>`;
   const scene=root.querySelector('#reward-stage');
   const exit=()=>{leave();choose(d)};
   scene.querySelector('.reward-back').onclick=exit;
   scene.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();exit()}};
   scene.focus({preventScroll:true});
   sound();
   return {scene,signal,exit};
 }
 /** 调试入口同样在场景中准备关卡，再进入砸蛋。 */
 function prepare(d,controls){
   const {scene}=mount(d);
   scene.querySelector('.reward-figure').innerHTML=`<div class="reward-egg-prop">${art('egg0','神兽蛋')}</div>`;
   scene.querySelector('.reward-controls').innerHTML=controls;
 }
 function open(d){
   const w=Math.floor(d/7),daily=mansions[d],chief=guardians[w],n=mistakes(book,d).length;
   const special=(state().special||={})[d]||={};
   const {scene,signal,exit}=mount(d);
   const $=s=>scene.querySelector(s);
   const figure=$('.reward-figure'),hud=$('.reward-hud'),controls=$('.reward-controls'),overlay=$('.reward-overlay');
   const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
   function later(fn,delay){
     const id=setTimeout(()=>{if(scene.isConnected)fn()},delay);
     signal.addEventListener('abort',()=>clearTimeout(id),{once:true});
   }
   function crack(rare=false){
     const target=rare?special:state().rescues[d];
     let hits=rare?0:Math.min(2,target.hits||0);
     const total=rare?1:3;
     hud.textContent=rare?'特殊神兽蛋':'唤醒神兽';
     figure.innerHTML=`<button type="button" id="reward-egg" class="reward-egg" aria-label="${rare?'砸开特殊神兽蛋':'砸神兽蛋'}">${art('egg'+hits)}</button>`;
     controls.innerHTML=`<div class="reward-hammers" aria-hidden="true">${'<span>🔨</span>'.repeat(total)}</div>
       <p id="reward-egg-help" aria-live="polite"></p>`;
     const egg=$('#reward-egg'),help=$('#reward-egg-help');
     const hammers=controls.querySelectorAll('.reward-hammers span');
     egg.setAttribute('aria-describedby',help.id);
     const update=()=>{
       help.textContent=rare?'点击神兽蛋':`点击神兽蛋 · 还剩 ${total-hits} 锤`;
       hammers.forEach((hammer,i)=>hammer.classList.toggle('spent',i<hits));
     };
     update();
     egg.focus({preventScroll:true});
     new Image().src=image((rare?chief:daily).id);
     if(rare)beasts.narrate(chief,18);
     egg.onclick=()=>{
       if(egg.disabled)return;
       hits++;
       if(!rare)target.hits=hits;
       if(hits<total){
         save();
         egg.querySelector('img').src=image('egg'+hits);
         update();
         if(!reduced)egg.animate([{rotate:'0deg'},{rotate:'-9deg'},{rotate:'6deg'},{rotate:'0deg'}],240);
         return;
       }
       if(rare){special.hatched=true;beasts.summon(w);save()}
       else beasts.advance(d,4);
       beasts.hush();
       egg.disabled=true;
       controls.replaceChildren();
       const shell=art('egg'+Math.min(2,hits-1));
       egg.innerHTML=shell+shell;
       figure.classList.add('reward-breaking');
       later(()=>{
         figure.classList.remove('reward-breaking');
         award(rare);
       },reduced?0:580);
     };
   }
   function week(){
     const errors=weekErrors(book,w),left=errors.filter(e=>!special.repairs?.[e.id]);
     if(!left.length)return crack(true);
     const parts=[...new Set(left.map(e=>chief.parts[e.d%7]))];
     hud.textContent='修复特殊神兽蛋';
     figure.innerHTML=`<div class="reward-egg-prop">${art('egg0','特殊神兽蛋')}</div>`;
     controls.innerHTML=`<div class="reward-repair"><p>帮${chief.name}修好${parts.join('、')}，再打开特殊神兽蛋。</p>
       <button type="button" class="reward-gold-button" id="reward-repair">修复部位 · ${errors.length-left.length} / ${errors.length}</button></div>`;
     $('#reward-repair').onclick=()=>{leave();repair(left[0])};
     $('#reward-repair').focus({preventScroll:true});
     beasts.narrate(chief,19);
   }
   function award(rare){
     const item=rare?chief:daily,amount=rare?15:minutes(book,d);
     const taken=rare?special.claimed:claimed(book,d);
     const strike=!rare&&!taken?n:0;
     const summary=rare?'七宿归位 · 额外游戏时间':n?`三路通关 · 扣除 ${n*2} 分钟`:'十五题全对 · 今日游戏时间';
     const line=rare?(weekErrors(book,w).length?17:16):n;
     hud.innerHTML=`<div class="qa-gauge">
       <span class="qa-portrait">${art('mini-'+item.id)}</span>
       <div><strong>${item.name}</strong><span class="qa-life" role="progressbar" aria-label="神兽生命值" aria-valuemin="0" aria-valuemax="1500"><i></i><b></b></span><small></small></div>
     </div>`;
     figure.innerHTML=`<div class="reward-beast">${art(item.id,item.name)}${bolt}</div>`;
     new Image().src=icon('star');
     const life=hud.querySelector('.qa-life'),hp=hud.querySelector('small'),beast=$('.reward-beast'),lightning=$('.reward-bolt');
     let hits=taken&&!rare?n:0;
     function updateHealth(){
       const value=1500-hits*100;
       life.style.setProperty('--life',value/15+'%');
       life.setAttribute('aria-valuenow',value);
       hp.textContent=value+' / 1500 HP';
     }
     updateHealth();
     function reveal(){
       if(!scene.isConnected||!overlay.hidden)return;
       overlay.innerHTML=`<div class="reward-radiance" aria-hidden="true">${sparks}</div>
         <section class="reward-medal" aria-labelledby="reward-title" tabindex="-1">
           <div class="reward-plaque" aria-hidden="true"></div>
           <div class="reward-emblem" aria-hidden="true"><img src="${icon('star')}" alt="" draggable="false"></div>
           <h2 id="reward-title">${rare?'七宿勋章':'通关勋章'}</h2><p>${summary}</p>
           <strong class="reward-time">${amount}<span>分钟</span></strong>
           <button type="button" id="collect" class="reward-gold-button">${taken?'已领取 · 返回地图':'领取奖励'}</button>
         </section>`;
       overlay.classList.toggle('reward-claimed',!!taken);
       overlay.hidden=false;
       $('.reward-medal').focus({preventScroll:true});
       const collect=$('#collect');
       collect.onclick=()=>{
         collect.disabled=true;
         if(!taken){
           if(rare)special.claimed=localDate();
           else (state().claims||={})[d]||={minutes:amount,date:localDate()};
           save();
         }
         if(!rare&&weekly(d)){
           overlay.hidden=true;overlay.replaceChildren();week();return;
         }
         exit();
       };
     }
     function announce(){
       if(document.hidden){
         document.addEventListener('visibilitychange',announce,{once:true,signal});return;
       }
       beasts.narrate(item,line,result=>{
         if(!scene.isConnected)return;
         if(result==='interrupted'){announce();return}
         if(result==='ended'){reveal();return}
         later(reveal,reduced?0:650);
       });
     }
     if(taken){reveal();return}
     if(!strike){announce();return}
     const thunder=new Audio(rewardAudio('thunder.mp3'));
     if(state().thunder!==false){thunder.preload='auto';thunder.load()}
     signal.addEventListener('abort',()=>thunder.pause(),{once:true});
     function punish(){
       if(!reduced){
         lightning.removeAttribute('hidden');
         lightning.animate([{opacity:1},{opacity:0}],{duration:380,fill:'forwards'});
         beast.animate([{translate:'-7px'},{translate:'7px'},{translate:'0'}],270);
       }
       if(state().thunder!==false){thunder.volume=.9;thunder.currentTime=0;thunder.play().catch(()=>{})}
       hits++;updateHealth();
       later(hits<strike?punish:announce,hits<strike?540:450);
     }
     later(punish,360);
   }
   if(!beasts.owns(daily))return crack();
   if(claimed(book,d)&&special.hatched)return award(true);
   if(claimed(book,d)&&weekly(d))return week();
   award(false);
 }
 return {open,prepare,pending,weekly};
}
