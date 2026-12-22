// Shared by rewards, home hints and combat. All times here are weekday minutes.
export const REWARD_RULES = Object.freeze({
  version: 5, dailyMinutes: 8, perfectMinutes: 2, correctionMinutes: 1,
  allQualifiedMinutes: 0, allGoldMinutes: 1, extraMinutes: 1,
  earningMinutes: 15, reviewMinutes: 5, dailyCapMinutes: 25, magazineMultiplier: 1.3, masteryArmor: 100,
  protectionSeconds: 3, reviewProtectionSeconds: 2,
});
export const SUBJECT_NAMES = Object.freeze({chinese: '语文', math: '数学', english: '英语'});
export const SUBJECTS = Object.keys(SUBJECT_NAMES);

export function dailyLedger(rec) {
  const day = rec.learningRewards ||= {};
  day.answers ||= {}; day.completed ||= {}; day.perfect ||= {}; day.medals ||= {};
  if (day.version !== REWARD_RULES.version) {
    // Old replay medals keep their abilities, but never become first-attempt gold.
    for (const subject of SUBJECTS) if (day.perfect[subject]) {
      const task = rec.tasks?.[subject];
      day.medals[subject] ||= task?.total > 0 && task.correct === task.total ? 'gold' : 'silver';
    }
    if (day.perfectAllClaimed) {
      day.allQualifiedClaimed = true;
      day.allGoldClaimed = true;
    }
    day.version = REWARD_RULES.version;
  }
  return day;
}

export function dailyAbilities(rec = {}, testMode = false) {
  const day = dailyLedger(rec);
  const count = SUBJECTS.filter(s => day.medals[s]).length;
  // Count independently earned medals; the all-subject summary is derived.
  const goldCount = [...SUBJECTS, 'mistakes'].filter(s => day.medals[s] === 'gold').length;
  return {
    centerDot: !!day.medals.chinese,
    grenadeCount: Math.min(3, 1 + Number(!!day.medals.math) + Number(count === 3)),
    magazineMultiplier: day.medals.english ? REWARD_RULES.magazineMultiplier : 1,
    backpackCount: testMode ? 3 : count === 3 ? 3 : count >= 2 ? 2 : 1,
    protectionSeconds: REWARD_RULES.protectionSeconds + (day.practicePerfect ? REWARD_RULES.reviewProtectionSeconds : 0),
    armor: day.mastery ? REWARD_RULES.masteryArmor : 0,
    qualifiedCount: count,
    goldCount,
    bioUnlocked: testMode || goldCount >= 2,
    bioBrawlUnlocked: testMode || goldCount >= 3,
  };
}
