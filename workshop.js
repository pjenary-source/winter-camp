import {icon} from './media.js';
import {gradePinyin} from './pinyin.js';
// Free play has no callback. Assigned rounds report success only after the specified action.
const $=s=>document.querySelector(s);
const sets=[
 ['阅读侦探','book'],['物资实验','math'],['拆句积木','english'],['拼音挑战','lantern'],['方位指令','bot']
];
export const kitName=index=>sets[index][0];
export function workshops(bot){
 const dialog=$('#popup');
 let stop=()=>{};
 dialog.addEventListener('close',()=>stop());
 function launch(index,day,pass){
   stop();stop=()=>{};
   dialog.innerHTML=`<div class="row"><h2><img src="${icon(sets[index][1])}" alt="">${sets[index][0]}</h2><button id="dismiss" aria-label="关闭">×</button></div><div id="bench"></div><p role="status" id="feedback">试一试，练习不影响打卡。</p>`;
   $('#dismiss').onclick=()=>dialog.close();
   dialog.showModal();
   const bench=$('#bench'),hint=$('#feedback');
   const finish=pass?()=>{
     pass();
     const next=document.createElement('button');
     next.className='primary';next.id='lab-next';next.textContent='✓ 实验完成，继续学习';
     next.onclick=()=>dialog.close();dialog.append(next);
     next.scrollIntoView({block:'nearest'});
   }:null;
   if(pass)dialog.querySelector('h2').append(' · 任务');
   if(index===0)proof(bench,hint,finish);
   if(index===1)supplies(bench,hint,finish);
   if(index===2)bricks(bench,hint,day,false,finish);
   if(index===3)spell(bench,hint,finish);
   if(index===4){
     let disposed=false,clean;
     stop=()=>{disposed=true;clean?.()};
     bench.textContent='正在布置雪团的房间…';
     import('./room.js').then(m=>{if(!disposed)clean=m.room(bench,hint,bot(),finish)}).catch(()=>{
       if(disposed)return;
       bench.innerHTML='<h3>Put the robot between the boxes.</h3><div class="choices"><button>箱子后面</button><button>两箱之间</button><button>箱子上面</button></div>';
       bench.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
         hint.textContent=i===1?'between 表示在两者之间。':'想想 between A and B 表示什么位置。';
         if(i===1){bench.querySelectorAll('button').forEach(el=>el.disabled=true);finish?.()}
       });
     });
   }
 }
 return {launch,bar:()=>'<div class="lab-bar">'+sets.map(([title,img],i)=>`<button data-kit="${i}"><img src="${icon(img)}" alt="">${title}</button>`).join('')+'</div>'};
}
function proof(box,hint,finish){
 const clues=['① 出发前，老周蹲在路口，把一根根竹竿扎进雪里。','② 我笑他白费力气，脚下的石阶分明清清楚楚。','③ “明天还有人来。”他把最后一根竹竿上的红布条又系紧了些。','④ 夜里，风把窗框摇得直响。','⑤ 清早推开门，昨日那条路竟不见了，只有一串红点浮在白茫茫的山坡上。','⑥ 我找出自己的红围巾，剪成了几条。'];
 const questions=[
  ['哪句话说明“我”起初只考虑了眼前的情况？',[1],'找出“我”当时的评价和判断的依据。','“分明”写出当时的笃定，正好衬托后来的变化。'],
  ['“红点”是什么？找出前面埋下线索的句子。',[2],'回头看，前文哪件东西的颜色和位置都对得上？','红布条和山坡上的红点前后呼应。'],
  ['有人说“我”最后理解了老周。选两处证据，分别说明发生了什么、我又做了什么。',[4,5],'要把环境变化和“我”的新行动连起来。','路被雪盖住，红点仍在指路。“我”剪围巾，暗示也想给后来的人做路标。']
 ];
 const selected=new Set();
 let i=0;
 box.innerHTML='<h3></h3><div class="story">'+clues.map(c=>'<button>'+c+'</button>').join('')+'</div>';
 const title=box.querySelector('h3');
 title.textContent='点出证据 · '+questions[0][0];
 box.querySelectorAll('button').forEach((b,j)=>b.onclick=()=>{
   const [,keys,tip,reason]=questions[i];
   if(!keys.includes(j)){hint.textContent=tip;return}
   selected.add(j);b.className='found';
   if(selected.size<keys.length){hint.textContent='找到一处了。再补一处证据。'+tip;return}
   selected.clear();hint.textContent='✓ '+reason;
   i++;
   if(i===questions.length){title.textContent='线索收集完成！如果删掉最后一句，会少读出什么？';box.querySelectorAll('button').forEach(el=>el.disabled=true);finish?.()}
   else title.textContent='点出证据 · '+questions[i][0];
 });
}
function supplies(box,hint,finish){
 if(finish){
   let stage=0;
   const draw=()=>{
     box.innerHTML='<h3>12 箱物资，已送出灰色的 4 箱。</h3><p>点选要平均分的所有箱子，然后分成两份。</p><div class="supply">'+
       Array.from({length:12},(_,i)=>'<button aria-label="第'+(i+1)+'箱" aria-pressed="false" class="crate-pick"><img alt="" class="'+(i<4?'lost':'')+'" src="'+icon('pack')+'"></button>').join('')+
       '</div><div class="row"><button id="choose-rest">选余下的箱子</button><button id="choose-all">全选</button><button id="halve" class="primary">平均分</button></div>';
     const boxes=[...box.querySelectorAll('.crate-pick')];
     const pick=(b,value)=>b.setAttribute('aria-pressed',String(value));
     boxes.forEach(b=>b.onclick=()=>pick(b,b.getAttribute('aria-pressed')!=='true'));
     $('#choose-rest').onclick=()=>boxes.forEach((b,i)=>pick(b,i>=4));
     $('#choose-all').onclick=()=>boxes.forEach(b=>pick(b,true));
     const prompt=stage?'若要送原有的一半，这次应该分哪些箱子？':'再送余下的一半，哪些箱子参与平分？';
     hint.textContent=prompt;
     $('#halve').onclick=()=>{
       if(!boxes.every((b,i)=>(b.getAttribute('aria-pressed')==='true')===(stage===1||i>=4))){
         hint.textContent=prompt+(stage?'把时间拨回发车前。':'灰色箱子已送走了。');return;
       }
       const share=stage?6:4;
       boxes.forEach((b,i)=>{b.disabled=true;if(i>=4&&i<4+share)b.firstChild.className='sent'});
       box.querySelector('.row').hidden=true;
       hint.textContent=stage?'按原有 12 箱算，送 6 箱，仓库还剩 2 箱。两次相差 2 箱，因为平分的总数变了。':'余下 8 箱，金框里的 4 箱就是其中一半。仓库还剩 4 箱。';
       if(stage)return finish();
       const next=document.createElement('button');next.id='compare-half';next.textContent='改一个条件，再分一次';
       next.onclick=()=>{stage++;draw()};box.append(next);
     };
   };
   draw();return;
 }
 let delivered=4,total=false;
 function draw(){
   const part=(total?12:12-delivered)/2;
   box.innerHTML=`<h3>12 箱物资，先送出 ${delivered} 箱</h3><div class="row"><button id="less" ${delivered===0?'disabled':''}>少送 2 箱</button><button id="more" ${delivered===6?'disabled':''}>多送 2 箱</button></div>
   <p>再给山顶救援队送哪一半？</p><div class="row"><button id="all" aria-pressed="${total}">原来的一半</button><button id="rest" aria-pressed="${!total}">余下的一半</button></div>
   <div class="supply">${Array.from({length:12},(_,i)=>`<img alt="${i<delivered?'已送出':i<delivered+part?'救援队':'仓库'}" src="${icon('pack')}" class="${i<delivered?'lost':i<delivered+part?'sent':''}">`).join('')}</div>`;
   hint.textContent='灰色已送出。金框内送往山顶，'+(total?'12':'(12 − '+delivered+')')+' ÷ 2 = '+part+' 箱。仓库还剩 '+(12-delivered-part)+' 箱。';
   $('#more').onclick=()=>{delivered+=2;draw()};$('#less').onclick=()=>{delivered-=2;draw()};
   $('#all').onclick=()=>{total=true;draw()};$('#rest').onclick=()=>{total=false;draw()};
 }
 draw();
}
// Change one noun at a time. Keep the other noun fixed so children can test their prediction.
function numberLab(box,hint,day){
 const sets=[
  {head:['girl','girls'],other:['bag','bags'],prefix:'',link:'with',verbs:['carries','carry'],tail:'a map.',who:'谁拿着地图？',relation:'包是女孩带着的东西。',role:'带着包的是谁',label:['女孩','背包']},
  {head:['basket','baskets'],other:['apple','apples'],prefix:'',link:'of',verbs:['is','are'],tail:'on the table.',who:'什么放在桌上？',relation:'苹果装在篮子里。',role:'装着苹果的是什么',label:['篮子','每篮的苹果'],amounts:[3,6]},
  {head:['robot','robots'],other:['tree','trees'],prefix:'In the park, ',link:'near',verbs:['takes','take'],tail:'a photo.',who:'谁在拍照？',relation:'树用来说明位置。',role:'靠近树的是谁',label:['机器人','树']}
 ];
 let index=day===17?1:day===27?2:0;
 let head=0,other=1,last='';
 function draw(){
   const s=sets[index],a=s.head[head],b=s.other[s.amounts?1:other];
   const first=(s.prefix?['one','two']:['One','Two'])[head]+' '+a;
   const tail=s.link+' '+(s.amounts?['three','six']:['one','two'])[other]+' '+b;
   const choices=(values,attr)=>{
     const buttons=values.map((word,k)=>'<button data-'+attr+'="'+k+'">'+word+'</button>');
     return (Math.random()<.5?buttons:buttons.reverse()).join('');
   };
   const switchText=i=>{
     const values=i&&s.amounts?s.amounts:[1,2],current=i?other:head;
     return values[current]+' → '+values[1-current];
   };
   box.innerHTML=`<h3>换个数量，动词跟着变吗？</h3>
    <div class="lab-line">${s.prefix}<span>${first}</span> <span>${tail}</span> <strong>___</strong> ${s.tail}</div>
    <div id="relation"><b>${tail} 在说明哪个词？</b><div class="blocks">${choices([b,a],'noun')}</div></div>
    <div id="verb" hidden><b>${s.who} 选动词。</b><div class="blocks">${choices(s.verbs,'verb')}</div></div>
    <div id="switches" hidden><b>只改一个数量，再猜一次</b><div class="controls">${s.label.map((label,i)=>`<button data-change="${i}">${label}　${switchText(i)}</button>`).join('')}</div></div>
    <div class="controls"><button id="nextPair">换个场景</button><button id="build">拼句子</button></div>`;
   hint.textContent=last?'刚才的主干是 '+last+' 这一次变了什么？':'先找这一组词在补充说明谁，等会儿可以自己改数量。';
   const line=box.querySelector('.lab-line');
   const nouns=box.querySelectorAll('[data-noun]');
   nouns.forEach(btn=>btn.onclick=()=>{
     if(btn.textContent!==a){hint.textContent=s.relation+'想一想，'+s.role+'？';return}
     $('#relation').hidden=true;$('#verb').hidden=false;
     hint.textContent=tail+' → '+a+'。暂时拿走这组词，主语还剩 '+first+'。';
     line.firstElementChild.className='subject-head';
     line.children[1].className='faded';
   });
   box.querySelectorAll('[data-verb]').forEach(btn=>btn.onclick=()=>{
     if(+btn.dataset.verb!==head){hint.textContent='读一读 '+first+'。换成 '+(head?'they':index===0?'she':'it')+' 再试试。';return}
     $('#verb').hidden=true;$('#switches').hidden=false;
     line.querySelector('strong').textContent=s.verbs[head];line.children[1].className='';
     const short=(head?'Two ':'One ')+a+' '+s.verbs[head]+' '+s.tail;
     hint.textContent=(last?'上次 '+last+'　':'')+'这次 '+short+' '+(last===short?'只改了补充信息，动词没变。':'动词跟着 '+a+' 变。');
     last=short;
   });
   box.querySelectorAll('[data-change]').forEach(btn=>btn.onclick=()=>{if(+btn.dataset.change)other=1-other;else head=1-head;draw()});
   $('#nextPair').onclick=()=>{index=(index+1)%sets.length;last='';head=0;other=1;draw()};
   $('#build').onclick=()=>bricks(box,hint,day,true);
 }
 draw();
}
function bricks(box,hint,day,build=false,finish){
 if(!build&&[7,17,27].includes(day))return numberLab(box,hint,day);
 const examples=[
 ['The young pilot|checks|the red light|carefully','The pilot checks the light.','young 形容飞行员，red 形容灯，carefully 说明检查的方式。'],
 ['My little sister|feeds|a white rabbit|every morning','My sister feeds a rabbit.','little 说明妹妹，white 形容兔子，every morning 交代时间。'],
 ['The brown bear|catches|a small fish|quickly','The bear catches a fish.','brown 形容熊，small 形容鱼，quickly 说明抓鱼的速度。'],
 ['Each of the runners|wears|a warm hat|in winter','Each wears a hat.','of the runners 说明哪群人。Each 表示每一个，所以用 wears。warm 形容帽子，in winter 说明时间。',['Each','runners'],0],
 ['The runners|each|wear|a warm hat|in winter','The runners wear a hat.','去掉 each，主语仍是复数 The runners，所以用 wear。这里 each 只补充说明每个人都有一顶。',['each','runners'],1]
 ];
 if(finish)examples[0]=['The captain of two teams|holds|a silver cup|above her head','The captain holds a cup.','of two teams 补充说明 captain。拿奖杯的是一个人，所以用 holds。above her head 表示位置。',['captain','teams'],0];
 let n=0;
 function draw(){
  const [sentence,short,why]=examples[n],units=sentence.split('|');
  let k=0;
  const labels=['谁','做什么','动作对象','补充信息'];
  const prompts=['先找做动作的人或动物。','现在找动作。','这个动作落在谁或什么上？','最后放上补充信息。'];
  if(units.length===5){labels.splice(1,0,'每个都');prompts.splice(1,0,'哪个词强调每个人都这样做？')}
  const order=units.map((_,i)=>i);
  for(let i=order.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]];
  }
  box.innerHTML=`<h3>依次点积木，搭出一句话</h3><div class="brickrow">${labels.map(t=>'<span>'+t+'</span>').join('')}</div><div class="blocks">${order.map(j=>`<button data-block="${j}">${units[j]}</button>`).join('')}</div><div id="decide" hidden></div><button id="short" hidden>只看主干</button> <button id="another">换一句</button>`;
  const activity=document.createElement('button');
  if(finish){$('#another').hidden=true;activity.hidden=true}
  activity.textContent='换数量实验';activity.onclick=()=>numberLab(box,hint,day);box.append(activity);
  hint.textContent=prompts[0];
  box.querySelectorAll('[data-block]').forEach(b=>b.onclick=()=>{
   if(+b.dataset.block!==k){hint.textContent='再试一次。'+prompts[k];return}
   box.querySelectorAll('.brickrow span')[k].textContent=b.textContent;b.disabled=true;k++;
   hint.textContent=prompts[k]||why;
   if(k!==units.length)return;
   const [words,key]=examples[n].slice(3);
   if(!words){$('#short').hidden=false;return}
   const decide=$('#decide');
   hint.textContent='试试去掉一句话里可有可无的部分。';
   decide.hidden=false;
   decide.innerHTML='<b>'+(finish?'哪个词决定用 holds 而不用 hold？':'哪个词决定用 wear 还是 wears？')+'</b><div class="choices">'+words.map(w=>'<button>'+w+'</button>').join('')+'</div>';
   decide.querySelectorAll('button').forEach((btn,i)=>btn.onclick=()=>{
    if(i!==key){
      btn.className='no';
      hint.textContent=finish?'试着遮住 of two teams，看看谁拿着奖杯。':n===3?'runners 跟在 of 后面。盖住 of the runners，还剩哪个词？':'试读 The runners wear a hat. 去掉 each 后，谁戴帽子？';
      return;
    }
    btn.className='yes';decide.querySelectorAll('button').forEach(el=>el.disabled=true);
    hint.textContent=why;$('#short').hidden=false;if(finish)$('#short').textContent='提取主干，完成实验';
   });
  });
  $('#short').onclick=()=>{hint.textContent=short+'　'+why;box.querySelector('.brickrow').textContent=short;$('#short').hidden=true;finish?.()};
  $('#another').onclick=()=>{n=(n+1)%examples.length;draw()};
 }
 draw();
}
function spell(box,hint,finish){
 const words=[
  ['勤奋','qín fèn','两个字都收在 n，留意“勤”的韵母是 in。'],
  ['清晨','qīng chén','前一个字收在 ng，后一个字收在 n。'],
  ['倾听','qīng tīng','两个音节的韵母都是 ing。'],
  ['临近','lín jìn','临和近都用舌尖收音。'],
  ['绿荫','lǜ yīn','绿的韵母是 ü，荫在这里读 yīn。'],
  ['缝补','féng bǔ','缝衣服的“缝”，收在 ng。']
 ];
 if(finish)words.push(['山林静谧','shān lín jìng mì','山、林收在 n，静收在 ng。静谧是安静的意思。']);
 let n=finish?words.length-1:Math.floor(Math.random()*words.length);
 function draw(){
   const [word,syllables,lesson]=words[n];
   box.innerHTML=`<h3>看字写拼音 · 可以不标调</h3>
    <div class="word-tiles">${[...word].map(c=>'<span>'+c+'</span>').join('')}</div>
    <form class="write-answer"><div><input aria-label="拼音" spellcheck="false" autocapitalize="off" autocomplete="off" maxlength="35" placeholder="按顺序写拼音"><button class="primary">确认</button></div></form>
    <button id="continueLab" hidden>下一词</button>`;
   hint.textContent='先在心里读一遍，再写下拼音。ü 可以用 v 代替。';
   let attempts=0;
   const input=box.querySelector('input');
   box.querySelector('form').onsubmit=e=>{
     e.preventDefault();if(!input.value.trim()||input.disabled)return;
     const r=gradePinyin({word,pinyin:syllables.split(' '),lesson},input.value);attempts++;
     hint.textContent=r.feedback+(!r.ok&&attempts>1?'　示范读音 '+syllables+'。'+lesson:'');
     box.querySelectorAll('.word-tiles span').forEach((el,i)=>el.className=r.ok?'right':r.wrong.includes(i)?'retry':'');
     if(r.ok){input.disabled=true;box.querySelector('form button').hidden=true;if(finish)finish();else{$('#continueLab').hidden=false;$('#continueLab').focus()}}
     else input.select();
   };
   $('#continueLab').onclick=()=>{n=(n+1)%words.length;draw()};
 }
 draw();
}