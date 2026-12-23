import {image} from './media.js';
import {clamp,viewport} from './arena-land.js';
import {paint} from './arena-paint.js';

export const powers=[
 {name:'青雷',desc:'落雷追击三次，短暂定身'},
 {name:'霜盾',desc:'寒冰冲击，获得四秒护盾'},
 {name:'裂风',desc:'风刃连击，恢复生命'},
 {name:'焰羽',desc:'火雨爆发，持续灼烧'}
];
const icons={
 // The second path is an inset facet, not a separate sprite or texture.
 attack:['M15 29L31 8L45 3L40 17L19 33L26 37L24 43L17 36L14 36L8 44L3 45L4 40L12 34L12 31L5 24L11 22Z','M17 30L41 7L38 16L20 30L17 33L13 29L15 28Z M6 42L13 35L14 36L8 43Z'],
 dodge:['M3 9Q23 7 44 19Q30 22 22 38L13 42L17 34L7 34L11 28L2 25L9 20L3 16L17 16Z','M6 12Q23 13 37 19Q26 17 15 15Z M9 24Q16 20 32 20Q23 21 16 25Z M12 31Q18 26 28 23L19 30Z'],
 skill:[
  ['M30 2L8 26L20 25L12 36L19 34L15 46L41 17L27 19L35 10L26 12Z','M15 23L26 9L22 16L29 13L22 22L35 20L19 39L24 30L19 31L25 22Z'],
  ['M24 2L43 10L39 29L24 46L9 29L5 10Z','M24 6L39 12L35 28L24 41L24 28L32 31L26 24L34 16L25 20Z M22 11L22 20L13 16L19 23L13 29L22 26L22 37L13 27L10 13Z'],
  ['M1 27Q15 1 44 8Q24 10 1 27Z M6 36Q17 14 46 15Q26 19 6 36Z M14 44Q23 25 44 24Q29 30 14 44Z','M8 23Q20 10 34 9L19 16Z M16 30L33 18L22 24Z M24 35L36 27L29 31Z'],
  ['M20 45Q1 41 8 19L15 24Q14 17 23 12Q26 7 22 2Q36 9 34 23L40 17Q47 40 27 45Q37 34 24 25Q25 32 19 35Q16 38 20 45Z','M11 26L17 29Q16 24 26 13Q24 22 20 26Q12 33 16 39Z M34 39Q38 32 34 27L39 22Q41 33 34 39Z']
 ],
 pause:'M16 11V37M32 11V37',sound:'M6 18H14L24 9V39L14 30H6Z M31 15Q39 24 31 33 M37 9Q51 24 37 39',
 mute:'M6 18H14L24 9V39L14 30H6Z M32 18L44 30 M44 18L32 30'
};
const icon=(type,w=0)=>{
 const glyph=type==='skill'?icons.skill[w]:icons[type];
 if(typeof glyph==='string')return '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="'+glyph+'"/></svg>';
 return `<svg viewBox="0 0 48 48" aria-hidden="true">
   <path class="qa-flare" d="M1 36Q0 15 26 3Q8 15 1 36M45 16Q44 39 24 44Q38 36 45 16M9 13L11 9L15 8L11 7L10 3L9 7L5 8L9 9Z"/>
   <path d="${glyph[0]}"/><path class="qa-facet" d="${glyph[1]}"/>
 </svg>`;
};
function interfaceHTML(ally,enemy,day,muted,assist){
 const status=(a,bad)=>`<div class="qa-gauge ${bad?'qa-red':''}">
    <span class="qa-portrait"><img src="${image('mini-'+a.id)}" alt=""></span>
    <div><strong>${bad?'<span>黑化</span> ':''}${a.name}</strong><span class="qa-life"><i></i><b></b></span><small></small></div></div>`;
 const action=(id,label,key)=>`<button class="qa-action qa-${id}" data-action="${id}" aria-label="${label}"><i></i>${icon(id,ally.w)}<span>${label}</span><em></em><kbd>${key}</kbd></button>`;
 return `<div class="qa" data-element="${ally.w}">
 <div class="qa-stage"><canvas class="qa-land"></canvas><canvas class="qa-floor"></canvas><canvas class="qa-webgl"></canvas><canvas class="qa-effects"></canvas></div>
 <div class="qa-top">
   ${status(ally,false)}<div class="qa-title">${assist?'助战':'第 '+(day+1)+' 天'}</div>${status(enemy,true)}
 </div>
 <div class="qa-options"><button data-action="mute" aria-label="战斗音效" aria-pressed="${!muted}">${icon(muted?'mute':'sound')}</button><button data-action="pause" aria-label="暂停">${icon('pause')}</button></div>
 <div class="qa-stick" aria-label="移动摇杆"><i></i><b></b><kbd>W A S D</kbd></div>
 <div class="qa-actions">${action('dodge','闪避','空格')}${action('attack','普攻','J')}${action('skill',powers[ally.w].name,'K')}</div>
 <div class="qa-message" role="status"></div>
 <div class="qa-shade qa-loader"><div><strong>星门开启中</strong><span class="qa-spinner"></span><p>按住普攻连发，移出红色预警区</p><button data-action="light">先玩轻量版</button><button data-action="quit">退出</button></div></div>
 <div class="qa-shade qa-paused" hidden><div><strong>已暂停</strong>
 <p>移动摇杆或按方向键，躲开红色区域。<br>按住普攻连续发射，闪避时免伤。<br>红区落招前一瞬闪避，技能冷却减少 2 秒。</p>
 <p>${powers[ally.w].name} · ${powers[ally.w].desc}</p>
 <button data-action="resume">继续战斗</button><button data-action="lite">切换轻量版</button><button data-action="exit">退出战斗</button></div></div></div>`;
}

