const axios = require('axios');

const BASE_URL = 'http://localhost:5000';

function assert(condition, message) {
  if (!condition) {
    console.error(`  ❌ [FAIL] ${message}`);
    throw new Error(message);
  } else {
    console.log(`  ✅ [PASS] ${message}`);
  }
}

async function runTests() {
  console.log('====================================================');
  console.log('🧪 CodeCraft: Evaluation Engine & Wrong Answer Diff Suite');
  console.log(`📡 Base API URL: ${BASE_URL}`);
  console.log('====================================================\n');

  try {
    // 1. Health check
    const health = await axios.get(`${BASE_URL}/api/health`);
    assert(health.status === 200, '1. Server Health Check Endpoint');

    // 2. Register fresh test user
    const testUsername = `diff_tester_${Date.now()}`;
    const testEmail = `${testUsername}@codecraft.dev`;
    const regRes = await axios.post(`${BASE_URL}/api/auth/register`, {
      username: testUsername,
      email: testEmail,
      password: 'Password@123',
    });
    assert(regRes.status === 201 && regRes.data.token, '2. User Registration');
    const token = regRes.data.token;
    const authHeaders = { headers: { Authorization: `Bearer ${token}` } };

    // 3. Fetch Quest 1
    const questsRes = await axios.get(`${BASE_URL}/api/quests`, authHeaders);
    assert(questsRes.data.success && questsRes.data.quests.length > 0, '3. Quests loaded');
    const quest1 = questsRes.data.quests.find((q) => q.title === 'Battery Saver Mode') || questsRes.data.quests[0];

    // 4. Test Python Starter Boilerplate Submission (No stdout produced)
    console.log('\n--- Evaluating Python Starter Boilerplate (No Stdout) ---');
    const pyBoilerplate = quest1.starterTemplates?.python || 'def solve(n):\n    pass\n';
    const pyRes = await axios.post(
      `${BASE_URL}/api/submissions/run`,
      { questId: quest1._id, code: pyBoilerplate, languageId: 71, isRunOnly: false },
      authHeaders
    );

    assert(pyRes.data.success === false, '4a. Starter boilerplate submission success is false');
    assert(pyRes.data.status === 'WRONG_ANSWER', '4b. Starter boilerplate status is WRONG_ANSWER');
    assert(pyRes.data.passedTests === 0, '4c. Starter boilerplate passedTests is 0');
    assert(pyRes.data.xpAwarded === 0, '4d. Starter boilerplate awards 0 XP');
    assert(pyRes.data.testResults[0].passed === false, '4e. Test case passed is false');
    assert(pyRes.data.testResults[0].status === 'WRONG_ANSWER', '4f. Test case status is WRONG_ANSWER');
    assert(
      pyRes.data.testResults[0].actualOutput.includes('No output produced'),
      '4g. Actual output contains notice: "(No output produced. Did you forget to print/output the result?)"'
    );
    assert(pyRes.data.testResults[0].expectedOutput === 'Ultra Low Power', '4h. Expected output shows expected value ("Ultra Low Power")');

    // 5. Test JavaScript Starter Boilerplate (No Stdout)
    console.log('\n--- Evaluating JavaScript Starter Boilerplate (No Stdout) ---');
    const jsBoilerplate = quest1.starterTemplates?.javascript || 'function solve(n) {}\n';
    const jsRes = await axios.post(
      `${BASE_URL}/api/submissions/run`,
      { questId: quest1._id, code: jsBoilerplate, languageId: 63, isRunOnly: false },
      authHeaders
    );

    assert(jsRes.data.success === false, '5a. JS starter boilerplate success is false');
    assert(jsRes.data.status === 'WRONG_ANSWER', '5b. JS starter boilerplate status is WRONG_ANSWER');
    assert(
      jsRes.data.testResults[0].actualOutput.includes('No output produced'),
      '5c. JS actual output contains notice: "(No output produced. Did you forget to print/output the result?)"'
    );

    // 6. Test C++ Starter Boilerplate (No Stdout)
    console.log('\n--- Evaluating C++ Starter Boilerplate (No Stdout) ---');
    const cppBoilerplate = quest1.starterTemplates?.cpp || '#include <iostream>\nusing namespace std;\nint main() { return 0; }\n';
    const cppRes = await axios.post(
      `${BASE_URL}/api/submissions/run`,
      { questId: quest1._id, code: cppBoilerplate, languageId: 54, isRunOnly: false },
      authHeaders
    );

    assert(cppRes.data.success === false, '6a. C++ starter boilerplate success is false');
    assert(cppRes.data.status === 'WRONG_ANSWER', '6b. C++ starter boilerplate status is WRONG_ANSWER');
    assert(
      cppRes.data.testResults[0].actualOutput.includes('No output produced'),
      '6c. C++ actual output contains notice: "(No output produced. Did you forget to print/output the result?)"'
    );

    // 7. Test Java Starter Boilerplate (No Stdout)
    console.log('\n--- Evaluating Java Starter Boilerplate (No Stdout) ---');
    const javaBoilerplate = quest1.starterTemplates?.java || 'public class Solution { public static void main(String[] args) {} }\n';
    const javaRes = await axios.post(
      `${BASE_URL}/api/submissions/run`,
      { questId: quest1._id, code: javaBoilerplate, languageId: 62, isRunOnly: false },
      authHeaders
    );

    assert(javaRes.data.success === false, '7a. Java starter boilerplate success is false');
    assert(javaRes.data.status === 'WRONG_ANSWER', '7b. Java starter boilerplate status is WRONG_ANSWER');
    assert(
      javaRes.data.testResults[0].actualOutput.includes('No output produced'),
      '7c. Java actual output contains notice: "(No output produced. Did you forget to print/output the result?)"'
    );

    // 8. Test Explicit Wrong Answer (Outputting Incorrect Value)
    console.log('\n--- Evaluating Wrong Output (Outputting "999") ---');
    const wrongPyCode = 'import sys\nprint(999)';
    const wrongRes = await axios.post(
      `${BASE_URL}/api/submissions/run`,
      { questId: quest1._id, code: wrongPyCode, languageId: 71, isRunOnly: false },
      authHeaders
    );

    assert(wrongRes.data.success === false, '8a. Wrong output success is false');
    assert(wrongRes.data.status === 'WRONG_ANSWER', '8b. Wrong output status is WRONG_ANSWER');
    assert(wrongRes.data.testResults[0].actualOutput === '999', '8c. Actual output equals "999"');
    assert(wrongRes.data.testResults[0].expectedOutput === 'Ultra Low Power', '8d. Expected output equals "Ultra Low Power"');

    // 9. Test Correct Working Solution (Python)
    console.log('\n--- Evaluating Correct Python Solution ---');
    const solutions = require('./referenceSolutions');
    const correctRes = await axios.post(
      `${BASE_URL}/api/submissions/run`,
      { questId: quest1._id, code: solutions.batterySaverMode.python, languageId: 71, isRunOnly: false },
      authHeaders
    );

    assert(correctRes.data.success === true, '9a. Correct solution success is true');
    assert(correctRes.data.status === 'ACCEPTED', '9b. Correct solution status is ACCEPTED');
    assert(correctRes.data.xpAwarded === 50, '9c. Correct solution awards 50 XP');
    assert(correctRes.data.passedTests === correctRes.data.totalTests, '9d. All test cases passed');

    console.log('\n====================================================');
    console.log('📊 Test Results: All 18 Test Assertions Passed!');
    console.log('====================================================\n');
  } catch (err) {
    console.error('\n❌ Test Suite Failed:', err.message);
    if (err.response?.data) {
      console.error('Response Data:', err.response.data);
    }
    process.exit(1);
  }
}

runTests();
