/**
 * Master Verification Suite: CodeCraft 3-Language Architecture & 90+ Question Bank
 * Run with: node server/tests/test_three_languages_and_ninety_questions.js
 */

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const mongoose = require('mongoose');

const Roadmap = require('../models/Roadmap');
const Question = require('../models/Question');
const Challenge = require('../models/Challenge');
const User = require('../models/User');
const { runSingleTestCase } = require('../services/judge0Service');
const aiMentorService = require('../services/aiMentorService');

let passedTests = 0;
let totalTests = 0;

function assert(condition, message) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  ✓ PASS: ${message}`);
  } else {
    console.error(`  ✗ FAIL: ${message}`);
  }
}

async function runSuite() {
  console.log('================================================================');
  console.log('🚀 CODECRAFT MASTER VERIFICATION: 3-LANGUAGE & 90+ QUESTION AUDIT');
  console.log('================================================================\n');

  // Connect to Atlas
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error('ERROR: MONGODB_URI not found in .env');
    process.exit(1);
  }

  await mongoose.connect(mongoUri);
  console.log('Connected to MongoDB Atlas successfully.\n');

  // -------------------------------------------------------------
  // SECTION 1: DATABASE ROADMAP AUDIT
  // -------------------------------------------------------------
  console.log('--- 1. Roadmap Architecture in MongoDB Atlas ---');
  const roadmaps = await Roadmap.find({}).lean();
  const roadmapLangs = roadmaps.map((r) => r.language);
  console.log(`  Found ${roadmaps.length} roadmaps in Atlas: ${JSON.stringify(roadmapLangs)}`);

  assert(roadmaps.length === 3, `Atlas DB has exactly 3 roadmaps (found ${roadmaps.length})`);
  assert(roadmapLangs.includes('Python'), 'Python roadmap is present');
  assert(roadmapLangs.includes('C'), 'C roadmap is present');
  assert(roadmapLangs.includes('C++'), 'C++ roadmap is present');
  assert(!roadmapLangs.includes('Java'), 'Java roadmap is completely removed from Atlas DB');
  assert(!roadmapLangs.includes('JavaScript') && !roadmapLangs.includes('C#'), 'No JavaScript or C# roadmaps exist');

  // Verify C Roadmap Structure (7 stages + 2 DSA stages)
  const cRoadmap = roadmaps.find((r) => r.language === 'C');
  if (cRoadmap) {
    const coreStages = cRoadmap.stages.filter((s) => !s.isDSA);
    const dsaStages = cRoadmap.stages.filter((s) => s.isDSA);
    console.log(`  C Roadmap stages: ${coreStages.length} Core + ${dsaStages.length} DSA`);
    assert(coreStages.length >= 7, `C Roadmap has at least 7 core learning stages (found ${coreStages.length})`);
    assert(dsaStages.length >= 2, `C Roadmap has at least 2 DSA modules (found ${dsaStages.length})`);
  }

  // -------------------------------------------------------------
  // SECTION 2: 90+ VALIDATED QUESTION BANK AUDIT
  // -------------------------------------------------------------
  console.log('\n--- 2. Question Bank Audit (Target >= 90 Questions, >=30 per Difficulty) ---');
  const allQuestions = await Question.find({}).lean();
  const easyCount = allQuestions.filter((q) => q.difficulty === 'Easy').length;
  const mediumCount = allQuestions.filter((q) => q.difficulty === 'Medium').length;
  const hardCount = allQuestions.filter((q) => q.difficulty === 'Hard').length;

  console.log(`  Total Questions in Atlas: ${allQuestions.length}`);
  console.log(`  Easy: ${easyCount} | Medium: ${mediumCount} | Hard: ${hardCount}`);

  assert(allQuestions.length >= 90, `Total questions is at least 90 (found ${allQuestions.length})`);
  assert(easyCount >= 30, `Easy questions >= 30 (found ${easyCount})`);
  assert(mediumCount >= 30, `Medium questions >= 30 (found ${mediumCount})`);
  assert(hardCount >= 30, `Hard questions >= 30 (found ${hardCount})`);

  // Verify zero academic terminology
  const academicRegex = /\b(student|marks|grade|attendance|roll number|classroom|university|teacher)\b/i;
  const flaggedQuestions = allQuestions.filter((q) => academicRegex.test(q.title));
  assert(
    flaggedQuestions.length === 0,
    `Zero questions contain academic terminology (flagged: ${flaggedQuestions.map((q) => q.title).join(', ') || 'None'})`
  );

  // Verify all questions have Python, C, C++ starter templates
  let validTemplatesCount = 0;
  for (const q of allQuestions) {
    if (q.starterTemplates?.python && q.starterTemplates?.c && q.starterTemplates?.cpp) {
      validTemplatesCount++;
    }
  }
  assert(
    validTemplatesCount >= 90,
    `Questions have Python, C, C++ starter templates (${validTemplatesCount}/${allQuestions.length})`
  );

  // -------------------------------------------------------------
  // SECTION 3: CHALLENGE COLLECTION AUDIT
  // -------------------------------------------------------------
  console.log('\n--- 3. Challenge Collection Audit ---');
  const allChallenges = await Challenge.find({}).lean();
  const flaggedChallenges = allChallenges.filter((c) => academicRegex.test(c.title));
  assert(
    flaggedChallenges.length === 0,
    `Zero challenges contain academic terminology (flagged: ${flaggedChallenges.map((c) => c.title).join(', ') || 'None'})`
  );

  let validChalLangs = true;
  for (const c of allChallenges) {
    if (c.supportedLanguages && (c.supportedLanguages.includes('java') || c.supportedLanguages.includes('javascript'))) {
      validChalLangs = false;
    }
  }
  assert(validChalLangs, 'Challenges only support python, c, and cpp');

  // -------------------------------------------------------------
  // SECTION 4: CODE EXECUTION SANDBOX (PYTHON, C, C++ & REJECTIONS)
  // -------------------------------------------------------------
  console.log('\n--- 4. Code Execution Sandbox Testing ---');

  // 4.1 Python Execution
  const pyCode = `
