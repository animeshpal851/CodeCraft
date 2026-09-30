const Achievement = require('../models/Achievement');

/**
 * 7-Tier RPG Progression System for CodeCraft
 */
const LEVEL_TIERS = [
  {
    level: 1,
    title: 'Rookie',
    minXp: 0,
    maxXp: 100,
    unlocks: ['Easy Challenges', 'Basic Quests', 'Daily Practice'],
  },
  {
    level: 2,
    title: 'Code Explorer',
    minXp: 100,
    maxXp: 250,
    unlocks: ['Medium Challenges', 'Explorer Missions', 'Streak Rewards', 'Bonus XP Missions'],
  },
  {
    level: 3,
    title: 'Algorithm Warrior',
    minXp: 250,
    maxXp: 500,
    unlocks: ['Algorithm Quests', 'Challenge Combo (+10% to +20% XP)', 'Weekly Quests', 'Warrior Badges'],
  },
  {
    level: 4,
    title: 'Bug Hunter',
    minXp: 500,
    maxXp: 800,
    unlocks: ['Debugging / Bug Hunt Challenges', 'Timed Trials', 'Bug Hunter Missions'],
  },
  {
    level: 5,
    title: 'Algorithm Knight',
    minXp: 800,
    maxXp: 1200,
    unlocks: ['Hard Challenges', 'Mythic Boss Encounters', 'Knight Trials', 'Daily Battle Bonuses'],
  },
  {
    level: 6,
    title: 'Code Master',
    minXp: 1200,
    maxXp: 1700,
    unlocks: ['Advanced Boss Battles', 'Timed Boss Encounters', 'Graph & DP Mastery', 'Master Trials'],
  },
  {
    level: 7,
    title: 'Legendary Coder',
    minXp: 1700,
    maxXp: 999999,
    unlocks: ['Legendary Boss Challenges', 'Special Daily Battles', 'Legendary Badges', 'Master Profile Halo'],
  },
];

function calculateLevel(xp) {
  const safeXp = Math.max(0, Number(xp) || 0);

  for (let i = 0; i < LEVEL_TIERS.length; i++) {
    const tier = LEVEL_TIERS[i];
    if (safeXp < tier.maxXp || i === LEVEL_TIERS.length - 1) {
      const currentXpInLevel = safeXp - tier.minXp;
      const xpNeededInLevel = tier.maxXp === 999999 ? 500 : (tier.maxXp - tier.minXp);
      const progressPercent = tier.maxXp === 999999
        ? 100
        : Math.min(100, Math.max(0, Math.round((currentXpInLevel / xpNeededInLevel) * 100)));

      return {
        level: tier.level,
        title: tier.title,
        currentXp: safeXp,
        currentXpInLevel: Math.max(0, currentXpInLevel),
        xpNeededInLevel,
        nextLevelXp: tier.maxXp,
        progressPercent,
        unlocks: tier.unlocks,
      };
    }
  }

  const lastTier = LEVEL_TIERS[LEVEL_TIERS.length - 1];
  return {
    level: 7,
    title: lastTier.title,
    currentXp: safeXp,
    currentXpInLevel: 500,
    xpNeededInLevel: 500,
    nextLevelXp: 999999,
    progressPercent: 100,
    unlocks: lastTier.unlocks,
  };
}

function checkLevelUp(oldXp, newXp) {
  const oldInfo = calculateLevel(oldXp);
  const newInfo = calculateLevel(newXp);

  if (newInfo.level > oldInfo.level) {
    return {
      didLevelUp: true,
      oldLevel: oldInfo.level,
      newLevel: newInfo.level,
      oldTitle: oldInfo.title,
      newTitle: newInfo.title,
      unlockedFeatures: newInfo.unlocks,
      coinBonus: 100, // +100 Coins reward on leveling up
    };
  }

  return {
    didLevelUp: false,
    level: newInfo.level,
    title: newInfo.title,
  };
}

