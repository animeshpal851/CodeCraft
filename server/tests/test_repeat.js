const axios = require('axios');

async function testRepeatSubmissions() {
  const BASE_URL = 'http://localhost:5000';
  console.log('--- Testing Repeated Submissions ---');

  // 1. Register test user
  const email = `repeat_${Date.now()}@codecraft.dev`;
  const regRes = await axios.post(`${BASE_URL}/api/auth/register`, {
    name: 'Repeat Tester',
    email,
    password: 'Password@123',
    confirmPassword: 'Password@123',
  });
  const token = regRes.data.token;
  console.log('User registered. Token acquired.');

  // 2. Get quest
  const questRes = await axios.get(`${BASE_URL}/api/quests/the-lost-power-core`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const stage1 = questRes.data.quest.steps[0];
  console.log('Stage 1:', stage1.title, stage1._id);

  const solutionCode = `import sys
data = sys.stdin.read().split()
if data:
    n = int(data[0])
    signals = [int(x) for x in data[1:n+1]]
    print(max(signals))
`;

  // 3. Submit 5 times
  for (let attempt = 1; attempt <= 5; attempt++) {
    console.log(`\n--- ATTEMPT ${attempt} ---`);
    try {
      const subRes = await axios.post(
        `${BASE_URL}/api/submissions/submit`,
        {
          challengeId: stage1._id,
          language: 'python',
          sourceCode: solutionCode,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      console.log(`Status: ${subRes.data.submission.status}`);
      console.log(`Passed: ${subRes.data.submission.passedTests}/${subRes.data.submission.totalTests}`);
      console.log(`isFirstSolve: ${subRes.data.gamification.isFirstSolve}`);
      console.log(`XP Earned: ${subRes.data.gamification.xpEarned}, Total XP: ${subRes.data.gamification.totalXp}`);
      console.log(`Coins Earned: ${subRes.data.gamification.coinsEarned}, Total Coins: ${subRes.data.gamification.totalCoins}`);
      if (subRes.data.submission.status !== 'Accepted') {
        console.log('Results breakdown:', JSON.stringify(subRes.data.submission.results, null, 2));
      }
    } catch (err) {
      console.error(`Attempt ${attempt} error:`, err.response?.data || err.message);
    }
  }
}

testRepeatSubmissions();