export async function startArena(host,{ally,enemy,day,modelUrl,sfx,muted,onMute,onWin,onLose,onExit,assist=false}){
 host.innerHTML=interfaceHTML(ally,enemy,day,muted,assist);
 const el=host.firstElementChild,$=s=>el.querySelector(s),button=a=>$('[data-action="'+a+'"]');
 const abort=new AbortController(),loading=new AbortController();
 const listen=(o,key,f)=>o.addEventListener(key,f,{signal:abort.signal});
 const stage=$('.qa-stage'),msg=$('.qa-message'),loader=$('.qa-loader'),panel=$('.qa-paused');
 const stick=$('.qa-stick'),thumb=$('.qa-stick b'),canvas=$('.qa-webgl');
 const attack=button('attack'),dodge=button('dodge'),skill=button('skill');
 const meters=[...el.querySelectorAll('.qa-gauge')];
 const actor=(info,hp)=>({info,max:hp,hp,x:0,z:0,y:0,size:3,head:2,angle:0,pose:{fade:0},hit:0,cast:0,skill:0,move:0,dash:0});
 const a=actor(ally,100),e=actor(enemy,assist?235:315+day*4),actors=[a,e];
 const g={actors,t:0,shots:[],fx:[],warn:null,shield:0,freeze:0,safe:0,shake:0,over:'',outro:0};
 let view,world,scene,paused=false,ready=false,dead=false,frame,last=0;
 let joy=null,stickX=0,stickZ=0,auto=null;
 const keys=new Set();
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const sound=key=>{if(!muted)sfx(key,ally.w)};
 let next=3.1,turn=0,combo=0,aim=0,dashX=0,dashZ=0,skillCd=0,dodgeCd=0,gunCd=0;
 let pounce=null,opening=true;
 const skillMax=assist?4.2:6.4,dodgeMax=1.6;
 function resize(){
   const w=el.clientWidth,h=el.clientHeight;
   if(!w||!h||dead)return;
   const old=view;
   if(old&&w===old.w&&h===old.h)return;
   view=viewport(w,h);
   const {rz,rx,tall}=view;
   if(!old){
     a.x=-rx*.414;a.z=rz*(tall?.33:.26);e.x=rx*.39;e.z=-rz*(tall?.25:.23);
     a.angle=1.08;e.angle=-1.07;
   }
   a.size=tall?3.88:3.66;
   e.size=tall?4.03:3.97;
   for(const p of actors){p.head=p.size*.63;bound(p)}
   if(scene)scene=paint(el,view,enemy.w);
   if(world)try{world.resize(view)}catch(err){changeMode(err)}
   if(ready)draw();
 }
 function bound(p){
   const {rx,rz}=view;
   const span=Math.hypot(p.x/(rx-1.3),p.z/(rz-.98));
   if(span>1){p.x/=span;p.z/=span}
 }
 const observer=new ResizeObserver(resize);
 observer.observe(el);resize();
 function stopInput(){
   keys.clear();auto=null;joy=null;stickX=stickZ=0;
   thumb.style.transform='';attack.classList.remove('pressed');
 }
 function finish(fn){
   if(dead)return;
   dispose();fn();
 }
 function dispose(){
   if(dead)return;
   dead=true;abort.abort();loading.abort();observer.disconnect();
   cancelAnimationFrame(frame);clearTimeout(timeout);el.remove();
 }
 function pause(value){
   if(!ready||g.over)return;
   stopInput();paused=value;panel.hidden=!value;
   last=0;
 }
 function changeMode(err){
   if(err instanceof Error)console.warn('3D 场景加载失败，切换轻量模式',err);
   view.yaw=0;scene=paint(el,view,enemy.w);
   loading.abort();world=null;canvas.hidden=true;button('lite').hidden=true;
   el.classList.add('qa-light');
   if(!ready)start();
   else if(paused)pause(false);
 }
 function start(){
   if(ready||dead)return;
   ready=true;loader.hidden=true;clearTimeout(timeout);
   if(document.hidden)pause(true);
   frame=requestAnimationFrame(loop);
 }
 const timeout=setTimeout(()=>{if(!dead&&!ready)changeMode()},12500);
 function toggleMute(){
   muted=onMute();button('mute').setAttribute('aria-pressed',String(!muted));
   button('mute').innerHTML=icon(muted?'mute':'sound');
 }
 for(const [name,fn] of Object.entries({quit:()=>finish(onExit),exit:()=>finish(onExit),pause:()=>pause(true),resume:()=>pause(false),light:changeMode,lite:changeMode,mute:toggleMute})){
   listen(button(name),'click',fn);
 }
 listen(canvas,'webglcontextlost',()=>{if(!dead&&!loading.signal.aborted)changeMode()});
 listen(el,'contextmenu',ev=>ev.preventDefault());
 function moveStick(ev){
   if(ev.pointerId!==joy)return;
   const r=stick.getBoundingClientRect();
   const x=ev.clientX-r.left-r.width*.5,z=ev.clientY-r.top-r.height*.5;
   const range=r.width*.32,d=Math.max(range,Math.hypot(x,z));
   stickX=x/d;stickZ=z/d;
   thumb.style.transform='translate('+(range*stickX)+'px,'+(range*stickZ)+'px)';
 }
 const canAct=()=>ready&&!paused&&!g.over&&!dead;
 listen(stick,'pointerdown',ev=>{
   if(!canAct()||joy!==null)return;
   joy=ev.pointerId;stick.setPointerCapture(joy);moveStick(ev);
 });
 listen(stick,'pointermove',moveStick);
 for(const btn of [attack,skill,dodge]){
   const act=()=>btn===attack?shoot():btn===skill?useSkill():evade();
   listen(btn,'pointerdown',ev=>{
     if(!canAct()||ev.button!==0)return;
     if(btn===attack){
       auto=ev.pointerId;btn.setPointerCapture(auto);attack.classList.add('pressed');
     }
     act();
   });
   listen(btn,'click',ev=>{if(ev.detail===0&&canAct())act()});
 }
 for(const type of ['pointerup','pointercancel','lostpointercapture'])listen(el,type,ev=>{
   if(ev.pointerId===joy){joy=null;stickX=stickZ=0;thumb.style.transform=''}
   if(ev.pointerId===auto){auto=null;attack.classList.remove('pressed')}
 });
 listen(window,'keydown',ev=>{
   if(ev.ctrlKey||ev.altKey||ev.metaKey)return;
   if(!/^(Arrow(Up|Left|Right|Down)|Key[WASDJKP]|Space|Escape)$/.test(ev.code))return;
   ev.preventDefault();ev.stopPropagation();
   if(ev.repeat)return;
   if(ev.code==='Escape'||ev.code==='KeyP'){if(!ready)finish(onExit);else pause(!paused);return}
   if(!canAct())return;
   keys.add(ev.code);
   if(ev.code==='Space')evade();
   if(ev.code==='KeyK')useSkill();
   if(ev.code==='KeyJ')shoot();
 });
 listen(window,'keyup',ev=>keys.delete(ev.code));
 listen(window,'blur',()=>pause(true));
 listen(document,'visibilitychange',()=>{if(document.hidden)pause(true)});
 function direction(){
   const down=(one,two)=>Number(keys.has(one)||keys.has(two));
   const x=stickX+down('ArrowRight','KeyD')-down('ArrowLeft','KeyA');
   const z=stickZ+down('ArrowDown','KeyS')-down('ArrowUp','KeyW');
   const d=Math.max(Math.hypot(x,z),1);
   const yaw=view.yaw||0,c=Math.cos(yaw),s=Math.sin(yaw);
   return [(c*x+s*z)/d,(c*z-s*x)/d];
 }
 const fx=(type,p,life,opts={})=>g.fx.push({type,x:p.x,z:p.z,y:p.y||0,age:0,life,...opts});
 const spark=(p,color,n=16)=>fx('burst',p,.46,{color,n,y:p.head*.48});
 function text(p,label,color){
   const overlapping=g.fx.filter(f=>f.type==='text'&&f.origin===p&&f.age<.47);
   // Stagger rapid hits horizontally so parallel damage values stay legible.
   const dx=overlapping.length?(overlapping.length%2?-.71:.71):0;
   fx('text',p,.72,{label,color,origin:p,x:p.x+dx,y:Math.max(p.head*.9,1.2)});
 }
 function shoot(){
   if(gunCd>0)return;
   gunCd=.445;combo=(combo+1)%3;
   a.cast=.33;sound('cast');
   g.shots.push({x:a.x,z:a.z,y:a.head*.57+.18,life:1.6,power:combo===0});
 }
 function evade(){
   if(dodgeCd>0)return;
   let [x,z]=direction();
   if(Math.hypot(x,z)<.19){
     // With no stick input, find an open landing away from the attack and the rival.
     let best=-Infinity;
     for(let i=0;i<16;i++){
       const angle=Math.PI*i/8,dx=Math.cos(angle),dz=Math.sin(angle);
       const p={x:a.x+dx*3.19,z:a.z+dz*3.19};bound(p);
       const clear=Math.hypot(p.x-e.x,p.z-e.z);
       const score=Math.hypot(p.x-a.x,p.z-a.z)+Math.min(4.5,clear)*.65-
         .18*Math.hypot(p.x,p.z)-.7*Math.abs(dz)-(g.warn?.zones.some(r=>inZone(r,p))?6:0);
       if(score>best){best=score;x=dx;z=dz}
     }
   }
   const d=Math.hypot(x,z)||1;
   dashX=x/d;dashZ=z/d;
   dodgeCd=dodgeMax;a.dash=.285;g.safe=.58;
   if(g.warn?.left<=.34&&g.warn.zones.some(r=>inZone(r)))g.warn.perfect=true;
   sound('dodge');fx('ring',a,.33,{color:'#8bfaff',radius:1.48});
 }
 function useSkill(){
   if(skillCd>0)return;
   skillCd=skillMax;sound('skill');a.skill=.72;
   const w=ally.w,color=['#4cffec','#81caff','#ffde85','#ff8a42'][w];
   text(a,powers[w].name,color);fx('ring',a,.56,{color,radius:2.65});
   if(w===0){g.freeze=1.35;g.warn=null;next=1.05;pounce=null}
   if(w===1)g.shield=4;
   if(w===2&&a.hp<a.max){const gain=Math.min(14,a.max-a.hp);a.hp+=gain;fx('text',a,.91,{label:'+'+gain,color:'#9dffab',y:a.head*.6})}
   const impacts=[[16,16,18],[34],[11,11,11,11],[28,9,9,9,9]][w];
   impacts.forEach((damage,i)=>{
     const delay=.17+i*[.22,.17,.152,.48][w];
     fx('spell',e,.52,{age:-delay,color,w,damage,i,fired:false});
   });
 }
 function hurtEnemy(amount,strong=false){
   if(e.hp<=0||g.over)return;
   e.hp=Math.max(0,e.hp-amount);e.hit=.24;
   g.shake=Math.max(g.shake,strong?.075:.024);
   sound('hit');text(e,'−'+amount,strong?'#ffdc73':'#ffffff');
   spark(e,strong?'#ffeb88':'#8dfaff',strong?24:12);
   if(!e.hp)end(true);
 }
 function warn(){
   const n=(turn++ + enemy.w)%3;
   const zones=[{x:a.x,z:a.z,r:1.69}];
   if(n===1){
     const dx=a.x-e.x,dz=a.z-e.z,d=Math.hypot(dx,dz)||1;
     zones[0]={line:true,x:e.x,z:e.z,dx:dx/d,dz:dz/d,r:1.06,length:d+3};
   }else if(n===2){
     zones[0].r=1.41;
     for(const s of [-1,1]){
       const p={x:a.x+s*2.85*Math.cos(aim),z:a.z+s*2.85*Math.sin(aim),r:1.31};
       bound(p);zones.push(p);
     }
   }
   const length=(assist?1.7:1.29)-.17*day/28;
   g.warn={zones,left:length,length};
   e.skill=length;sound('warning');
 }
 function inZone(r,p=a){
   const x=p.x-r.x,z=p.z-r.z;
   if(!r.line)return Math.hypot(x,z)<=r.r;
   const s=x*r.dx+z*r.dz;
   return s>=-.34&&s<=r.length+.3&&Math.abs(x*r.dz-z*r.dx)<=r.r;
 }
 function strike(){
   const {zones,perfect}=g.warn;g.warn=null;
   e.cast=.46;
   const hit=zones.some(r=>inZone(r));sound('impact');
   for(const r of zones){
     if(r.line){
       fx('slash',r,.38,{r});
       // The dark spirit lunges through the precise indicated lane, then turns back.
       pounce={...r,elapsed:0};
     }else{
       fx('smash',r,.51,{radius:r.r,w:enemy.w});
     }
   }
   if(perfect){
     skillCd=Math.max(0,skillCd-2);
     sound('perfect');text(a,'完美闪避','#ffef85');spark(a,'#ffef85',21);
     fx('ring',a,.58,{radius:2.5,color:'#ffe57f'});
     return;
   }
   if(!hit||g.safe>0||g.shield>0){
     sound('dodge');
     text(a,g.shield>0?'护盾抵挡':'闪避','#9bffff');return;
   }
   const amount=assist?10:19+Math.floor(day/6);
   a.hp=Math.max(0,a.hp-amount);a.hit=.37;g.shake=.128;
   sound('hurt');text(a,'−'+amount,'#ffa69b');spark(a,'#ff5555');
   if(!a.hp)end(false);
 }
 function end(win){
   g.over=win?'win':'lose';sound(g.over);stopInput();g.warn=null;
   g.shots.length=0;g.freeze=g.shield=0;
   const fallen=win?e:a;
   fx('ring',fallen,1.36,{radius:3.8,color:'#ffe5a6'});spark(fallen,'#ffdc86',36);
 }
 function step(dt){
   g.t+=dt;g.shake*=Math.exp(-dt*12);
   for(const f of g.fx){
     f.age+=dt;
     if(f.type==='spell'&&!f.fired&&f.age>=0&&!g.over){
       f.fired=true;f.x=e.x;f.z=e.z;hurtEnemy(f.damage,true);
     }
   }
   g.fx=g.fx.filter(f=>f.age<f.life);
   if(g.over){
     g.outro+=dt;
     const win=g.over==='win',fallen=win?e:a;
     fallen.pose.fade=clamp((g.outro-.12)/1.24,0,1);fallen.pose.hit=0;
     if(g.outro>1.64)finish(win?onWin:onLose);
     return;
   }
   for(const key of ['safe','shield','freeze'])g[key]=Math.max(0,g[key]-dt);
   gunCd-=dt;skillCd-=dt;dodgeCd-=dt;
   if(auto!==null||keys.has('KeyJ'))shoot();
   const [x,z]=direction();
   a.move=Math.min(1,Math.hypot(x,z));
   if(a.dash>0){
     const stride=Math.min(dt,a.dash)*11.2;
     fx('trail',a,.22,{color:'#8dffff'});
     a.x+=dashX*stride;a.z+=dashZ*stride;
   }else{a.x+=x*dt*4.5;a.z+=z*dt*4.5}
   bound(a);
   const dx=a.x-e.x,dz=a.z-e.z,d=Math.max(.001,Math.hypot(dx,dz));
   if(g.freeze<=0){
     aim+=dt*.71;next-=dt;
     if(g.warn){
       g.warn.left-=dt;
       if(g.warn.left<=0){strike();if(g.over)return;next=(assist?2.44:1.71)-.42*day/28}
     }else if(next<=0)warn();
   }
   const chase=clamp(d-4.26,-1.8,2.05),strafe=Math.sin(aim)*1.39;
   e.move=g.freeze>0||g.warn||g.t<1?0:clamp((Math.abs(chase)+Math.abs(strafe))*.56,0,1);
   if(pounce){
     pounce.elapsed+=dt;
     const k=clamp(pounce.elapsed/.37,0,1);
     const leap=(1-Math.cos(k*Math.PI))*.5*pounce.length;
     e.x=pounce.x+pounce.dx*leap;
     e.z=pounce.z+pounce.dz*leap;
     e.move=1;bound(e);
     fx('trail',e,.26,{color:'#f352ff'});
     if(k===1)pounce=null;
   }else if(e.move){
     e.x+=(dx*chase-dz*strafe)*dt/d;e.z+=(dz*chase+dx*strafe)*dt/d;
     bound(e);
   }
   if(!pounce&&a.dash<=0){
     // Re-evaluate after both have moved. A charged enemy must stay on its telegraph.
     const gap=(a.size+e.size)*.398;
     for(let i=0;i<3;i++){
       const x=a.x-e.x,z=a.z-e.z,r=Math.hypot(x,z);
       if(r>=gap-.01)break;
       const nx=r?x/r:1,nz=r?z/r:0;
       const push=(g.warn||g.freeze)?0:(gap-r)*.55;
       e.x-=nx*push;e.z-=nz*push;bound(e);
       const left=gap-(a.x-e.x)*nx-(a.z-e.z)*nz;
       a.x+=nx*left;a.z+=nz*left;bound(a);
     }
   }
   for(const shot of g.shots){
     const sx=e.x-shot.x,sz=e.z-shot.z,dist=Math.hypot(sx,sz),travel=dt*17;
     shot.life-=dt;
     if(dist<travel+.64){shot.life=0;hurtEnemy(shot.power?10:6,shot.power);continue}

     shot.x+=sx*travel/dist;shot.z+=sz*travel/dist;
     shot.y+=(e.head*.56-shot.y)*travel/dist;
   }
   g.shots=g.shots.filter(q=>q.life>0);
   for(const p of actors){
     for(const key of ['cast','hit','skill','dash'])p[key]=Math.max(0,p[key]-dt);
     const target=p===a?e:a;
     // Open with a three-quarter view of both faces. Turn into the first cast.
     if(g.t>=1.35||combo||a.move||a.skill||a.dash)opening=false;
     const desired=opening?(p===a?1.08:-1.07):
       p===e&&pounce?Math.atan2(pounce.dx,pounce.dz):Math.atan2(target.x-p.x,target.z-p.z);
     const delta=desired-p.angle;
     p.angle+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-13*dt));
     p.pose.attack=Math.sin(Math.min(1,p.cast/(p===a?.33:.46))*Math.PI);
     p.pose.dodge=Math.sin((p.dash/.285)*Math.PI);
     p.pose.hit=p.hit/(p===a?.37:.24);
     p.pose.skill=p===a?Math.sin(p.skill/.72*Math.PI):g.warn?1-g.warn.left/g.warn.length:0;
     p.pose.move=p.move;
     p.y=.015+Math.max(0,p.pose.dodge)*.28+(p===e&&pounce?.53*Math.sin(Math.PI*pounce.elapsed/.37):0);
   }
 }
 function controls(){
   actors.forEach((p,i)=>{
     const meter=meters[i];
     if(meter.dataset.hp===String(p.hp))return;
     meter.dataset.hp=p.hp;
     const pct=100*p.hp/p.max;
     meter.style.setProperty('--life',pct+'%');
     meter.querySelector('small').textContent=(i?'黑雾 ':'生命 ')+p.hp+' / '+p.max;
   });
   for(const [btn,cd,max] of [[skill,skillCd,skillMax],[dodge,dodgeCd,dodgeMax]]){
     if(cd<=0&&!btn.classList.contains('cool'))continue;
     btn.style.setProperty('--rest',clamp(cd/max,0,1)*360+'deg');
     btn.classList.toggle('cool',cd>0);
     const cdText=cd>0?cd.toFixed(1):'';
     const em=btn.querySelector('em');if(em.textContent!==cdText)em.textContent=cdText;
   }
   const tip=g.over?(g.over==='win'?'黑雾消散 · 净化成功':'伙伴力竭'):
     g.warn?(g.shield>g.warn.left?'霜盾保护中':'红区危险 · 快闪避'):
     g.freeze>0?'雷击定身':g.shield>0?'护盾 '+Math.ceil(g.shield)+' 秒':
     g.t<4?'按住普攻连发 · 躲开红区':'';
   if(msg.textContent!==tip)msg.textContent=tip;
   msg.classList.toggle('danger',!!g.warn&&g.shield<=g.warn.left);
   msg.classList.toggle('final',!!g.over);
 }
 function draw(){
   if(!scene&&!world)return;
   if(!reduced)stage.style.transform=g.shake>.007?'translate('+Math.sin(g.t*73)*g.shake*view.unit+'px,'+Math.cos(g.t*84)*g.shake*view.unit+'px)':'';
   if(world)try{world.draw(g)}catch(err){changeMode(err)}
   if(scene)scene(g,true);
   controls();
 }
 function loop(t){
   if(dead)return;
   frame=requestAnimationFrame(loop);
   if(paused){last=0;return}
   if(last&&t-last<1000/62)return;
   const delta=last?clamp((t-last)*.001,0,.105):.01;
   last=t;
   step(delta);if(!dead)draw();
 }
 import('./arena-world.js').then(({makeWorld})=>{
   if(!loading.signal.aborted)return makeWorld(canvas,actors,modelUrl,loading.signal);
 }).then(m=>{
   if(dead||loading.signal.aborted)return;
   world=m;world.resize(view);world.draw(g);start();
 }).catch(err=>{if(!dead&&!loading.signal.aborted)changeMode(err)});
 return dispose;
}
