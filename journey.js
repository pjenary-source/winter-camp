import {pathsFor} from './calendar.js';
export function localDate(){
 const t=new Date();
 return [t.getFullYear(),t.getMonth()+1,t.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
}
export function completion(book,d){
 const dates=[...Object.values(book.holidayRewards?.[d]?.finished||{})];
 for(let s=0;s<3;s++)dates.push(...pathsFor(d,s).map(([key])=>book[key]?.done));
 return dates.filter(v=>typeof v==='string'&&/^\d{4}-\d\d-\d\d/.test(v)).map(v=>v.slice(0,10)).sort().at(-1);
}
export function currentDay(book,count,today=localDate()){
 for(let d=0;d<27;d++)if(count(d)<3||completion(book,d)>=today)return d;
 return 27;
}
export function mistakes(book,d){
 const misses=book.holidayRewards?.[d]?.misses;
 return [0,1,2].flatMap(s=>Object.keys(misses?.[s]||{}).slice(0,5).map(key=>({d,s,key,id:d+'-'+s+'-'+key})));
}
export const weekErrors=(book,w)=>Array.from({length:7},(_,i)=>mistakes(book,w*7+i)).flat();
export const minutes=(book,d)=>45-2*mistakes(book,d).length;
export const claimed=(book,d)=>book.expedition?.claims?.[d];
export const optionalMinutes=(book,d)=>[0,1,2].filter(s=>book.optional?.[d]?.[s]?.claimed).length*2;
export const received=(book,d)=>optionalMinutes(book,d)+(claimed(book,d)?.minutes??0)+(book.expedition?.special?.[d]?.claimed?15:0);
