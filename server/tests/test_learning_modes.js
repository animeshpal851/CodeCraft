const axios = require('axios');

const BASE_URL = process.env.API_URL || 'http://localhost:5000';
let userToken = '';
let userId = '';

async function runTests() {
  console.log('====================================================');
  console.log('🧪 CodeCraft: 3 Major Learning Modes Verification Suite');
  console.log(`📡 Base API URL: ${BASE_URL}`);
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, name) {
    if (condition) {
      console.log(`  ✅ [PASS] ${name}`);
      passed++;
    } else {
      console.error(`  ❌ [FAIL] ${name}`);
      failed++;
    }
  }

  try {
    // 1. Health check
    const health = await axios.get(`${BASE_URL}/api/health`);
    assert(health.status === 200 && health.data.status === 'ok', '1. Server Health Check Endpoint');

    // 2. Register fresh test user
    const testUsername = `ModeCoder_${Date.now().toString().slice(-4)}`;
    const testEmail = `mode_${Date.now()}@codecraft.dev`;
    const regRes = await axios.post(`${BASE_URL}/api/auth/register`, {
      username: testUsername,
      email: testEmail,
      password: 'Password@123',
    });
    userToken = regRes.data.token;
    userId = regRes.data.user.id;
    assert(
      regRes.status === 201 && userToken && regRes.data.user.streak.count === 0,
      '2. User Registration with Initial Streak 0'
    );

    const authHeaders = { headers: { Authorization: `Bearer ${userToken}` } };

    // =========================================================================
    // TEST SUITE 1: LEVEL-BASED PROGRESSION (6 LEVELS)
    // =========================================================================
    console.log('\n--- Evaluating Mode 1: Level-Based Progression (6 Levels) ---');
    const questsRes = await axios.get(`${BASE_URL}/api/quests`, authHeaders);
    assert(questsRes.data.success === true, '3a. GET /api/quests succeeds');
    assert(
      questsRes.data.levelRoadmap && questsRes.data.levelRoadmap.length === 6,
      '3b. Level Roadmap contains all 6 structured Levels (Fundamentals -> Algorithms)'
    );

    const level1 = questsRes.data.levelRoadmap[0];
    const level2 = questsRes.data.levelRoadmap[1];
    const level6 = questsRes.data.levelRoadmap[5];
    assert(level1.name === 'Programming Fundamentals' && level1.isUnlocked === true, '3c. Level 1 (Fundamentals) is unlocked by default');
    assert(level6.name === 'Algorithms', '3d. Level 6 is Algorithms');

    // Solve Quest 1 in Level 1 (Battery Saver Mode in Python)
    const quest1 = level1.quests[0];
    const pyCode1 = `import sys
def main():
    raw = sys.stdin.read().strip()
    if not raw: return
    b = int(raw)
    if b < 20: print("Ultra Low Power")
    elif b <= 80: print("Normal")
    else: print("Full Juice")
if __name__ == '__main__': main()`;

    const sub1 = await axios.post(
      `${BASE_URL}/api/submissions/run`,
      { questId: quest1._id, code: pyCode1, languageId: 71, isRunOnly: false },
      authHeaders
    );
    assert(sub1.data.success === true && sub1.data.xpAwarded === 50, '4a. Level 1 Quest 1 solves and awards 50 XP');
    assert(sub1.data.currentStreak === 1, '4b. Streak count incremented to 1 Day');

    // Verify user now has Level 2 unlocked
    const updatedQuestsRes = await axios.get(`${BASE_URL}/api/quests`, authHeaders);
    assert(
      updatedQuestsRes.data.unlockedLevels.includes(2),
      '4c. Level 2 (Control Flow) is unlocked upon solving Level 1 challenge'
    );

    // =========================================================================
    // TEST SUITE 2: DAILY STREAK QUESTIONS MODE
    // =========================================================================
    console.log('\n--- Evaluating Mode 2: Daily Streak Questions & Shield ---');
    const dailyRes = await axios.get(`${BASE_URL}/api/quests/daily/today`, authHeaders);
    assert(dailyRes.data.success === true && dailyRes.data.quest, '5a. GET /api/quests/daily/today returns today\'s quest');
    assert(dailyRes.data.milestones && dailyRes.data.milestones.length === 4, '5b. Daily milestones roadmap contains 3, 7, 14, 30 days');

    // Use / Test Streak Freeze Protection
    const freezeRes = await axios.post(`${BASE_URL}/api/quests/daily/use-freeze`, {}, authHeaders);
    assert(freezeRes.data.success === true && freezeRes.data.freezesRemaining === 0, '6. Streak Shield freeze activated successfully');

    // =========================================================================
    // TEST SUITE 3: HARD PROBLEM / UNDERSTAND-THEN-SOLVE MODE
    // =========================================================================
    console.log('\n--- Evaluating Mode 3: Understand-Then-Solve Deep-Dive ---');
    const hardRes = await axios.get(`${BASE_URL}/api/quests/understand-then-solve`, authHeaders);
    assert(hardRes.data.success === true && hardRes.data.quests.length >= 2, '7a. GET /api/quests/understand-then-solve returns Hard Challenges');

    const hardQuest = hardRes.data.quests[0];
    assert(
      hardQuest.guidedWorkflow &&
      hardQuest.guidedWorkflow.problemInterpretation &&
      hardQuest.guidedWorkflow.progressiveHints?.length >= 2 &&
      hardQuest.guidedWorkflow.approachTradeoffs?.length >= 2,
      '7b. Hard Challenge contains full 5-Step Guided Workflow metadata (Interpretation, Hints, Trade-Offs, Pseudocode)'
    );

    // Solve Hard Challenge: Distributed Rate Limiter Window in Python
    const hardPyCode = `import sys
from collections import deque
def max_sliding_window():
    tokens = sys.stdin.read().split()
    if not tokens: return
    n = int(tokens[0])
    k = int(tokens[1])
    nums = [int(x) for x in tokens[2:n+2]]
    dq = deque()
    res = []
    for i in range(n):
        while dq and dq[0] <= i - k: dq.popleft()
        while dq and nums[dq[-1]] <= nums[i]: dq.pop()
        dq.append(i)
        if i >= k - 1: res.append(str(nums[dq[0]]))
    print(" ".join(res))
if __name__ == '__main__': max_sliding_window()`;

    const hardSub = await axios.post(
      `${BASE_URL}/api/submissions/run`,
      { questId: hardQuest._id, code: hardPyCode, languageId: 71, isRunOnly: false },
      authHeaders
    );

    assert(
      hardSub.data.success === true && hardSub.data.xpAwarded === 250,
      '8. Hard Challenge passes all test cases and awards +250 XP reward'
    );

    // Profile check
    const meRes = await axios.get(`${BASE_URL}/api/auth/me`, authHeaders);
    assert(
      meRes.data.user.xp === 300 && meRes.data.user.level === 4,
      '9. Final User Profile reflects 300 XP and advances to Level 4'
    );

  } catch (err) {
    console.error('💥 Fatal test error:', err.response?.data || err.message);
    failed++;
  }

  console.log('\n====================================================');
  console.log(`📊 Test Results: ${passed} Passed, ${failed} Failed`);
  console.log('====================================================\n');

  if (failed > 0) process.exit(1);
}

runTests();
