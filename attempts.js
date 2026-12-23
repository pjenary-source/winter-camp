import {gradePinyin} from './pinyin.js?v=winter-film-2';
import {subjects,versions} from './course.js';
export const editions=(day,s)=>[versions[s][day]];
export const taskKey=(day,s,version=versions[s][day])=>day+'-'+s+'-v'+version;
export const taskFor=(day,s)=>subjects[s][day];
export const typed=q=>!!(q.fill||q.pinyin);
function normalize(str){
 return String(str).normalize('NFKC').trim().toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ').replace(/[−–]/g,'-').replace(/\s*([/%:])\s*/g,'$1');
}
export function evaluate(q,input){
 if(q.pinyin)return gradePinyin(q,input);
 if(q.fill){
  const value=normalize(input);
  const ok=q.fill.some(a=>normalize(a)===value);
  const hint=q.clues&&Object.hasOwn(q.clues,value)?q.clues[value]:q.hint;
  return {ok,feedback:ok?'答对了！ '+q.lesson:hint||'再读一遍题目，看看空格前后有什么线索。'};
 }
 return {ok:input===q.key};
}
export const firstRight=(v,q,i)=>{
 const answer=v?.attempts?.[i]?.[0];
 return answer!=null&&evaluate(q,answer).ok;
};
// Use the first submission even after a correction, reload or replay.
export function stepsFor(t,v){
 if(!t.follow)return t.steps;
 for(const [i,q] of t.steps.entries()){
  const first=v?.attempts?.[i]?.[0];
  if(first==null)continue;
  const result=evaluate(q,first);
  if(!result.ok){
   let extra=t.follow[i];
   if(q.spellingCheck&&!result.wrong.includes(q.focusIndex))extra=q.spellingCheck;
   if(q.checksByAnswer&&Object.hasOwn(q.checksByAnswer,normalize(first)))extra=q.checksByAnswer[normalize(first)];
   return [...t.steps,extra];
  }
 }
 return t.steps;
}
export function independentlySolved(book,d){
 return subjects.some((_,s)=>editions(d,s).some(version=>{
  const v=book[taskKey(d,s,version)];
  return !!v&&taskFor(d,s,version).steps?.every((q,i)=>firstRight(v,q,i));
 }));
}