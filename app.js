import {optionsFor,covered,plan,guideHTML} from './mixed.js?v=winter-five-1';
import {worlds} from './landscape.js';
import {taskKey as id,stepsFor,taskFor,editions,evaluate,firstRight,typed} from './attempts.js?v=winter-five-1';
import {workshops,kitName} from './workshop.js';
import {subjects,names,phases} from './course.js';
import {focus,previousFocus,lessonId} from './focus.js';
import {expedition} from './game.js?v=family-settings-3';
import {assess} from './grading.js?v=family-settings-3';
import {holidayMinutes, rewardRecord, beginReward, recordMiss, finishReward, rewardDate, subjectMedal, rewardBreakdown, dateBreakdown, dateReward} from './rewards.js';
import {bonusQuestions} from './reward-practice.js?v=winter-five-1';
import {briefings,briefingFor,transferQuestion} from './transfer.js?v=winter-five-1';
import {loadState,saveState,todayStr,configured,restoreAccount} from './web.js?v=family-settings-3';
const book=loadState().winterCamp2026 ??= {};
const $=s=>document.querySelector(s);
const root=$('#root');
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const days=Array.from({length:28},(_,i)=>i);
const completed=(d,s)=>editions(d,s).some(version=>book[id(d,s,version)]?.done)||(focus[d].subject===s&&(book[lessonId(d)]?.done||book['focus-'+d]?.done));
const count=d=>subjects.filter((_,s)=>completed(d,s)).length;
// Always resume at the first gap, even in old saves with later check-ins.
const now=()=>days.find(d=>count(d)<3)??27;
const unlocked=d=>Number.isInteger(d)&&d>=0&&d<=now();
const lock=d=>unlocked(d)?'':'disabled title="先完成第 '+(now()+1)+' 天的语数英打卡"';
let day=now(), cleanup=()=>{};
const active=new Set();
const game=expedition({book,save:saveState,completed,count,now,unlocked,lock,choose:d=>visit(d,home),enter:s=>openTask(s),detail:overview,log:journal});
function visit(d,render){
 if(!unlocked(d)){game.showLock();return}
 day=d;render();
}
function home(){screen('',false);game.map(day)}
$('#explore').onclick=home;
const lab=workshops(game.bot);
// Day and subject share an assignment across the quiz, mini-lesson and saved editions.
const labKey=(d,s)=>'lab-'+d+'-'+s;
const labPlan=[
 {d:0,s:2,kit:2,always:true},
 {d:1,s:1,kit:1,when:()=>true},
 {d:5,s:0,kit:0,when:q=>q===subjects[0][5].steps[2]},
 {d:7,s:0,kit:3,when:q=>!!q.pinyin},
 {d:14,s:2,kit:4,when:q=>q===subjects[2][14].steps[0]}
];
function assigned(d,s){
 if(completed(d,s))return;
 const plan=labPlan.find(p=>p.d===d&&p.s===s);
 if(!plan)return;
 const record=book[labKey(d,s)];
 if(!record?.passed&&(plan.always||record?.due))return plan;
}
function runLab(plan,resume){
 const key=labKey(plan.d,plan.s);
 const record=book[key]??={kit:plan.kit,due:true};
 saveState();
 lab.launch(plan.kit,plan.d,()=>{
   record.passed=todayStr();saveState();resume();
 });
}
function labGate(s,resume){
 const plan=assigned(day,s);
 if(!plan)return false;
 panel(names[s]+' · 今日实验','<h1>'+kitName(plan.kit)+'</h1><p>完成这一轮实验，再继续本科学习。实验和练习合计一颗星。</p><button class="primary" id="required-lab">继续实验</button>');
 $('#required-lab').onclick=()=>runLab(plan,resume);
 $('#required-lab').click();
 return true;
}
function screen(html,quiet=true){
 cleanup(); cleanup=()=>{};if(quiet)game.quiet(day);root.innerHTML=html;scrollTo(0,0);
}
const art=(name,cls='')=>`<img class="${cls}" alt="" src="./${name}.png" draggable="false">`;
const icons=['book','math','english'];
function schedule(d,s,t,v){
 if(v?.mixPlan)return v.mixPlan;
 const recent=[],settled=new Set();
 // The most recent independent success retires this review until the next miss.
 for(const [idx,item] of Object.entries((d>0?book[id(d-1,s)]?.mix:null)||{})){
   if(item.passed&&!item.missed)settled.add(+idx);
 }
 for(let k=d-2;k>=Math.max(0,d-7);k--){
   const prior=book[id(k,s)];
   for(const [idx,item] of Object.entries(prior?.mix||{})){
     if(!settled.has(+idx)&&item.missed)recent.push(+idx);
     if(item.passed)settled.add(+idx);
   }
   if(prior?.attempts){
     const old=subjects[s][k];
     const missed=old.steps?.filter((q,i)=>prior.attempts[i]?.length&&!firstRight(prior,q,i))||[];
     if(missed.length){
       const skill=s===0?(missed.some(q=>q.pinyin)?0:old.topic==='词义与语境'?1:3)
         :s===1?['分数与整体','比与分配','图形关系','方程与验算'].indexOf(old.topic)
         :old.topic==='介词与搭配'?3:old.topic==='句子结构'?2:0;
       if(!settled.has(skill))recent.push(skill);
     }
   }
 }
 return plan(d,s,t,recent);
}
function previewMix(d,s,t,v){
 const bank=optionsFor(d,s);
 return schedule(d,s,t,v).map(i=>bank[i].skill).join(' · ');
}
const taskActions={
 start:['开始挑战','<path fill="currentColor" stroke-width="2" d="M6 4L20 12 6 20Z"/>'],
 resume:['继续挑战','<path d="m4 6 6 6-6 6m10-12 6 6-6 6"/>'],
 review:['回顾挑战','<circle cx="12" cy="12" r="10" fill="#09815f" stroke="none"/><path stroke="white" stroke-width="2.6" d="m7 12 3.4 3.4L17 9"/>'],
 lab:['先做实验','<path stroke-width="2.4" d="M8 3h8m-6 0v7L4 19q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8"/>'],
 correct:['继续订正','<path stroke-width="2.6" d="M4 5v6h6M4 11a8 8 0 1 1 1 6"/>'],
 grading:['正在点评…','<circle cx="12" cy="12" r="9" stroke-width="2.4"/><path stroke-width="2.4" d="M12 7v5l3 2"/>'],
 pending:['继续点评','<path stroke-width="2.4" d="M4 4h16v13H9l-5 4ZM8 9h8m-8 4h4"/>']
};
function taskButton(s,v,due,done){
 let state='start';
 if(due)state='lab';
 else if(requiredRoute(day,s))state='correct';
 else if(active.has(v))state='grading';
 else if(v.pending)state='pending';
 else if(done)state='review';
 else if(v.draft||v.attempts||v.time||v.writing||v.mix)state='resume';
 const [label,icon]=taskActions[state];
 return `<button data-task="${s}" data-state="${state}"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">${icon}</svg>${label}</button>`;
}
function overview(){
 const week=Math.floor(day/7), total=days.filter(d=>count(d)===3).length;
 screen(`<div class="camp">
 <section class="hero">
 <button id="chapters">第 ${week+1} 章　${worlds[week]} ﹀</button>
 <h1>${total===28?'雪岭之旅，圆满收官！':'第 '+(day+1)+' 天的探险任务'}</h1>
 <div class="row"><h2>${count(day)===3?'三科已打卡':count(day)+' / 3 科'}${game.stars(day)}</h2>
 <b>已点亮 ${total} / 28 天</b></div></section>
 <div class="week" hidden>${phases.map((phase,i)=>`<button class="${i===week?'on':''}" data-day="${i*7}" ${lock(i*7)}>${worlds[i]} · ${phase}</button>`).join('')}</div>
 <div class="days">${days.slice(week*7,week*7+7).map(d=>`<button class="${count(d)===3?'done ':''}${d===day?'on':''}" data-day="${d}" ${lock(d)} aria-label="第${d+1}天，${unlocked(d)?'已完成'+count(d)+'科':'未解锁'}">${d%7===6?art('chest'):d+1}</button>`).join('')}</div>
 <div class="tasks">${subjects.map((course,s)=>{
 const t=course[day],v=book[id(day,s)]||{},done=completed(day,s);
 const lesson=focus[day], guided=book[lessonId(day)]||{};
 const type=t.film?'3D 影片':!t.steps?'口述解答':t.steps[0].pinyin?'独立注音':t.steps[0].audio?'听力挑战':t.steps.some(q=>q.fill)?'独立填空':'互动挑战';
 const due=assigned(day,s);
 const extra=lesson.subject===s?`<button class="alternate" data-focus>${art('lantern')}${guided.done?'回顾':guided.answers?'继续':'小课'} · ${lesson.title}</button>`:'';
 return `<section class="task t${s}">
  <div class="badge-scene">${art(icons[s],'subject-art')}<span class="tag">${names[s]}</span>${art('star',done?'earned':'unlit')}</div>
  <div class="mission-copy"><h2>${t.title}</h2><small>${due?'先做实验 · ':''}共 5 题 · ${type} ${covered(t)} 题</small>
    <div class="mix-list">${previewMix(day,s,t,v)}</div></div>
  ${taskButton(s,v,due,done)}${extra}</section>`;
 }).join('')}</div>
 <div class="plan-note">每天每科 5 题 · 综合口述算 1 题 · 补题另计</div>
 ${guideHTML()}
 ${rewardCard()}
 <div class="camp-tools"><h3>探险实验室 · ${names.some((_,s)=>assigned(day,s))?'其余选练':'自由选练'}</h3>${lab.bar()}</div>
 <footer><span>${count(day)<3?'还差'+names.filter((_,s)=>!completed(day,s)).join('、')+(day===27?'，完成即可结营':'，打卡后解锁第 '+(day+2)+' 天'):day===27?'全部关卡已完成':'第 '+(day+2)+' 天已解锁'}</span>
 ${day%7===6?'<button id="prize">宝箱挑战</button>':''}
 ${day+1<now()?'<button id="today">回到当前关</button>':''}
 ${day<27?`<button id="tomorrow" ${lock(day+1)}>下一天 ›</button>`:''}</footer></div>`);
 $('#chapters').onclick=()=>{const menu=$('.week');menu.hidden=!menu.hidden};
 root.querySelectorAll('[data-kit]').forEach(b=>{
   const kit=+b.dataset.kit,plan=labPlan.find(p=>p.d===day&&p.kit===kit&&assigned(day,p.s));
   if(plan){b.classList.add('required-kit');b.insertAdjacentHTML('beforeend','<strong>必做</strong>')}
   b.onclick=()=>plan?openTask(plan.s):lab.launch(kit,day);
 });
 root.querySelectorAll('[data-day]').forEach(b=>b.onclick=()=>visit(+b.dataset.day,overview));
 root.querySelectorAll('[data-task]').forEach(b=>b.onclick=()=>openTask(+b.dataset.task));
 $('[data-focus]').onclick=()=>openFocus();
 root.querySelectorAll('[data-bonus]').forEach(b=>b.onclick=()=>openBonus(b.dataset.bonus));
 if(root.querySelector('#today'))$('#today').onclick=()=>visit(now(),overview);
 if($('#prize'))$('#prize').onclick=()=>game.treasure(week);
 if($('#tomorrow'))$('#tomorrow').onclick=()=>visit(day+1,overview);
}
function meter(index,total){
 return `<div class="checkpoint"><div>${Array.from({length:total},(_,i)=>`<i class="${i<index?'passed':i===index?'current':''}"></i>`).join('')}</div><b>${index+1} / ${total}</b></div>`;
}
function panel(label,body){
 const s=names.findIndex(n=>label.startsWith(n));
 const tag=s===-1?'探险档案':names[s]+' · 第 '+(day+1)+' 天';
 const topic=s===-1?label:label.split('·').at(-1).trim();
 screen(`<section class="panel t${s}"><div class="ribbon">${art(icons[s]||'book')}<div><small>${tag}</small><b>${topic}</b></div></div>
 <article class="paper">${body}</article>
 <aside class="guide">${art(game.bot())}</aside></section>`);
 $('#back').onclick=overview;
}
function openTask(s,version){
 const route=requiredRoute(day,s);
 if(route?.startsWith('focus-'))return openFocus(false,route===lessonId(day)?focus[day]:previousFocus[day]);
 if(route)version=editions(day,s).find(edition=>id(day,s,edition)===route)??version;
 if(labGate(s,()=>openTask(s,version)))return;
 const key=id(day,s,version),task=taskFor(day,s,version),state=book[key]??={};
 const label=names[s]+'　/　第 '+(day+1)+' 天　·　'+task.topic;
 if(!completed(day,s)&&!state.mixPlan){state.mixPlan=schedule(day,s,task,state);saveState()}
 if(task.steps){
   const step=state.done?0:state.step||0;
   if(step>=task.steps.length)return finishQuiz(task,state,label,s,key);
   return quiz(task,state,label,step,key);
 }
 mixedRound(task,state,s,key,()=>{
   const explain=()=>response(task,state,label,key);
   if(task.film&&!state.watched)return movie(state,label,explain);
   explain();
 });
}
// Show only the extra teaching that the first attempt calls for.
function coach(q,choice){
 if(q.hint)return q.hint;
 const answer=q.choices[choice];
 if(answer==='winned')return '你想到用过去式了。可是 win 不走直接加 ed 这条路。把 win 和 won 读成一对，闭眼回想中间换了哪个字母。';
 if(answer==='visitted')return '你想到了双写。拍两下，第一下重、第二下轻，读 VIS-it。末尾那拍很轻，保留一个 t，加 ed 就好。';
 if(answer==='planing')return '把 plan 拆开看看。只有一个重读音节，短元音 a 后只有 n，先再写一个 n，才接 ing。';
 if(answer==='shēn qì')return '声调选对了！再试一次收尾。“身”把舌尖抵上去，“生”把舌根抬起来。哪一个词末尾有 g？';
 if(answer==='shéng qì')return '后鼻音选对了。把手指平着划过去读第一声，再向上划读第二声，听听录音里是哪一种。';
 return q.lesson;
}
function startReward(d){
 return beginReward(book,d,s=>completed(d,s));
}
function requiredRoute(d,s){
 return !completed(d,s)?rewardRecord(book,d)?.requiredRoute?.[s]:undefined;
}
function mark(v,d,s,firstPerfect=false){
 const date=todayStr();
 if(!completed(d,s))finishReward(startReward(d),s,firstPerfect,date);
 v.done ||= date;saveState();
}
function celebrate(){
 const badge=document.createElement('div');badge.className='won-star';
 badge.innerHTML=art('star')+(count(day)<3?'本次打卡 +1 星':'三科完成 · 今日奖励 '+dateReward(book,todayStr())+' 分钟'+(day===27?' · 恭喜结营！':' · 解锁第 '+(day+2)+' 天'));
 badge.setAttribute('role','status');root.append(badge);
 setTimeout(()=>badge.remove(),1850);
}
function splitExperiment({unit,total,used,n},v) {
 const bar=$('#strip');
 const render=all=>{
   const share=(all?total:total-used)/n;
   bar.innerHTML=`<b>把哪一段平均分成 ${n} 份？</b>
    <div class="row"><button aria-pressed="${!all}">余下的</button><button aria-pressed="${all}">原有的</button></div>
    <div class="bar"><span style="width:${all?0:used/total*100}%"></span>${Array.from({length:n},()=>'<i>'+share+'</i>').join('')}</div>
    <small>${all?'全长都参与平分':'灰色已用掉，只有余下部分参与平分'}。橙色一份是 ${share} ${unit}。</small>`;
   bar.querySelectorAll('button').forEach((b,j)=>b.onclick=()=>{
     v.model=true;saveState();render(j===1);
   });
 };
 render(false);
}
function answerField(q,value=''){
 return `<form class="write-answer" autocomplete="off">
 ${q.pinyin?`<div class="word-tiles">${[...q.word].map(char=>'<span>'+esc(char)+'</span>').join('')}</div>`:''}
 <label for="answer">${q.pinyin?'给上面的词注音 · 声调可省略':'写下你的答案'}</label>
 <div><input id="answer" lang="en" autocorrect="off" autocomplete="off" spellcheck="false" autocapitalize="off" maxlength="120" placeholder="${q.pinyin?'输入拼音，音节可用空格分开':'在这里输入'}" value="${esc(value)}">
 <button class="primary" id="check">确认答案</button></div></form>`;
}
function quiz(task,v,label,i,route){
 const d=day;
 const s=names.findIndex(n=>label.startsWith(n));
 const steps=stepsFor(task,v),q=steps[i];
 const extra=i>=task.steps.length;
 panel(label,`<div class="row"><h1>${extra?'补题 · 换个情境':task.title}</h1>${extra?'':meter(i,5)}</div>
 ${q.audio?'<button id="listen">▶　听录音</button><small id="hear">　听完再选，可以重听。</small>':''}
 ${q.circles?'<div class="rings">'+('<i></i>'.repeat(q.circles))+'</div>':''}
 <h2>${esc(q.question)}</h2>
 ${typed(q)?answerField(q,v.writing?.[i]):`<div class="choices">${q.choices.map((value,j)=>`<button ${q.audio?'disabled':''}><b>${'ABCD'[j]}</b>${esc(value)}</button>`).join('')}</div>`}
 <div id="explain" hidden aria-live="polite"></div>
 <div id="strip" hidden></div><button class="primary" hidden id="next"></button>`);
 if(s===2)$('.paper').insertAdjacentHTML('beforeend',guideHTML());
 const options=[...root.querySelectorAll('.choices button')],input=$('#answer'),info=$('#explain');
 let solved=false;
 if(q.audio){
   const sound=new Audio('./'+q.audio+'.mp3');
   const play=$('#listen'),hear=$('#hear');
   play.onclick=()=>{sound.currentTime=0;sound.play().catch(()=>hear.textContent='　播放失败，请再点一次。')};
   sound.onended=()=>{if(!solved&&!assigned(day,s))options.forEach(el=>el.disabled=false);play.textContent='↻　再听一次';hear.textContent=''};
   cleanup=()=>{sound.onended=null;sound.pause()};
 }
 function submit(answer,b){
   if(solved||assigned(day,s))return;
   info.hidden=false;
   if(input&&!answer){info.className='help';info.textContent='先写下你的想法再确认。';input.focus();return}
   const attempts=(v.attempts??={})[i]??=[];
   const result=evaluate(q,answer);
   const primary=!extra&&!completed(d,s);
   const penalty=primary&&!attempts.length&&!result.ok;
   if(primary){
     const record=startReward(d);
     if(penalty)recordMiss(record,s,'q'+i,route);
   }
   solved=result.ok;
   attempts.push(answer);
   info.className=solved?'comment':'help';
   if(input){
     let message=result.feedback;
     if(!solved&&attempts.length>=2)message+='　读一遍示范，再自己写一次。'+(q.pinyin?q.pinyin.join(' '):q.fill[0])+'。'+q.lesson;
     info.textContent=message;
     if(!solved&&q.diagram){
       const diagram=document.createElement('div');
       diagram.innerHTML='<div class="gold-line" aria-label="从左到右为 A、P、Q、B"><b>A</b><b>P</b><b>Q</b><b>B</b></div>';
       diagram.append(q.diagram);info.append(diagram);
     }
     root.querySelectorAll('.word-tiles span').forEach((el,j)=>{
       el.className=solved?'right':result.wrong?.includes(j)?'retry':'';
     });
     if(!solved){input.focus();input.select();$('#check').textContent='再试一次'}
     else {input.disabled=true;$('#check').hidden=true;delete v.writing?.[i]}
   }else{
     b.className=solved?'yes':'no';b.disabled=true;
     info.textContent=solved?'判断正确！ '+q.lesson:'想一想，再选一次。 '+coach(q,answer);
   }
   if(solved&&task.follow&&firstRight(v,q,i)){
     info.innerHTML='<details><summary>'+(extra?'这次独立答对了':'回答正确')+' · 看理由</summary>'+esc(info.textContent)+'</details>';
   }
   if(q.strip&&!solved&&$('#strip').hidden){
     $('#strip').hidden=false;splitExperiment(q.strip,v);
   }
   if(penalty)info.append('　首次答错扣 1 分钟；看提示订正，后面有一道同类补题。');
   const plan=!solved&&!completed(day,s)&&task===subjects[s][day]&&!book[labKey(day,s)]?.passed&&labPlan.find(p=>p.d===day&&p.s===s&&p.when?.(q));
   if(plan){
     book[labKey(day,s)]={kit:plan.kit,due:true};
     const launch=$('#next');
     launch.hidden=false;launch.textContent='先做'+kitName(plan.kit)+'，再订正 →';
     if(input)$('#check').disabled=true;
     const disabled=options.map(o=>o.disabled);
     options.forEach(o=>o.disabled=true);
     launch.onclick=()=>runLab(plan,()=>{
       launch.hidden=true;
       if(input)$('#check').disabled=false;
       options.forEach((o,j)=>o.disabled=disabled[j]);
     });
   }
   if(solved){
     options.forEach(o=>o.disabled=true);
     const last=i===stepsFor(task,v).length-1;
     v.step=Math.max(v.step||0,i+1);
     const pending=last?remainingMakeups(task,v,s):[];
     const review=completed(d,s);
     const next=$('#next');next.hidden=false;
     const leaveQuiz=last||i+1===task.steps.length;
     const done=last&&review;
     next.textContent=done?'回营地':leaveQuiz?(requiredFilm(task,v,s)?'看讲解，再挑战 →':pending.length||!last?'继续补题 →':'换个知识点 →'):'下一步 →';
     next.onclick=()=>{
       if(done)return overview();
       if(leaveQuiz)return finishQuiz(task,v,label,s,route);
       quiz(task,v,label,i+1,route);
     };
     next.focus({preventScroll:true});
   }
   saveState();
   (solved||plan?$('#next'):info).scrollIntoView({block:'nearest'});
 }
 if(input){
   input.oninput=()=>{(v.writing??={})[i]=input.value;saveState()};
   input.form.onsubmit=e=>{e.preventDefault();submit(input.value.trim())};
 }else options.forEach((b,j)=>b.onclick=()=>submit(j,b));
}
function missedSteps(task,v){
 return task.steps.map((q,i)=>i).filter(i=>v.attempts?.[i]?.length&&!firstRight(v,task.steps[i],i));
}
function requiredFilm(task,v,s){
 if(completed(day,s)||task!==subjects[s][day])return;
 const name=briefingFor(day,s,task,missedSteps(task,v),v.attempts);
 if(name&&!book['briefing-'+name]?.passed)return name;
}
function remainingMakeups(task,v,s){
 if(completed(day,s))return [];
 const missed=missedSteps(task,v);
 // The existing answer-specific transfer question covers the first missed step.
 if(task.follow)missed.shift();
 return missed.filter(i=>!v.makeups?.[i]);
}
function completeQuiz(task,v,s){
 const fresh=!completed(day,s);
 mark(v,day,s,task.steps.every((q,i)=>firstRight(v,q,i)));
 if(fresh)celebrate();
}
function finishQuiz(task,v,label,s,route){
 const film=requiredFilm(task,v,s);
 if(film)return showClip(film,label,()=>finishQuiz(task,v,label,s,route));
 if(task.follow&&v.step===task.steps.length&&stepsFor(task,v).length>v.step){
   return quiz(task,v,label,v.step,route);
 }
 const pending=remainingMakeups(task,v,s);
 if(!pending.length)return mixedRound(task,v,s,route,()=>{completeQuiz(task,v,s);overview()})
 const i=pending[0],q=transferQuestion(day,s,task,i);
 practiceQuestion(label,'同类补题',q,true,ok=>{
   if(!ok)return;
   (v.makeups??={})[i]=true;
   saveState();
 },()=>completed(day,s)?overview():finishQuiz(task,v,label,s,route));
}
function showClip(name,label,resume){
 const state=book['briefing-'+name]??={},clip=briefings[name];
 if(!state.watched)return movie(state,label,resume,clip);
 return practiceQuestion(label,'看完了，换你判断',clip.check,true,ok=>{
   if(ok){state.passed=todayStr();saveState()}
 },resume);
}
function mixedRound(t,v,s,route,finish){
 const d=day;
 if(completed(d,s))return finish();
 const order=v.mixPlan??=schedule(d,s,t,v),bank=optionsFor(d,s);
 const mix=v.mix??={};
 const index=order.findIndex(i=>!mix[i]?.passed);
 if(index===-1)return finish();
 const i=order[index],entry=mix[i]??={},unit=bank[i],retry=!!entry.corrected;
 const resume=()=>mixedRound(t,v,s,route,finish);
 const q=retry?unit.again:unit.q;
 const label=names[s]+' · '+unit.skill;
 const number=(t.steps?.length||0)+index+1;
 const film=entry.film;
 if(retry&&film&&!book['briefing-'+film]?.passed)return showClip(film,label,resume);
 const title=retry?'换个情境 · 同类补题':'交叉练习 · '+number+' / 5';
 practiceQuestion(label,title,q,true,(ok,answer)=>{
   const attempts=retry?(entry.retry??=[]):(entry.answers??=[]);
   if(!retry&&!attempts.length&&!ok){
     recordMiss(startReward(d),s,'mix'+i,route);entry.missed=true;
     if(q.pinyin&&evaluate(q,answer).nasalMix)entry.film='studio';
     if(s===2&&i===2&&answer.toLowerCase()===q.opposite)entry.film='lamps';
     if(s===2&&i===3&&/outing|trip|tour/.test(q.question))entry.film='trip';
   }
   attempts.push(answer);
   if(ok){
     if(!retry&&entry.missed)entry.corrected=true;
     else entry.passed=todayStr();
   }
   saveState();
   if(ok&&t.steps&&order.every(k=>mix[k]?.passed))completeQuiz(t,v,s);
   return !retry&&!ok&&attempts.length===1?'　首次答错扣 1 分钟，订正后换题验证。':'';
 },()=>completed(d,s)?overview():resume());
 if(s===2&&i<2){
   $('.paper').insertAdjacentHTML('beforeend',guideHTML());
   const guide=$('.time-guide');
   if(entry.missed)guide.open=true;
 }
}
function finishOralMakeup(t,v,label,s){
 if(day===4&&s===0&&!t.checks&&!book['briefing-reading']?.passed){
  return showClip('reading',label,()=>finishOralMakeup(t,v,label,s));
 }
 practiceQuestion(label,'换个情境，巩固这个知识点',transferQuestion(day,s,t),true,ok=>{
   if(!ok)return;
   const fresh=!completed(day,s);
   mark(v,day,s);
   if(fresh)celebrate();
 },overview);
}
function practiceQuestion(label,title,q,retry,onAnswer,next){
 panel(label,`<h1>${title}</h1><h2>${esc(q.question)}</h2>
 ${typed(q)?answerField(q):`<div class="choices">${q.choices.map((choice,i)=>`<button><b>${'ABCD'[i]}</b>${esc(choice)}</button>`).join('')}</div>`}
 <div id="explain" aria-live="polite" hidden></div><button class="primary" id="next" hidden>继续 →</button>`);
 const input=$('#answer'),options=[...root.querySelectorAll('.choices button')],info=$('#explain');
 let answered=false, tries=0;
 function submit(answer,button){
   if(answered||answer==='')return;
   const {ok,feedback}=evaluate(q,answer);
   tries++;
   const note=onAnswer(ok,answer);
   answered=ok||!retry;
   if(button){button.className=ok?'yes':'no';button.disabled=true}
   info.hidden=false;
   info.className=ok?'comment':'help';
   info.textContent=ok?q.lesson:(retry?((q.pinyin||q.clues?feedback:q.hint||q.lesson)+'　试着用上这条线索。'):q.lesson+'　这道题的奖励机会已用完。');
   if(note)info.append(note);
   if(!answered&&$('.time-guide')){
     const guide=$('.time-guide');guide.open=true;
     if(q.time!=null)guide.querySelectorAll('details')[q.time].open=true;
   }
   if(!answered&&input&&tries>=2)info.append('　可以照着示范再写一次：'+(q.pinyin?.join(' ')??q.fill[0]));
   if(!answered){input?.select();return}
   if(input){input.disabled=true;$('#check').disabled=true}
   options.forEach(option=>option.disabled=true);
   $('#next').hidden=false;
   $('#next').onclick=next;
 }
 if(input)input.form.onsubmit=event=>{event.preventDefault();submit(input.value.trim())};
 else options.forEach((button,i)=>button.onclick=()=>submit(i,button));
}
function rewardCard(){
 const record=rewardRecord(book,day);
 const total=dateReward(book,todayStr());
 if(!record&&count(day)===3)return `<section class="holiday-reward"><b>历史打卡已保留</b><p>今日 ${total} / ${holidayMinutes.max} 分钟 · 奖励时间从新版开始记录。</p></section>`;
 const breakdown=record?rewardBreakdown(record):null;
 const subjectMedals=names.map((name,s)=>name+' '+({gold:'金章',silver:'银章'}[subjectMedal(record,s)]||(completed(day,s)?'已打卡':'待完成')));
 const date=record&&rewardDate(record);
 const daily=dateBreakdown(book,todayStr());
 const canBonus=date===todayStr();
 return `<section class="holiday-reward">
 <div class="row"><h2>假期时间奖励</h2><strong>今日 ${total} / ${holidayMinutes.max} 分钟</strong></div>
 <p>${subjectMedals.join(' · ')}</p>
 ${breakdown?`<p>${date?esc(date)+' 本关结算':'完成三科后结算'} · 基础 ${breakdown.base} · 勋章 ${breakdown.badges} · 全金 ${breakdown.sweep} · 加练 ${breakdown.review+breakdown.extra} · 扣时 ${breakdown.penalty} 分钟</p>`:''}
 ${canBonus?`<div class="row"><button data-bonus="review" ${daily.review>=holidayMinutes.review?'disabled':''}>错题攻克　${Math.min(daily.review,holidayMinutes.review)} / ${holidayMinutes.review} 分钟</button>
 <button data-bonus="extra" ${daily.extraAttempts>=holidayMinutes.extra?'disabled':''}>额外答题　${Math.min(daily.extraAttempts,holidayMinutes.extra)} / ${holidayMinutes.extra} 题</button></div>`:''}
 <details><summary>奖励怎么算</summary><p>三科打卡 +${holidayMinutes.base} 分钟，每科首次全对金章 +${holidayMinutes.gold}，达标银章 +${holidayMinutes.silver}，三科全金再 +${holidayMinutes.allGold}。每道正式题首次答错扣 ${holidayMinutes.penalty} 分钟，补题答错只订正。口述暂未点评可先打卡，按达标结算。当天选做错题攻克和额外答题，各最多 +${holidayMinutes.review} 分钟。</p></details>
 </section>`;
}
function openBonus(mode){
 const record=rewardRecord(book,day),date=todayStr();
 if(!record||rewardDate(record)!==date)return overview();
 const daily=dateBreakdown(book,date);
 const capped=mode==='review'?daily.review>=holidayMinutes.review:daily.extraAttempts>=holidayMinutes.extra;
 const answers=record[mode]??={};
 const priority=Object.keys(record.misses).map(Number).sort((a,b)=>Object.keys(record.misses[b]).length-Object.keys(record.misses[a]).length||a-b);
 record.reviewOrder??=priority.join(',');
 const questions=bonusQuestions(day,mode,record.reviewOrder?record.reviewOrder.split(',').map(Number):[]);
 const i=questions.findIndex((_,index)=>!answers[index]);
 if(capped||i<0){
   const summary=rewardBreakdown(record),review=mode==='review';
   panel('假期时间奖励',`<h1>${review?'错题攻克完成':'额外答题完成'}</h1>
   <p>这轮获得 ${review?summary.review:summary.extra} 分钟。今日合计 ${dateReward(book,date)} 分钟。</p>
   <button class="primary" id="reward-finish">回营地</button>`);
   $('#reward-finish').onclick=overview;
   return;
 }
 const {q,subject}=questions[i];
 practiceQuestion(names[subject]+' · 假期加练',`${mode==='review'?'错题攻克':'额外答题'} · ${i+1} / ${questions.length}`,q,mode==='review',ok=>{
   if(todayStr()!==date||(mode==='review'&&!ok))return;
   answers[i]??=ok?'right':'used';saveState();
 },()=>openBonus(mode));
}
function movie(v,label,finish,clip){
 panel(label,`<h1>${clip?.title??'雪燕号的返航任务'}</h1>
 <video preload="metadata" playsinline disablepictureinpicture ${clip?'src="'+clip.src+'"':'poster="rescue.jpg?v=winter-five-1" src="https://s1.j.cn/upload/1797992082947-z4pm3iqg.mp4"'}></video>
 <progress value="0" max="1"></progress><div class="row"><button class="primary" id="play">▶　播放短片</button><small id="status">约 ${clip?.seconds??77} 秒　·　离开时自动暂停</small></div>
 <p>${clip?.prompt??'观察每一次电量变化，看完请你给下一班指挥员讲讲。'}</p>`);
 const film=$('video'),play=$('#play'),status=$('#status');
 let limit=v.time||0;
 film.onloadedmetadata=()=>{
   if(limit)film.currentTime=Math.min(limit,Math.max(0,film.duration-.4));
   if(limit)play.textContent='▶　继续观看';
 };
 film.oncontextmenu=e=>e.preventDefault();
 film.onseeking=()=>{if(film.currentTime>limit+.05)film.currentTime=limit};
 film.onratechange=()=>{if(film.playbackRate!==1)film.playbackRate=1};
 film.ontimeupdate=()=>{
   if(film.seeking||!film.duration)return;
   limit=Math.max(limit,film.currentTime);
   $('progress').value=limit/film.duration;
   if(!v.watched&&limit-(v.time||0)>2){v.time=limit;saveState()}
 };
 film.onplay=()=>play.textContent='Ⅱ　暂停';
 film.onpause=()=>{play.textContent='▶　继续观看';if(!v.watched){v.time=limit;saveState()}};
 film.onended=()=>{
   if(limit<film.duration-.5){film.currentTime=limit;return}
   v.watched=true;delete v.time;saveState();finish();
 };
 film.onerror=()=>{
   const fallback=clip?.fallback??(!clip?'rescue.mp4?v=winter-five-1':null);
   if(fallback&&film.getAttribute('src')!==fallback){
     film.src=fallback;status.textContent='已切换备用线路，请继续播放。';return;
   }
   status.textContent='短片加载失败，点击重试。';play.textContent='重试';
 };
 play.onclick=()=>{
   if(film.error)film.load();
   if(film.paused)film.play().catch(()=>status.textContent='请点击播放重试');
   else film.pause();
 };
 const pause=()=>film.pause();
 const hide=()=>{if(document.hidden)pause()};
 document.addEventListener('visibilitychange',hide);
 window.addEventListener('blur',pause);
 cleanup=()=>{
   document.removeEventListener('visibilitychange',hide);
   window.removeEventListener('blur',pause);
   if(!v.watched){v.time=limit;saveState()}
   film.onpause=film.onplay=film.onloadedmetadata=film.onerror=film.ontimeupdate=film.onended=null;
   pause();
 };
}
function speakToText(input,mic,notice,lang) {
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
 let rec;
 function stop(){
   if(rec){rec.onresult=null;rec.abort();rec=null}
 }
 const fallback=()=>{notice.textContent='可在输入框按 Win + H 打开系统听写，或直接输入文字。';input.focus()};
 mic.onclick=()=>{
   if(!Speech)return fallback();
   if(rec){rec.stop();return}
   try {
     const session=rec=new Speech();
     session.lang=lang;session.continuous=true;
     session.onresult=e=>{
       for(let i=e.resultIndex;i<e.results.length;i++)if(e.results[i].isFinal){
         input.value=(input.value+(input.value?' ':'')+e.results[i][0].transcript).slice(0,1000);
       }
       input.oninput();
     };
     session.onerror=fallback;
     session.onend=()=>{rec=null;mic.textContent='继续口述';if(notice.textContent==='正在听…')notice.textContent='请检查转写内容，确认后再提交。';if(input.isConnected)$('#submit').disabled=false};
     session.start();mic.textContent='结束口述';notice.textContent='正在听…';$('#submit').disabled=true;
   }catch{stop();fallback()}
 };
 return stop;
}
function feedback(result){
 return `<h2>AI 点评　${result.score} / 3</h2>
 <div class="criteria">${result.items.map(i=>`<div>${i.met?'✓ ':'再想想　'}${esc(i.why)}</div>`).join('')}</div>
 <div class="comment">${esc(result.next)}</div>`;
}
function response(t,v,label,route){
 const d=day,s=names.findIndex(name=>label.startsWith(name));
 panel(label,`<div class="mentor"><img src="./lantern.png" alt=""><div><small>第 5 题 · 讲给雪团听</small><h1>${t.title}</h1></div></div>
 ${t.film?'<button id="again">↻ 重看短片</button>':''}
 ${t.checks?'<div class="row"><span class="tag">换个例子，自己讲</span><button id="explain-again">回看示范</button></div>':''}
 <div class="material">${esc(t.material)}</div>
 ${t.source?'<small>'+esc(t.source)+'</small>':''}
 <h2>${esc(t.question)}</h2>
 <textarea aria-label="我的回答" rows="4" maxlength="1000" placeholder="用自己的话讲讲，口述后也可以改字。">${esc(v.draft)}</textarea>
 <div class="row"><button id="mic">开始口述</button>
 <button id="submit" class="primary">确认文字，交给 AI 点评</button></div>
 <p id="notice" role="status" class="muted"></p>
 <small>口述使用设备的语音服务。提交后，只把这道题、评分点和确认的文字交给家长配置的模型。请勿填写个人信息。</small>
 <div id="result" aria-live="polite"></div>
 <details id="hint"><summary>看一条提示</summary><p>${esc(t.lesson)}</p></details>
 <div class="row"><button id="finish">回营地</button><span id="connection" class="muted"></span></div>`);
 const input=$('textarea'),submit=$('#submit'),mic=$('#mic'),notice=$('#notice'),result=$('#result'),connection=$('#connection');
 const stop=speakToText(input,mic,notice,t.language||'zh-CN');
 const finishWithoutGrade=()=>{
   const fresh=!completed(d,s);
   mark(v,d,s);
   if(fresh)celebrate();
 };
 if(t.checks)$('#explain-again').onclick=()=>{v.hint=true;saveState();openFocus(true,t)};
 if(t.film)$('#again').onclick=()=>movie(v,label,()=>response(t,v,label,route));
 $('#finish').onclick=overview;
 $('#hint').ontoggle=e=>{if(e.target.open){v.hint=true;saveState()}};
 input.oninput=()=>{v.draft=input.value;saveState()};
 let failure='';
 function update(){
   const waiting=active.has(v);
   connection.textContent=configured()?'AI 点评已启用':'AI 点评未启用';
   submit.disabled=mic.disabled=input.disabled=waiting;
   submit.textContent=waiting?'正在逐项阅读…':!configured()?'保存回答并打卡':v.pending?'重试 AI 点评':v.reviews?'补充后再点评':'确认文字，交给 AI 点评';
   const last=v.reviews?.at(-1);
   notice.textContent=waiting?'已保存你的回答，可以先去学另一科。':v.pending?(failure||'已保存原话，启用 AI 后可补评。'):v.done?'已打卡。看过反馈后可以补充理由。':'可直接输入，也可以用 Win + H 听写。';
   result.innerHTML=last?`<div class="material">上次提交　${esc(last.answer)}</div>${feedback(last)}`:'';
   if(v.needsOralMakeup&&!completed(d,s)){
     submit.disabled=true;
     notice.textContent='首次回答还缺一个或多个要点，扣 1 分钟。先听点评，再完成同类补题。';
     const retry=document.createElement('button');retry.textContent='完成同类补题 →';
     retry.onclick=()=>finishOralMakeup(t,v,label,s);
     result.append(retry);
   }
   if(v.pending&&!v.done&&!waiting){
     const skip=document.createElement('button');skip.textContent='先保存打卡，稍后补评';
     skip.onclick=()=>{finishWithoutGrade();overview()};
     result.prepend(skip);
   }
 }
 update();
 const changed=()=>{update();result.scrollIntoView({block:'nearest'})};
 vListeners.set(v,changed);
 cleanup=()=>{stop();vListeners.delete(v)};
 submit.onclick=async()=>{
   const answer=input.value.trim();
   if(!answer){notice.textContent='先用自己的话说一说，再提交。';return}
   failure='';
   if(!configured()){
     stop();v.draft=answer;v.pending=true;finishWithoutGrade();update();
     return;
   }
   const assisted=!!v.hint;
   stop();v.draft=answer;v.pending=true;saveState();active.add(v);update();
   try{
     const review=await assess(t,answer);
     const firstReview=!v.reviews?.length;
     (v.reviews??=[]).push({...review,answer,hint:assisted,date:todayStr()});
     const fresh=!completed(d,s);
     v.pending=false;
     if(fresh&&firstReview&&review.score<3){
       recordMiss(startReward(d),s,'oral',route);
       v.needsOralMakeup=true;
       saveState();
     }else{
       mark(v,d,s,firstReview&&review.score===3&&!assisted);
       if(fresh&&result.isConnected)celebrate();
     }
   }catch(error){
     failure=(/^(无法连接|点评请求未成功)/.test(error.message)?error.message:'未收到完整点评。')+'已保存回答，可以稍后补评。';
     saveState();
   }
   finally{
     active.delete(v);
     if(vListeners.has(v))vListeners.get(v)();
     else if($('.tasks'))overview();
     else if($('#deck')&&!$('#popup').open)home();
   }
 };
}
const vListeners=new Map();
// Hide secondary words only after the first independent judgement.
function maskDemo(t){
 const lines=t.example.split('\n').map((line,i)=>{
   const part=t.compare.parts[i];
   return '<div>'+esc(line).replace(part,'<span>'+esc(part)+'</span>')+'</div>';
 });
 return `<div id="compare">
 ${lines.join('')}
 <button id="cover" aria-pressed="false">遮住补充部分</button></div>`;
}
function openFocus(replay=false,t=focus[day]){
 const route=requiredRoute(day,t.subject);
 if(route&&!route.startsWith('focus-'))return openTask(t.subject);
 if(route)t=route===lessonId(day)?focus[day]:previousFocus[day];
 if(labGate(t.subject,()=>openFocus(replay,t)))return;
 const key=t===focus[day]?lessonId(day):'focus-'+day;
 const v=book[key]??={answers:[]};
 const label=names[t.subject]+'　/　第 '+(day+1)+' 天　·　'+t.skill;
 const showOral=()=>mixedRound({skill:t.skill},v,t.subject,key,()=>response(t,v,label,key));
 if(!replay&&v.ready)return showOral();
 function step(i){
   const q=t.checks[i];
   const compare=t.compare;
   const kit=t.subject===0?(t.skill==='字音与词义'?3:0):t.subject===1?1:t.skill==='介词与搭配'?4:2;
   panel(label,`<div class="row"><span class="tag">跟我学</span>${meter(i,t.checks.length)}
    ${i===0?'<button id="direct">跳过示范，做 5 题 →</button>':'<small>换个例子，讲讲你的依据</small>'}</div>
    <h1>${esc(t.title)}</h1>
    <div class="material focus-text">${esc(t.example)}</div>
    <h2>${esc(q.ask)}</h2>
    <div class="choices">${q.options.map((opt,k)=>`<button><b>${'ABCD'[k]}</b>${esc(opt)}</button>`).join('')}</div>
    ${compare?maskDemo(t):''}
    <div id="explain" hidden aria-live="polite"></div>
    <div id="concept" class="material" hidden>${esc(t.summary)}<br><button id="practice">动手试试 · ${['阅读侦探','物资实验','拆句积木','拼音挑战','方位指令'][kit]}</button></div>
    <button id="next" class="primary" hidden></button>`);
   $('#practice').onclick=()=>lab.launch(kit,day);
   if($('#direct'))$('#direct').onclick=()=>{
     v.ready=true;saveState();showOral();
   };
   const tip=$('#explain'),next=$('#next'),buttons=root.querySelectorAll('.choices button');
   if(compare){
     const demo=$('#compare'),cover=$('#cover');
     demo.hidden=i===0;
     if(i>0)$('.focus-text').hidden=true;
     cover.onclick=()=>{
       const hide=demo.classList.toggle('covered');
       cover.setAttribute('aria-pressed',String(hide));
       cover.textContent=hide?'还原完整句子':'遮住补充部分';
       if(!v.answers[i]?.length){(v.covered??={})[i]=true;saveState()}
     };
   }
   function explain(b,k){
     (v.answers[i]??=[]).push(k);
     const ok=k===q.key;
     if(compare&&i===0){$('#compare').hidden=false;$('.focus-text').hidden=true}
     b.className=ok?'yes':'no';b.disabled=true;
     tip.hidden=false;tip.className=ok?'comment':'help';
     let help=q.help;
     if(compare&&i===0){
       if(!ok)help=compare.hints[v.reason]||q.help;
       else if(v.reason!==compare.reasons[0])help='填对了。再核对一下理由。'+(compare.hints[v.reason]||q.help);
     }
     tip.textContent=(ok?'✓ ':'再试一次。')+help;
     if(ok){
       buttons.forEach(btn=>btn.disabled=true);
       const last=i===t.checks.length-1;
       $('#concept').hidden=!last;
       next.hidden=false;next.textContent=last?'进入交叉练习 →':'继续 →';
       next.onclick=()=>{
         if(!last)return step(i+1);
         v.ready=true;saveState();showOral();
       };
     }
     saveState();
     tip.scrollIntoView({block:'nearest'});
   }
   buttons.forEach((b,k)=>b.onclick=()=>{
     if(!compare||i!==0||v.reason)return explain(b,k);
     buttons.forEach(btn=>btn.disabled=true);
     tip.hidden=false;tip.className='material';
     tip.textContent='你选了 '+q.options[k]+'。第一句你主要看哪个词决定？这一步不计分。';
     const row=document.createElement('div');row.className='row';
     for(const reason of compare.reasons){
       const pick=document.createElement('button');pick.textContent=reason;
       pick.onclick=()=>{
         v.reason=reason;
         buttons.forEach(btn=>btn.disabled=false);
         explain(b,k);
       };
       row.append(pick);
     }
     tip.append(row);tip.scrollIntoView({block:'nearest'});
   });
 }
 const unfinished=t.checks.findIndex((q,i)=>!v.answers[i]?.includes(q.key));
 step(replay?0:unfinished<0?t.checks.length-1:unfinished);
}

