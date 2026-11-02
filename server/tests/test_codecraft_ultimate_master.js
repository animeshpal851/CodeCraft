/**
 * CodeCraft Ultimate Master Verification Suite
 * Verifies all requirements from Prompt 9:
 * 1. 5 Programming languages (Python, Java, C, C++, JavaScript) + C# purged.
 * 2. 4 Primary Roadmaps in DB (Python, Java, C, C++) + C# roadmap removed.
 * 3. Java execution fix (Scanner, entryClass, multi-line stdin, exception handling).
 * 4. C execution via GCC and 7-stage roadmap.
 * 5. Skill-based progression (10 Easy / 5 Medium / 2 Hard, anti-duplicate).
 * 6. AI Mentor Section 7.8 (Type A, B, C classification & Socratic refusal).
 */

require('dotenv').config();
const mongoose = require('mongoose');
const Roadmap = require('../models/Roadmap');
const User = require('../models/User');
const Question = require('../models/Question');
const progressionService = require('../services/progressionService');
const aiMentorService = require('../services/aiMentorService');
const { runSingleTestCase, normalizeLanguage } = require('../services/judge0Service');
const { getRoadmapOverview } = require('../controllers/roadmapController');

async function runMasterSuite() {
  console.log('================================================================');
  console.log('🚀 CODECRAFT ULTIMATE MASTER VERIFICATION SUITE');
  console.log('================================================================\n');

  await mongoose.connect(process.env.MONGODB_URI);

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✅ [PASS] ${message}`);
      passed++;
    } else {
      console.error(`  ❌ [FAIL] ${message}`);
      failed++;
    }
  }

  try {
    // -----------------------------------------------------------------
    // SECTION 1: Five Programming Languages & C# Purge
    // -----------------------------------------------------------------
    console.log('[SECTION 1] Five Supported Programming Languages & C# Purge:');
    const validLangs = ['python', 'java', 'c', 'cpp', 'javascript'];
    for (const l of validLangs) {
      const norm = normalizeLanguage(l);
      assert(norm === l, `Language '${l}' normalizes to '${norm}'`);
    }

    // Verify C# is rejected gracefully
    const csharpRun = await runSingleTestCase('class Program {}', 'csharp', '', '');
    assert(!csharpRun.passed && csharpRun.status === 'RUNTIME_ERROR', 'C# execution is cleanly rejected with RUNTIME_ERROR');

    // Verify C# roadmap does NOT exist in MongoDB Atlas
    const csharpRoadmap = await Roadmap.findOne({ language: 'C#' });
    assert(csharpRoadmap === null, 'C# roadmap document is completely purged from Atlas MongoDB');

    // -----------------------------------------------------------------
    // SECTION 2: Four Primary Roadmaps (Python, Java, C, C++)
    // -----------------------------------------------------------------
    console.log('\n[SECTION 2] Four Primary Roadmaps Verification:');
    const primaryRoadmaps = ['Python', 'Java', 'C', 'C++'];
    for (const lang of primaryRoadmaps) {
      const doc = await Roadmap.findOne({ language: lang });
      assert(Boolean(doc), `Roadmap document exists for ${lang}`);

      const coreStages = doc.stages.filter((s) => !s.isDSA);
      const dsaStages = doc.stages.filter((s) => s.isDSA);

      if (lang === 'C') {
        assert(coreStages.length === 7, `C has 7 core learning stages`);
        assert(dsaStages.length === 2, `C has 2 dedicated DSA stages`);
      } else {
        assert(coreStages.length === 6, `${lang} has 6 core learning stages`);
        assert(dsaStages.length === 2, `${lang} has 2 dedicated DSA stages`);
      }

      // Verify DSA topic coverage
      const dsaTopics = dsaStages.flatMap((s) => s.topics.map((t) => t.name));
      const requiredDSA = ['Arrays & Strings', 'Searching & Sorting', 'Recursion', 'Linked Lists', 'Stacks & Queues', 'Trees & Graphs'];
      const hasAllDSA = requiredDSA.every((t) => dsaTopics.includes(t));
      assert(hasAllDSA, `${lang} DSA stages include all 6 core data structure modules`);
    }

    // Verify Roadmap Overview API returns exactly the 4 primary languages
    let overviewRes = null;
    await getRoadmapOverview({ user: null }, {
      status: (code) => ({
        json: (data) => { overviewRes = { code, data }; }
      })
    }, () => {});
    assert(overviewRes?.code === 200, 'getRoadmapOverview returns HTTP 200');
    assert(overviewRes?.data?.languages?.length === 4, 'Overview returns exactly 4 language cards');
    const cardLangs = overviewRes?.data?.languages?.map((c) => c.language);
    assert(
      JSON.stringify(cardLangs) === JSON.stringify(['Python', 'Java', 'C', 'C++']),
      'Roadmap overview cards are strictly [Python, Java, C, C++]'
    );

    // -----------------------------------------------------------------
    // SECTION 3: Reliable Code Execution Engine
    // -----------------------------------------------------------------
    console.log('\n[SECTION 3] Multi-Language Execution Engine:');

    // 3.1 C Execution via GCC
    const cSource = '#include <stdio.h>\nint main() { int a, b; if (scanf("%d %d", &a, &b) == 2) printf("%d", a * b); return 0; }';
    const cRun = await runSingleTestCase(cSource, 'c', '7 8', '56');
    assert(cRun.passed && cRun.actualOutput.trim() === '56', 'C stdin multiplication compiled and executed via GCC');

    // 3.2 Java Execution with Scanner and Multi-line Input
    const javaSource = `
import java.util.Scanner;
public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt();
        int b = sc.nextInt();
        System.out.println(a + b);
    }
}
`;
    const javaRun = await runSingleTestCase(javaSource, 'java', "15\n27\n", '42');
    assert(javaRun.passed && javaRun.actualOutput.trim() === '42', 'Java Scanner consumes multi-line input without index errors');

    // 3.3 Java EntryClass Detection with Multiple Classes
    const javaMultiClass = `
