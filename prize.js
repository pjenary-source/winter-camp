import {rewardAudio} from './actors.js';
import {beastLines} from './beast-lines.js';
import {image} from './media.js';
import {mansions,guardians} from './beasts.js';
import {mistakes,weekErrors,minutes,claimed,localDate} from './journey.js';

export function prizes({book,state,beasts,save,popup,close,choose,repair}){
 const $=s=>document.querySelector('#popup '+s);
 const weekly=d=>d%7===6&&(beasts.summonable(Math.floor(d/7))||(state().special?.[d]?.hatched&&!state().special[d].claimed));
 const pending=d=>beasts.stage(d)>=0&&(!claimed(book,d)||weekly(d));
 function open(d){
   const w=Math.floor(d/7),daily=mansions[d],chief=guardians[w],n=mistakes(book,d).length;
   const special=(state().special??={})[d]??={};
   function card(title,html,label,action){
     popup(title,`<section class="reward-scene">${html}<button class="primary" id="collect">${label}</button></section>`);
     $('#collect').onclick=action;
   }
   function exit(){close();choose(d)}
   function crack(rare=false){
     const target=rare?special:state().rescues[d];
     const hits=rare?0:Math.min(2,target.hits||0);
     const text=rare?'七个部位都完整了！送你一枚特殊神兽蛋。':'每打通一条路获得一把锤子';
     card(rare?'特殊神兽蛋':'三路通关',`<p>${text}</p><img class="prize-art" src="${image('egg'+hits)}" alt="神兽蛋"><h2>${rare?'★':'🔨'.repeat(3-hits)}</h2>`,rare?'砸开特殊蛋':'砸蛋 · 第 '+(hits+1)+' / 3 锤',()=>{
       if(rare){special.hatched=true;beasts.summon(w);save();return award(true)}
       target.hits=hits+1;
       if(target.hits<3){save();return crack()}
       beasts.advance(d,4);award(false);
     });
     if(rare)beasts.narrate(chief,18);
   }
   function week(){
     const errors=weekErrors(book,w),left=errors.filter(e=>!special.repairs?.[e.id]);
     if(!left.length)return crack(true);
     const parts=[...new Set(left.map(e=>chief.parts[e.d%7]))];
     card('修复特殊神兽蛋',`<img class="prize-art" src="${image('egg0')}" alt="特殊蛋"><p>这一周有 ${errors.length} 道错题，我的${parts.join('、')}还没长完整。帮我补好最后 ${left.length} 处吧！每答对一题就能修好一处。慢慢来，不再扣时间。</p>`,'修复部位 · '+(errors.length-left.length)+' / '+errors.length,()=>{
       close();repair(left[0]);
     });
     beasts.narrate(chief,19);
   }
   function award(rare){
     const item=rare?chief:daily,amount=rare?15:minutes(book,d);
     const taken=rare?special.claimed:claimed(book,d);
     const text=rare?(weekErrors(book,w).length?'谢谢你一道一道帮我修好了身体。坚持到最后，真了不起！':'连续七天全对，真了不起！')+'再送你 15 分钟游戏时间！':
       n?`今天有 ${n} 道题答错了，我挨了 ${n} 次天罚，掉了 ${100*n} 点血。扣掉 ${n*2} 分钟，还能奖励你 ${amount} 分钟游戏时间。下次一起多检查一遍，保护我吧！`:
       '今天 15 题全对，你表现真棒！我决定奖励你 45 分钟游戏时间！';
     const strike=!rare&&!taken?n:0;
     card(item.name+' · '+(rare?'每周加奖':'今日奖励'),`
       <div class="strike"><img class="prize-art" src="${image(item.id)}" alt="${item.name}">
       <svg hidden viewBox="0 0 200 200"><path d="M129 0L82 54 105 49 68 99 97 91 83 145 136 67 105 74 144 30 117 35Z M99 57L51 38 61 58 19 60 65 64 58 46Z M115 82L160 67 149 96 190 106 155 92 170 60Z"/></svg></div>
       ${rare?'':'<progress max="1500" value="1500"></progress><b class="hp"></b>'}
       <div class="loot"><b>${beastLines[item.id][0]}</b><p>${text}</p><strong>★　${amount} 分钟　★</strong></div>`,taken?'已领取 · 返回地图':'领取'+(rare?'额外':'')+'奖励',()=>{
         if(!taken){
           if(rare)special.claimed=localDate();
           else (state().claims??={})[d]??={minutes:amount,date:localDate()};
           save();
         }
         if(!rare&&weekly(d))return week();
         exit();
       });
     const line=rare?(weekErrors(book,w).length?17:16):n;
     const repeat=document.createElement('button');
     repeat.textContent='▷ 再听一次';repeat.onclick=()=>beasts.narrate(item,line);
     $('.loot').append(repeat);
     const thunder=new Audio(rewardAudio('thunder.mp3'));
     if(strike){thunder.preload='auto';thunder.load()}
     else beasts.narrate(item,line);
     const button=$('#collect'),loot=$('.loot'),bolt=$('svg'),hp=$('.hp');
     let hits=taken&&!rare?n:0;
     function update(){
       if(!button.isConnected||!button.closest('dialog').open)return;
       if(hp){
         $('progress').value=1500-hits*100;
         hp.textContent=(hits?'天罚 × '+hits+'　':'')+(1500-hits*100)+' / 1500 HP';
       }
       button.hidden=loot.hidden=hits<strike;
       if(hits<strike)setTimeout(()=>{
         if(!bolt.isConnected||!button.closest('dialog').open)return;
         bolt.removeAttribute('hidden');
         if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
           bolt.animate([{opacity:1},{opacity:0}],{duration:360,fill:'forwards'});
           $('.strike img').animate([{translate:'-6px'},{translate:'6px'},{translate:'0'}],260);
         }else bolt.setAttribute('hidden','');
         if(state().thunder!==false){thunder.volume=.9;thunder.currentTime=0;thunder.play().catch(()=>{})}
         hits++;update();
         if(hits===strike)setTimeout(()=>{if(button.isConnected&&button.closest('dialog').open)beasts.narrate(item,line)},420);
       },hits?540:180);
     }
     update();
   }
   if(!beasts.owns(daily))return crack();
   if(claimed(book,d)&&special.hatched)return award(true);
   if(claimed(book,d)&&weekly(d))return week();
   award(false);
 }
 return {open,pending,weekly};
}
