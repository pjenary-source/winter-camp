import {independentlySolved} from './attempts.js';
import {focus,lessonId} from './focus.js';
const days=Array.from({length:28},(_,i)=>i);
// Stars represent check-ins. Evidence badges require a first try or an explanation.
export function evidence(book){
 const independent=[],explained=[],transfer=[],seen=new Map();
 for(const d of days){
  const t=focus[d],v=book[lessonId(d)]?.reviews?.length?book[lessonId(d)]:book['focus-'+d];
  const first=v?.reviews?.[0];
  if(independentlySolved(book,d)) independent.push(d);
  if(v?.reviews?.some(r=>r.score===3))explained.push(d);
  if(first?.score===3&&!first.hint&&first.date){
   const skill=t.subject+'-'+t.skill;
   if(!seen.has(skill))seen.set(skill,new Map());
   const dates=seen.get(skill);
   if(!dates.has(first.date))dates.set(first.date,d);
  }
 }
 for(const dates of seen.values()){
  for(const date of [...dates.keys()].sort().slice(1))transfer.push(dates.get(date));
 }
 return [independent,explained,transfer];
}
