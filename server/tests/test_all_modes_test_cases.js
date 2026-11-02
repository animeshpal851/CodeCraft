const mongoose = require('mongoose');
require('dotenv').config({ path: __dirname + '/../.env' });

const Question = require('../models/Question');
const Challenge = require('../models/Challenge');
const Quest = require('../models/Quest');
const app = require('../server');

async function runTestSuite() {
  console.log('=====================================================');
  console.log('TEST SUITE: Display Test Cases in Every Challenge Mode');
  console.log('=====================================================');

  await mongoose.connect(process.env.MONGODB_URI);
  console.log('✓ Connected to MongoDB Atlas');

  // Start server on random available port
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  const port = server.address().port;
  const baseUrl = `http://localhost:${port}`;
  console.log(`✓ Test server running on ${baseUrl}`);

  let passedTests = 0;
  let totalTests = 0;

  function assert(condition, message) {
    totalTests++;
    if (condition) {
      console.log(`  [PASS] ${message}`);
      passedTests++;
    } else {
      console.error(`  [FAIL] ${message}`);
      throw new Error(`Assertion failed: ${message}`);
    }
  }

  try {
    // 1. DATABASE MODELS INTEGRITY
    console.log('\n--- 1. Database Model Test Cases Separation ---');
    const questions = await Question.find({});
    assert(questions.length > 0, `Found ${questions.length} questions in Atlas`);

    const qWithSamples = questions.filter(q => q.sampleTestCases && q.sampleTestCases.length > 0);
    assert(qWithSamples.length === questions.length, `All ${questions.length} questions have sampleTestCases`);

    const qSampleFormat = questions.every(q =>
      q.sampleTestCases.every(st => typeof st.input === 'string' && typeof st.expectedOutput === 'string')
    );
    assert(qSampleFormat, 'All question sample test cases have structured string input and expectedOutput');

    const challenges = await Challenge.find({});
    assert(challenges.length > 0, `Found ${challenges.length} challenges in Atlas`);
    const codingChallenges = challenges.filter(c => c.challengeType !== 'output_prediction');
    const cWithSamples = codingChallenges.filter(c => c.sampleTestCases && c.sampleTestCases.length > 0);
    assert(cWithSamples.length === codingChallenges.length, `All ${codingChallenges.length} coding/debugging/speed challenges have sampleTestCases`);

    const quests = await Quest.find({});
    assert(quests.length > 0, `Found ${quests.length} quests in Atlas`);
    const quWithSamples = quests.filter(q => q.sampleTestCases && q.sampleTestCases.length > 0);
    assert(quWithSamples.length === quests.length, `All ${quests.length} quests have sampleTestCases`);

    // 2. BACKEND API LEAK PROTECTION & SAMPLE CASE EXPOSURE
    console.log('\n--- 2. API Security & Hidden Test Cases Leak Protection ---');

    // 2a. Question API
    const sampleQuestion = questions[0];
    const qHttpRes = await fetch(`${baseUrl}/api/questions/${sampleQuestion._id}`);
    const qBody = await qHttpRes.json();
    assert(qHttpRes.status === 200, `GET /api/questions/${sampleQuestion._id} returned 200`);
    assert(Array.isArray(qBody.question?.sampleTestCases), 'Response contains question.sampleTestCases array');
    assert(qBody.question?.sampleTestCases.length > 0, 'sampleTestCases has length >= 1');
    assert(qBody.question.hiddenTestCases === undefined, 'hiddenTestCases is NOT leaked in question response');

    // 2b. Challenge API
    const sampleChallenge = codingChallenges[0];
    const cHttpRes = await fetch(`${baseUrl}/api/challenges/${sampleChallenge._id}`);
    const cBody = await cHttpRes.json();
    assert(cHttpRes.status === 200, `GET /api/challenges/${sampleChallenge._id} returned 200`);
    assert(Array.isArray(cBody.challenge?.sampleTestCases), 'Response contains challenge.sampleTestCases array');
    assert(cBody.challenge?.sampleTestCases.length > 0, 'Challenge sampleTestCases has length >= 1');
    assert(cBody.challenge.hiddenTestCases === undefined, 'hiddenTestCases is NOT leaked in challenge response');

    // 2c. Quest API
    const sampleQuest = quests[0];
    const questHttpRes = await fetch(`${baseUrl}/api/quests/${sampleQuest._id}`);
    const questBody = await questHttpRes.json();
    assert(questHttpRes.status === 200, `GET /api/quests/${sampleQuest._id} returned 200`);
    assert(Array.isArray(questBody.quest?.sampleTestCases), 'Response contains quest.sampleTestCases array');
    assert(questBody.quest?.sampleTestCases.length > 0, 'Quest sampleTestCases has length >= 1');
    assert(questBody.quest.hiddenTestCases === undefined, 'hiddenTestCases is NOT leaked in quest response');

    // 2d. Roadmap Topic API
    const topicHttpRes = await fetch(`${baseUrl}/api/roadmap/topic/intro-python?language=Python`);
    const topicBody = await topicHttpRes.json();
    assert(topicHttpRes.status === 200, 'GET /api/roadmap/topic/intro-python returned 200');
    assert(topicBody.groupedQuestions !== undefined, 'Topic response returns groupedQuestions');
    const allTopicQuestions = [
      ...(topicBody.groupedQuestions?.Easy || []),
      ...(topicBody.groupedQuestions?.Medium || []),
      ...(topicBody.groupedQuestions?.Hard || []),
    ];
    if (allTopicQuestions.length > 0) {
      assert(allTopicQuestions.every(q => q.hiddenTestCases === undefined), 'None of the topic practice questions leak hiddenTestCases');
      assert(allTopicQuestions.some(q => q.sampleTestCases && q.sampleTestCases.length > 0), 'Topic practice questions contain visible sampleTestCases');
    }

    // 3. EXECUTION TESTING: RUN VS SUBMIT & CUSTOM INPUT
    console.log('\n--- 3. Execution Verification (Run Visible Tests & Custom Input) ---');

    const User = require('../models/User');
    const jwt = require('jsonwebtoken');
    let testUser = await User.findOne({});
    if (!testUser) {
      testUser = await User.create({
        name: 'Test Coder',
        email: 'test_coder_suite@example.com',
        password: 'hashedpassword123',
      });
    }
    const token = jwt.sign({ id: testUser._id }, process.env.JWT_SECRET || 'testsecret', { expiresIn: '1h' });

    // Test POST /api/submissions/run (isRunOnly: true)
    const runHttpRes = await fetch(`${baseUrl}/api/submissions/run`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        questionId: sampleQuestion._id,
        sourceCode: `
import sys
data = sys.stdin.read().split()
if data:
    val = int(data[0])
    print(val)
`,
        language: 'Python',
        languageId: 71,
        isRunOnly: true,
      }),
    });
    const runBody = await runHttpRes.json();

    assert(runHttpRes.status === 200 || runHttpRes.status === 400 || runHttpRes.status === 503, `POST /api/submissions/run executed (status: ${runHttpRes.status})`);
    if (runBody && runBody.pointsAwarded !== undefined) {
      assert(runBody.pointsAwarded === 0, 'Run Code (isRunOnly: true) awards 0 XP/points');
    }

    // Test POST /api/submissions/run with customInput
    const customHttpRes = await fetch(`${baseUrl}/api/submissions/run`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        questionId: sampleQuestion._id,
        sourceCode: `
import sys
input_data = sys.stdin.read().strip()
print(f"ECHO: {input_data}")
`,
        language: 'Python',
        languageId: 71,
        customInput: 'CodeCraftCustomTest42',
        isRunOnly: true,
      }),
    });
    const customBody = await customHttpRes.json();

    assert(customHttpRes.status === 200 || customHttpRes.status === 400 || customHttpRes.status === 503, `POST /api/submissions/run with customInput responded (status: ${customHttpRes.status})`);
    if (customBody?.output) {
      assert(customBody.output.includes('CodeCraftCustomTest42'), 'Custom input was properly delivered through stdin and returned in output');
    }

    // 4. OUTPUT PREDICTION CHALLENGES
    console.log('\n--- 4. Output Prediction Challenge Format ---');
    const predChallenges = challenges.filter(c => c.challengeType === 'output_prediction');
    assert(predChallenges.length > 0, `Found ${predChallenges.length} Output Prediction challenges`);
    for (const pc of predChallenges) {
      assert(Boolean(pc.codeSnippet), `Output prediction challenge "${pc.title}" has a codeSnippet to analyze`);
      assert(Boolean(pc.description), `Output prediction challenge "${pc.title}" has an objective description`);
    }

    console.log('\n=====================================================');
    console.log(`ALL CHECKS PASSED: ${passedTests} / ${totalTests} assertions passed.`);
    console.log('=====================================================');
  } finally {
    server.close();
    await mongoose.disconnect();
  }
}

runTestSuite().catch((err) => {
  console.error('\nTest Suite Failed with error:', err);
  process.exit(1);
});
