const User = require('../models/User');
const Question = require('../models/Question');
const Roadmap = require('../models/Roadmap');

const SKILL_REQUIREMENTS = {
  Beginner: {
    requiredDifficulty: 'Easy',
    requiredCount: 10,
    description: 'Solve 10 Easy problems to demonstrate fundamental programming competence.',
  },
  Intermediate: {
    requiredDifficulty: 'Medium',
    requiredCount: 5,
    description: 'Solve 5 Medium problems to demonstrate intermediate algorithmic thinking.',
  },
  Advanced: {
    requiredDifficulty: 'Hard',
    requiredCount: 2,
    description: 'Solve 2 Hard problems to prove advanced problem-solving mastery.',
  },
};

const GATED_MODES = ['dsa', 'hard-challenges'];

/**
 * Standardize difficulty to Easy, Medium, Hard
 */
function normalizeDifficulty(rawDiff) {
  const d = String(rawDiff || '').toLowerCase().trim();
  if (d.includes('hard') || d.includes('advanced') || d.includes('expert') || d.includes('boss')) return 'Hard';
  if (d.includes('medium') || d.includes('intermediate') || d.includes('grind')) return 'Medium';
  return 'Easy';
}

/**
 * Calculate user's qualifying question progress based on their selected skill level
 */
function calculateQualifyingProgress(user) {
  const level = user.selectedLevel || 'Beginner';
  const req = SKILL_REQUIREMENTS[level] || SKILL_REQUIREMENTS.Beginner;
  const targetDiff = req.requiredDifficulty;

  const completedList = user.completedQuestions || [];
  const uniqueQualifyingMap = new Map();

  for (const item of completedList) {
    const qId = item.questionId ? item.questionId.toString() : null;
    if (!qId) continue;

    const diff = normalizeDifficulty(item.difficulty);
    if (diff === targetDiff) {
      if (!uniqueQualifyingMap.has(qId)) {
        uniqueQualifyingMap.set(qId, item);
      }
    }
  }

  const completedCount = uniqueQualifyingMap.size;
  const requiredCount = req.requiredCount;
  const remainingCount = Math.max(0, requiredCount - completedCount);
  const isSatisfied = completedCount >= requiredCount;

  return {
    level,
    requiredDifficulty: targetDiff,
    requiredCount,
    completedCount,
    remainingCount,
    isSatisfied,
    description: req.description,
  };
}

/**
 * Record a verified question completion and re-evaluate unlock criteria
 */
async function recordQuestionCompletion(user, question, language = 'Python') {
  if (!question || !user) return { isFirstSolve: false, newlyUnlockedDSA: false };

  const qId = question._id.toString();
  const qDifficulty = normalizeDifficulty(question.difficulty);

  if (!user.completedQuestions) user.completedQuestions = [];
  if (!user.completedQuests) user.completedQuests = [];

  const alreadyRecorded = user.completedQuestions.some(
    (item) => item.questionId && item.questionId.toString() === qId
  );

  let isFirstSolve = false;
  if (!alreadyRecorded) {
    isFirstSolve = true;
    user.completedQuestions.push({
      questionId: question._id,
      difficulty: qDifficulty,
      language: language || 'Python',
      solvedAt: new Date(),
    });

    if (!user.completedQuests.some((id) => id.toString() === qId)) {
      user.completedQuests.push(question._id);
    }
  }

  // Update languageProgress
  const normLang = language.charAt(0).toUpperCase() + language.slice(1).toLowerCase();
  const targetLangKey = ['Python', 'Java', 'C', 'C++', 'JavaScript'].find(
    (l) => l.toLowerCase() === normLang.toLowerCase()
  ) || 'Python';

  if (!user.languageProgress) user.languageProgress = new Map();
  let langProg = user.languageProgress.get(targetLangKey);
  if (!langProg) {
    langProg = {
      completedTopics: [],
      completedQuestions: [],
      currentTopic: 'Variables',
      totalPoints: 0,
      completionPercentage: 0,
      roadmapCompleted: false,
    };
  }

  if (isFirstSolve && !langProg.completedQuestions?.some((id) => id.toString() === qId)) {
    if (!langProg.completedQuestions) langProg.completedQuestions = [];
    langProg.completedQuestions.push(question._id);
    user.languageProgress.set(targetLangKey, langProg);
  }

  // Re-evaluate skill-based unlock
  const qual = calculateQualifyingProgress(user);
  let newlyUnlockedDSA = false;

  if (qual.isSatisfied && !user.dsaUnlocked) {
    user.dsaUnlocked = true;
    newlyUnlockedDSA = true;

    if (!user.gatedModes) user.gatedModes = new Map();
    user.gatedModes.set('dsa', true);
    user.gatedModes.set('hardChallenges', true);
  }

  return {
    isFirstSolve,
    newlyUnlockedDSA,
    qualifyingProgress: qual,
  };
}

/**
 * Check if a language roadmap has been fully completed
 */
