const Submission = require('../models/Submission');
const User = require('../models/User');

/**
 * Deterministic, rule-based Problem Solving Autonomy Index Calculation.
 *
 * Autonomy Index represents the student's independent problem-solving performance.
 * It is NOT the same as correctness:
 * - Independent solve on first attempt without hints => 100% (highest autonomy)
 * - Retries after failed attempts reduce autonomy (-8 pts per fail before solve)
 * - Progressive hints reduce autonomy (Hint 1: -20, Hint 2: -40, Hint 3: -60)
 * - Unsolved problems with multiple failed attempts reduce autonomy (starts at 50, -10 per fail)
 * - Overall index is the mean problem autonomy score across all attempted problems.
 * - Score is strictly clamped between 1% and 100%. Never 0%, never > 100%, never fixed.
 *
 * @param {string|mongoose.Types.ObjectId} userId
 * @param {object} [userDoc] Optional pre-loaded User document
 * @returns {Promise<number>} Autonomy Index (1 - 100)
 */
async function calculateUserAutonomy(userId, userDoc = null) {
  try {
    const submissions = await Submission.find({ userId }).sort({ createdAt: 1 });

    // Fallback if no submissions exist in database yet
    if (!submissions || submissions.length === 0) {
      const user = userDoc || (await User.findById(userId));
      if (!user) return 100;

      const attempted = user.questionsAttempted || 0;
      const solved = user.questionsSolved || 0;
      const independent = user.solvedIndependently || 0;
      const hinted = user.solvedWithHints || 0;

      // Brand new user with no attempts yet starts at 100
      if (attempted === 0 && solved === 0) {
        return 100;
      }

      // Aggregate approximation if historical submissions were deleted
      const solvedCount = Math.max(1, solved);
      const baseRatio = (independent * 100 + hinted * 60) / solvedCount;
      const failedCount = Math.max(0, attempted - solved);
      const penalty = failedCount * 8;
      const rawScore = Math.round(baseRatio - penalty);
      return Math.max(1, Math.min(100, rawScore));
    }

    // Group submissions by distinct problem key
    return calculateAutonomyFromSubmissions(submissions);
  } catch (error) {
    console.error('[AutonomyService] Error calculating autonomy:', error);
    return 100;
  }
}

/**
 * Pure calculation function given a list of submission objects
 */
function calculateAutonomyFromSubmissions(submissions) {
  if (!submissions || submissions.length === 0) return 100;

  const problemMap = new Map();

  for (const sub of submissions) {
    const key = (
      sub.questionId ||
      sub.challengeId ||
      sub.questId ||
      sub.questionTitle ||
      'general'
    ).toString();

    if (!problemMap.has(key)) {
      problemMap.set(key, {
        isSolved: false,
        attempts: 0,
        failsBeforeSolve: 0,
        totalFails: 0,
        maxHintLevel: 0,
        syntaxGuidanceExhausted: false,
      });
    }

    const p = problemMap.get(key);
    p.attempts += 1;

    if (sub.syntaxGuidanceExhausted) {
      p.syntaxGuidanceExhausted = true;
    }

    const subHintLevel = Number(sub.hintLevelUsed) || (sub.hintsUsed ? 1 : 0);
    if (subHintLevel > p.maxHintLevel) {
      p.maxHintLevel = subHintLevel;
    }

    const isAccepted = sub.status === 'ACCEPTED' || sub.status === 'Accepted';

    if (isAccepted) {
      if (!p.isSolved) {
        p.isSolved = true;
      }
    } else {
      p.totalFails += 1;
      if (!p.isSolved) {
        p.failsBeforeSolve += 1;
      }
    }
  }

  const problemScores = [];

  for (const [, p] of problemMap.entries()) {
    let score = 100;

    if (p.isSolved) {
      // 1. Progressive hint deduction
      // No Hint: 100% yield (0 deduction)
      // Hint 1:   75% yield (20 deduction)
      // Hint 2:   50% yield (40 deduction)
      // Hint 3:   25% yield (60 deduction)
      const hintPenalty =
        p.maxHintLevel === 1 ? 20 :
        p.maxHintLevel === 2 ? 40 :
        p.maxHintLevel === 3 ? 60 : 0;

      // 2. Retry deduction: each failed attempt prior to successful solution deducts 8 pts (max 30 pts)
      const retryPenalty = Math.min(30, p.failsBeforeSolve * 8);

      // 3. Syntax error guidance penalty:
      // Fixed within allowed guidance: 0 penalty (Full autonomy contribution)
      // Fixed ONLY AFTER allowed guidance was exhausted: 15 pts deduction
      const syntaxPenalty = p.syntaxGuidanceExhausted ? 15 : 0;

      score = 100 - hintPenalty - retryPenalty - syntaxPenalty;
      score = Math.max(10, score);
    } else {
      score = Math.max(5, 50 - p.totalFails * 10);
    }

    problemScores.push(score);
  }

  if (problemScores.length === 0) {
    return 100;
  }

  const average = problemScores.reduce((sum, val) => sum + val, 0) / problemScores.length;
  const finalAutonomy = Math.round(average);

  return Math.max(1, Math.min(100, finalAutonomy));
}

/**
 * Calculates and persists the updated Autonomy Index on the User document in MongoDB.
 *
 * @param {string|mongoose.Types.ObjectId} userId
 * @returns {Promise<number>} Updated Autonomy Index
 */
async function updateUserAutonomy(userId) {
  try {
    const autonomy = await calculateUserAutonomy(userId);
    await User.findByIdAndUpdate(userId, { autonomyIndex: autonomy }, { new: true });
    return autonomy;
  } catch (error) {
    console.error('[AutonomyService] Error updating user autonomy:', error);
    return 100;
  }
}

module.exports = {
  calculateUserAutonomy,
  updateUserAutonomy,
  calculateAutonomyFromSubmissions,
};