function lessonHistory(t,v,d){
 const first=v.reviews?.[0];
 const latest=v.reviews?.at(-1);
 const checks=t.checks.map((q,i)=>{
   const answers=v.answers[i]||[];
   const skill=t.skills?.[i];
   const detail=skill?`<b>${skill} · ${!answers.length?'未作答':answers[0]===q.key?'首选正确':'首选有误'}</b><br>`:'';
   return `<p>${detail}${esc(q.ask)}<br>${v.covered?.[i]?'遮住补充部分后　':''}${answers.length?answers.map(k=>esc(q.options[k])).join(' → '):'未作答'}</p>`;
 }).join('');
 const attempt=t.checks.filter((q,i)=>v.answers[i]?.[0]===q.key).length;
 const answered=t.checks.filter((_,i)=>v.answers[i]?.length).length;
 const guidance=answered?'已答引导题首选正确 '+attempt+'/'+answered:v.ready?'直接挑战新题':'引导题未答';
 const note=v.pending?'待补评':first?'首次讲解 '+first.score+'/3，最近 '+latest.score+'/3':'还未提交口述';
 return `<details><summary>第 ${d+1} 天　${names[t.subject]} · ${esc(t.title)}　${esc(v.done||'学习中')}<br><small>${guidance}　·　${note}</small></summary>
   <div class="material">${esc(t.example)}</div>${v.reason?'<p>第一句自述判断依据　'+esc(v.reason)+'</p>':''}${checks}
   <div class="material">${esc(t.material)}<br>${esc(t.question)}</div>
   ${mixedHistory(v,d,t.subject)}${(v.reviews||[]).map(r=>`<p>${esc(r.date)}　${r.hint?'看过提示':'未打开提示'}</p><p>${esc(r.answer)}</p>${feedback(r)}`).join('')}
   <button data-lesson="${d}" ${t===previousFocus[d]?'data-previous':''}>${t===previousFocus[d]?'回到原版小课':'回到小课'}</button></details>`;
}

