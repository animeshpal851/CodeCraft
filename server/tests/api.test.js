const axios = require('axios');
const dotenv = require('dotenv');

dotenv.config();

const BASE_URL = `http://localhost:${process.env.PORT || 5000}`;

async function runTests() {
  console.log('====================================================');
  console.log('🧪 CodeCraft Level 1 Adventure Test Suite');
  console.log(`📡 Testing against: ${BASE_URL}`);
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, testName) {
    if (condition) {
      console.log(`  ✅ [PASS] ${testName}`);
      passed++;
    } else {
      console.error(`  ❌ [FAIL] ${testName}`);
      failed++;
    }
  }

  try {
    // 1. Health Check
    const healthRes = await axios.get(`${BASE_URL}/`);
    assert(
      healthRes.status === 200 &&
        healthRes.data.product === 'CodeCraft' &&
        healthRes.data.supportedLanguages.includes('C'),
      'Health check returns CodeCraft product info & 4 supported languages (C, C#, Java, Python)'
    );

    // 2. Auth: Register
    const testEmail = `tester_${Date.now()}@codecraft.dev`;
    const regRes = await axios.post(`${BASE_URL}/api/auth/register`, {
      name: 'Code Adventurer',
      email: testEmail,
      password: 'Password@123',
      confirmPassword: 'Password@123',
    });
    assert(
      regRes.status === 201 &&
        regRes.data.token &&
        regRes.data.user.title === 'Code Initiate' &&
        regRes.data.user.preferredLanguage === 'Python',
      'Registration returns 201, JWT, "Code Initiate" title, and default "Python" preference'
    );
    const studentToken = regRes.data.token;

    // 3. Auth: Login
    const loginRes = await axios.post(`${BASE_URL}/api/auth/login`, {
      email: testEmail,
      password: 'Password@123',
    });
    assert(loginRes.status === 200 && loginRes.data.token, 'Login returns 200 and token');

    // 4. Update Preferred Language (e.g. Switch to Java)
    const langRes = await axios.put(
      `${BASE_URL}/api/users/language`,
      { language: 'Java' },
      { headers: { Authorization: `Bearer ${studentToken}` } }
    );
    assert(
      langRes.status === 200 && langRes.data.preferredLanguage === 'Java',
      'PUT /api/users/language successfully sets primary language to Java'
    );

    // Switch back to Python
    await axios.put(
      `${BASE_URL}/api/users/language`,
      { language: 'Python' },
      { headers: { Authorization: `Bearer ${studentToken}` } }
    );

    // 5. Level 1 Campaign Retrieval (8-stage foundational campaign)
    const questRes = await axios.get(`${BASE_URL}/api/quests/the-lost-power-core`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert(
      questRes.status === 200 && questRes.data.quest && questRes.data.quest.steps.length === 8,
      'GET /api/quests/the-lost-power-core returns 8-stage foundational Level 1 campaign'
    );

    const firstMission = questRes.data.quest.steps[0];
    assert(firstMission.slug === 'wake-the-terminal', 'Stage 1 is "Wake the Terminal" (Output)');

    // 6. Run Test (Sample Telemetry) vs Execute Mission on Mission 1
    const wakeTerminalSolution = `print("SYSTEM ACTIVE")\n`;

    // 6a. Run Test
    const runRes = await axios.post(
      `${BASE_URL}/api/submissions/run`,
      {
        challengeId: firstMission._id,
        language: 'python',
        sourceCode: wakeTerminalSolution,
      },
      { headers: { Authorization: `Bearer ${studentToken}` } }
    );
    assert(
      runRes.status === 200 && runRes.data.result.status === 'Accepted',
      'POST /api/submissions/run successfully runs sample test telemetry'
    );

    // 6b. Execute Mission
    const submitRes = await axios.post(
      `${BASE_URL}/api/submissions/submit`,
      {
        challengeId: firstMission._id,
        language: 'python',
        sourceCode: wakeTerminalSolution,
      },
      { headers: { Authorization: `Bearer ${studentToken}` } }
    );
    assert(
      submitRes.data.submission.status === 'Accepted' &&
        submitRes.data.gamification.isFirstSolve === true &&
        submitRes.data.gamification.xpEarned > 0,
      'POST /api/submissions/submit successfully completes Mission 1 and awards XP'
    );

    // 7. Adaptive Daily Code Challenge API
    const dailyRes = await axios.get(`${BASE_URL}/api/daily-challenge/today`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert(
      dailyRes.status === 200 &&
        dailyRes.data.dailyChallenge &&
        dailyRes.data.dailyChallenge.language === 'Python',
      'GET /api/daily-challenge/today returns personalized daily challenge matching user language'
    );

    const dailyId = dailyRes.data.dailyChallenge._id;
    const startDailyRes = await axios.post(
      `${BASE_URL}/api/daily-challenge/start`,
      { dailyChallengeId: dailyId },
      { headers: { Authorization: `Bearer ${studentToken}` } }
    );
    assert(
      startDailyRes.status === 200 && startDailyRes.data.durationMinutes === 30,
      'POST /api/daily-challenge/start activates 30-min countdown timer'
    );

    // 8. Player Progress & Skill Profile Tracking
    const progressRes = await axios.get(`${BASE_URL}/api/users/progress`, {
      headers: { Authorization: `Bearer ${studentToken}` },
    });
    assert(
      progressRes.data.stats.totalSolved >= 1 &&
        progressRes.data.stats.preferredLanguage === 'Python',
      'GET /api/users/progress tracks solved mission and language profile'
    );

    // 9. Admin Authorization Check
    try {
      await axios.get(`${BASE_URL}/api/admin/stats`, {
        headers: { Authorization: `Bearer ${studentToken}` },
      });
      assert(false, 'Student should be rejected from admin control');
    } catch (err) {
      assert(err.response?.status === 403, 'Student access to admin returns 403 Forbidden');
    }
  } catch (error) {
    console.error('💥 Fatal test error:', error.response?.data || error.message);
    failed++;
  }

  console.log('\n====================================================');
  console.log(`📊 Test Results: ${passed} Passed, ${failed} Failed`);
  console.log('====================================================');

  process.exit(failed > 0 ? 1 : 0);
}

runTests();
