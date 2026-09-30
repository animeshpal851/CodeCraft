const axios = require('axios');

async function runSevenTestScenarios() {
  const BASE_URL = 'http://localhost:5000';
  console.log('====================================================');
  console.log('🧪 CodeCraft Mission Execution Determinism Verification');
  console.log('📡 Testing against 7 exact user test scenarios');
  console.log('====================================================\n');

  let passedScenarios = 0;
  let failedScenarios = 0;

  function assert(condition, name, details) {
    if (condition) {
      console.log(`  ✅ [PASS] ${name}`);
      passedScenarios++;
    } else {
      console.error(`  ❌ [FAIL] ${name}`);
      if (details) console.error('     Details:', details);
      failedScenarios++;
    }
  }

  // 1. Register test user
  const email = `det_tester_${Date.now()}@codecraft.dev`;
  const password = 'Password@123';
  const regRes = await axios.post(`${BASE_URL}/api/auth/register`, {
    name: 'Determinism Tester',
    email,
    password,
    confirmPassword: password,
  });
  let token = regRes.data.token;

  // 2. Fetch campaign
  const questRes = await axios.get(`${BASE_URL}/api/quests/the-lost-power-core`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const stage1 = questRes.data.quest.steps[0];
  console.log(`Testing Stage 1: "${stage1.title}" (ID: ${stage1._id})\n`);

  const correctCode = `print("SYSTEM ACTIVE")\n`;
  const incorrectCode = `print("INCORRECT OUTPUT")\n`;

  let initialXp = 0;
  let initialCoins = 0;

  // --- TEST 1: First Execution with Correct Code ---
  console.log('▶ [TEST 1] First execution with correct code...');
  const res1 = await axios.post(
    `${BASE_URL}/api/submissions/submit`,
    { challengeId: stage1._id, language: 'python', sourceCode: correctCode },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  const sub1 = res1.data.submission;
  const gam1 = res1.data.gamification;
  assert(
    sub1.status === 'Accepted' && gam1.isFirstSolve === true && gam1.xpEarned > 0,
    'TEST 1: SUCCESS - First execution passes and grants rewards',
    { status: sub1.status, isFirstSolve: gam1.isFirstSolve, xp: gam1.xpEarned }
  );
  initialXp = gam1.totalXp;
  initialCoins = gam1.totalCoins;

  // --- TEST 2: Second Execution with Same Code (No changes) ---
  console.log('▶ [TEST 2] Second execution with exact same code...');
  const res2 = await axios.post(
    `${BASE_URL}/api/submissions/submit`,
    { challengeId: stage1._id, language: 'python', sourceCode: correctCode },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  const sub2 = res2.data.submission;
  const gam2 = res2.data.gamification;
  assert(
    sub2.status === 'Accepted' && gam2.isFirstSolve === false && gam2.xpEarned === 0 && gam2.totalXp === initialXp,
    'TEST 2: SUCCESS - Second execution succeeds deterministically with NO duplicate rewards',
    { status: sub2.status, isFirstSolve: gam2.isFirstSolve, xp: gam2.xpEarned, totalXp: gam2.totalXp }
  );

  // --- TEST 3: Third Execution with Same Code ---
  console.log('▶ [TEST 3] Third execution with exact same code...');
  const res3 = await axios.post(
    `${BASE_URL}/api/submissions/submit`,
    { challengeId: stage1._id, language: 'python', sourceCode: correctCode },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  const sub3 = res3.data.submission;
  const gam3 = res3.data.gamification;
  assert(
    sub3.status === 'Accepted' && gam3.isFirstSolve === false && gam3.xpEarned === 0 && gam3.totalXp === initialXp,
    'TEST 3: SUCCESS - Third execution succeeds deterministically with NO duplicate rewards',
    { status: sub3.status }
  );

  // --- TEST 4: Execute Incorrect Code ---
  console.log('▶ [TEST 4] Execute incorrect code...');
  const res4 = await axios.post(
    `${BASE_URL}/api/submissions/submit`,
    { challengeId: stage1._id, language: 'python', sourceCode: incorrectCode },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  const sub4 = res4.data.submission;
  const gam4 = res4.data.gamification;
  assert(
    sub4.status === 'Wrong Answer' && gam4.xpEarned === 0 && sub4.passedTests < sub4.totalTests,
    'TEST 4: MISSION FAILED - Incorrect code correctly fails all test cases without rewards',
    { status: sub4.status, passed: sub4.passedTests, total: sub4.totalTests }
  );

  // --- TEST 5: Restore Correct Code ---
  console.log('▶ [TEST 5] Restore original correct code and execute...');
  const res5 = await axios.post(
    `${BASE_URL}/api/submissions/submit`,
    { challengeId: stage1._id, language: 'python', sourceCode: correctCode },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  const sub5 = res5.data.submission;
  const gam5 = res5.data.gamification;
  assert(
    sub5.status === 'Accepted' && gam5.isFirstSolve === false && gam5.xpEarned === 0,
    'TEST 5: SUCCESS - Restored correct code succeeds deterministically without duplicate rewards',
    { status: sub5.status }
  );

  // --- TEST 6: Simulate Page Refresh ---
  console.log('▶ [TEST 6] Simulating page refresh (re-fetching quest & user progress)...');
  const userProgressRes = await axios.get(`${BASE_URL}/api/users/progress`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const refreshedQuestRes = await axios.get(`${BASE_URL}/api/quests/the-lost-power-core`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const res6 = await axios.post(
    `${BASE_URL}/api/submissions/submit`,
    { challengeId: stage1._id, language: 'python', sourceCode: correctCode },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  const sub6 = res6.data.submission;
  assert(
    sub6.status === 'Accepted' && refreshedQuestRes.status === 200,
    'TEST 6: SUCCESS - Submitting after page refresh succeeds deterministically',
    { status: sub6.status }
  );

  // --- TEST 7: Simulate Logout and Login ---
  console.log('▶ [TEST 7] Simulating logout and re-login...');
  const loginRes = await axios.post(`${BASE_URL}/api/auth/login`, {
    email,
    password,
  });
  const newToken = loginRes.data.token;
  const res7 = await axios.post(
    `${BASE_URL}/api/submissions/submit`,
    { challengeId: stage1._id, language: 'python', sourceCode: correctCode },
    { headers: { Authorization: `Bearer ${newToken}` } }
  );
  const sub7 = res7.data.submission;
  assert(
    sub7.status === 'Accepted',
    'TEST 7: SUCCESS - Submitting after re-login with new token succeeds deterministically',
    { status: sub7.status }
  );

  console.log('\n====================================================');
  console.log(`📊 Scenarios Verification: ${passedScenarios} Passed, ${failedScenarios} Failed`);
  console.log('====================================================');

  process.exit(failedScenarios > 0 ? 1 : 0);
}

runSevenTestScenarios();
