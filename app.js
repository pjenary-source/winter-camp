import {pathsFor} from './calendar.js';
import {subjectSteps} from './beasts.js';
import {expedition} from './game.js';
import {loadState,saveState,restoreAccount} from './web.js';
const book=loadState().winterCamp2026 ??= {};
const $=s=>document.querySelector(s);
const root=$('#root');
// The map reads a compact index, never the question bank or answer keys.
const days=Array.from({length:28},(_,i)=>i);
const completed=(d,s)=>pathsFor(d,s).some(([id])=>book[id]?.done);
const count=d=>[0,1,2].filter(s=>completed(d,s)).length;
// Always resume at the first gap, even in old saves with later check-ins.
const now=()=>days.find(d=>count(d)<3)??27;
const unlocked=d=>Number.isInteger(d)&&d>=0&&d<=now();
const lock=d=>unlocked(d)?'':'disabled title="先完成第 '+(now()+1)+' 天的语数英打卡"';
let day=now(),study,opening=0;
const steps=(d,s)=>subjectSteps(book,d,s,completed(d,s),book.holidayRewards?.[d]?.requiredRoute?.[s]);
const game=expedition({book,steps,save:saveState,completed,count,now,unlocked,lock,
 choose:home,enter:s=>open('task',s),detail:()=>open('camp'),log:()=>open('journal')});
function home(d){
 opening++;
 day=d;
 game.map(day);
 scrollTo(0,0);
}
$('#explore').onclick=()=>study?study.home():home(day);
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
 study.open(day,action,arg);
}
await restoreAccount(changed=>{
 if(changed&&$('#deck')&&!$('#popup').open&&!$('#quest'))home(now());
});
day=now();
const params=new URLSearchParams(location.search);
const requested=Number(params.get('lesson')??params.get('day')??(day+1))-1;
if(!unlocked(requested)){home(day);game.showLock()}
else{
 day=requested;
 const task=params.get('task'),s=['chinese','math','english'].indexOf(task);
 if(params.has('lesson'))await open('focus');
 else if(s>=0)await open('task',s);
 else if(task==='camp')await open('camp');
 else if(params.get('lab')==='number')await open('lab');
 else home(day);
}
