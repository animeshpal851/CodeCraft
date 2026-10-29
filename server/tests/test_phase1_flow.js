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
app.use('/api/users', require('../routes/userRoutes'));
app.use('/api/questions', require('../routes/questionRoutes'));
app.use('/api/challenges', require('../routes/challengeRoutes'));
app.use('/api/roadmap', require('../routes/roadmapRoutes'));
app.use('/api/progress', require('../routes/progressRoutes'));
app.use('/api/submissions', require('../routes/submissionRoutes'));

async function runTests() {
  console.log('====================================================');
  console.log('🐍 Testing CodeCraft Phase-1 50% End-to-End Flow');
  console.log('====================================================');

  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://localhost:27017/codecraft';
  await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 15000 });

  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(5097, resolve));
  const client = axios.create({ baseURL: 'http://127.0.0.1:5097' });

  try {
    const testEmail = `phase1_learner_${Date.now()}@codecraft.dev`;
    console.log('\n[1] Registering New Phase-1 Learner...');
    const regRes = await client.post('/api/auth/register', {
      username: `rookie_${Date.now().toString().slice(-4)}`,
      email: testEmail,
      password: 'Password@123',
      confirmPassword: 'Password@123',
    });

    const authToken = regRes.data.token;
    const headers = { Authorization: `Bearer ${authToken}` };
    console.log('  ✅ [PASS] Registered learner account successfully');

    // 2. Complete Onboarding
    console.log('\n[2] Completing First-Time Onboarding (Python - Beginner)...');
    const onbRes = await client.put(
      '/api/users/onboarding',
      { language: 'Python', level: 'Beginner' },
      { headers }
    );
    if (!onbRes.data.success || onbRes.data.user.currentLanguage !== 'Python') {
      throw new Error(`Onboarding failed: ${JSON.stringify(onbRes.data)}`);
    }
    console.log('  ✅ [PASS] Onboarding saved: Language = Python, Level = Beginner');

    // 3. Roadmap Fetch & Verification
    console.log('\n[3] Verifying Python Beginner Roadmap Structure & Initial Topic Lock States...');
    const roadmapRes = await client.get('/api/roadmap/Python', { headers });
    const stages = roadmapRes.data.stages;
    const stage1 = stages[0];

    const expectedTopicIds = [
      'intro-python',
      'variables-datatypes',
      'input-output',
      'conditions',
      'loops',
      'lists',
    ];

    const actualTopicIds = stage1.topics.map((t) => t.topicId);
    console.log('  Found Stage 1 Topics:', actualTopicIds.join(', '));

    for (const expId of expectedTopicIds) {
      if (!actualTopicIds.includes(expId)) {
        throw new Error(`Missing expected topic in Stage 1: ${expId}`);
      }
    }

    // Verify initial lock states: topic 1 is 'current', topics 2..6 are 'locked'
    if (stage1.topics[0].status !== 'current') {
      throw new Error(`Topic 1 (intro-python) should be 'current', got: ${stage1.topics[0].status}`);
    }
    for (let i = 1; i < stage1.topics.length; i++) {
      if (stage1.topics[i].status !== 'locked') {
        throw new Error(`Topic ${i + 1} (${stage1.topics[i].topicId}) should be 'locked', got: ${stage1.topics[i].status}`);
      }
    }
    console.log('  ✅ [PASS] Sequential locking verified: Topic 1 is current, Topics 2..6 are strictly locked');

    // 4. Fetch Topic 1 Details
    console.log('\n[4] Fetching Topic 1 Vertical Slice Details...');
    const t1Res = await client.get('/api/roadmap/topic/intro-python', { headers });
    const t1 = t1Res.data;
    if (!t1.success || !t1.topic.quickCheck || !t1.topic.tryItYourself || !t1.topic.challenge) {
      throw new Error(`Topic details missing vertical slice: ${JSON.stringify(t1)}`);
    }
    if (!t1.isUnlocked) {
      throw new Error('Topic 1 should be unlocked');
    }
    console.log('  ✅ [PASS] Topic 1 returned complete slice: Learn, Quick Check, Try It, Challenge');

    // 5. Submit Quick Check (+10 XP)
    console.log('\n[5] Testing Quick Check (+10 XP)...');
    const qcRes = await client.post(
      '/api/roadmap/topic/intro-python/quick-check',
      { answer: 1 },
      { headers }
    );
    if (!qcRes.data.success || qcRes.data.xpAwarded !== 10) {
      throw new Error(`Quick Check award failed: ${JSON.stringify(qcRes.data)}`);
    }
    console.log(`  ✅ [PASS] Quick Check correct! +${qcRes.data.xpAwarded} XP awarded (Total XP: ${qcRes.data.currentXp})`);

    // Duplicate check - should award 0 XP
    const dupQcRes = await client.post(
      '/api/roadmap/topic/intro-python/quick-check',
      { answer: 1 },
      { headers }
    );
    if (dupQcRes.data.xpAwarded !== 0) {
      throw new Error(`Duplicate Quick Check should award 0 XP, got: ${dupQcRes.data.xpAwarded}`);
    }
    console.log('  ✅ [PASS] Duplicate Quick Check safely awards 0 XP');

    // 6. Submit Try It Yourself (+20 XP)
    console.log('\n[6] Testing Try It Yourself Sandbox (+20 XP)...');
    const tryItRes = await client.post(
      '/api/roadmap/topic/intro-python/try-it',
      { code: 'print("Python is awesome!")', language: 'python' },
      { headers }
    );
    if (!tryItRes.data.success || tryItRes.data.xpAwarded !== 20) {
      throw new Error(`Try It award failed: ${JSON.stringify(tryItRes.data)}`);
    }
    console.log(`  ✅ [PASS] Try It executed in Python sandbox! Output: "${tryItRes.data.output}", +${tryItRes.data.xpAwarded} XP (Total XP: ${tryItRes.data.currentXp})`);

    // 7. Submit Topic Challenge (+100 XP)
    console.log('\n[7] Testing Topic Challenge (+100 XP & Unlocking Next Topic)...');
    const chalRes = await client.post(
      '/api/roadmap/topic/intro-python/challenge',
      { code: 'print("Welcome to Python")\nprint("Let\'s code")', language: 'python' },
      { headers }
    );
    if (!chalRes.data.success || chalRes.data.xpAwarded !== 100 || chalRes.data.nextTopicId !== 'variables-datatypes') {
      throw new Error(`Challenge award failed: ${JSON.stringify(chalRes.data)}`);
    }
    console.log(`  ✅ [PASS] Challenge conquered! +${chalRes.data.xpAwarded} XP awarded. Next Topic: ${chalRes.data.nextTopicId}`);

    // 8. Verify Topic 2 Unlocking in Roadmap
    console.log('\n[8] Verifying Sequential Unlock in Roadmap...');
    const roadmapRes2 = await client.get('/api/roadmap/Python', { headers });
    const stage1After = roadmapRes2.data.stages[0];

    if (stage1After.topics[0].status !== 'completed') {
      throw new Error(`Topic 1 should be 'completed', got: ${stage1After.topics[0].status}`);
    }
    if (stage1After.topics[1].status !== 'current') {
      throw new Error(`Topic 2 (variables-datatypes) should now be 'current', got: ${stage1After.topics[1].status}`);
    }
    if (stage1After.topics[2].status !== 'locked') {
      throw new Error(`Topic 3 should still be 'locked', got: ${stage1After.topics[2].status}`);
    }
    console.log('  ✅ [PASS] Topic 1 is now "completed" and Topic 2 is successfully unlocked as "current"!');

    // 9. Complete Topic 2 to trigger Level Up to Level 2 (Logic Grinder)
    console.log('\n[9] Completing Topic 2 to test XP Level-Up Threshold (250+ XP -> Level 2: Logic Grinder)...');
    await client.post('/api/roadmap/topic/variables-datatypes/quick-check', { answer: 1 }, { headers });
    await client.post(
      '/api/roadmap/topic/variables-datatypes/try-it',
      { code: 'player = "Rookie"\nscore = 100\nprint(player, score)', language: 'python' },
      { headers }
    );
    const t2ChalRes = await client.post(
      '/api/roadmap/topic/variables-datatypes/challenge',
      { code: 'username = "CodeHero"\nlevel = 5\nprint(f"Player: {username} | Level: {level}")', language: 'python' },
      { headers }
    );

    if (t2ChalRes.data.currentXp < 250) {
      throw new Error(`Expected at least 250 XP, got: ${t2ChalRes.data.currentXp}`);
    }
    if (t2ChalRes.data.level !== 2 || t2ChalRes.data.levelTitle !== 'Logic Grinder') {
      throw new Error(`Expected Level 2 (Logic Grinder), got: Level ${t2ChalRes.data.level} (${t2ChalRes.data.levelTitle})`);
    }
    console.log(`  ✅ [PASS] Total XP: ${t2ChalRes.data.currentXp} -> Leveled up to Level 2: "${t2ChalRes.data.levelTitle}"!`);

    console.log('\n====================================================');
    console.log('🎉 ALL PHASE-1 END-TO-END FLOW TESTS PASSED!');
    console.log('====================================================');
  } finally {
    server.close();
    await mongoose.disconnect();
  }
}

runTests().catch((err) => {
  console.error('\n❌ Test Suite Failed:', err);
  process.exitCode = 1;
});
