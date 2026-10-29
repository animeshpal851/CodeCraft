/**
 * Integration Test: Four Language Roadmaps + Skill-Based Progression + DSA Unlocking
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Question = require('../models/Question');
const Roadmap = require('../models/Roadmap');
const progressionService = require('../services/progressionService');
const { getRoadmapOverview, getRoadmap } = require('../controllers/roadmapController');

async function runTests() {
  console.log('=== STARTING FOUR ROADMAPS & PROGRESSION INTEGRATION TESTS ===\n');
  await mongoose.connect(process.env.MONGODB_URI);

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✓ PASS: ${message}`);
      passed++;
    } else {
      console.error(`  ✗ FAIL: ${message}`);
      failed++;
    }
  }

  try {
    // -------------------------------------------------------------
    // Test 1: Verify 4 Primary Language Roadmaps in DB
    // -------------------------------------------------------------
    console.log('[Test 1] Verify 4 Primary Language Roadmaps in DB');
    const primaryLangs = ['Python', 'Java', 'C++', 'C#'];
    for (const lang of primaryLangs) {
      const rm = await Roadmap.findOne({ language: lang });
      assert(Boolean(rm), `Roadmap document exists for ${lang}`);
      assert(rm?.stages?.length === 8, `${lang} has exactly 8 structured stages (6 core + 2 DSA)`);

      const coreStages = rm.stages.filter((s) => !s.isDSA);
      const dsaStages = rm.stages.filter((s) => s.isDSA);
      assert(coreStages.length === 6, `${lang} has 6 core stages`);
      assert(dsaStages.length === 2, `${lang} has 2 dedicated DSA stages`);

      // Verify DSA topics (Arrays & Strings, Searching & Sorting, Recursion, Linked Lists, Stacks & Queues, Trees & Graphs)
      const dsaTopicNames = dsaStages.flatMap((s) => s.topics.map((t) => t.name));
      assert(
        dsaTopicNames.includes('Arrays & Strings') &&
        dsaTopicNames.includes('Searching & Sorting') &&
        dsaTopicNames.includes('Recursion') &&
        dsaTopicNames.includes('Linked Lists') &&
        dsaTopicNames.includes('Stacks & Queues') &&
        dsaTopicNames.includes('Trees & Graphs'),
        `${lang} DSA contains all 6 required modules (Arrays & Strings, Searching & Sorting, Recursion, Linked Lists, Stacks & Queues, Trees & Graphs)`
      );
    }

    // -------------------------------------------------------------
    // Test 2: Verify Roadmap Overview Controller
    // -------------------------------------------------------------
    console.log('\n[Test 2] Verify Roadmap Overview Controller API');
    let overviewResponse = null;
    const reqMock = { user: null };
    const resMock = {
      status: (code) => ({
        json: (data) => {
          overviewResponse = { code, data };
        },
      }),
    };

    await getRoadmapOverview(reqMock, resMock, (err) => { throw err; });
    assert(overviewResponse?.code === 200, 'getRoadmapOverview returns HTTP 200');
    assert(overviewResponse?.data?.languages?.length === 4, 'Overview returns exactly 4 primary language cards');
    const returnedLangs = overviewResponse?.data?.languages?.map((c) => c.language);
    assert(
      JSON.stringify(returnedLangs) === JSON.stringify(['Python', 'Java', 'C++', 'C#']),
      'Overview returned languages match [Python, Java, C++, C#]'
    );

    // -------------------------------------------------------------
    // Test 3: Skill-Based Progression Rules
    // -------------------------------------------------------------
    console.log('\n[Test 3] Skill-Based Progression Requirements Calculation');

    // Beginner test
    const dummyUserBeginner = {
      selectedLevel: 'Beginner',
      completedQuestions: [
        { questionId: new mongoose.Types.ObjectId(), difficulty: 'Easy' },
        { questionId: new mongoose.Types.ObjectId(), difficulty: 'Easy' },
        { questionId: new mongoose.Types.ObjectId(), difficulty: 'Medium' }, // Should NOT count for Beginner's 10 Easy
      ],
    };
    const begProg = progressionService.calculateQualifyingProgress(dummyUserBeginner);
    assert(begProg.level === 'Beginner', 'Level is Beginner');
    assert(begProg.requiredDifficulty === 'Easy', 'Beginner requires Easy questions');
    assert(begProg.requiredCount === 10, 'Beginner requires 10 Easy questions');
    assert(begProg.completedCount === 2, 'Medium question did not count towards Easy requirement');
    assert(begProg.remainingCount === 8, 'Remaining count is 8 (10 - 2)');
    assert(!begProg.isSatisfied, 'Beginner requirement is not satisfied yet');

    // Intermediate test
    const dummyUserIntermediate = {
      selectedLevel: 'Intermediate',
      completedQuestions: [
        { questionId: new mongoose.Types.ObjectId(), difficulty: 'Medium' },
        { questionId: new mongoose.Types.ObjectId(), difficulty: 'Medium' },
        { questionId: new mongoose.Types.ObjectId(), difficulty: 'Medium' },
        { questionId: new mongoose.Types.ObjectId(), difficulty: 'Medium' },
        { questionId: new mongoose.Types.ObjectId(), difficulty: 'Medium' },
      ],
    };
    const medProg = progressionService.calculateQualifyingProgress(dummyUserIntermediate);
    assert(medProg.requiredDifficulty === 'Medium', 'Intermediate requires Medium questions');
    assert(medProg.requiredCount === 5, 'Intermediate requires 5 Medium questions');
    assert(medProg.completedCount === 5, 'All 5 Medium questions counted');
    assert(medProg.isSatisfied === true, 'Intermediate requirement is satisfied');

    // Advanced test
    const dummyUserAdvanced = {
      selectedLevel: 'Advanced',
      completedQuestions: [
        { questionId: new mongoose.Types.ObjectId(), difficulty: 'Hard' },
        { questionId: new mongoose.Types.ObjectId(), difficulty: 'Hard' },
      ],
    };
    const advProg = progressionService.calculateQualifyingProgress(dummyUserAdvanced);
    assert(advProg.requiredDifficulty === 'Hard', 'Advanced requires Hard questions');
    assert(advProg.requiredCount === 2, 'Advanced requires 2 Hard questions');
    assert(advProg.completedCount === 2, '2 Hard questions counted');
    assert(advProg.isSatisfied === true, 'Advanced requirement is satisfied');

    // Duplicate solves anti-exploit test
    const dupQuestionId = new mongoose.Types.ObjectId();
    const dummyUserDuplicates = {
      selectedLevel: 'Advanced',
      completedQuestions: [
        { questionId: dupQuestionId, difficulty: 'Hard' },
        { questionId: dupQuestionId, difficulty: 'Hard' }, // Duplicate solve!
      ],
    };
    const dupProg = progressionService.calculateQualifyingProgress(dummyUserDuplicates);
    assert(dupProg.completedCount === 1, 'Duplicate solve of same question counted only ONCE');
    assert(!dupProg.isSatisfied, 'Duplicate does not satisfy requirement');

    // -------------------------------------------------------------
    // Test 4: Dual DSA Gating Logic (Global Qualifying + Roadmap Core)
    // -------------------------------------------------------------
    console.log('\n[Test 4] Dual DSA Gating Logic');
    const testUser = new User({
      username: 'testprogression_' + Date.now(),
      email: `test_${Date.now()}@codecraft.test`,
      password: 'Password123!',
      selectedLevel: 'Beginner',
      onboardingCompleted: true,
      dsaUnlocked: false,
      languageProgress: new Map(),
    });

    // Case 4A: User has NOT completed qualifying questions, and NOT completed roadmap
    const state4A = await progressionService.getFullProgressionState(testUser);
    assert(state4A.dsaUnlocked === false, 'Case 4A: Global DSA is locked');
    assert(state4A.languageStatus.Python.canAccessDSA === false, 'Case 4A: Python DSA is locked');

    // Case 4B: User fulfills qualifying questions (10 Easy) but has NOT completed Python roadmap
    testUser.completedQuestions = [];
    for (let i = 0; i < 10; i++) {
      testUser.completedQuestions.push({
        questionId: new mongoose.Types.ObjectId(),
        difficulty: 'Easy',
        language: 'Python',
        solvedAt: new Date(),
      });
    }
    const qual4B = progressionService.calculateQualifyingProgress(testUser);
    assert(qual4B.isSatisfied === true, '10 unique Easy questions satisfies qualifying requirement');
    testUser.dsaUnlocked = true;

    const state4B = await progressionService.getFullProgressionState(testUser);
    assert(state4B.dsaUnlocked === true, 'Global DSA is now unlocked');
    assert(state4B.languageStatus.Python.canAccessDSA === false, 'Python dedicated DSA is STILL locked because Python roadmap is incomplete');

    // Case 4C: User completes Python core roadmap topics
    const pyRoadmap = await Roadmap.findOne({ language: 'Python' });
    const pyCoreTopics = pyRoadmap.stages.filter((s) => !s.isDSA).flatMap((s) => s.topics.map((t) => t.topicId));

    testUser.languageProgress.set('Python', {
      completedTopics: pyCoreTopics,
      completedQuestions: [],
      currentTopic: 'python-exceptions-debugging',
      totalPoints: 1000,
      completionPercentage: 100,
      roadmapCompleted: true,
    });

    const completionCheck = await progressionService.checkAndRecordRoadmapCompletion(testUser, 'Python');
    assert(completionCheck.completed === true, 'Python core roadmap check confirms 100% core stage completion');

    const state4C = await progressionService.getFullProgressionState(testUser);
    assert(state4C.languageStatus.Python.canAccessDSA === true, 'Case 4C: Python dedicated DSA is now fully UNLOCKED (both conditions met!)');
    assert(state4C.languageStatus.Java.canAccessDSA === false, 'Java DSA remains locked because Java roadmap is not complete yet');

    console.log(`\n=== TEST SUMMARY: ${passed} PASSED, ${failed} FAILED ===\n`);
  } catch (err) {
    console.error('Test execution error:', err);
    failed++;
  } finally {
    await mongoose.disconnect();
    process.exit(failed > 0 ? 1 : 0);
  }
}

runTests();
