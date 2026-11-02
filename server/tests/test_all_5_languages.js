/**
 * Test All 5 Supported Languages:
 * 1. Python
 * 2. Java
 * 3. C
 * 4. C++
 * 5. JavaScript
 */
const { runSingleTestCase, executeQuestTestHarness } = require('../services/judge0Service');

async function testAllLanguages() {
  console.log('================================================================');
  console.log('🚀 Testing Execution for All 5 Supported Languages');
  console.log('================================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, message, details = '') {
    if (condition) {
      console.log(`  ✅ [PASS] ${message}`);
      passed++;
    } else {
      console.error(`  ❌ [FAIL] ${message} - ${details}`);
      failed++;
    }
  }

  // 1. Python 3
  console.log('[1] Python 3:');
  const pyCode = `
import sys

def main():
    raw = sys.stdin.read().split()
    if raw:
        print(int(raw[0]) * int(raw[1]))

if __name__ == '__main__':
    main()
`;
  const pyRes = await runSingleTestCase(pyCode, 'python', '6 7', '42');
  assert(pyRes.passed, 'Python executes stdin multiplication', pyRes.error || pyRes.actualOutput);

  // 2. Java
  console.log('\n[2] Java:');
  const javaCode = `
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int x = sc.nextInt();
        int y = sc.nextInt();
        System.out.println(x * y);
        sc.close();
    }
}
`;
  const javaRes = await runSingleTestCase(javaCode, 'java', '6 7', '42');
  assert(javaRes.passed, 'Java executes stdin multiplication', javaRes.error || javaRes.actualOutput);

  // 3. C
  console.log('\n[3] C (GCC):');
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
  const cRes = await runSingleTestCase(cCode, 'c', '6 7', '42');
  assert(cRes.passed, 'C executes stdin multiplication', cRes.error || cRes.actualOutput);

  // 4. C++
  console.log('\n[4] C++ (G++):');
  const cppCode = `
#include <iostream>
using namespace std;

int main() {
    int a, b;
    if (cin >> a >> b) {
        cout << (a * b) << endl;
    }
    return 0;
}
`;
  const cppRes = await runSingleTestCase(cppCode, 'cpp', '6 7', '42');
  assert(cppRes.passed, 'C++ executes stdin multiplication', cppRes.error || cppRes.actualOutput);

  // 5. JavaScript (Node.js)
  console.log('\n[5] JavaScript (Node.js):');
  const jsCode = `
const fs = require('fs');

function main() {
    const input = fs.readFileSync(0, 'utf-8').trim().split(/\\s+/);
    if (input.length >= 2) {
        const a = parseInt(input[0], 10);
        const b = parseInt(input[1], 10);
        console.log(a * b);
    }
}

main();
`;
  const jsRes = await runSingleTestCase(jsCode, 'javascript', '6 7', '42');
  assert(jsRes.passed, 'JavaScript executes stdin multiplication', jsRes.error || jsRes.actualOutput);

  // 6. C# Graceful Rejection
  console.log('\n[6] C# Graceful Rejection:');
  const csharpRes = await runSingleTestCase('class Program {}', 'csharp', '', '');
  assert(!csharpRes.passed && csharpRes.status === 'RUNTIME_ERROR', 'C# is rejected cleanly without crashing server');

  console.log(`\n================================================================`);
  console.log(`🏁 All 5 Languages Results: ${passed} PASSED, ${failed} FAILED`);
  console.log(`================================================================\n`);

  if (failed > 0) process.exit(1);
}

testAllLanguages().catch((err) => {
  console.error('Test execution failed:', err);
  process.exit(1);
});
