import {rewardAudio} from './actors.js';
import {icon,media,image} from './media.js';
import {beastLines} from './beast-lines.js';
import {names,pathsFor} from './calendar.js';
// The traditional order here follows the seven luminaries in each cardinal palace.
const stars=[
 '角木蛟 亢金龙 氐土貉 房日兔 心月狐 尾火虎 箕水豹',
 '斗木獬 牛金牛 女土蝠 虚日鼠 危月燕 室火猪 壁水貐',
 '奎木狼 娄金狗 胃土雉 昴日鸡 毕月乌 觜火猴 参水猿',
 '井木犴 鬼金羊 柳土獐 星日马 张月鹿 翼火蛇 轸水蚓'
];
const notes=[
 '蛟是传说中栖于水泽的龙属。','亢宿配龙，长身金鳞呼应金曜。','貉是犬科动物，眼周有深色斑纹。',
 '房宿配兔，长耳可以转向声源。','心宿配狐，月色映亮蓬松的尾巴。','尾宿配虎，虎纹如烈焰横穿山林。','箕宿配豹，身上的斑纹能藏住它的轮廓。',
 '獬取独角獬豸的形象，传说能辨是非。','牛宿配牛，双角像一弯金色的月牙。','蝙蝠用前肢和指骨撑开翼膜。',
 '鼠的长须能帮它感知狭窄的通道。','危宿配燕，剪刀般的尾羽是它的标志。','室宿配猪，取野猪的獠牙与硬鬃。','壁水貐也写作壁水㺄，本作取猰貐的猛兽形象。',
 '奎宿配狼，常与同伴结群行动。','娄宿配狗，本作取獒犬的守卫姿态。','雉的雄鸟常有华丽的羽色与修长的尾羽。',
 '昴宿配雄鸡，长鸣报晓。','毕宿配乌，取乌鸦的墨色羽翼。','觜宿配猴，长尾帮助它在林间保持平衡。','参宿配猿，和猴相比，猿没有外露的尾巴。',
 '犴有不同解释，本作借用狴犴镇守门户的形象。','鬼宿配羊，弯角是它的护身武器。','獐属于鹿科，头上无角，雄獐有突出的犬齿。',
 '星宿配马，扬鬃踏雪而来。','张宿配鹿，分叉的鹿角如同树枝。','翼宿配蛇，本作为它添上火翼。','轸宿配蚓，取蚯蚓钻土的习性与环节状的身体。'
];
// These are the game's seven seals, separate from the traditional mansion names.
const seals=[
 ['龙角','龙睛','龙须','龙鬃','龙鳞','龙爪','龙尾'],
 ['龟首','灵瞳','背甲','腹甲','龟足','蛇首','蛇尾'],
 ['虎耳','虎目','虎须','虎牙','虎纹','虎爪','虎尾'],
 ['羽冠','凤目','金喙','左翼','右翼','利爪','尾羽']
];
export const guardians=['east','north','west','south'].map((id,w)=>({
 id,w,parts:seals[w],name:['青龙','玄武','白虎','朱雀'][w],palace:['东方','北方','西方','南方'][w],major:true,
 note:['青龙统领东方七宿，长身蜿蜒，腾云而上。','玄武统领北方七宿，传统形象是龟蛇相缠。','白虎统领西方七宿，以勇武著称。','朱雀统领南方七宿，展翅如火。'][w]
}));
export const mansions=stars.flatMap(s=>s.split(' ')).map((name,d)=>({
 id:String(d+1).padStart(2,'0'),name,d,w:Math.floor(d/7),note:notes[d]
}));
const all=[...mansions,...guardians];
const chapter=w=>mansions.slice(w*7,w*7+7);
const $=s=>document.querySelector(s);
const picture=(item,large=false)=>`<img class="spirit" decoding="async" alt="${item.name}" src="${image((large?'':'mini-')+item.id)}">`;
const egg=n=>`<img class="egg" alt="${['灵蛋','蛋壳初裂','即将破壳'][n]}" src="${image('egg'+n)}">`;