import sys
tokens = sys.stdin.read().split()
if tokens:
    a, b = int(tokens[0]), int(tokens[1])
    print(a + b)
`;
  const pyResult = await runSingleTestCase(pyCode, 'python', '15 27', '42');
  assert(pyResult.passed === true && pyResult.actualOutput.trim() === '42', 'Python 3 execution succeeds with correct output');

  // 4.2 C Execution (GCC)
  const cCode = `
#include <stdio.h>
int main() {
    int a, b;
    if (scanf("%d %d", &a, &b) == 2) {
        printf("%d\\n", a * b);
    }
    return 0;
}
`;
  const cResult = await runSingleTestCase(cCode, 'c', '6 7', '42');
  assert(cResult.passed === true && cResult.actualOutput.trim() === '42', 'C execution (GCC) succeeds with correct output');

  // 4.3 C++ Execution (G++)
  const cppCode = `
#include <iostream>
using namespace std;
int main() {
    int a, b;
    if (cin >> a >> b) {
        cout << (a + b) * 2 << endl;
    }
    return 0;
}
`;
  const cppResult = await runSingleTestCase(cppCode, 'cpp', '10 11', '42');
  assert(cppResult.passed === true && cppResult.actualOutput.trim() === '42', 'C++ execution (G++) succeeds with correct output');

  // 4.4 Rejection of Java
  const javaCode = `
public class Solution {
    public static void main(String[] args) {
        System.out.println("Hello");
    }
}
`;
  const javaResult = await runSingleTestCase(javaCode, 'java', '', 'Hello');
  assert(
    javaResult.passed === false && javaResult.error && javaResult.error.includes('CodeCraft supports Python, C, and C++'),
    'Java execution is safely rejected with clear 3-language notification'
  );

  // 4.5 Rejection of JavaScript
  const jsCode = `console.log("Hello JS");`;
  const jsResult = await runSingleTestCase(jsCode, 'javascript', '', 'Hello JS');
  assert(
    jsResult.passed === false && jsResult.error && jsResult.error.includes('CodeCraft supports Python, C, and C++'),
    'JavaScript execution is safely rejected with clear 3-language notification'
  );

  // -------------------------------------------------------------
  // SECTION 5: USER ROLE & PROGRESSION INTEGRITY
  // -------------------------------------------------------------
  console.log('\n--- 5. User Account & Role Integrity ---');
  const userCount = await User.countDocuments();
  console.log(`  Total user accounts preserved in Atlas: ${userCount}`);
  assert(userCount >= 38, `Preserved all user accounts (found ${userCount})`);

  // Verify no teacher or student roles exist in active users
  const rawLegacyRoles = await mongoose.connection.db.collection('users').find({ role: { $in: ['teacher', 'student'] } }).toArray();
  assert(rawLegacyRoles.length === 0, `Zero legacy teacher/student roles remain in user collection (found ${rawLegacyRoles.length})`);

  // Verify currentLanguage only holds Python, C, or C++
  const nonThreeLangUsers = await User.find({ currentLanguage: { $nin: ['Python', 'C', 'C++'] } }).lean();
  assert(nonThreeLangUsers.length === 0, `All users mapped to Python, C, or C++ (found non-standard: ${nonThreeLangUsers.length})`);

  // -------------------------------------------------------------
  // SECTION 6: AI MENTOR INTEGRATION
  // -------------------------------------------------------------
  console.log('\n--- 6. AI Mentor System Audit ---');
  const classification = aiMentorService.classifyUserRequest('Can you give me a hint on binary search in C++?');
  assert(classification === 'Type A' || classification === 'hint', 'AI Mentor correctly classifies hint requests (Type A Guidance)');

  const errorDiagnosis = await aiMentorService.explainError({
    code: '#include <stdio.h>\nint main() { printf("%d", x); }',
    language: 'c',
    error: "error: 'x' undeclared (first use in this function)",
    challengeTitle: 'Print Variable',
  });
  assert(
    errorDiagnosis && (errorDiagnosis.markdown || errorDiagnosis.analysis),
    'AI Mentor provides plain-English C error diagnosis with actionable guidance'
  );

  // -------------------------------------------------------------
  // SUMMARY
  // -------------------------------------------------------------
  console.log('\n================================================================');
  console.log(`📊 FINAL RESULT: ${passedTests} / ${totalTests} TESTS PASSED (${Math.round((passedTests / totalTests) * 100)}%)`);
  console.log('================================================================\n');

  await mongoose.disconnect();
  process.exit(passedTests === totalTests ? 0 : 1);
}

runSuite().catch((err) => {
  console.error('Fatal Test Runner Error:', err);
  process.exit(1);
});
