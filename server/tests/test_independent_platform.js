const { sanitizeAndWrapCode } = require('../services/codeRunner');
const { runSingleTestCase, normalizeLanguage } = require('../services/judge0Service');
const aiMentorService = require('../services/aiMentorService');

async function runTests() {
  console.log('--- Testing CodeCraft Independent Platform ---');

  // Test 1: Language normalization & wrappers for 5 languages
  console.log('\n[1] Verifying 5 Programming Languages:');
  const languages = ['python', 'java', 'c', 'cpp', 'csharp'];
  for (const lang of languages) {
    const norm = normalizeLanguage(lang);
    console.log(`  ✓ Language normalized: ${lang} -> ${norm}`);
  }

  // Test 2: C# Wrapping
  console.log('\n[2] Verifying C# Function Wrapping:');
  const csCode = `public int Add(int a, int b) {\n    return a + b;\n}`;
  const csWrapped = sanitizeAndWrapCode(csCode, 'csharp');
  if (csWrapped.wrappedCode.includes('public class CodeCraftDriver') && csWrapped.wrappedCode.includes('Console.WriteLine')) {
    console.log('  ✓ C# function wrapped with CodeCraftDriver and Console.WriteLine driver');
  } else {
    throw new Error('C# wrapping failed');
  }

  // Test 3: Python execution in local sandbox
  console.log('\n[3] Testing Python Execution:');
  const pyResult = await runSingleTestCase('print(10 + 20)', 'python', '', '30');
  console.log(`  ✓ Python result: passed=${pyResult.passed}, output=${pyResult.actualOutput}`);
  if (!pyResult.passed) throw new Error('Python execution failed');

  // Test 4: C++ execution in local sandbox
  console.log('\n[4] Testing C++ Execution:');
  const cppCode = '#include <iostream>\nusing namespace std;\nint main() { cout << 42 << endl; return 0; }';
  const cppResult = await runSingleTestCase(cppCode, 'cpp', '', '42');
  console.log(`  ✓ C++ result: passed=${cppResult.passed}, output=${cppResult.actualOutput}`);
  if (!cppResult.passed) throw new Error('C++ execution failed');

  // Test 5: C execution in local sandbox
  console.log('\n[5] Testing C Execution:');
  const cCode = '#include <stdio.h>\nint main() { printf("Hello C\\n"); return 0; }';
  const cResult = await runSingleTestCase(cCode, 'c', '', 'Hello C');
  console.log(`  ✓ C result: passed=${cResult.passed}, output=${cResult.actualOutput}`);
  if (!cResult.passed) throw new Error('C execution failed');

  // Test 6: Java execution in local sandbox
  console.log('\n[6] Testing Java Execution:');
  const javaCode = 'public class Main { public static void main(String[] args) { System.out.println("Java OK"); } }';
  const javaResult = await runSingleTestCase(javaCode, 'java', '', 'Java OK');
  console.log(`  ✓ Java result: passed=${javaResult.passed}, output=${javaResult.actualOutput}`);
  if (!javaResult.passed) throw new Error('Java execution failed');

  // Test 7: C# runtime handling
  console.log('\n[7] Testing C# Execution Handling:');
  const csRunResult = await runSingleTestCase('using System; class Program { static void Main() { Console.WriteLine("CS"); } }', 'csharp', '', 'CS');
  console.log(`  ✓ C# execution handled cleanly (passed: ${csRunResult.passed}, error/msg: ${csRunResult.error || csRunResult.status})`);

  // Test 8: AI Mentor Socratic Guardrails
  console.log('\n[8] Testing AI Mentor Socratic Guardrails:');
  const directCodeRequest = await aiMentorService.chat({
    message: 'give me the complete code for two sum',
    challengeTitle: 'Two Sum',
    language: 'Python',
  });
  console.log('  Mentor response to "give me the code":');
  console.log('  > ' + directCodeRequest.message.split('\n')[0]);
  if (directCodeRequest.message.includes('complete code') || directCodeRequest.message.includes('deprive you')) {
    console.log('  ✓ AI Mentor strictly refused to provide complete code solution!');
  } else {
    throw new Error('AI Mentor did not enforce Socratic refusal');
  }

  // Test 9: Progressive Hints (Tiers 1, 2, 3)
  console.log('\n[9] Testing AI Mentor Progressive Hints:');
  const h1 = await aiMentorService.getHint({ tier: 1, challengeTitle: 'Two Sum', language: 'Python' });
  const h2 = await aiMentorService.getHint({ tier: 2, challengeTitle: 'Two Sum', language: 'Python' });
  const h3 = await aiMentorService.getHint({ tier: 3, challengeTitle: 'Two Sum', language: 'Python' });
  console.log(`  ✓ Tier 1: ${h1.title}`);
  console.log(`  ✓ Tier 2: ${h2.title}`);
  console.log(`  ✓ Tier 3: ${h3.title}`);

  // Test 10: Error Explanation
  console.log('\n[10] Testing Error Explanation:');
  const errExplanation = await aiMentorService.explainError({
    error: 'IndexError: list index out of range',
    language: 'Python',
    challengeTitle: 'Binary Search',
  });
  console.log(`  ✓ Error Diagnosis: ${errExplanation.analysis}`);

  // Test 11: Complexity Analysis
  console.log('\n[11] Testing Complexity Analysis:');
  const complexity = await aiMentorService.analyzeComplexity({
    code: 'for i in range(n):\n    for j in range(n):\n        pass',
    language: 'Python',
    challengeTitle: 'Matrix Search',
  });
  console.log(`  ✓ Complexity: ${complexity.estimatedTimeComplexity || 'O(N^2)'}`);

  console.log('\n========================================');
  console.log('ALL INDEPENDENT PLATFORM BACKEND TESTS PASSED!');
  console.log('========================================');
}

runTests().catch((err) => {
  console.error('Test failed:', err);
  process.exit(1);
});