async function checkAndRecordRoadmapCompletion(user, language) {
  const normLang = language.charAt(0).toUpperCase() + language.slice(1).toLowerCase();
  const langKey = ['Python', 'Java', 'C', 'C++'].find((l) => l.toLowerCase() === normLang.toLowerCase()) || 'Python';

  const roadmapDoc = await Roadmap.findOne({ language: langKey });
  if (!roadmapDoc || !roadmapDoc.stages?.length) return { completed: false };

  // Only non-DSA stages count toward the roadmap completion requirement
  const coreStages = roadmapDoc.stages.filter((s) => !s.isDSA);
  const totalCoreTopics = coreStages.reduce((sum, s) => sum + (s.topics?.length || 0), 0);

  const langProg = user.languageProgress?.get(langKey);
  const userCompletedTopics = new Set(langProg?.completedTopics || []);

  const completedCoreCount = coreStages.reduce((sum, s) => {
    return sum + (s.topics || []).filter((t) => userCompletedTopics.has(t.topicId)).length;
  }, 0);

  const isComplete = totalCoreTopics > 0 && completedCoreCount >= totalCoreTopics;

  if (isComplete) {
    if (langProg) {
      langProg.roadmapCompleted = true;
      langProg.completionPercentage = 100;
      langProg.completedAt = langProg.completedAt || new Date();
      user.languageProgress.set(langKey, langProg);
    }

    if (!user.unlockedDsaLanguages) user.unlockedDsaLanguages = [];
    if (!user.unlockedDsaLanguages.includes(langKey)) {
      user.unlockedDsaLanguages.push(langKey);
    }
  }

  return {
    completed: isComplete,
    completedCoreCount,
    totalCoreTopics,
    percentage: totalCoreTopics > 0 ? Math.round((completedCoreCount / totalCoreTopics) * 100) : 0,
  };
}

/**
 * Get full progression state for dashboard & navigation
 */
async function getFullProgressionState(user) {
  const qual = calculateQualifyingProgress(user);
  const primaryLangs = ['Python', 'Java', 'C', 'C++'];
  const languageStatus = {};

  for (const lang of primaryLangs) {
    const langProg = user.languageProgress?.get(lang);
    const roadmapDoc = await Roadmap.findOne({ language: lang }).select('stages');
    const coreStages = roadmapDoc?.stages?.filter((s) => !s.isDSA) || [];
    const totalTopics = coreStages.reduce((sum, s) => sum + (s.topics?.length || 0), 0) || 10;
    const completedTopics = langProg?.completedTopics?.length || 0;
    const isRoadmapCompleted = Boolean(langProg?.roadmapCompleted) || (totalTopics > 0 && completedTopics >= totalTopics);

    // Can access language DSA only if global DSA is unlocked AND roadmap is completed
    const canAccessDSA = Boolean(user.dsaUnlocked && isRoadmapCompleted);

    let dsaLockReason = null;
    if (!canAccessDSA) {
      if (!user.dsaUnlocked && !isRoadmapCompleted) {
        dsaLockReason = `Complete ${qual.remainingCount} more ${qual.requiredDifficulty} questions AND complete the ${lang} roadmap.`;
      } else if (!user.dsaUnlocked) {
        dsaLockReason = `Complete ${qual.remainingCount} more ${qual.requiredDifficulty} questions to unlock DSA.`;
      } else {
        dsaLockReason = `Complete the ${lang} roadmap to unlock ${lang}-specific DSA practice.`;
      }
    }

    languageStatus[lang] = {
      language: lang,
      completed: isRoadmapCompleted,
      totalTopics,
      completedTopics,
      percentage: totalTopics > 0 ? Math.min(100, Math.round((completedTopics / totalTopics) * 100)) : 0,
      canAccessDSA,
      dsaLockReason,
    };
  }

  let promptMessage = '';
  if (!qual.isSatisfied) {
    promptMessage = `Complete ${qual.remainingCount} more ${qual.requiredDifficulty} question${qual.remainingCount === 1 ? '' : 's'} to unlock DSA and additional modes.`;
  } else {
    promptMessage = 'DSA and advanced practice modes are unlocked!';
  }

  return {
    selectedLevel: qual.level,
    onboardingCompleted: Boolean(user.onboardingCompleted),
    requiredDifficulty: qual.requiredDifficulty,
    requiredCount: qual.requiredCount,
    completedCount: qual.completedCount,
    remainingCount: qual.remainingCount,
    dsaUnlocked: Boolean(user.dsaUnlocked),
    gatedModes: {
      dsa: Boolean(user.dsaUnlocked),
      hardChallenges: Boolean(user.dsaUnlocked),
    },
    unlockedDsaLanguages: user.unlockedDsaLanguages || [],
    promptMessage,
    languageStatus,
  };
}

module.exports = {
  SKILL_REQUIREMENTS,
  GATED_MODES,
  normalizeDifficulty,
  calculateQualifyingProgress,
  recordQuestionCompletion,
  checkAndRecordRoadmapCompletion,
  getFullProgressionState,
};
