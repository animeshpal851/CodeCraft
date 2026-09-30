const axios = require('axios');

async function testAllMissionsRepeatedly() {
  const BASE_URL = 'http://localhost:5000';
  console.log('====================================================');
  console.log('🧪 Testing All 5 Level 1 Missions Repeatedly');
  console.log('====================================================\n');

  // 1. Register test user
  const email = `all_missions_${Date.now()}@codecraft.dev`;
  const regRes = await axios.post(`${BASE_URL}/api/auth/register`, {
    name: 'Master Adventurer',
    email,
    password: 'Password@123',
    confirmPassword: 'Password@123',
  });
  const token = regRes.data.token;

  // 2. Fetch campaign
  const questRes = await axios.get(`${BASE_URL}/api/quests/the-lost-power-core`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const steps = questRes.data.quest.steps;
  console.log(`Loaded ${steps.length} campaign steps.\n`);

  const solutions = {
    'activate-the-scanner': `import sys
data = sys.stdin.read().split()
if data:
    n = int(data[0])
    signals = [int(x) for x in data[1:n+1]]
    print(max(signals))
`,
    'decode-the-signal': `import sys
data = sys.stdin.read().split()
if data:
    target = data[0]
    stream = data[1]
    print(stream.count(target))
`,
    'find-the-hidden-route': `import sys
data = sys.stdin.read().split()
if data:
    target = int(data[0])
    n = int(data[1])
    arr = [int(x) for x in data[2:n+2]]
    try:
        print(arr.index(target))
    except ValueError:
        print(-1)
`,
    'break-the-security-gate': `import sys
s = sys.stdin.read().strip()
if not s:
    print("true")
else:
    stack = []
    pairs = {')': '(', '}': '{', ']': '['}
    ok = True
    for ch in s:
        if ch in '({[':
            stack.append(ch)
        elif ch in ')}]':
            if not stack or stack[-1] != pairs[ch]:
                ok = False
                break
            stack.pop()
    if ok and not stack:
        print("true")
    else:
        print("false")
`,
    'recover-the-power-core': `import sys
data = sys.stdin.read().split()
if data:
    n = int(data[0])
    nums = [int(x) for x in data[1:n+1]]
    max_so_far = nums[0]
    curr_max = nums[0]
    for x in nums[1:]:
        curr_max = max(x, curr_max + x)
        max_so_far = max(max_so_far, curr_max)
    print(max_so_far)
`,
  };

  for (let sIdx = 0; sIdx < steps.length; sIdx++) {
    const stage = steps[sIdx];
    const code = solutions[stage.slug];
    console.log(`\n▶ STAGE ${sIdx + 1}: ${stage.title} (${stage.slug})`);

    // Execute 3 times in a row
    for (let attempt = 1; attempt <= 3; attempt++) {
      const res = await axios.post(
        `${BASE_URL}/api/submissions/submit`,
        {
          challengeId: stage._id,
          language: 'python',
          sourceCode: code,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const sub = res.data.submission;
      const gam = res.data.gamification;

      if (sub.status !== 'Accepted') {
        console.error(`  ❌ Attempt ${attempt} FAILED: ${sub.status} (${sub.passedTests}/${sub.totalTests})`);
        console.error(JSON.stringify(sub.results, null, 2));
        process.exit(1);
      } else {
        console.log(`  ✅ Attempt ${attempt}: ACCEPTED (${sub.passedTests}/${sub.totalTests}) | FirstSolve: ${gam.isFirstSolve} | XP: +${gam.xpEarned} | Total: ${gam.totalXp} XP`);
      }
    }
  }

  console.log('\n====================================================');
  console.log('🎉 ALL 5 MISSIONS PASSED REPEATED EXECUTIONS DETERMINISTICALLY!');
  console.log('====================================================');
}

testAllMissionsRepeatedly();