// Use existing solved steps. Focus, older editions and the standard task are
// alternative paths to the same five steps. Retries and labs never add steps.
export function subjectSteps(book,d,s,done,route){
 if(done)return 5;
 const paths=pathsFor(d,s);
 return Math.max(0,...paths.map(([key,base])=>{
   const v=book[key];
   if(!v||route&&key!==route)return 0;
   if(v.trials)return Math.min(4,Object.keys(v.trials).length);
   const mixed=(v.mixPlan||Object.keys(v.mix||{})).filter(i=>v.mix?.[i]?.passed).length;
   return Math.min(4,Math.min(base,v.step||0)+mixed);
 }));
}

export function constellation({state,save,count,steps,popup,close,refresh,bot,challenge}){
 // Missing rescue data on an already completed day means it predates battles.
 const stage=d=>count(d)===3?(state().rescues?.[d]?.step??4):-1;
 const gathered=w=>chapter(w).filter(it=>stage(it.d)>=4).length;
 // All-legacy weeks were awarded automatically. Only new rescues require a summon.
 const summonable=w=>chapter(w).every(it=>count(it.d)===3)&&chapter(w).some(it=>state().rescues?.[it.d])&&!state().summoned?.[guardians[w].id];
 const owns=item=>item.major?!!state().summoned?.[item.id]||gathered(item.w)===7&&!summonable(item.w):stage(item.d)>=4;
 function summon(w){
   if(!summonable(w))return;
   (state().summoned??={})[guardians[w].id]=true;save();
 }
 function advance(d,step){
   if(stage(d)<0||stage(d)>=step)return;
   const record=(state().rescues??={})[d];
   record.step=step;save();
 }
 const companion=d=>{
   if(state().guide==='snow')return null;
   const picked=all.find(it=>it.id===state().guide);
   if(picked&&owns(picked))return picked;
   // A fresh hatch travels with the player from the following day.
   const prior=mansions.slice(0,d+1).findLast(owns);
   if(!prior)return null;
   return prior.d%7===6&&owns(guardians[prior.w])?guardians[prior.w]:prior;
 };
 const progress=d=>names.map((_,s)=>steps(d,s));
 const total=d=>progress(d).reduce((a,b)=>a+b,0);
 function trail(d){
   const list=progress(d);
   return `<span class="star-trail" aria-label="当天已走 ${total(d)} 步，共 15 步">${list.map((n,s)=>`<span class="path-${s}"><span>${names[s]} ${n}/5</span><span class="steps">${Array.from({length:5},(_,i)=>`<i class="${i<n?'lit':''}"></i>`).join('')}</span></span>`).join('')}</span>`;
 }
 function guide(d){
   const ally=companion(d);
   return ally?picture(ally):`<img alt="雪团" src="${icon(bot())}">`;
 }
 let voice,trigger,viewer,cancelNarration;
 function stopViewer(){viewer?.abort();viewer=null}
 $('#popup').addEventListener('close',()=>{if(!$('#popup').open)stopViewer()});
 function hush(interrupted=false){
   const cancel=cancelNarration;
   cancelNarration=null;
   if(voice){voice.onended=voice.onerror=voice.onplaying=voice.onwaiting=null;voice.pause();voice=null}
   if(trigger){trigger.textContent=trigger.dataset.label;trigger=null}
   cancel?.(interrupted===true);
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hush(true)});
 window.addEventListener('pagehide',hush);
 $('#popup').addEventListener('close',()=>{if(!$('#popup').open)hush()});
 function play(item,lead,button){
   const playing=button===trigger;
   hush();
   if(playing||document.hidden)return;
   const clip=voice=new Audio(media('audio/beasts/'+item.id+(lead?'-lead':'')+'.mp3'));
   clip.volume=.77;
   trigger=button;button.dataset.label=button.textContent;button.textContent='Ⅱ 停止';
   const failed=()=>{if(clip===voice){hush();button.textContent='重试听音'}};
   clip.onended=hush;clip.onerror=failed;
   clip.play().catch(failed);
 }
 function book(w,container){
   stopViewer();hush();
   const entries=all.filter(owns);
   const html=`<section class="star-book"><div class="row"><b>已收集 ${entries.length} / 32</b><button id="auto-guide">${state().guide?'恢复自动同行':'自动同行中'}</button></div>
   ${entries.length?'':'<p>打通三条小路，砸开第一枚神兽蛋吧！</p>'}
   <div class="star-grid">${entries.map((it,i)=>`<button data-star="${i}" class="owned ${it.major?'chief':''}">${picture(it)}<b>${it.name}</b></button>`).join('')}</div></section>`;
   if(container)container.innerHTML=html;else popup('神兽背包',html);
   $('#auto-guide').onclick=()=>{delete state().guide;save();if(container)book(w,container);else{refresh();book(w)}};
   (container||$('#popup')).querySelectorAll('[data-star]').forEach(b=>b.onclick=()=>inspect(entries[+b.dataset.star]));
 }
 function inspect(item){
   hush();
   const w=item.w,g=guardians[w];
   popup(item.major?'四象守护':'二十八星宿',`<section class="star-detail" data-palace="${w}">
    <small>${g.palace}${item.major?'七宿 · 守护神':' · 第 '+(item.d+1)+' 天'}</small>
    <h2>${item.name}</h2><div class="spin-portrait">${picture(item,true)}</div>
    <button id="spin">旋转查看 3D</button>
    <p>${item.note}${item.major?'':'　'+g.parts[item.d%7]}</p>
    <div class="line">「${beastLines[item.id][0]}」</div>
    <div class="row"><button id="listen-beast">▷ 出场</button><button id="lead-beast">▷ 同行</button></div>
    <div class="row"><button id="album-back">‹ 返回背包</button><button id="follow" class="primary">${state().guide===item.id?'已选为伙伴':'带它同行'}</button></div>
   </section>`);
   const spin=$('#spin'),stage=$('.spin-portrait');
   spin.onclick=async()=>{
     if(viewer){
       stopViewer();stage.classList.remove('q-ready');spin.textContent='旋转查看 3D';return;
     }
     const session=viewer=new AbortController();
     spin.textContent='加载中 · 点击取消';
     try{
       const [{portrait},{modelUrl}]=await Promise.all([import('./quest-stage.js'),import('./quest-media.js')]);
       if(session.signal.aborted)return;
       await portrait(stage,item.id,modelUrl(item.id),false,session.signal);
       if(!session.signal.aborted)spin.textContent='拖动可旋转 · 返回图片';
     }catch{
       if(!session.signal.aborted){stopViewer();spin.textContent='3D 未加载 · 重试'}
     }
   };
   $('#album-back').onclick=()=>$('#pack-page')?close():book(w);
   $('#follow').onclick=()=>{stopViewer();state().guide=item.id;save();close();refresh()};
   for(const [i,s] of ['#listen-beast','#lead-beast'].entries()){
     const b=$(s);
     b.onclick=()=>{$('.star-detail .line').textContent='「'+beastLines[item.id][i]+'」';play(item,i,b)};
   }
 }
 function narrate(item,line,onFinish){
   hush();
   if(state().speech===false){onFinish?.('muted');return}
   const clip=voice=new Audio(rewardAudio(item.id+'-'+line+'.mp3'));
   let timeout;
   function finish(result){
     if(clip!==voice)return;
     hush();onFinish?.(result);
   }
   function waitForAudio(){
     clearTimeout(timeout);
     timeout=setTimeout(()=>finish('unavailable'),8000);
   }
   cancelNarration=interrupted=>{
     clearTimeout(timeout);
     if(interrupted)onFinish?.('interrupted');
   };
   clip.onended=()=>finish('ended');
   clip.onerror=()=>finish('unavailable');
   clip.onplaying=()=>clearTimeout(timeout);
   clip.onwaiting=waitForAudio;
   waitForAudio();
   clip.play().catch(()=>finish('unavailable'));
 }
 function update(d){
   const display=$('.panel .daily-steps');
   if(display)display.innerHTML=trail(d)+`<b>${total(d)} / 15 步</b>`;
 }
 return {guide,companion,narrate,book,inspect,hush,trail,total,update,
   earned:d=>{(state().rescues??={})[d]??={step:0}},stage,advance,owns,gathered,summonable,summon,allies:()=>all.filter(owns),
   tally:()=>mansions.filter(owns).length+guardians.filter(owns).length};
}