function calculateComboReward(user, baseXP) {
  const level = user.level || 1;
  const consecutive = (user.consecutiveSolves || 0) + 1;

  // Level 3+ unlocks Challenge Combo
  let multiplier = 1.0;
  if (level >= 3) {
    if (consecutive === 2) {
      multiplier = 1.1; // +10%
    } else if (consecutive >= 3) {
      multiplier = 1.2; // +20%
    }
  }

  const finalXp = Math.round(baseXP * multiplier);
  return {
    baseXP,
    finalXp,
    multiplier,
    consecutiveSolves: consecutive,
    hasCombo: multiplier > 1.0,
  };
}

function evaluateStreak(user) {
  const now = new Date();
  if (!user.lastActiveDate) {
    user.streak = 1;
    user.lastActiveDate = now;
    return { streak: 1, streakUpdated: true, streakContinued: false };
  }

  const lastActive = new Date(user.lastActiveDate);
  const nowDateStr = now.toISOString().split('T')[0];
  const lastDateStr = lastActive.toISOString().split('T')[0];

  if (nowDateStr === lastDateStr) {
    return { streak: user.streak, streakUpdated: false, streakContinued: true };
  }

  const nowTime = new Date(nowDateStr).getTime();
  const lastTime = new Date(lastDateStr).getTime();
  const diffDays = Math.round((nowTime - lastTime) / (1000 * 60 * 60 * 24));

  if (diffDays === 1) {
    user.streak = (user.streak || 0) + 1;
    user.lastActiveDate = now;
    return { streak: user.streak, streakUpdated: true, streakContinued: true };
  } else {
    user.streak = 1;
    user.lastActiveDate = now;
    return { streak: 1, streakUpdated: true, streakContinued: false };
  }
}

async function checkAchievements(user, context = {}) {
  const allAchievements = await Achievement.find();
  const unlockedCodes = new Set((user.achievements || []).map((a) => a.code));
  const newlyUnlocked = [];

  const solvedCount = user.solvedChallenges ? user.solvedChallenges.length : 0;
  const bossCount = user.solvedChallenges
    ? user.solvedChallenges.filter((s) => s.isBoss).length
    : 0;
  const hardCount = user.solvedChallenges
    ? user.solvedChallenges.filter((s) => s.difficulty === 'Hard').length
    : 0;
  const dailyBattleCount = user.dailyBattleHistory
    ? user.dailyBattleHistory.filter((b) => b.passed).length
    : 0;

  for (const ach of allAchievements) {
    if (unlockedCodes.has(ach.code)) continue;

    let qualifies = false;
    switch (ach.requirementType) {
      case 'challenges_count':
        qualifies = solvedCount >= ach.requirementValue;
        break;
      case 'streak_days':
        qualifies = user.streak >= ach.requirementValue;
        break;
      case 'boss_slain':
        qualifies = bossCount >= ach.requirementValue;
        break;
      case 'hard_count':
        qualifies = hardCount >= ach.requirementValue;
        break;
      case 'daily_battles_count':
        qualifies = dailyBattleCount >= ach.requirementValue;
        break;
      case 'xp_total':
        qualifies = user.xp >= ach.requirementValue;
        break;
      case 'reach_level':
        qualifies = user.level >= ach.requirementValue;
        break;
      default:
        qualifies = false;
    }

    if (qualifies) {
      user.achievements.push({
        achievementId: ach._id,
        code: ach.code,
        unlockedAt: new Date(),
      });
      user.xp += ach.xpReward || 0;
      user.coins += ach.coinReward || 0;
      newlyUnlocked.push(ach);
    }
  }

  const levelInfo = calculateLevel(user.xp);
  user.level = levelInfo.level;
  user.title = levelInfo.title;

  return newlyUnlocked;
}

module.exports = {
  LEVEL_TIERS,
  calculateLevel,
  checkLevelUp,
  calculateComboReward,
  evaluateStreak,
  checkAchievements,
};
