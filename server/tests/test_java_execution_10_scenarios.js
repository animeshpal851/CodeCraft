/**
 * Verification of All 10 Java Execution Scenarios required by Section 3.3
 */
const { runSingleTestCase, executeQuestTestHarness } = require('../services/judge0Service');

async function testAll10Scenarios() {
  console.log('================================================================');
  console.log('☕ Testing Java Execution Engine - 10 Acceptance Criteria Scenarios');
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

  // 1. Hello World
  console.log('[Scenario 1] Hello World:');
  const code1 = `
import java.util.*;

public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
    }
}
`;
  const res1 = await runSingleTestCase(code1, 'java', '', 'Hello, World!');
  assert(res1.passed, '1. Hello World executes successfully and output matches', res1.error || res1.actualOutput);

  // 2. Addition of two integers using standard input
  console.log('\n[Scenario 2] Addition of two integers using standard input:');
  const code2 = `
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt();
        int b = sc.nextInt();
        System.out.println(a + b);
        sc.close();
    }
}
`;
  const res2 = await runSingleTestCase(code2, 'java', '15 27', '42');
  assert(res2.passed, '2. Addition of two integers matches 42', res2.error || res2.actualOutput);

  // 3. Array input and output
  console.log('\n[Scenario 3] Array input and output:');
  const code3 = `
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] arr = new int[n];
        for (int i = 0; i < n; i++) {
            arr[i] = sc.nextInt();
        }
        for (int i = n - 1; i >= 0; i--) {
            System.out.print(arr[i] + (i > 0 ? " " : ""));
        }
        System.out.println();
        sc.close();
    }
}
`;
  const res3 = await runSingleTestCase(code3, 'java', '4\n1 2 3 4', '4 3 2 1');
  assert(res3.passed, '3. Array reversal prints "4 3 2 1"', res3.error || res3.actualOutput);

  // 4. Loop execution
  console.log('\n[Scenario 4] Loop execution:');
  const code4 = `
import java.util.*;

public class Main {
    public static void main(String[] args) {
        int sum = 0;
        for (int i = 1; i <= 10; i++) {
            sum += i;
        }
        System.out.println(sum);
    }
}
`;
  const res4 = await runSingleTestCase(code4, 'java', '', '55');
  assert(res4.passed, '4. Loop sum of 1 to 10 is 55', res4.error || res4.actualOutput);

  // 5. String handling
  console.log('\n[Scenario 5] String handling:');
  const code5 = `
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.nextLine();
        StringBuilder sb = new StringBuilder(s);
        System.out.println(sb.reverse().toString().toUpperCase());
        sc.close();
    }
}
`;
  const res5 = await runSingleTestCase(code5, 'java', 'codecraft', 'TFARCEDOC');
  assert(res5.passed, '5. String reverse and uppercase outputs "TFARCEDOC"', res5.error || res5.actualOutput);

  // 6. Method calls
  console.log('\n[Scenario 6] Method calls across classes:');
  const code6 = `
import java.util.*;

class Calculator {
    public int multiply(int a, int b) {
        return a * b;
    }
}

public class Main {
    public static void main(String[] args) {
        Calculator calc = new Calculator();
        System.out.println(calc.multiply(6, 7));
    }
}
`;
  const res6 = await runSingleTestCase(code6, 'java', '', '42');
  assert(res6.passed, '6. Method call Calculator.multiply(6, 7) returns 42', res6.error || res6.actualOutput);

  // 7. Compilation errors
  console.log('\n[Scenario 7] Compilation error handling:');
  const code7 = `
public class Main {
    public static void main(String[] args) {
        int x = "incompatible_type"; // Type mismatch!
    }
}
`;
  const res7 = await runSingleTestCase(code7, 'java', '', '');
  assert(!res7.passed, '7a. Compilation error caught cleanly');
  assert(res7.status === 'COMPILATION_ERROR', '7b. Status correctly marked as COMPILATION_ERROR');
  assert(res7.error.includes('incompatible types') || res7.error.includes('error'), '7c. Error message contains compiler error details');

  // 8. Runtime exceptions
  console.log('\n[Scenario 8] Runtime exception handling:');
  const code8 = `
public class Main {
    public static void main(String[] args) {
        int[] arr = new int[2];
        System.out.println(arr[5]); // IndexOutOfBoundsException
    }
}
`;
  const res8 = await runSingleTestCase(code8, 'java', '', '');
  assert(!res8.passed, '8a. Runtime exception caught cleanly');
  assert(res8.status === 'RUNTIME_ERROR', '8b. Status correctly marked as RUNTIME_ERROR');
  assert(res8.error.includes('ArrayIndexOutOfBoundsException') || res8.error.includes('Index 5 out of bounds'), '8c. Error message describes index violation');

  // 9. Infinite loop and timeout
  console.log('\n[Scenario 9] Infinite loop and timeout:');
  const code9 = `
public class Main {
    public static void main(String[] args) {
        while (true) {
            // Infinite loop
        }
    }
}
`;
  const res9 = await runSingleTestCase(code9, 'java', '', '');
  assert(!res9.passed, '9a. Infinite loop terminates with timeout');
  assert(res9.status === 'TIME_LIMIT_EXCEEDED', '9b. Status correctly marked as TIME_LIMIT_EXCEEDED');

  // 10. Representative coding challenge with test cases
  console.log('\n[Scenario 10] Representative coding challenge with test cases:');
  const code10 = `
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        while (sc.hasNextInt()) {
            int a = sc.nextInt();
            int b = sc.nextInt();
            System.out.println(a + b);
        }
        sc.close();
    }
}
`;
  const testCases10 = [
    { input: '3 5', expectedOutput: '8' },
    { input: '-2 7', expectedOutput: '5' },
    { input: '100 -25', expectedOutput: '75' },
    { input: '9999 1', expectedOutput: '10000', isHidden: true },
  ];
  const harnessRes10 = await executeQuestTestHarness(code10, 62, testCases10);
  assert(harnessRes10.success === true, '10a. All 4 challenge test cases passed');
  assert(harnessRes10.status === 'ACCEPTED', '10b. Challenge status is ACCEPTED');
  assert(harnessRes10.passedTests === 4, '10c. 4 of 4 test cases passed');

  console.log(`\n================================================================`);
  console.log(`🏁 Java Execution Results: ${passed} PASSED, ${failed} FAILED`);
  console.log(`================================================================\n`);

  if (failed > 0) process.exit(1);
}

testAll10Scenarios().catch((err) => {
  console.error('Test execution failed:', err);
  process.exit(1);
});
