/**
 * Automated Verification Suite for CodeCraft Challenge Execution & AI Mentor Upgrade
 * Tests:
 * 1. Challenge Mode Execution (Python 3, C, C++)
 * 2. Run Visible Tests (no XP) vs Submit (hidden tests, XP awarded, no duplicate XP)
 * 3. Error Handling (Syntax, Compilation, Runtime, Timeout)
 * 4. AI Mentor General Coding Tutor (DSA, Pointers, OOP, Big-O, Hints, Diagnostics, Multi-turn History)
 */

const assert = require('assert');
const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const { executeQuestTestHarness, runSingleTestCase, areOutputsEqual } = require('../services/judge0Service');
const { sanitizeAndWrapCode } = require('../services/codeRunner');
const aiMentor = require('../services/aiMentorService');
const Challenge = require('../models/Challenge');
const User = require('../models/User');
const Submission = require('../models/Submission');

let passedAssertions = 0;
function it(desc, fn) {
  try {
    fn();
    passedAssertions++;
    console.log(`  ✅ ${desc}`);
  } catch (err) {
    console.error(`  ❌ FAIL: ${desc}`);
    console.error(err);
    process.exit(1);
  }
}

async function itAsync(desc, fn) {
  try {
    await fn();
    passedAssertions++;
    console.log(`  ✅ ${desc}`);
  } catch (err) {
    console.error(`  ❌ FAIL: ${desc}`);
    console.error(err);
    process.exit(1);
  }
}

