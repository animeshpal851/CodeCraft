const http = require('http');
const mongoose = require('mongoose');
const axios = require('axios');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Load routes
app.use('/api/auth', require('../routes/authRoutes'));
app.use('/api/questions', require('../routes/questionRoutes'));
app.use('/api/roadmap', require('../routes/roadmapRoutes'));
app.use('/api/progress', require('../routes/progressRoutes'));
app.use('/api/submissions', require('../routes/submissionRoutes'));

async function runTests() {
  console.log('====================================================');
  console.log('🎓 Testing CodeCraft Educational Platform Core Engine');
  console.log('====================================================');

  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://localhost:27017/codecraft';
  await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 15000 });

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(5099, resolve));
  const client = axios.create({ baseURL: 'http://127.0.0.1:5099' });

  const testEmail = `test_student_${Date.now()}@codecraft.dev`;
  let authToken = '';
  let userId = '';

  // 1. Register
  console.log('\n[1] Testing Student Registration...');
  const regRes = await client.post('/api/auth/register', {
    username: `student_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    email: testEmail,
    password: 'Password@123',
    confirmPassword: 'Password@123',
  });

  if (regRes.status !== 201) {
    throw new Error(`Registration failed: ${JSON.stringify(regRes.data)}`);
  }
  console.log('  ✅ [PASS] Student registration returned 201 with JWT token');
  authToken = regRes.data.token;
  userId = regRes.data.user._id || regRes.data.user.id;
  const headers = { Authorization: `Bearer ${authToken}` };

  // 2. Language Selection
  console.log('\n[2] Testing Language Selection...');
  const langRes = await client.put('/api/progress/language', { language: 'Python' }, { headers });
  if (langRes.status !== 200 || langRes.data.currentLanguage !== 'Python') {
    throw new Error(`Language switch failed: ${JSON.stringify(langRes.data)}`);
  }
  console.log('  ✅ [PASS] Active language set to Python');

  // 3. Roadmap Fetch
  console.log('\n[3] Testing Roadmap Delivery & Status Logic...');
  const roadmapRes = await client.get('/api/roadmap/Python', { headers });
  if (roadmapRes.status !== 200 || !roadmapRes.data.stages || roadmapRes.data.stages.length === 0) {
    throw new Error(`Roadmap fetch failed: ${JSON.stringify(roadmapRes.data)}`);
  }
  console.log(`  ✅ [PASS] Roadmap returned ${roadmapRes.data.stages.length} stages`);
  console.log(`  ✅ [PASS] DSA initial unlock state: ${roadmapRes.data.dsaUnlocked ? 'Unlocked' : 'Locked (as expected)'}`);

  // 4. Questions List
  console.log('\n[4] Testing Questions Retrieval...');
  const questionsRes = await client.get('/api/questions', { headers });
  if (questionsRes.status !== 200 || questionsRes.data.questions.length === 0) {
    throw new Error(`Questions retrieval failed: ${JSON.stringify(questionsRes.data)}`);
  }
  console.log(`  ✅ [PASS] Retrieved ${questionsRes.data.questions.length} practice questions`);

  const q1 = questionsRes.data.questions[0]; // Add Two Numbers
  const q2 = questionsRes.data.questions[1]; // Double an Integer

  // 5. Code Submission - Independent Solve (0 hints = 100 points)
  console.log('\n[5] Testing Independent Solve (No Hints = 100 points)...');
  const pyCodeQ1 = 'def add_numbers(a: int, b: int) -> int:\n    return a + b';
  const sub1Res = await client.post('/api/submissions/submit', {
    questionId: q1._id,
    sourceCode: pyCodeQ1,
    language: 'Python',
    hintLevelUsed: 0,
  }, { headers });

  if (sub1Res.status !== 200 || !sub1Res.data.success) {
    throw new Error(`Independent submission failed: ${JSON.stringify(sub1Res.data)}`);
  }
  if (sub1Res.data.pointsAwarded !== 100) {
    throw new Error(`Expected 100 points for independent solve, got: ${sub1Res.data.pointsAwarded}`);
  }
  console.log(`  ✅ [PASS] Solution accepted! Earned ${sub1Res.data.pointsAwarded} points (100% base score)`);

  // 6. Code Submission - Solve With Hint 1 (75 points)
  console.log('\n[6] Testing Solve with Hint 1 (75 points)...');
  const pyCodeQ2 = 'def double_number(n: int) -> int:\n    return n * 2';
  const sub2Res = await client.post('/api/submissions/submit', {
    questionId: q2._id,
    sourceCode: pyCodeQ2,
    language: 'Python',
    hintLevelUsed: 1, // Hint 1 used (-25 pts)
  }, { headers });

  if (sub2Res.status !== 200 || !sub2Res.data.success) {
    throw new Error(`Hinted submission failed: ${JSON.stringify(sub2Res.data)}`);
  }
  if (sub2Res.data.pointsAwarded !== 75) {
    throw new Error(`Expected 75 points for Hint 1 solve, got: ${sub2Res.data.pointsAwarded}`);
  }
  console.log(`  ✅ [PASS] Solution with Hint 1 accepted! Earned ${sub2Res.data.pointsAwarded} points (75% base score)`);

  // 7. Verify Progress & Analytics
  console.log('\n[7] Testing Progress Analytics & Persistence...');
  const progRes = await client.get('/api/progress/analytics', { headers });
  if (progRes.status !== 200) {
    throw new Error(`Progress analytics failed: ${JSON.stringify(progRes.data)}`);
  }
  const prog = progRes.data;
  if (prog.totalPoints !== 175) {
    throw new Error(`Expected 175 total points (100 + 75), got: ${prog.totalPoints}`);
  }
  if (prog.solvedIndependently !== 1 || prog.solvedWithHints !== 1) {
    throw new Error(`Expected 1 independent and 1 hinted solve, got: ${prog.solvedIndependently} indep, ${prog.solvedWithHints} hinted`);
  }
  console.log(`  ✅ [PASS] Total Points persisted: ${prog.totalPoints}`);
  console.log(`  ✅ [PASS] Solved Independently: ${prog.solvedIndependently}, Solved With Hints: ${prog.solvedWithHints}`);
  console.log(`  ✅ [PASS] Questions Solved: ${prog.questionsSolved}`);

  console.log('\n====================================================');
  console.log('🎉 ALL 7 EDUCATIONAL PLATFORM SUITE ASSERTIONS PASSED!');
  console.log('====================================================');
  server.close();
  await mongoose.disconnect();
  process.exit(0);
}

runTests().catch((err) => {
  console.error('\n❌ Test Error:', err.response?.data || err.message);
  process.exit(1);
});
