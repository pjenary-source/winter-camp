import {debug,simulation,saveSimulation} from './debug.js';
import {currentDay,localDate} from './journey.js';
import {pathsFor} from './calendar.js';
import {subjectSteps} from './beasts.js';
import {expedition} from './game.js';
import {createQuestions} from './qa.js';
import {loadState,saveState,restoreAccount} from './web.js';
const book=debug?simulation:(loadState().winterCamp2026 ??= {});
const $=s=>document.querySelector(s);
const root=$('#root');
// The map reads a compact index, never the question bank or answer keys.
const completed=(d,s)=>pathsFor(d,s).some(([id])=>book[id]?.done);
const count=d=>[0,1,2].filter(s=>completed(d,s)).length;
// Always resume at the first gap, even in old saves with later check-ins.
const now=()=>currentDay(book,count);
const unlocked=d=>Number.isInteger(d)&&d>=0&&d<28&&(debug||d<=now());
const lock=d=>unlocked(d)?'':'disabled title="'+(count(now())===3?'明天开放下一天':'完成当天打卡后，次日开放下一天')+'"';
let day=now(),study,opening=0;
const save=debug?saveSimulation:saveState;
const steps=(d,s)=>subjectSteps(book,d,s,completed(d,s),book.holidayRewards?.[d]?.requiredRoute?.[s]);
const game=expedition({book,steps,save,completed,count,now,unlocked,lock,
 choose:home,cancel:()=>{opening++;qa.close()},repair:e=>open("repair",e),free:openQuestions,parentChat:openParentChat,enter:(s,i)=>open('task',{s,i}),detail:()=>open('camp'),log:()=>open('journal')});
const qa=createQuestions({book,game,now,saveState:save});
function openParentChat(goBack){
 opening++;
 root.removeAttribute('aria-busy');
 study?.leave();
 qa.openParent(goBack);
}
function openQuestions(){
 opening++;
 root.removeAttribute('aria-busy');
 study?.leave();
 qa.open();
}
function home(d){
 opening++;
 day=d??now();
 if(d==null)game.atlas();else game.map(day);
 scrollTo(0,0);
}
async function open(action,arg){
 const seq=++opening;
 if(!study){
   root.setAttribute('aria-busy','true');
   try{
     const {createStudy}=await import('./study.js');
     if(seq!==opening)return;
     study=createStudy({book,game,completed,count,now,unlocked,lock,returnHome:home});
   }catch(error){
     console.error(error);
     if(seq===opening){
       home(day);
       $('#popup').innerHTML='<p>任务加载失败，请检查网络后刷新重试。</p><button class="primary">刷新</button>';
       $('#popup button').onclick=()=>location.reload();
       $('#popup').showModal();
     }
     return;
   }finally{root.removeAttribute('aria-busy')}
 }
 study.open(action==='journal'?now():day,action,arg);
}
function onRestore(changed){
 if(!changed||$('#popup').open)return;
 if($('#calendar'))home();
 else if($('#settings'))game.profile();
 else if($('#deck'))home(unlocked(day)?day:now());
}
const params=new URLSearchParams(location.search);
const directLink=params.has('day')||params.has('lesson');
if(directLink){
 await restoreAccount(onRestore);
 day=now();
}
const requested=Number(params.get('lesson')??params.get('day')??(day+1))-1;
if(!unlocked(requested)){home();game.showLock()}
else home(params.has('day')||params.has('lesson')?requested:undefined);
if(!directLink)void restoreAccount(onRestore);
let date=localDate();
function refresh(){
 if(date===localDate()||$('#popup').open)return;
 date=localDate();
 if($('.extra-page'))openQuestions();
 else if($('#calendar'))home();
 else if($('#deck'))home(unlocked(day)?day:now());
}
setInterval(refresh,20000);
document.addEventListener('visibilitychange',refresh);
