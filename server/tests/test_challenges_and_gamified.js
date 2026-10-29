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
app.use('/api/challenges', require('../routes/challengeRoutes'));
app.use('/api/progress', require('../routes/progressRoutes'));

async function runTests() {
  console.log('====================================================');
  console.log('🎮 Testing Gamified Questions & Challenge Mode Flow');
  console.log('====================================================');

  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://localhost:27017/codecraft';
  await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 15000 });

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(5098, resolve));
  const client = axios.create({ baseURL: 'http://127.0.0.1:5098' });

  try {
    const testEmail = `gamer_${Date.now()}@codecraft.dev`;
    console.log('\n[1] Registering Test Learner for Challenges...');
    const regRes = await client.post('/api/auth/register', {
      username: `gamer_${Date.now().toString().slice(-4)}`,
      email: testEmail,
      password: 'Password@123',
      confirmPassword: 'Password@123',
    });

    const authToken = regRes.data.token;
    const headers = { Authorization: `Bearer ${authToken}` };
    console.log('  ✅ [PASS] Registered learner account successfully');

    // 2. Test Questions Retrieval with Gamified Filtering
    console.log('\n[2] Testing Gamified Questions Filtering...');
    const allQRes = await client.get('/api/questions', { headers });
    const gamifiedQRes = await client.get('/api/questions?category=gamified', { headers });

    if (gamifiedQRes.data.questions.length === 0) {
      throw new Error('Expected at least 1 gamified question');
    }
    const sampleGamified = gamifiedQRes.data.questions[0];
    if (!sampleGamified.isGamified || !sampleGamified.story || !sampleGamified.concept) {
      throw new Error(`Gamified question missing fields: ${JSON.stringify(sampleGamified)}`);
    }
    console.log(`  ✅ [PASS] Retrieved ${gamifiedQRes.data.questions.length} gamified questions with story & concept`);

    // 3. Test Challenge Mode Listing
    console.log('\n[3] Testing Challenge Categories Retrieval...');
    const chalListRes = await client.get('/api/challenges', { headers });
    const challenges = chalListRes.data.challenges;
    if (!challenges || challenges.length === 0) {
      throw new Error('No challenges returned from /api/challenges');
    }

    const typesFound = new Set(challenges.map((c) => c.challengeType));
    console.log(`  ✅ [PASS] Found ${challenges.length} challenges spanning types: ${Array.from(typesFound).join(', ')}`);

    // 4. Test Challenge Stats
    console.log('\n[4] Testing User Challenge Stats Endpoint...');
    const statsRes = await client.get('/api/challenges/stats', { headers });
    if (!statsRes.data.success || statsRes.data.stats.totalAvailable === undefined) {
      throw new Error(`Invalid stats schema: ${JSON.stringify(statsRes.data)}`);
    }
    console.log('  ✅ [PASS] Challenge stats endpoint returned complete metrics breakdown');

    // 5. Test Output Prediction Submission
    console.log('\n[5] Testing Output Prediction Evaluation...');
    const outputChal = challenges.find((c) => c.challengeType === 'output_prediction');
    if (!outputChal) {
      throw new Error('No output_prediction challenge found in database');
    }

    // Submit wrong prediction
    const wrongRes = await client.post(
      `/api/challenges/${outputChal._id}/submit`,
      { predictedOutput: '999999' },
      { headers }
    );
    if (wrongRes.data.success !== false || !wrongRes.data.gamifiedMessage.includes('Incorrect output')) {
      throw new Error(`Expected wrong prediction response, got: ${JSON.stringify(wrongRes.data)}`);
    }
    console.log('  ✅ [PASS] Incorrect prediction returned: ' + wrongRes.data.gamifiedMessage);

    // Submit correct prediction (answer revealed after first attempt or known expected)
    const expectedAnswer = wrongRes.data?.correctAnswer || '3';
    const correctRes = await client.post(
      `/api/challenges/${outputChal._id}/submit`,
      { predictedOutput: expectedAnswer },
      { headers }
    );
    if (correctRes.data.success !== true || !correctRes.data.gamifiedMessage.includes('Correct prediction')) {
      throw new Error(`Expected correct prediction response, got: ${JSON.stringify(correctRes.data)}`);
    }
    console.log('  ✅ [PASS] Correct prediction returned: ' + correctRes.data.gamifiedMessage);

    // 6. Test Code Challenge Submission (Quick or Debugging or Boss)
    console.log('\n[6] Testing Code Challenge Execution & XP Awarding...');
    const quickChal = challenges.find((c) => c.challengeType === 'quick');
    if (quickChal) {
      const correctPythonCode = `def solve(nums):\n    return max(nums)\n`;
      const submitCodeRes = await client.post(
        `/api/challenges/${quickChal._id}/submit`,
        {
          code: correctPythonCode,
          language: 'python',
          languageId: 71,
        },
        { headers }
      );

      if (submitCodeRes.data.success !== true || submitCodeRes.data.status !== 'ACCEPTED') {
        throw new Error(`Expected ACCEPTED for quick challenge, got: ${JSON.stringify(submitCodeRes.data)}`);
      }
      console.log('  ✅ [PASS] Quick challenge code execution returned: ' + submitCodeRes.data.gamifiedMessage);
      console.log(`  ✅ [PASS] XP Awarded: +${submitCodeRes.data.xpAwarded} XP`);
    }

    // 7. Test Updated Stats Persistence
    console.log('\n[7] Testing Stats & Streak Persistence in MongoDB...');
    const updatedStatsRes = await client.get('/api/challenges/stats', { headers });
    const updatedStats = updatedStatsRes.data.stats;
    if (updatedStats.completedCount < 1 || updatedStats.totalChallengeXp < 50) {
      throw new Error(`Stats not updated: ${JSON.stringify(updatedStats)}`);
    }
    console.log(`  ✅ [PASS] Persisted completedCount: ${updatedStats.completedCount}, totalChallengeXp: ${updatedStats.totalChallengeXp}`);

    console.log('\n====================================================');
    console.log('🎉 ALL GAMIFIED & CHALLENGE MODE TESTS PASSED!');
    console.log('====================================================\n');
  } finally {
    server.close();
    await mongoose.disconnect();
  }
}

runTests().catch((err) => {
  console.error('\n❌ Test suite failed:', err);
  process.exit(1);
});
