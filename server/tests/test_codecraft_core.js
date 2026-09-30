const axios = require('axios');
const dotenv = require('dotenv');
const solutions = require('./referenceSolutions');

dotenv.config();

const BASE_URL = `http://localhost:${process.env.PORT || 5000}`;

async function runCoreTests() {
  console.log('====================================================');
  console.log('🧪 CodeCraft: Multi-Language Core Test Suite');
  console.log(`📡 Base API URL: ${BASE_URL}`);
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, testName, details) {
    if (condition) {
      console.log(`  ✅ [PASS] ${testName}`);
      passed++;
    } else {
      console.error(`  ❌ [FAIL] ${testName}`);
      if (details) console.error('     Details:', details);
      failed++;
    }
  }

  try {
    // 1. Health Check
    const health = await axios.get(`${BASE_URL}/`);
    assert(health.status === 200 && health.data.product === 'CodeCraft', '1. Server Health Check Endpoint');

    // 2. User Registration
    const testUsername = `coder_${Date.now()}`;
    const testEmail = `${testUsername}@codecraft.dev`;
    const regRes = await axios.post(`${BASE_URL}/api/auth/register`, {
      username: testUsername,
      email: testEmail,
      password: 'Password@123',
      confirmPassword: 'Password@123',
    });

    assert(
      regRes.status === 201 &&
        regRes.data.token &&
        regRes.data.user.username === testUsername &&
        regRes.data.user.level === 1 &&
        regRes.data.user.xp === 0 &&
        regRes.data.user.streak.count === 0,
      '2. User Registration (Initial Level 1, 0 XP, Streak 0)'
    );
    const token = regRes.data.token;
    const authHeaders = { headers: { Authorization: `Bearer ${token}` } };

    // 3. User Login
    const loginRes = await axios.post(`${BASE_URL}/api/auth/login`, {
      username: testUsername,
      password: 'Password@123',
    });
    assert(loginRes.status === 200 && loginRes.data.token, '3. User Login with Username');

    // 4. Fetch All Quests
    const questsRes = await axios.get(`${BASE_URL}/api/quests`, authHeaders);
    assert(
      questsRes.status === 200 &&
        questsRes.data.success &&
        questsRes.data.quests.length >= 7,
      `4. GET /api/quests returns all progressive quests across tiers`
    );

    // Verify hidden test cases NEVER leak expectedOutput to client
    const sampleQuest = questsRes.data.quests[0];
    const hasLeakedOutput = sampleQuest.testCases.some(tc => tc.isHidden && tc.expectedOutput !== undefined);
    assert(!hasLeakedOutput, '4b. Security Check: Hidden test cases NEVER leak expectedOutput in API responses');

    const quests = questsRes.data.quests;
    const q1 = quests.find(q => q.title === 'Battery Saver Mode');
    const q2 = quests.find(q => q.title === 'Discord Cooldown');
    const q3 = quests.find(q => q.title === 'The Ghost Ping Detector');
    const q4 = quests.find(q => q.title === 'Spotify Aux Rotation');
    const q5 = quests.find(q => q.title === 'The Unsend Disaster');
    const q6 = quests.find(q => q.title === 'Splitwise Bailout');
    const q7 = quests.find(q => q.title === 'Dopamine Doomscroll Window');

    // 5. Test Quest 1: Battery Saver Mode (Python)
    console.log('\n--- Evaluating Tier 1, Quest 1: Battery Saver Mode (Python) ---');
    const runRes1 = await axios.post(
      `${BASE_URL}/api/submissions/run`,
      { questId: q1._id, code: solutions.batterySaverMode.python, languageId: 71, isRunOnly: true },
      authHeaders
    );
    assert(runRes1.data.success && runRes1.data.status === 'ACCEPTED', '5a. Quest 1 Sample Run succeeds');

    const submitRes1 = await axios.post(
      `${BASE_URL}/api/submissions/run`,
      { questId: q1._id, code: solutions.batterySaverMode.python, languageId: 71, isRunOnly: false },
      authHeaders
    );
    assert(
      submitRes1.data.success &&
        submitRes1.data.status === 'ACCEPTED' &&
        submitRes1.data.xpAwarded === 50 &&
        submitRes1.data.currentStreak === 1,
      '5b. Quest 1 Submission passes all test cases, awards 50 XP, Streak = 1'
    );

    // 6. Test Quest 2: Discord Cooldown (JavaScript)
    console.log('\n--- Evaluating Tier 1, Quest 2: Discord Cooldown (JavaScript) ---');
    const submitRes2 = await axios.post(
      `${BASE_URL}/api/submissions/run`,
      { questId: q2._id, code: solutions.discordCooldown.javascript, languageId: 63, isRunOnly: false },
      authHeaders
    );
    assert(
      submitRes2.data.success &&
        submitRes2.data.status === 'ACCEPTED' &&
        submitRes2.data.isLevelUp === true &&
        submitRes2.data.currentLevel === 2,
      '6. Quest 2 solves in JS, awards XP, and advances user to Level 2 (Total XP = 100)'
    );

    // 7. Test Quest 3: The Ghost Ping Detector (Python)
    console.log('\n--- Evaluating Tier 2, Quest 3: The Ghost Ping Detector (Python) ---');
    const submitRes3 = await axios.post(
      `${BASE_URL}/api/submissions/run`,
      { questId: q3._id, code: solutions.ghostPingDetector.python, languageId: 71, isRunOnly: false },
      authHeaders
    );
    assert(submitRes3.data.success && submitRes3.data.status === 'ACCEPTED', '7. Quest 3 solves in Python (+75 XP)');

    // 8. Test Quest 4: Spotify Aux Rotation (JavaScript)
    console.log('\n--- Evaluating Tier 2, Quest 4: Spotify Aux Rotation (JavaScript) ---');
    const submitRes4 = await axios.post(
      `${BASE_URL}/api/submissions/run`,
      { questId: q4._id, code: solutions.spotifyAuxRotation.javascript, languageId: 63, isRunOnly: false },
      authHeaders
    );
    assert(submitRes4.data.success && submitRes4.data.status === 'ACCEPTED', '8. Quest 4 solves in JavaScript (+75 XP)');

    // 9. Test Quest 5: The Unsend Disaster (Python)
    console.log('\n--- Evaluating Tier 3, Quest 5: The Unsend Disaster (Python Stacks) ---');
    const submitRes5 = await axios.post(
      `${BASE_URL}/api/submissions/run`,
      { questId: q5._id, code: solutions.unsendDisaster.python, languageId: 71, isRunOnly: false },
      authHeaders
    );
    assert(submitRes5.data.success && submitRes5.data.status === 'ACCEPTED', '9. Quest 5 solves in Python (+100 XP)');

    // 10. Test Quest 6: Splitwise Bailout (JavaScript)
    console.log('\n--- Evaluating Tier 3, Quest 6: Splitwise Bailout (JavaScript Two Sum) ---');
    const submitRes6 = await axios.post(
      `${BASE_URL}/api/submissions/run`,
      { questId: q6._id, code: solutions.splitwiseBailout.javascript, languageId: 63, isRunOnly: false },
      authHeaders
    );
    assert(submitRes6.data.success && submitRes6.data.status === 'ACCEPTED', '10. Quest 6 solves in JavaScript (+100 XP)');

    // 11. Test Quest 7: Dopamine Doomscroll Window (Python)
    console.log('\n--- Evaluating Tier 4, Quest 7: Dopamine Doomscroll Window (Python Sliding Window) ---');
    const submitRes7 = await axios.post(
      `${BASE_URL}/api/submissions/run`,
      { questId: q7._id, code: solutions.dopamineDoomscroll.python, languageId: 71, isRunOnly: false },
      authHeaders
    );
    assert(submitRes7.data.success && submitRes7.data.status === 'ACCEPTED', '11. Quest 7 solves in Python (+150 XP)');

    // 12. Verification of Final User State
    const meRes = await axios.get(`${BASE_URL}/api/auth/me`, authHeaders);
    assert(
      meRes.status === 200 &&
        meRes.data.user.completedQuests.length >= 7 &&
        meRes.data.user.xp >= 600 &&
        meRes.data.user.level >= 6,
      `12. Final User Profile reflects all 7 solved quests, Level ${meRes.data.user.level}, ${meRes.data.user.xp} XP`
    );

  } catch (err) {
    console.error('💥 Fatal test error:', err.response?.data || err.message);
    failed++;
  }

  console.log('\n====================================================');
  console.log(`📊 Test Results: ${passed} Passed, ${failed} Failed`);
  console.log('====================================================');

  process.exit(failed > 0 ? 1 : 0);
}

runCoreTests();
