const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const Question = require('../models/Question');
const Challenge = require('../models/Challenge');
const Quest = require('../models/Quest');
const { getQuestionById, getNextQuestion } = require('../controllers/questionController');
const { getChallenge, getNextChallenge } = require('../controllers/challengeController');
const { getQuest, getNextQuest } = require('../controllers/questController');

function mockReqRes(params = {}, query = {}, user = null) {
  const req = {
    params,
    query,
    user,
    headers: {},
  };
  const res = {
    statusCode: 200,
    data: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.data = payload;
      return this;
    },
  };
  return { req, res };
}

async function runTests() {
  console.log('\n======================================================');
  console.log('🧪 RUNNING CODECRAFT DSA PROBLEM & NEXT QUESTION TESTS');
  console.log('======================================================\n');

  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error('❌ MONGODB_URI not found in server/.env');
    process.exit(1);
  }

  await mongoose.connect(mongoUri);
  console.log('✅ Connected to MongoDB Atlas successfully.');

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✅ PASS: ${message}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${message}`);
      failed++;
    }
  }

  try {
    // 1. Check DSA Problem Inventory
    console.log('\n--- 1. Testing DSA Problem Counts in Database ---');
    const dsaQuestions = await Question.find({ isDSA: true });
    const easyCount = dsaQuestions.filter((q) => q.difficulty === 'Easy').length;
    const medCount = dsaQuestions.filter((q) => q.difficulty === 'Medium').length;
    const hardCount = dsaQuestions.filter((q) => q.difficulty === 'Hard').length;

    console.log(`Total DSA Questions in Question collection: ${dsaQuestions.length}`);
    console.log(`Easy: ${easyCount}, Medium: ${medCount}, Hard: ${hardCount}`);
    assert(dsaQuestions.length > 0, `Found ${dsaQuestions.length} DSA questions in Question collection`);
    assert(easyCount > 0, `Easy DSA questions exist (${easyCount})`);
    assert(medCount > 0, `Medium DSA questions exist (${medCount})`);
    assert(hardCount > 0, `Hard DSA questions exist (${hardCount})`);

    // 2. Test Loading Easy, Medium, Hard DSA Problems through getQuestionById
    console.log('\n--- 2. Testing Problem Loading across Difficulties ---');
    const sampleEasy = dsaQuestions.find((q) => q.difficulty === 'Easy');
    const sampleMed = dsaQuestions.find((q) => q.difficulty === 'Medium');
    const sampleHard = dsaQuestions.find((q) => q.difficulty === 'Hard');

    for (const [diff, sample] of Object.entries({ Easy: sampleEasy, Medium: sampleMed, Hard: sampleHard })) {
      const { req, res } = mockReqRes({ id: sample._id.toString() });
      await getQuestionById(req, res, (err) => console.error(err));

      assert(res.statusCode === 200, `${diff} problem loaded with HTTP 200`);
      assert(res.data?.success === true, `${diff} problem returned success: true`);
      assert(res.data?.question?.title === sample.title, `${diff} problem title matches`);
      assert(
        !res.data?.question?.hiddenTestCases,
        `${diff} problem hiddenTestCases stripped for security`
      );
      assert(
        Array.isArray(res.data?.question?.sampleTestCases),
        `${diff} problem sampleTestCases is an array`
      );
      assert(
        typeof res.data?.question?.starterTemplates?.python === 'string' &&
        typeof res.data?.question?.starterTemplates?.c === 'string' &&
        typeof res.data?.question?.starterTemplates?.cpp === 'string',
        `${diff} starterTemplates strictly strings for Python, C, C++`
      );
    }

    // 3. Test Cross-Collection Resolution in getQuest (Used by UnderstandThenSolveArena for Hard problems)
    console.log('\n--- 3. Testing Cross-Collection Fallback in getQuest (Hard DSA mode) ---');
    if (sampleHard) {
      // Pass Question ID to getQuest (which looks in Quest first, then falls back to Question)
      const { req, res } = mockReqRes({ idOrSlug: sampleHard._id.toString() });
      await getQuest(req, res, (err) => console.error(err));

      assert(res.statusCode === 200, `Hard DSA problem resolved through getQuest with HTTP 200`);
      assert(res.data?.success === true, `getQuest returned success: true`);
      assert(res.data?.quest?._id.toString() === sampleHard._id.toString(), `getQuest ID matches`);
      assert(
        Boolean(res.data?.quest?.guidedWorkflow),
        `getQuest synthesized complete guidedWorkflow for scaffolding`
      );
      assert(
        Array.isArray(res.data?.quest?.guidedWorkflow?.keyConcepts) &&
        Array.isArray(res.data?.quest?.guidedWorkflow?.constraintsBreakdown) &&
        Array.isArray(res.data?.quest?.guidedWorkflow?.exampleWalkthrough) &&
        Array.isArray(res.data?.quest?.guidedWorkflow?.approachTradeoffs) &&
        Array.isArray(res.data?.quest?.guidedWorkflow?.progressiveHints) &&
        Array.isArray(res.data?.quest?.guidedWorkflow?.aiTakeaways),
        `All guidedWorkflow sub-arrays are non-null arrays (prevents .map crashes)`
      );
      assert(
        Boolean(res.data?.quest?.formalSpec),
        `formalSpec synthesized for cognitive scaffolding display`
      );
    }

    // 4. Test Cross-Collection Fallback in getChallenge
    console.log('\n--- 4. Testing Cross-Collection Fallback in getChallenge ---');
    if (sampleMed) {
      const { req, res } = mockReqRes({ idOrSlug: sampleMed._id.toString() });
      await getChallenge(req, res, (err) => console.error(err));

      assert(res.statusCode === 200, `Question ID resolved through getChallenge with HTTP 200`);
      assert(res.data?.success === true, `getChallenge returned success: true`);
      assert(res.data?.challenge?._id.toString() === sampleMed._id.toString(), `Challenge ID matches`);
      assert(
        typeof res.data?.challenge?.starterTemplates?.python === 'string',
        `Challenge starterTemplates.python is string`
      );
    }

    // 5. Test Next Question API (/api/questions/:id/next)
    console.log('\n--- 5. Testing Next Question Sequencing (/api/questions/:id/next) ---');
    if (sampleEasy) {
      const { req, res } = mockReqRes(
        { id: sampleEasy._id.toString() },
        { isDSA: 'true', difficulty: 'Easy' }
      );
      await getNextQuestion(req, res, (err) => console.error(err));

      assert(res.statusCode === 200, `getNextQuestion returned HTTP 200`);
      assert(res.data?.success === true, `getNextQuestion success is true`);
      assert(res.data?.totalCount > 0, `totalCount is ${res.data?.totalCount}`);
      assert(
        res.data?.nextQuestion === null || Boolean(res.data?.nextQuestion?._id),
        `nextQuestion properly formatted or completed`
      );
      if (res.data?.nextQuestion) {
        assert(
          res.data.nextQuestion._id.toString() !== sampleEasy._id.toString(),
          `nextQuestion advances beyond current question (${res.data.nextQuestion.title})`
        );
        assert(
          !res.data.nextQuestion.hiddenTestCases,
          `nextQuestion strips hiddenTestCases`
        );
      }
    }

    // 6. Test Next Challenge API (/api/challenges/:id/next)
    console.log('\n--- 6. Testing Next Challenge Sequencing (/api/challenges/:id/next) ---');
    const chal = await Challenge.findOne();
    if (chal) {
      const { req, res } = mockReqRes(
        { id: chal._id.toString() },
        { challengeType: chal.challengeType }
      );
      await getNextChallenge(req, res, (err) => console.error(err));

      assert(res.statusCode === 200, `getNextChallenge returned HTTP 200`);
      assert(res.data?.success === true, `getNextChallenge success is true`);
      assert(res.data?.totalCount > 0, `Next challenge totalCount > 0`);
    }

    // 7. Test Next Quest API (/api/quests/:id/next)
    console.log('\n--- 7. Testing Next Quest Sequencing (/api/quests/:id/next) ---');
    if (sampleHard) {
      const { req, res } = mockReqRes(
        { id: sampleHard._id.toString() },
        { mode: 'understand-then-solve' }
      );
      await getNextQuest(req, res, (err) => console.error(err));

      assert(res.statusCode === 200, `getNextQuest returned HTTP 200`);
      assert(res.data?.success === true, `getNextQuest success is true`);
    }

    // 8. Test Error Handling & 404 States
    console.log('\n--- 8. Testing 404 & Error States ---');
    const invalidId = '507f1f77bcf86cd799439011';
    {
      const { req, res } = mockReqRes({ id: invalidId });
      await getQuestionById(req, res, (err) => console.error(err));
      assert(res.statusCode === 404, `getQuestionById on invalid ID returns 404`);
      assert(res.data?.success === false, `getQuestionById success is false`);
    }
    {
      const { req, res } = mockReqRes({ idOrSlug: invalidId });
      await getQuest(req, res, (err) => console.error(err));
      assert(res.statusCode === 404, `getQuest on invalid ID returns 404`);
      assert(res.data?.success === false, `getQuest success is false`);
    }
    {
      const { req, res } = mockReqRes({ idOrSlug: invalidId });
      await getChallenge(req, res, (err) => console.error(err));
      assert(res.statusCode === 404, `getChallenge on invalid ID returns 404`);
      assert(res.data?.success === false, `getChallenge success is false`);
    }

    console.log('\n======================================================');
    console.log(`🏁 TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
    console.log('======================================================\n');

    await mongoose.disconnect();
    if (failed > 0) process.exit(1);
    process.exit(0);
  } catch (error) {
    console.error('❌ Test suite execution error:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
}

runTests();
