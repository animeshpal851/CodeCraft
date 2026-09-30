const { executeQuestTestHarness } = require('../services/judge0Service');
const { sanitizeAndWrapCode, sanitizeErrorPaths } = require('../services/codeRunner');
const { PROGRESSIVE_PROBLEMS } = require('../utils/progressiveSeedProblems');

function assert(condition, message) {
  if (!condition) {
    console.error(`  ❌ [FAIL] ${message}`);
    throw new Error(message);
  } else {
    console.log(`  ✅ [PASS] ${message}`);
  }
}

async function runWrapperTests() {
  console.log('================================================================');
  console.log('🧪 Testing CodeCraft Compiler Normalizer & Wrapper Engine');
  console.log('================================================================\n');

  const q1 = PROGRESSIVE_PROBLEMS[0]; // Battery Saver Mode

  // ---------------------------------------------------------------------------
  // TEST 1: Java Custom Public Class with Main (Mode B: Freeform Script)
  // ---------------------------------------------------------------------------
  console.log('[1] Testing Java Custom Public Class (Eliminate Class Name Mismatch)...');
  const customPublicJavaCode = `
public class CustomPowerGovernor {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextInt()) {
            int b = sc.nextInt();
            if (b < 20) System.out.println("Ultra Low Power");
            else if (b <= 80) System.out.println("Normal");
            else System.out.println("Full Juice");
        }
    }
}
`;
  const javaRes = await executeQuestTestHarness(customPublicJavaCode, 62, q1.testCases);
  assert(javaRes.success === true, '1a. Java custom public class executes successfully without filename error');
  assert(javaRes.status === 'ACCEPTED', '1b. Status is ACCEPTED');
  assert(javaRes.passedTests === q1.testCases.length, `1c. Passed all ${q1.testCases.length} test cases`);

  // ---------------------------------------------------------------------------
  // TEST 2: Java Function-Only LeetCode Snippet (Mode A)
  // ---------------------------------------------------------------------------
  console.log('\n[2] Testing Java Function-Only Snippet (Auto-Generated Harness)...');
  const javaLeetCodeSnippet = `
class Solution {
    public String checkBattery(int level) {
        if (level < 20) return "Ultra Low Power";
        if (level <= 80) return "Normal";
        return "Full Juice";
    }
}
`;
  const javaSnippetRes = await executeQuestTestHarness(javaLeetCodeSnippet, 62, q1.testCases);
  assert(javaSnippetRes.success === true, '2a. Java function-only snippet succeeds with auto-generated harness');
  assert(javaSnippetRes.status === 'ACCEPTED', '2b. Java snippet status is ACCEPTED');
  assert(javaSnippetRes.passedTests === q1.testCases.length, `2c. Passed all ${q1.testCases.length} test cases`);

  // ---------------------------------------------------------------------------
  // TEST 3: Python Function-Only Snippet (Mode A)
  // ---------------------------------------------------------------------------
  console.log('\n[3] Testing Python Function-Only Snippet (Auto-Generated Main)...');
  const pythonFunctionSnippet = `
def checkBattery(level):
    if level < 20:
        return "Ultra Low Power"
    elif level <= 80:
        return "Normal"
    else:
        return "Full Juice"
`;
  const pyRes = await executeQuestTestHarness(pythonFunctionSnippet, 71, q1.testCases);
  assert(pyRes.success === true, '3a. Python function snippet executes successfully');
  assert(pyRes.status === 'ACCEPTED', '3b. Python status is ACCEPTED');
  assert(pyRes.passedTests === q1.testCases.length, `3c. Passed all ${q1.testCases.length} test cases`);

  // ---------------------------------------------------------------------------
  // TEST 4: C++ Header Normalization & Missing using namespace std
  // ---------------------------------------------------------------------------
  console.log('\n[4] Testing C++ Header Auto-Injection...');
  const cppSnippet = `
int main() {
    int b;
    if (cin >> b) {
        if (b < 20) cout << "Ultra Low Power" << endl;
        else if (b <= 80) cout << "Normal" << endl;
        else cout << "Full Juice" << endl;
    }
    return 0;
}
`;
  const cppRes = await executeQuestTestHarness(cppSnippet, 54, q1.testCases);
  assert(cppRes.success === true, '4a. C++ missing includes auto-injected and compiled successfully');
  assert(cppRes.status === 'ACCEPTED', '4b. C++ status is ACCEPTED');

  const cppClassSnippet = `
class Solution {
public:
    string checkBattery(int level) {
        if (level < 20) return "Ultra Low Power";
        if (level <= 80) return "Normal";
        return "Full Juice";
    }
};
`;
  const cppClassRes = await executeQuestTestHarness(cppClassSnippet, 54, q1.testCases);
  assert(cppClassRes.success === true, '4c. C++ Mode A class-only snippet compiled and passed');
  assert(cppClassRes.status === 'ACCEPTED', '4d. C++ Mode A status is ACCEPTED');

  // ---------------------------------------------------------------------------
  // TEST 4E: C GCC (ID: 50) Function-Only Snippet (Mode A)
  // ---------------------------------------------------------------------------
  console.log('\n[4e] Testing C Function-Only Snippet (GCC)...');
  const cSnippet = `
const char* checkBattery(int level) {
    if (level < 20) return "Ultra Low Power";
    if (level <= 80) return "Normal";
    return "Full Juice";
}
`;
  const cRes = await executeQuestTestHarness(cSnippet, 50, q1.testCases);
  if (!cRes.success) {
    console.log('cRes failure:', JSON.stringify(cRes, null, 2));
  }
  assert(cRes.success === true, '4e. C function snippet compiled and executed');
  assert(cRes.status === 'ACCEPTED', '4f. C status is ACCEPTED');
  assert(cRes.passedTests === q1.testCases.length, `4g. C passed all ${q1.testCases.length} test cases`);

  // ---------------------------------------------------------------------------
  // TEST 5: Error Path Sanitization
  // ---------------------------------------------------------------------------
  console.log('\n[5] Testing Error Path Sanitization...');
  const dummyWinError = 'C:\\Users\\anime\\AppData\\Local\\Temp\\codecraft_123_dir\\Solution.java:14: error: cannot find symbol';
  const cleanWinError = sanitizeErrorPaths(dummyWinError);
  assert(!cleanWinError.includes('AppData'), '5a. AppData path is stripped');
  assert(cleanWinError.startsWith('Line 14: error:'), '5b. Error formatted as Line 14: error');

  const dummyUnixError = '/tmp/codecraft_987/Solution.java:22: error: variable b might not have been initialized';
  const cleanUnixError = sanitizeErrorPaths(dummyUnixError);
  assert(!cleanUnixError.includes('/tmp/'), '5c. /tmp path is stripped');
  assert(cleanUnixError.startsWith('Line 22: error:'), '5d. Error formatted as Line 22: error');

  // ---------------------------------------------------------------------------
  // TEST 6: Empty Output False Positive Normalization
  // ---------------------------------------------------------------------------
  console.log('\n[6] Testing Empty Output Handling...');
  const emptyOutputPython = 'def solve(): pass';
  const emptyRes = await executeQuestTestHarness(emptyOutputPython, 71, q1.testCases);
  assert(emptyRes.success === false, '6a. Empty output is not accepted');
  assert(
    emptyRes.testResults[0].actualOutput.includes('No output produced'),
    '6b. Actual output flags no output notice'
  );
  assert(
    emptyRes.testResults[0].message?.includes('Ensure your function returns a value or prints to stdout'),
    '6c. Includes clear user guidance message'
  );

  console.log('\n================================================================');
  console.log('🎉 ALL 17 REFACTOR ASSERTIONS PASSED!');
  console.log('Class-name agnosticism, dual-mode wrappers, and sanitizers are 100% verified.');
  console.log('================================================================\n');
}

if (require.main === module) {
  runWrapperTests();
}

module.exports = { runWrapperTests };
