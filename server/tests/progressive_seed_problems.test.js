const { PROGRESSIVE_PROBLEMS } = require('../utils/progressiveSeedProblems');
const { executeQuestTestHarness } = require('../services/judge0Service');

function assert(condition, message) {
  if (!condition) {
    console.error(`  ❌ [FAIL] ${message}`);
    throw new Error(message);
  } else {
    console.log(`  ✅ [PASS] ${message}`);
  }
}

async function runTestSuite() {
  console.log('================================================================');
  console.log('🛡️ CodeCraft: Progressive 3-Tier Seed Problems & Test Suite');
  console.log('================================================================\n');

  try {
    for (const problem of PROGRESSIVE_PROBLEMS) {
      console.log(`\n----------------------------------------------------------------`);
      console.log(`🎯 Evaluating Tier ${problem.tierNumber}: ${problem.tierName} - "${problem.title}"`);
      console.log(`Category: ${problem.technicalTopic} | XP: +${problem.xpReward} | Coins: +${problem.coinReward}`);
      console.log(`----------------------------------------------------------------`);

      const totalTestCases = problem.testCases.length;
      const visibleCases = problem.testCases.filter((tc) => !tc.isHidden).length;
      const hiddenCases = problem.testCases.filter((tc) => tc.isHidden).length;

      console.log(`Test Suite: ${totalTestCases} Total Cases (${visibleCases} Visible, ${hiddenCases} Hidden Edge Cases)`);

      // 1. Test Starter Boilerplate (Should fail with WRONG_ANSWER and No Output notice)
      console.log('\n[1] Testing Starter Python Boilerplate (No Output Expectation)...');
      const starterResult = await executeQuestTestHarness(
        problem.starterTemplates.python,
        71, // Python 3
        problem.testCases
      );

      assert(starterResult.success === false, `Tier ${problem.tierNumber}: Starter boilerplate success is false`);
      assert(starterResult.status === 'WRONG_ANSWER', `Tier ${problem.tierNumber}: Starter boilerplate status is WRONG_ANSWER`);
      assert(starterResult.passedTests === 0, `Tier ${problem.tierNumber}: Starter boilerplate passed 0 tests`);
      assert(
        starterResult.testResults[0].actualOutput.includes('No output produced'),
        `Tier ${problem.tierNumber}: Starter boilerplate flags empty output with "(No output produced...)"`
      );

      // 2. Test Correct Reference Python Solution (Must pass 100% of visible + hidden edge cases)
      console.log('\n[2] Testing Reference Python Solution...');
      const pyResult = await executeQuestTestHarness(
        problem.referenceSolutions.python,
        71,
        problem.testCases
      );

      assert(pyResult.success === true, `Tier ${problem.tierNumber}: Reference Python solution success is true`);
      assert(pyResult.status === 'ACCEPTED', `Tier ${problem.tierNumber}: Reference Python solution status is ACCEPTED`);
      assert(
        pyResult.passedTests === totalTestCases,
        `Tier ${problem.tierNumber}: Reference Python passed all ${totalTestCases}/${totalTestCases} test cases (including all hidden edge cases)`
      );

      // 3. Test Correct Reference JavaScript Solution
      console.log('\n[3] Testing Reference JavaScript Solution...');
      const jsResult = await executeQuestTestHarness(
        problem.referenceSolutions.javascript,
        63,
        problem.testCases
      );

      assert(jsResult.success === true, `Tier ${problem.tierNumber}: Reference JavaScript solution success is true`);
      assert(jsResult.status === 'ACCEPTED', `Tier ${problem.tierNumber}: Reference JavaScript solution status is ACCEPTED`);
      assert(
        jsResult.passedTests === totalTestCases,
        `Tier ${problem.tierNumber}: Reference JavaScript passed all ${totalTestCases}/${totalTestCases} test cases`
      );
    }

    console.log('\n================================================================');
    console.log('🏆 SUCCESS: All 3 Progressive Seed Problems Verified!');
    console.log('Tier 1 Novice, Tier 2 Apprentice, and Tier 3 Warrior 100% Certified.');
    console.log('================================================================\n');
  } catch (err) {
    console.error('\n❌ Test Suite Aborted with Error:', err.message);
    process.exit(1);
  }
}

if (require.main === module) {
  runTestSuite();
}

module.exports = { runTestSuite };