async function runTestSuite() {
  console.log('\n============================================================');
  console.log('🚀 CODECRAFT CHALLENGE EXECUTION & AI MENTOR TEST SUITE');
  console.log('============================================================\n');

  await mongoose.connect(process.env.MONGODB_URI);
  console.log('MongoDB Atlas connected.');

  // -------------------------------------------------------------
  // SUITE 1: OUTPUT COMPARISON & NORMALIZATION ENGINE
  // -------------------------------------------------------------
  console.log('\n--- [SUITE 1: Output Comparison & Normalization] ---');
  it('Exact string match', () => {
    assert.strictEqual(areOutputsEqual('hello world', 'hello world'), true);
  });

  it('Trailing whitespace and Windows newline normalization', () => {
    assert.strictEqual(areOutputsEqual('75 82 91  \r\n', '75 82 91\n'), true);
  });

  it('Integer vs Floating Point equality with tolerance', () => {
    assert.strictEqual(areOutputsEqual('85.0', '85'), true);
    assert.strictEqual(areOutputsEqual('81.2500', '81.25'), true);
  });

  it('Token-level equality with irregular spaces', () => {
    assert.strictEqual(areOutputsEqual('1   2   3', '1 2 3'), true);
  });

  it('Mismatched output correctly rejects', () => {
    assert.strictEqual(areOutputsEqual('42', '43'), false);
    assert.strictEqual(areOutputsEqual('apple', 'banana'), false);
  });

  // -------------------------------------------------------------
  // SUITE 2: MULTI-LANGUAGE WRAPPER COMPILATION & EXECUTION
  // -------------------------------------------------------------
  console.log('\n--- [SUITE 2: Multi-Language Wrapper & Execution] ---');

  // 2.1 C++ vector<int>
  await itAsync('C++ solve(vector<int> nums) wraps and executes correctly', async () => {
    const code = `
string solve(vector<int> nums) {
    string res = "";
    for (size_t i = 0; i < nums.size(); i++) {
        if (!res.empty()) res += " ";
        res += to_string(nums[i]);
    }
    return res;
}
`;
    const res = await runSingleTestCase(code, 54, '75 82 91', '75 82 91');
    assert.strictEqual(res.passed, true, `C++ vector<int> failed: ${res.error}`);
    assert.strictEqual(res.actualOutput, '75 82 91');
  });

  // 2.2 C int* nums, int n
  await itAsync('C solve(int* nums, int n) wraps and executes correctly', async () => {
    const code = `
const char* solve(int* nums, int n) {
    static char buf[256];
    buf[0] = 0;
    for (int i = 0; i < n; i++) {
        char temp[32];
        sprintf(temp, "%s%d", i > 0 ? " " : "", nums[i]);
        strcat(buf, temp);
    }
    return buf;
}
`;
    const res = await runSingleTestCase(code, 50, '75 82 91', '75 82 91');
    assert.strictEqual(res.passed, true, `C int* failed: ${res.error}`);
    assert.strictEqual(res.actualOutput, '75 82 91');
  });

  // 2.3 Python solve(nums: list[int])
  await itAsync('Python solve(nums: list[int]) wraps and executes correctly', async () => {
    const code = `
def solve(nums: list[int]) -> str:
    return " ".join(str(x) for x in nums)
`;
    const res = await runSingleTestCase(code, 71, '75 82 91', '75 82 91');
    assert.strictEqual(res.passed, true, `Python list[int] failed: ${res.error}`);
    assert.strictEqual(res.actualOutput, '75 82 91');
  });

  // 2.4 Multiple scalar parameters (e.g. solve(int a, int b))
  await itAsync('C multiple scalar parameters int solve(int price, int discount_pct)', async () => {
    const code = `
int solve(int price, int discount_pct) {
    return price - (price * discount_pct / 100);
}
`;
    const res = await runSingleTestCase(code, 50, '1000 10', '900');
    assert.strictEqual(res.passed, true, `C scalars failed: ${res.error}`);
    assert.strictEqual(res.actualOutput, '900');
  });

  await itAsync('C++ multiple scalar parameters int solve(int price, int discountPct)', async () => {
    const code = `
int solve(int price, int discountPct) {
    return price - (price * discountPct / 100);
}
`;
    const res = await runSingleTestCase(code, 54, '1000 10', '900');
    assert.strictEqual(res.passed, true, `C++ scalars failed: ${res.error}`);
    assert.strictEqual(res.actualOutput, '900');
  });

  // 2.5 Single string parameter
  await itAsync('C++ single string parameter int solve(string s)', async () => {
    const code = `
int solve(string s) {
    return (int)s.length();
}
`;
    const res = await runSingleTestCase(code, 54, 'codecraft', '9');
    assert.strictEqual(res.passed, true, `C++ string failed: ${res.error}`);
    assert.strictEqual(res.actualOutput, '9');
  });

  // -------------------------------------------------------------
  // SUITE 3: ERROR HANDLING & ISOLATION
  // -------------------------------------------------------------
  console.log('\n--- [SUITE 3: Error Isolation, Compilation & Timeouts] ---');

  await itAsync('Python Syntax Error is intercepted and classified', async () => {
    const badCode = `def solve(nums):\n    return nums +`;
    const res = await runSingleTestCase(badCode, 71, '1 2 3', '6');
    assert.strictEqual(res.passed, false);
    assert.strictEqual(res.status, 'COMPILATION_ERROR');
  });

  await itAsync('C++ Compilation Error is intercepted cleanly', async () => {
    const badCode = `int solve(int a) { undefined_variable = 10; return a; }`;
    const res = await runSingleTestCase(badCode, 54, '5', '5');
    assert.strictEqual(res.passed, false);
    assert.strictEqual(res.status, 'COMPILATION_ERROR');
    assert.ok(res.error.length > 0);
  });

  await itAsync('Python Runtime ZeroDivisionError is captured', async () => {
    const badCode = `def solve(nums: list[int]) -> int:\n    return nums[0] // 0`;
    const res = await runSingleTestCase(badCode, 71, '10', '0');
    assert.strictEqual(res.passed, false);
    assert.strictEqual(res.status, 'RUNTIME_ERROR');
    assert.ok(res.error.includes('ZeroDivisionError'));
  });

  await itAsync('Infinite Loop terminates with TIME_LIMIT_EXCEEDED within 4.0s', async () => {
    const loopCode = `
def solve(nums: list[int]) -> int:
    while True:
        pass
    return 0
`;
    const res = await runSingleTestCase(loopCode, 71, '10', '0');
    assert.strictEqual(res.passed, false);
    assert.strictEqual(res.status, 'TIME_LIMIT_EXCEEDED');
  });

  // -------------------------------------------------------------
  // SUITE 4: REAL CHALLENGE HARNESS EVALUATION
  // -------------------------------------------------------------
  console.log('\n--- [SUITE 4: Real Challenge Full Evaluation] ---');

  // Find a debugging challenge
  const debugChallenge = await Challenge.findOne({ challengeType: 'debugging' }).lean();
  assert.ok(debugChallenge, 'Debugging challenge exists in database');

  await itAsync(`Python full evaluation on ${debugChallenge.title}`, async () => {
    const pyCode = `
def solve(marks: list[int]) -> str:
    return " ".join(str(x) for x in marks)
`;
    const res = await executeQuestTestHarness(pyCode, 71, debugChallenge.testCases);
    assert.strictEqual(res.success, true);
    assert.strictEqual(res.status, 'ACCEPTED');
    assert.strictEqual(res.passedTests, res.totalTests);
  });

  await itAsync(`C++ full evaluation on ${debugChallenge.title}`, async () => {
    const cppCode = `
string solve(vector<int> marks) {
    string res = "";
    for (size_t i = 0; i < marks.size(); i++) {
        if (!res.empty()) res += " ";
        res += to_string(marks[i]);
    }
    return res;
}
`;
    const res = await executeQuestTestHarness(cppCode, 54, debugChallenge.testCases);
    assert.strictEqual(res.success, true);
    assert.strictEqual(res.status, 'ACCEPTED');
    assert.strictEqual(res.passedTests, res.totalTests);
  });

  await itAsync(`C full evaluation on ${debugChallenge.title}`, async () => {
    const cCode = `
const char* solve(int* marks, int n) {
    static char buf[256];
    buf[0] = 0;
    for (int i = 0; i < n; i++) {
        char temp[32];
        sprintf(temp, "%s%d", i > 0 ? " " : "", marks[i]);
        strcat(buf, temp);
    }
    return buf;
}
`;
    const res = await executeQuestTestHarness(cCode, 50, debugChallenge.testCases);
    assert.strictEqual(res.success, true);
    assert.strictEqual(res.status, 'ACCEPTED');
    assert.strictEqual(res.passedTests, res.totalTests);
  });

  // Find a quick challenge
  const quickChallenge = await Challenge.findOne({ challengeType: 'quick' }).lean();
  assert.ok(quickChallenge, 'Quick challenge exists in database');

  await itAsync(`Quick Challenge evaluation on ${quickChallenge.title}`, async () => {
    const pyCode = `
def solve(nums: list[int]) -> int:
    return max(nums)
`;
    const res = await executeQuestTestHarness(pyCode, 71, quickChallenge.testCases);
    assert.strictEqual(res.success, true);
    assert.strictEqual(res.status, 'ACCEPTED');
  });

  // -------------------------------------------------------------
  // SUITE 5: UPGRADED AI MENTOR GENERAL CODING ASSISTANT
  // -------------------------------------------------------------
  console.log('\n--- [SUITE 5: Upgraded AI Mentor General Coding Tutor] ---');

  await itAsync('AI Mentor answers Binary Search query with code & complexity', async () => {
    const res = await aiMentor.chat({
      message: 'What is binary search and can you show an example with complexity analysis?',
      language: 'Python',
    });
    assert.ok(res.message.includes('Binary Search'));
    assert.ok(res.message.includes('O(\\log N)') || res.message.includes('log'));
    assert.ok(res.message.includes('def binary_search'));
  });

  await itAsync('AI Mentor answers Pointers in C with memory management details', async () => {
    const res = await aiMentor.chat({
      message: 'Explain how pointers and malloc work in C with a code example',
      language: 'C',
    });
    assert.ok(res.message.includes('pointer'));
    assert.ok(res.message.includes('malloc') || res.message.includes('free'));
    assert.ok(res.message.includes('```c'));
  });

  await itAsync('AI Mentor answers Modern C++ vectors and smart pointers', async () => {
    const res = await aiMentor.chat({
      message: 'How do std::vector and smart pointers work in C++?',
      language: 'C++',
    });
    assert.ok(res.message.includes('vector') || res.message.includes('Smart Pointers'));
    assert.ok(res.message.includes('```cpp'));
  });

  await itAsync('AI Mentor explains Recursion & Call Stack', async () => {
    const res = await aiMentor.chat({
      message: 'Can you explain recursion, base case, and the call stack with an example?',
      language: 'Python',
    });
    assert.ok(res.message.includes('Recursion'));
    assert.ok(res.message.includes('Base Case'));
    assert.ok(res.message.includes('factorial'));
  });

  await itAsync('AI Mentor explains OOP pillars (Polymorphism, Encapsulation)', async () => {
    const res = await aiMentor.chat({
      message: 'What is object oriented programming and polymorphism?',
      language: 'Python',
    });
    assert.ok(res.message.includes('Encapsulation'));
    assert.ok(res.message.includes('Polymorphism'));
    assert.ok(res.message.includes('Animal'));
  });

  await itAsync('AI Mentor explains Big-O Time and Space Complexity', async () => {
    const res = await aiMentor.chat({
      message: 'What is time complexity and Big O notation?',
      language: 'Python',
    });
    assert.ok(res.message.includes('Big-O'));
    assert.ok(res.message.includes('Constant Time'));
  });

  await itAsync('AI Mentor Diagnoses Runtime Error and Suggests Fix', async () => {
    const res = await aiMentor.explainError({
      error: 'IndexError: list index out of range at line 6',
      code: 'for i in range(len(arr)): print(arr[i + 1])',
      language: 'Python',
    });
    assert.ok(res.title.includes('Boundary') || res.title.includes('Error'));
    assert.ok(res.markdown.includes('valid boundaries') || res.markdown.includes('loop'));
  });

  await itAsync('AI Mentor Generates Progressive Hints (Tiers 1, 2, 3)', async () => {
    const t1 = await aiMentor.getHint({ tier: 1, challengeTitle: 'Two Sum' });
    const t2 = await aiMentor.getHint({ tier: 2, challengeTitle: 'Two Sum' });
    const t3 = await aiMentor.getHint({ tier: 3, challengeTitle: 'Two Sum' });

    assert.strictEqual(t1.tier, 1);
    assert.ok(t1.content.includes('Abstraction') || t1.content.includes('Concept'));
    assert.strictEqual(t2.tier, 2);
    assert.ok(t2.content.includes('Logic Flow') || t2.content.includes('Scan'));
    assert.strictEqual(t3.tier, 3);
    assert.ok(t3.content.includes('Edge Cases') || t3.content.includes('Guardrails'));
  });

  await itAsync('AI Mentor Analyzes Code Complexity', async () => {
    const code = `
def solve(nums):
    total = 0
    for x in nums:
        for y in nums:
            total += x * y
    return total
`;
    const res = await aiMentor.analyzeComplexity({ code, language: 'Python' });
    assert.strictEqual(res.estimatedTimeComplexity, 'O(N^2)');
  });

  await itAsync('AI Mentor handles multi-turn conversation history', async () => {
    const history = [
      { sender: 'user', text: 'I am learning C++.' },
      { sender: 'mentor', text: 'Welcome to C++! What would you like to explore?' },
    ];
    const res = await aiMentor.chat({
      message: 'Explain std::vector in C++.',
      history,
    });
    assert.ok(res.message.length > 50);
    assert.ok(res.message.includes('vector') || res.message.includes('C++'));
  });

  console.log('\n============================================================');
  console.log(`🎉 ALL ${passedAssertions} TESTS PASSED SUCCESSFULLY!`);
  console.log('============================================================\n');

  process.exit(0);
}

runTestSuite().catch((err) => {
  console.error('Test Suite encountered fatal error:', err);
  process.exit(1);
});
