const axios = require('axios');
const dotenv = require('dotenv');

dotenv.config();

const BASE_URL = `http://localhost:${process.env.PORT || 5000}`;

const SOLUTIONS = {
  'wake-the-terminal': `print("SYSTEM ACTIVE")\n`,
  'store-the-signal': `import sys\ns = sys.stdin.read().strip()\nprint(f"SIGNAL: {s}")\n`,
  'calculate-energy': `import sys\nd = sys.stdin.read().split()\nif len(d) >= 2:\n    print(int(d[0]) + int(d[1]))\n`,
  'check-the-gate': `import sys\nd = sys.stdin.read().split()\nif d:\n    x = int(d[0])\n    print("SAFE" if x >= 50 else "DANGER")\n`,
  'count-the-pulses': `import sys\nd = sys.stdin.read().split()\nif d:\n    n = int(d[0])\n    print(" ".join(str(i) for i in range(1, n + 1)))\n`,
  'power-sequence': `import sys\nd = sys.stdin.read().split()\nif d:\n    n = int(d[0])\n    nums = [int(x) for x in d[1:n+1]]\n    print(sum(nums))\n`,
  'create-the-scanner': `import sys\nd = sys.stdin.read().split()\nif len(d) >= 2:\n    print(max(int(d[0]), int(d[1])))\n`,
  'first-data-pack': `import sys\nd = sys.stdin.read().split()\nif d:\n    n = int(d[0])\n    nums = [int(x) for x in d[1:n+1]]\n    print(max(nums))\n`,
};

async function testAll8Missions() {
  console.log('====================================================');
  console.log('🧪 Testing All 8 Level 1 Foundational Missions');
  console.log('====================================================\n');

  try {
    // 1. Register test student
    const testEmail = `missions_tester_${Date.now()}@codecraft.dev`;
    const regRes = await axios.post(`${BASE_URL}/api/auth/register`, {
      name: 'Missions Master',
      email: testEmail,
      password: 'Password@123',
      confirmPassword: 'Password@123',
    });
    const token = regRes.data.token;

    // 2. Fetch Quest
    const questRes = await axios.get(`${BASE_URL}/api/quests/the-lost-power-core`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    const steps = questRes.data.quest.steps;
    console.log(`Loaded ${steps.length} campaign steps.\n`);

    for (let i = 0; i < steps.length; i++) {
      const step = steps[i];
      const solution = SOLUTIONS[step.slug];
      console.log(`▶ STAGE ${i + 1}: ${step.title} (${step.slug})`);

      if (!solution) {
        console.error(`  ❌ Missing solution for ${step.slug}`);
        process.exit(1);
      }

      // Execute 3 times to guarantee determinism
      for (let attempt = 1; attempt <= 3; attempt++) {
        const res = await axios.post(
          `${BASE_URL}/api/submissions/submit`,
          {
            challengeId: step._id,
            language: 'python',
            sourceCode: solution,
          },
          { headers: { Authorization: `Bearer ${token}` } }
        );

        const sub = res.data.submission;
        const gam = res.data.gamification;

        if (sub.status !== 'Accepted') {
          console.error(`  ❌ Attempt ${attempt} FAILED: status=${sub.status}`);
          process.exit(1);
        }

        console.log(
          `  ✅ Attempt ${attempt}: ${sub.status} (${sub.passedTests}/${sub.totalTests}) | FirstSolve: ${gam.isFirstSolve} | XP: +${gam.xpEarned} | Total: ${gam.totalXp} XP`
        );
      }
      console.log('');
    }

    console.log('====================================================');
    console.log('🎉 ALL 8 MISSIONS PASSED DETERMINISTICALLY 3X!');
    console.log('====================================================');
    process.exit(0);
  } catch (err) {
    console.error('💥 Test error:', err.response?.data || err.message);
    process.exit(1);
  }
}

testAll8Missions();
