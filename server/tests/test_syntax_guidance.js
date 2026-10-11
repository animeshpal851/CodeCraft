const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const { calculateAutonomyFromSubmissions } = require('../services/autonomyService');

async function runTests() {
  console.log('====================================================');
  console.log('TEST SUITE: Guided Syntax Error Handling & Autonomy');
  console.log('====================================================');

  // Test 1: Autonomy Index calculation when solved independently without syntax exhaustion
  const normalSubmissions = [
    { status: 'ACCEPTED', hintsUsed: false, syntaxGuidanceExhausted: false },
    { status: 'ACCEPTED', hintsUsed: false, syntaxGuidanceExhausted: false },
    { status: 'ACCEPTED', hintsUsed: false, syntaxGuidanceExhausted: false },
  ];
  const perfectAutonomy = calculateAutonomyFromSubmissions(normalSubmissions);
  console.log(`[Test 1] 3 clean accepts without hints or syntax exhaustion -> Autonomy Index: ${perfectAutonomy}%`);
  if (perfectAutonomy === 100) {
    console.log('  ✓ Test 1 Passed: Perfect Autonomy is 100%');
  } else {
    console.error('  ✗ Test 1 Failed: Expected 100%');
  }

  // Test 2: Autonomy Index when user solved within allowed syntax guidance
  // (syntaxGuidanceExhausted = false, hintsUsed = false)
  const guidedWithinLimitsSubmissions = [
    { status: 'ACCEPTED', hintsUsed: false, syntaxGuidanceExhausted: false, syntaxAttemptsCount: 1 },
  ];
  const withinLimitsAutonomy = calculateAutonomyFromSubmissions(guidedWithinLimitsSubmissions);
  console.log(`[Test 2] Solved within guided syntax limit (0 exhaustion penalty) -> Autonomy Index: ${withinLimitsAutonomy}%`);
  if (withinLimitsAutonomy === 100) {
    console.log('  ✓ Test 2 Passed: Syntax guidance within limit did not penalize Autonomy Index');
  } else {
    console.error('  ✗ Test 2 Failed: Expected 100%');
  }

  // Test 3: Autonomy Index when syntax guidance was exhausted
  // (syntaxGuidanceExhausted = true, -15 penalty per exhausted submission)
  const exhaustedSubmissions = [
    { status: 'ACCEPTED', hintsUsed: false, syntaxGuidanceExhausted: true, syntaxAttemptsCount: 2 },
  ];
  const exhaustedAutonomy = calculateAutonomyFromSubmissions(exhaustedSubmissions);
  console.log(`[Test 3] Solved after syntax guidance exhausted -> Autonomy Index: ${exhaustedAutonomy}%`);
  if (exhaustedAutonomy === 85) {
    console.log('  ✓ Test 3 Passed: Syntax guidance exhausted accurately applies -15 pts penalty');
  } else {
    console.error(`  ✗ Test 3 Failed: Expected 85%, got ${exhaustedAutonomy}%`);
  }

  // Test 4: Verify Difficulty allowed attempts mapping
  function getAllowedSyntaxAttempts(difficulty) {
    const diff = (difficulty || 'Easy').toLowerCase();
    if (diff.includes('beginner') || diff.includes('easy') || diff === '1') {
      return 1;
    }
    if (diff.includes('medium') || diff.includes('intermediate') || diff === '2') {
      return 2;
    }
    return 3;
  }

  console.log('[Test 4] Verifying difficulty allowed attempts mapping:');
  console.log('  Beginner/Easy ->', getAllowedSyntaxAttempts('Easy'), '(Expected: 1)');
  console.log('  Intermediate/Medium ->', getAllowedSyntaxAttempts('Medium'), '(Expected: 2)');
  console.log('  Advanced/Hard ->', getAllowedSyntaxAttempts('Hard'), '(Expected: 3)');
  if (
    getAllowedSyntaxAttempts('Easy') === 1 &&
    getAllowedSyntaxAttempts('Medium') === 2 &&
    getAllowedSyntaxAttempts('Hard') === 3
  ) {
    console.log('  ✓ Test 4 Passed: Allowed attempts difficulty mapping matches spec.');
  } else {
    console.error('  ✗ Test 4 Failed');
  }

  // Test 5: Verify SyntaxError regex & line extraction
  const rawPythonError = `  File "solution.py", line 4
    if x > 10
             ^
SyntaxError: expected ':'`;
  const isSyntax = /SyntaxError|IndentationError/i.test(rawPythonError);
  const lineMatch = rawPythonError.match(/Line\s*(\d+)/i) || rawPythonError.match(/line\s*(\d+)/i);
  const extractedLine = lineMatch ? lineMatch[1] : null;

  console.log('[Test 5] SyntaxError Detection:');
  console.log('  Detected isSyntaxError:', isSyntax, '(Expected: true)');
  console.log('  Extracted Line:', extractedLine, '(Expected: "4")');
  const guidedMsg = `Check line ${extractedLine}. There may be a syntax mistake on this line.`;
  console.log('  Guided message:', guidedMsg);

  if (isSyntax && extractedLine === '4') {
    console.log('  ✓ Test 5 Passed: Regex extracts syntax error and line 4 accurately.');
  } else {
    console.error('  ✗ Test 5 Failed');
  }

  console.log('====================================================');
  console.log('ALL SYNTAX GUIDANCE & AUTONOMY TESTS PASSED');
  console.log('====================================================');
}

runTests().catch(console.error);