function spellingNotes(){
 const missed=[],right=[];
 for(const d of days)for(const version of editions(d,0)){
   const t=taskFor(d,0,version),state=book[id(d,0,version)];
   stepsFor(t,state)?.forEach((q,i)=>{
     const answers=state?.attempts?.[i];
     if(!q.pinyin||!answers?.length)return;
     const initial=evaluate(q,answers[0]);
     if(initial.ok){right.push(q.word);return}
     const corrected=answers.some(ans=>evaluate(q,ans).ok);
     const letters=initial.wrong.map(j=>q.word[j]).join('、');
     missed.push(`<div><b>${esc(q.word)} · 第 ${d+1} 天</b>　${corrected?'已改对':'待巩固'}
       <p>首次写成 ${esc(answers[0])}　→　${q.pinyin.join(' ')}</p>
       <small>留意「${esc(letters)}」　${esc(initial.feedback)}</small></div>`);
   });
 }
 if(!right.length&&!missed.length)return '';
 return `<section class="spelling-notes"><h2>看字注音 · 首次写对 ${right.length} / ${right.length+missed.length} 词</h2>
 ${right.length?'<p>一次写对　'+right.join('、')+'</p>':''}
 ${missed.length?'<details open><summary>提示后再练的词 · '+missed.length+'</summary>'+missed.join('')+'</details>':''}
 <small>这里只统计独立注音，声调不计入结果。</small></section>`;
}
function mixedHistory(v,d,s){
 if(!v?.mixPlan?.length||!v.mix)return '';
 const bank=optionsFor(d,s);
 return v.mixPlan.map(i=>{
  const u=bank[i],item=v.mix[i];
  const line=(q,answers)=>esc(q.question)+'<br>回答　'+answers.map(x=>esc(typed(q)?x:q.choices[x])).join(' → ');
  return item?.answers?.length?'<p>'+u.skill+' · '+(item.missed?item.passed?'订正并补题':'待巩固':'独立答对')+'<br>'+line(u.q,item.answers)+(item.retry?.length?'<br>换题　'+line(u.again,item.retry):'')+'</p>':'';
 }).join('');
}
function journal(){
 const entries=[];
 for(const d of days)subjects.forEach((course,s)=>{
   const experiment=book[labKey(d,s)];
   if(experiment)entries.push('<p>第 '+(d+1)+' 天　'+names[s]+' · '+kitName(experiment.kit)+'　'+(experiment.passed?'已完成实验':'待完成实验')+'</p>');
   if(previousFocus[d]?.subject===s&&book['focus-'+d])entries.push(lessonHistory(previousFocus[d],book['focus-'+d],d));
   if(focus[d].subject===s&&book[lessonId(d)])entries.push(lessonHistory(focus[d],book[lessonId(d)],d));
   for(const version of editions(d,s)){
   const old=version!==editions(d,s).at(-1);
   const v=book[id(d,s,version)],t=taskFor(d,s,version);
   if(!v)continue;
   const steps=stepsFor(t,v);

   const extra=t.follow&&steps[t.steps.length];
   const transfer=extra?(!v.attempts?.[t.steps.length]?.length?'待换题验证':
     firstRight(v,extra,t.steps.length)?'换题首次答对':'换题仍需提示'):t.follow&&v.done?'首轮全对，未加练':'';
   const correctMix=(v.mixPlan||[]).filter(i=>v.mix?.[i]?.passed&&!v.mix[i].missed).length;
   const mixNote=v.mixPlan&&v.done?' · 交叉练习首答 '+correctMix+' / '+v.mixPlan.length:'';
   const note=steps?'主课首次答对 '+steps.slice(0,t.steps.length).filter((q,i)=>firstRight(v,q,i)).length+' / '+t.steps.length+(transfer?' · '+transfer:''):
      v.pending?'待补评':v.reviews?'首次 '+v.reviews[0].score+' / 3 · 最近 '+v.reviews.at(-1).score+' / 3':'学习中';
   const history=steps?steps.map((q,i)=>`<p>${i===t.steps.length?'换题验证　':''}${esc(q.question)}<br>回答　${v.attempts?.[i]?.map(j=>esc(typed(q)?j:q.choices[j])).join(' → ')||'还未作答'}${v.attempts?.[i]?.length?'<br>'+esc(q.lesson):''}</p>`).join(''):
     (v.pending?'<p>待补评　'+esc(v.draft)+'</p>':'')+(v.reviews||[]).map(ans=>`<p>${esc(ans.date)} ${ans.hint?'· 看过提示':''}</p><p>${esc(ans.answer)}</p>${feedback(ans)}`).join('');
   entries.push(`<details><summary>第 ${d+1} 天　${names[s]} · ${t.title}　${esc(v.done||'未完成')}<br><small>${note}${mixNote}</small></summary>${t.basis?'<div class="material">错题整理　'+esc(t.basis)+'</div>':''}${history}${mixedHistory(v,d,s)}
   <button data-review="${d}-${s}" data-version="${version}" ${old?'data-old':''}>${old?'回到原版任务':'回到这次学习'}</button></details>`);
   }
 });
 const rewardDates=[...new Set(Object.values(book.holidayRewards??{}).map(rewardDate).filter(Boolean))].sort().reverse();
 const rewardHistory=rewardDates.length?'<details><summary>假期奖励记录</summary>'+rewardDates.map(date=>'<p>'+esc(date)+'　'+dateReward(book,date)+' 分钟</p>').join('')+'</details>':'';
 panel('学习手记',`<h1>独立完成，还是听了提示？</h1>${rewardHistory}${spellingNotes()}<p>打卡记录学习过程。看同一专题隔几天能不能自己讲清楚，AI 点评仅供参考。</p>${entries.reverse().join('')||'<p>完成第一次学习后，这里会保留你的思路。</p>'}`);
 root.querySelectorAll('[data-review],[data-lesson]').forEach(b=>{
   const [d,s]=(b.dataset.review??b.dataset.lesson).split('-').map(Number);
   if(!unlocked(d)){b.disabled=true;b.textContent='第 '+(d+1)+' 天尚未解锁'}
   b.onclick=()=>visit(d,()=>s==null?openFocus(false,b.hasAttribute('data-previous')?previousFocus[d]:focus[d]):openTask(s,+b.dataset.version));
 });
}
$('#log').onclick=journal;
document.addEventListener('visibilitychange',()=>{if(document.hidden)$('video')?.pause()});
window.addEventListener('pagehide',()=>cleanup());
await restoreAccount(changed=>{
 if(changed&&$('#deck')&&!$('#popup').open){day=now();home()}
});
day=now();
const params=new URLSearchParams(location.search);
const requested=Number(params.get('lesson')??params.get('day')??(day+1))-1;
if(!unlocked(requested)){
 home();game.showLock();
}else{
 day=requested;
 const task=params.get('task');
 if(params.has('lesson'))openFocus();
 else if(['chinese','math','english'].includes(task))openTask(['chinese','math','english'].indexOf(task));
 else if(task==='camp')overview();
 else if(params.get('lab')==='number'){
   overview();lab.launch(2,day);
 }else home();
}
