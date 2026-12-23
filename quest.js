import {image} from './media.js';
import {modelUrl} from './quest-media.js';
import {soundtrack} from './quest-sound.js';
import {mansions,guardians} from './beasts.js';
import {beastLines} from './beast-lines.js';
import {scenery,viewport} from './arena-land.js';
import {startArena,powers} from './arena.js';

const lines=[
 '孩子，我等了你很多天了。你总算来了。',
 '黑雾困住了我的伙伴们。请帮我打败它们身上的暗影！',
 '我快撑不住了。敲开这枚蛋，带我一起去吧！'
];
const style=name=>new Promise((resolve,reject)=>{
 const url=new URL(name+'.css',import.meta.url).href;
 const loaded=[...document.styleSheets].some(s=>s.href===url);
 if(loaded)return resolve();
 const link=document.createElement('link');
 link.rel='stylesheet';link.href=url;
 link.onload=resolve;link.onerror=()=>{link.remove();reject(Error('Failed to load '+name))};
 document.head.append(link);
});
const img=(id,alt='')=>`<img draggable="false" src="${image(id)}" alt="${alt}">`;
const action=(id,label,primary=false)=>`<button id="q-${id}" class="${primary?'q-primary':''}">${label}</button>`;
const sparkle=()=>Array.from({length:46},(_,n)=>`<i style="--x:${(n*37)%103}%;--speed:${3+n%7}s;--delay:-${(n*9.7)%13}s;--size:${1+n%4}px"></i>`).join('');
const aura='<div class="q-sigil" aria-hidden="true">'+Array.from({length:24},(_,i)=>'<i style="rotate:'+15*i+'deg"></i>').join('')+'</div>';

