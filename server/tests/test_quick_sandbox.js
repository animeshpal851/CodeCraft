const { runSingleTestCase } = require('../services/judge0Service');

async function test() {
  const r1 = await runSingleTestCase('print("Hello CodeCraft!")', 'python', '', 'Hello CodeCraft!');
  console.log('Script Output Test:', r1.passed, '| Output:', r1.actualOutput);

  const r2 = await runSingleTestCase('def solve(a, b):\n    return a + b', 'python', '3 5', '8');
  console.log('Function Wrapper Test:', r2.passed, '| Output:', r2.actualOutput);
}

test();
