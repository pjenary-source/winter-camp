import {mistakes,received} from './journey.js';

export const holidayMinutes=Object.freeze({question:3,base:45,penalty:2,weekly:15,optional:2,max:66});

export const rewardRecord = (book, day) => book.holidayRewards?.[day];

export function beginReward(book, day, alreadyDone) {
  const records = book.holidayRewards ??= {};
  if (!records[day]) {
    records[day] = {medals:{}, misses:{}, finished:{}};
    for (let subject = 0; subject < 3; subject++) {
      if (alreadyDone(subject)) records[day].medals[subject] = 'silver';
    }
  }
  return records[day];
}

export function recordMiss(record, subject, question, route) {
  const misses = record.misses[subject] ??= {};
  misses[question] = true;
  if (route) (record.requiredRoute ??= {})[subject] ||= route;
}

export function finishReward(record, subject, firstPerfect, date) {
  if (!record.medals[subject]) {
    const missed = Object.keys(record.misses[subject] ?? {}).length > 0;
    record.medals[subject] = firstPerfect && !missed ? 'gold' : 'silver';
  }
  record.finished[subject] ||= date;
}

export function rewardDate(record) {
  if (Object.keys(record.medals).length !== 3) return;
  return Object.values(record.finished).sort().at(-1);
}

export function subjectMedal(record, subject) {
  const medal = record?.medals[subject];
  return medal === 'gold' && Object.keys(record.misses[subject] ?? {}).length ? 'silver' : medal;
}

export function rewardBreakdown(record){
 const penalty=mistakes({holidayRewards:[record]},0).length*holidayMinutes.penalty;
 const base=rewardDate(record)?holidayMinutes.base:0;
 return {base,penalty,minutes:Math.max(0,base-penalty)};
}

// Group by the learning day, even if the family collects a prize later.
export function dateReward(book,date){
 return Object.entries(book.holidayRewards??{}).reduce((total,[d,r])=>
   total+(rewardDate(r)===date?received(book,+d):0),0);
}
