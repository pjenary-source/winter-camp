import {REWARD_RULES} from './reward-rules.js';

const holidayMultiplier = 2;
export const holidayMinutes = Object.freeze({
  base: REWARD_RULES.dailyMinutes * holidayMultiplier,
  gold: REWARD_RULES.perfectMinutes * holidayMultiplier,
  silver: REWARD_RULES.correctionMinutes * holidayMultiplier,
  allGold: REWARD_RULES.allGoldMinutes * holidayMultiplier,
  review: REWARD_RULES.reviewMinutes * holidayMultiplier,
  extra: 10,
  max: REWARD_RULES.dailyCapMinutes * holidayMultiplier,
  penalty: 1,
});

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

export function rewardBreakdown(record) {
  const medals = Object.keys(record.medals).map(subject=>subjectMedal(record,subject));
  const base = rewardDate(record) ? holidayMinutes.base : 0;
  const badges = medals.reduce((sum, medal) => sum + holidayMinutes[medal], 0);
  const sweep = medals.length === 3 && medals.every(medal => medal === 'gold') ? holidayMinutes.allGold : 0;
  const review = Object.values(record.review ?? {}).filter(value => value === 'right').length * holidayMultiplier;
  const extra = Object.values(record.extra ?? {}).filter(value => value === 'right').length;
  const penalty = Object.values(record.misses).reduce((sum, misses) => sum + Object.keys(misses).length, 0) * holidayMinutes.penalty;
  return {base, badges, sweep, review, extra, penalty};
}

export function dateBreakdown(book, date) {
  const total = {practice:0, review:0, extra:0, extraAttempts:0, penalty:0};
  for (const record of Object.values(book.holidayRewards ?? {})) {
    if (rewardDate(record) !== date) continue;
    const reward = rewardBreakdown(record);
    total.practice += reward.base + reward.badges + reward.sweep;
    total.review += reward.review;
    total.extra += reward.extra;
    total.extraAttempts += Object.keys(record.extra ?? {}).length;
    total.penalty += reward.penalty;
  }
  return total;
}

export function dateReward(book, date) {
  const total = dateBreakdown(book, date);
  const earned = Math.min(REWARD_RULES.earningMinutes * holidayMultiplier, total.practice)
    + Math.min(holidayMinutes.review, total.review) + Math.min(holidayMinutes.extra, total.extra);
  return Math.max(0, Math.min(holidayMinutes.max, earned) - total.penalty);
}
