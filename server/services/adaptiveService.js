const Challenge = require('../models/Challenge');
const DailyChallenge = require('../models/DailyChallenge');
const Submission = require('../models/Submission');

/**
 * Calculates improvement percentage deterministically based on historical vs recent performance
 */
function calculateImprovementPercentage(recentAccuracy = 100, historicalAccuracy = 100) {
  const previous = Math.max(1, historicalAccuracy);
  const diff = recentAccuracy - previous;
  const rawPct = (diff / previous) * 100;
  return Math.round(Math.min(100, Math.max(-50, rawPct)));
}

/**
 * Evaluates concept metrics and accuracy for a user in a specific language
 */
async function evaluateUserSkillProfile(user, language) {
  const langKey = language || user.preferredLanguage || 'Python';
  const submissions = await Submission.find({
    userId: user._id,
    language: langKey.toLowerCase(),
  })
    .populate('challengeId')
    .sort({ createdAt: -1 })
    .limit(30);

  const conceptStats = {};
  let totalPassed = 0;
  let totalEvaluated = 0;

  submissions.forEach((sub) => {
    const concept = sub.challengeId?.concept || 'general';
    if (!conceptStats[concept]) {
      conceptStats[concept] = { total: 0, passed: 0 };
    }
    conceptStats[concept].total += 1;
    totalEvaluated += 1;
    if (sub.status === 'Accepted') {
      conceptStats[concept].passed += 1;
      totalPassed += 1;
    }
  });

  const weakConcepts = [];
  const masteredConcepts = [];

  Object.entries(conceptStats).forEach(([concept, stat]) => {
    const acc = Math.round((stat.passed / Math.max(1, stat.total)) * 100);
    if (acc < 65 && stat.total >= 1) {
      weakConcepts.push(concept);
    } else if (acc >= 85 && stat.total >= 1) {
      masteredConcepts.push(concept);
    }
  });

  const recentAccuracy = totalEvaluated > 0 ? Math.round((totalPassed / totalEvaluated) * 100) : 100;
  const historicalAccuracy = user.improvementStats?.historicalAccuracy || recentAccuracy;
  const improvementPercentage = calculateImprovementPercentage(recentAccuracy, historicalAccuracy);

  return {
    recentAccuracy,
    historicalAccuracy,
    improvementPercentage,
    weakConcepts,
    masteredConcepts,
    conceptStats,
  };
}

/**
 * Selects or generates today's personalized adaptive daily challenge
 */
async function getOrCreateDailyChallenge(user, targetLanguage) {
  const lang = targetLanguage || user.preferredLanguage || 'Python';
  const todayStr = new Date().toISOString().split('T')[0];

  // 1. Check if user already has an assigned challenge for today
  let daily = await DailyChallenge.findOne({
    userId: user._id,
    date: todayStr,
    language: lang,
  }).populate('challengeId');

  if (daily) {
    return daily;
  }

  // 2. Evaluate user skill profile for targeted challenge selection
  const profile = await evaluateUserSkillProfile(user, lang);

  // 3. Determine target difficulty
  let targetDifficulty = 'Beginner';
  if (profile.recentAccuracy > 85 && user.level >= 3) {
    targetDifficulty = 'Intermediate';
  } else if (profile.recentAccuracy < 55) {
    targetDifficulty = 'Beginner';
  }

  // 4. Look for an eligible challenge matching weak concept first, then target difficulty
  let query = {
    supportedLanguages: lang.toLowerCase(),
  };

  if (profile.weakConcepts.length > 0) {
    query.concept = { $in: profile.weakConcepts };
  }

  let eligibleChallenges = await Challenge.find(query);
  if (eligibleChallenges.length === 0) {
    eligibleChallenges = await Challenge.find({ supportedLanguages: lang.toLowerCase() });
  }

  if (eligibleChallenges.length === 0) {
    eligibleChallenges = await Challenge.find({});
  }

  const selectedChallenge =
    eligibleChallenges[Math.floor(Math.random() * eligibleChallenges.length)] ||
    eligibleChallenges[0];

  // 5. Create new DailyChallenge entry for today
  daily = await DailyChallenge.create({
    userId: user._id,
    challengeId: selectedChallenge._id,
    language: lang,
    date: todayStr,
    difficulty: selectedChallenge.difficulty || targetDifficulty,
    concept: selectedChallenge.concept || 'fundamentals',
    status: 'pending',
    xpReward: 25,
    coinReward: 30,
    bonusXpReward: 15,
    accuracy: profile.recentAccuracy,
    improvementPercentage: profile.improvementPercentage,
  });

  return await DailyChallenge.findById(daily._id).populate('challengeId');
}

module.exports = {
  calculateImprovementPercentage,
  evaluateUserSkillProfile,
  getOrCreateDailyChallenge,
};