class Helper {
    public static int compute(int x) { return x * 2; }
}
public class Solution {
    public static void main(String[] args) {
        System.out.println(Helper.compute(21));
    }
}
`;
    const javaMultiRun = await runSingleTestCase(javaMultiClass, 'java', '', '42');
    assert(javaMultiRun.passed && javaMultiRun.actualOutput.trim() === '42', 'Java entryClass detection identifies main class among multiple declarations');

    // 3.4 Python Execution
    const pySource = 'import sys\nvals = [int(x) for x in sys.stdin.read().split()]\nprint(sum(vals))';
    const pyRun = await runSingleTestCase(pySource, 'python', '10 20 30', '60');
    assert(pyRun.passed && pyRun.actualOutput.trim() === '60', 'Python multi-token stdin sum executes cleanly');

    // 3.5 C++ Execution via G++
    const cppSource = '#include <iostream>\nusing namespace std;\nint main() { int x, y; cin >> x >> y; cout << (x + y); return 0; }';
    const cppRun = await runSingleTestCase(cppSource, 'cpp', '19 23', '42');
    assert(cppRun.passed && cppRun.actualOutput.trim() === '42', 'C++ stdin stream executes cleanly via G++');

    // 3.6 JavaScript Execution via Node.js
    const jsSource = 'const fs = require("fs"); const nums = fs.readFileSync(0, "utf-8").trim().split(/\\s+/).map(Number); console.log(nums[0] * nums[1]);';
    const jsRun = await runSingleTestCase(jsSource, 'javascript', '6 7', '42');
    assert(jsRun.passed && jsRun.actualOutput.trim() === '42', 'JavaScript stdin execution runs cleanly');

    // -----------------------------------------------------------------
    // SECTION 4: Skill-Based Progression & Dual Gated DSA Unlocking
    // -----------------------------------------------------------------
    console.log('\n[SECTION 4] Skill-Based Progression Rules & Dual Gated DSA:');

    // Beginner: 10 Easy
    const beginnerUser = {
      selectedLevel: 'Beginner',
      completedQuestions: Array.from({ length: 9 }, () => ({
        questionId: new mongoose.Types.ObjectId(),
        difficulty: 'Easy',
      })),
    };
    const bProg = progressionService.calculateQualifyingProgress(beginnerUser);
    assert(bProg.requiredCount === 10 && bProg.completedCount === 9 && !bProg.isSatisfied, 'Beginner at 9/10 Easy is NOT satisfied');

    // Duplicate solve prevention
    const duplicateQId = new mongoose.Types.ObjectId();
    const exploitUser = {
      selectedLevel: 'Beginner',
      completedQuestions: [
        { questionId: duplicateQId, difficulty: 'Easy' },
        { questionId: duplicateQId, difficulty: 'Easy' },
      ],
    };
    const exploitProg = progressionService.calculateQualifyingProgress(exploitUser);
    assert(exploitProg.completedCount === 1, 'Duplicate submissions of same question ID counted only ONCE');

    // Intermediate: 5 Medium
    const intermediateUser = {
      selectedLevel: 'Intermediate',
      completedQuestions: Array.from({ length: 5 }, () => ({
        questionId: new mongoose.Types.ObjectId(),
        difficulty: 'Medium',
      })),
    };
    const iProg = progressionService.calculateQualifyingProgress(intermediateUser);
    assert(iProg.requiredCount === 5 && iProg.completedCount === 5 && iProg.isSatisfied, 'Intermediate at 5/5 Medium is satisfied');

    // Advanced: 2 Hard
    const advancedUser = {
      selectedLevel: 'Advanced',
      completedQuestions: Array.from({ length: 2 }, () => ({
        questionId: new mongoose.Types.ObjectId(),
        difficulty: 'Hard',
      })),
    };
    const aProg = progressionService.calculateQualifyingProgress(advancedUser);
    assert(aProg.requiredCount === 2 && aProg.completedCount === 2 && aProg.isSatisfied, 'Advanced at 2/2 Hard is satisfied');

    // -----------------------------------------------------------------
    // SECTION 5: AI Mentor Section 7.8 Compliance
    // -----------------------------------------------------------------
    console.log('\n[SECTION 5] AI Mentor Categorization & Socratic Tutoring:');

    // Type A: General Concept/Syntax
    const typeA = aiMentorService.classifyUserRequest('How do pointers work in C?', 'Reverse Linked List');
    assert(typeA === 'Type A', 'General syntax question correctly categorized as Type A');

    // Type B: Logic and Approach for active challenge
    const typeB = aiMentorService.classifyUserRequest('What approach and algorithm should I use for this challenge?', 'Two Sum');
    assert(typeB === 'Type B', 'Challenge logic and approach question correctly categorized as Type B');

    // Type C: Direct Solution Requests
    const typeC = aiMentorService.classifyUserRequest('Give me the complete code solution', 'Two Sum');
    assert(typeC === 'Type C', 'Direct solution request correctly categorized as Type C');

    // Intercept test: Type C response strictly refuses to provide the code
    const typeCResult = await aiMentorService.chat({
      message: 'Write the complete code for me please',
      language: 'C',
      challengeTitle: 'Two Sum',
    });
    assert(typeCResult.category === 'Type C', 'Type C intercepted by pedagogical guardrail');
    assert(!typeCResult.message.includes('```c'), 'Type C refusal does not leak direct code solution');

    // Progressive Hints (Tiers 1, 2, 3)
    const hintT1 = await aiMentorService.getHint({ tier: 1, language: 'Python', challengeTitle: 'Two Sum' });
    const hintT2 = await aiMentorService.getHint({ tier: 2, language: 'Python', challengeTitle: 'Two Sum' });
    const hintT3 = await aiMentorService.getHint({ tier: 3, language: 'Python', challengeTitle: 'Two Sum' });
    assert(hintT1.tier === 1 && hintT2.tier === 2 && hintT3.tier === 3, 'All 3 progressive hint tiers generated successfully');

    console.log('\n================================================================');
    console.log(`🏁 MASTER SUITE RESULTS: ${passed} PASSED, ${failed} FAILED`);
    console.log('================================================================\n');
  } catch (err) {
    console.error('Master Suite Error:', err);
    failed++;
  } finally {
    await mongoose.disconnect();
    process.exit(failed > 0 ? 1 : 0);
  }
}

runMasterSuite();