export async function startQuest(host,{day,beasts,state,save,exit,next}){
 await style('quest');
 if(!host.isConnected)return;
 const enemy=mansions[day],chief=guardians[enemy.w],replay=beasts.owns(enemy);
 const audio=soundtrack(state,save);
 const $=s=>host.querySelector(s);
 const bind=(id,fn)=>$('#q-'+id).onclick=()=>fn();
 const allies=beasts.allies();
 let ally=beasts.companion(day)||allies.at(-1),controller,stop,sceneId=0,playing=false,voice;
 function reset(){
   sceneId++;controller?.abort();controller=new AbortController();
   stop?.();stop=null;audio.hush();voice=null;
   playing=false;
   host.replaceChildren();
 }
 function leave(d=day){
   reset();audio.dispose();
   document.removeEventListener('keydown',keys);exit(d);
 }
 function keys(e){
   if(e.key==='Escape'&&!playing){e.preventDefault();leave()}
 }
 document.addEventListener('keydown',keys);
 function after(ms,fn){
   const scene=sceneId;
   setTimeout(()=>{if(scene===sceneId&&host.isConnected)fn()},ms);
 }
 function setVoice(path,nextLine){
   voice=()=>audio.speak(path,nextLine);voice();
 }
 function frame(kind,chapter,body){
   reset();
   host.innerHTML=`<section class="q-scene q-${kind}" data-palace="${enemy.w}">
    <canvas class="q-ridge"></canvas>
    <div class="q-mist"></div><div class="q-stars" aria-hidden="true">${sparkle()}</div>
    <div class="q-bar">${action('back','‹ 地图')}<span>第 ${day+1} 天　·　${chapter}</span>${action('mute',audio.muted()?'开启声音':'关闭声音')}</div>
    ${body}</section>`;
   bind('back',()=>leave());
   bind('mute',()=>{
     const off=audio.toggle();
     $('#q-mute').textContent=off?'开启声音':'关闭声音';
     if(!off)voice?.();
   });
   const canvas=$('.q-ridge');
   const observer=new ResizeObserver(()=>{
     if(canvas.clientWidth&&canvas.clientHeight)scenery(canvas,viewport(canvas.clientWidth,canvas.clientHeight),enemy.w);
   });
   observer.observe(canvas);controller.signal.addEventListener('abort',()=>observer.disconnect());
   host.focus({preventScroll:true});
 }
 const figure=(it,shadow=false)=>`<div class="q-figure ${shadow?'q-shadow':''}">
    ${aura}<div class="q-beast">${img(it.id,it.name)}</div></div>`;
 function showModel(it,shadow){
   const el=$('.q-beast'),signal=controller.signal;
   import('./quest-stage.js').then(({portrait})=>{
     if(!signal.aborted)return portrait(el,it.id,modelUrl(it.id),shadow,signal);
   }).catch(()=>{ /* The compressed portrait remains visible without WebGL. */ });
 }
 function intro(){
   frame('intro','寒潭之约',`${figure(enemy,true)}
    <div class="q-script"><h2>角木蛟</h2><p aria-live="polite"></p>
    <div class="q-actions">${action('skip','跳过剧情')}${action('continue','继续　›',true)}</div></div>`);
   showModel(enemy,true);
   audio.sound('dawn');
   let index=0;
   function line(){
     const at=index;
     $('.q-script p').textContent=lines[at];
     $('#q-continue').textContent=at===2?'接住灵蛋':'继续　›';
     setVoice(at,()=>{if(index===at)advance()});
   }
   function advance(){if(++index<lines.length)line();else dissolve()}
   function dissolve(){
     audio.hush();voice=null;
     $('.q-script').hidden=true;
     $('.q-beast').dataset.fading=performance.now();
     $('.q-scene').classList.add('q-vanish');
     audio.sound('skill');
     beasts.advance(day,1);
     after(1100,()=>drop(1));
   }
   bind('skip',dissolve);bind('continue',advance);line();
 }
 function selection(){
   frame('selection','星宿救援',`<div class="q-select">
     <div class="q-banner"><p>驱散黑雾，救回${enemy.name}</p><h1>选择出战伙伴</h1></div>
     <div class="q-match"><div class="q-ally"></div><i>对决</i><div class="q-enemy">${img(enemy.id)}<b>黑化 · ${enemy.name}</b></div></div>
     <div class="q-power" role="status"></div>
     <div class="q-count">可选伙伴 ${allies.length} 位${allies.length>4?' · 上下滑动选择':''}</div>
     <div class="q-roster">${allies.map(it=>`<button data-ally="${it.id}">${img('mini-'+it.id)}<span>${it.name}</span></button>`).join('')}</div>
     <div class="q-instructions"><p>移动摇杆躲开红区，按住普攻连发，抓住时机放技能。</p><small>方向键移动　J 普攻　K 技能　空格闪避</small></div>
     <div class="q-actions">${action('assist','请求助战')}${action('fight','开始战斗',true)}</div>
   </div>`);
   function pick(it){
     ally=it;
     for(const btn of host.querySelectorAll('[data-ally]'))btn.setAttribute('aria-pressed',String(btn.dataset.ally===it.id));
     $('.q-ally').innerHTML=img(it.id)+'<b>'+it.name+'</b>';
     const power=powers[it.w];
     $('.q-power').innerHTML='<b>'+power.name+'</b>　'+power.desc;
   }
   for(const btn of host.querySelectorAll('[data-ally]'))btn.onclick=()=>{
     audio.sound('select');pick(allies.find(it=>it.id===btn.dataset.ally));
   };
   pick(ally);
   const selected=$('[data-ally][aria-pressed=true]');
   $('.q-roster').scrollTop=selected.offsetTop-12;
   bind('fight',()=>battle(false));bind('assist',()=>battle(true));
   $('#q-assist').title='增强护甲，让技能更快恢复';
 }
 async function battle(assist){
   audio.sound('open');
   reset();const scene=sceneId;
   host.innerHTML='<div class="quest-arena"></div>';
   try{
     await style('arena');
     if(scene!==sceneId)return;
     playing=true;
     const dispose=await startArena($('.quest-arena'),{
       ally,enemy,day,modelUrl,assist,sfx:audio.sound,muted:audio.muted(),onMute:audio.toggle,
       onWin:()=>{if(scene===sceneId){beasts.advance(day,1);drop(1)}},
       onLose:()=>{if(scene===sceneId)lost(assist)},
       onExit:()=>{if(scene===sceneId)selection()}
     });
     if(scene!==sceneId)dispose?.();else stop=dispose;
   }catch(error){
     if(scene!==sceneId)return;
     console.error(error);lost(assist,true);
   }
 }
 function lost(assist,network=false){
   frame('lost','重整旗鼓',`<div class="q-message">
     ${img(ally.id)}<h1>${network?'场景未能加载':'休息一下，再试一次'}</h1>
     <p>${network?'检查网络后重试。':'看到红色预警圈，移动或闪避就能避开攻击。'}</p>
     <p>今天的打卡和时间奖励都已保存。</p>
     <div class="q-actions">${action('change','换伙伴')}${assist||network?'':action('assist','请求助战')}${action('retry','再来一次',true)}</div>
   </div>`);
   bind('change',selection);bind('retry',()=>battle(assist));
   if($('#q-assist'))bind('assist',()=>battle(true));
 }
 function drop(step){
   frame('drop',day===0?'灵蛋降临':'黑雾消散',`<div class="q-figure">${aura}
    <button id="q-egg" aria-label="敲击灵蛋">${img('egg'+(step-1))}</button></div>
    <div class="q-script"><h2>敲开灵蛋</h2><p aria-live="polite"></p>
    <div class="q-cracks"><i></i><i></i><i></i></div></div>`);
   audio.sound('drop');
   function cracks(){
     $('.q-script p').textContent='再敲 '+(4-step)+' 下，唤醒'+enemy.name;
     host.querySelectorAll('.q-cracks i').forEach((v,i)=>v.classList.toggle('q-lit',i<step-1));
   }
   cracks();
   bind('egg',()=>{
     step++;audio.sound('crack');
     beasts.advance(day,step);
     const shell=$('#q-egg');
     if(step===4){
       shell.disabled=true;
       $('.q-script').hidden=true;
       $('.q-scene').classList.add('q-split');
       shell.innerHTML=img('egg2')+img('egg2');
       after(680,()=>reveal(enemy,beasts.summonable(chief.w)||replay&&day%7===6&&beasts.owns(chief)));return;
     }
     shell.firstElementChild.src=image('egg'+(step-1));
     shell.animate([{rotate:'0deg'},{rotate:'-8deg'},{rotate:'6deg',filter:'brightness(1.9)'},{rotate:'0deg'}],{duration:360});
     cracks();
   });
 }
 function ritual(){
   const w=chief.w;
   const seals=chief.parts.map((part,i)=>{
     const a=(i/7)*Math.PI*2;
     return `<div style="--i:${i};left:${50+46*Math.sin(a)}%;top:${50-44*Math.cos(a)}%">
       ${img('mini-'+mansions[w*7+i].id)}<b>${part}</b></div>`;
   }).join('');
   frame('ritual','七宿归位',`<div class="q-figure">${aura}<div class="q-seals">${img(chief.id)}${seals}</div></div>
    <div class="q-script"><h2>${chief.palace} · ${chief.name}</h2>
    <p>恭喜你，集齐了我的七个部位！现在，召唤我强大的本尊吧！</p>
    <div class="q-actions">${action('summon','召唤'+chief.name+'本尊',true)}</div></div>`);
   setVoice('summon-'+chief.id);
   bind('summon',()=>{
     $('#q-summon').disabled=true;audio.hush();voice=null;
     beasts.summon(w);
     $('.q-ritual').classList.add('q-gather');
     audio.sound('skill');
     after(1200,()=>reveal(chief,false));
   });
 }
 function reveal(it,showGuardian){
   const finale=beasts.tally()===32;
   frame('reveal',it.major?'七宿集齐 · 四象降临':replay?'冒险回顾':'伙伴归来',`
     ${figure(it)}
     <div class="q-script"><h2>${it.name}</h2><p>「${beastLines[it.id][0]}」</p>
     <small>${finale?'二十八宿与四象已全部归队':it.major?'神兽图鉴　'+beasts.tally()+' / 32':chief.name+' · '+chief.parts[day%7]+' 已点亮　'+beasts.gathered(chief.w)+' / 7'}</small>
     <div class="q-actions">${action('follow',state().guide===it.id?'已设为同行':'带它同行')}
       ${showGuardian?action('chief','七宿归位　›',true):action('finish',next?'下一天　›':'回到地图',true)}</div>
     </div>`);
   showModel(it,false);audio.sound('win');
   setVoice('beasts/'+it.id);
   bind('follow',()=>{state().guide=it.id;save();$('#q-follow').textContent='已设为同行';audio.sound('select')});
   if(showGuardian)bind('chief',ritual);else bind('finish',()=>leave(next?day+1:day));
 }
 if(beasts.summonable(chief.w))ritual();
 else if(!replay&&beasts.stage(day)>0)drop(beasts.stage(day));
 else if(day===0)intro();else selection();
}
