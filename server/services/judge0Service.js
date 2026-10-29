const axios = require('axios');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { sanitizeAndWrapCode, sanitizeErrorPaths } = require('./codeRunner');

// Standard Judge0 Language Map
const LANGUAGE_MAP = {
  python: 71,
  cpp: 54,
  'c++': 54,
  c: 50,
  java: 62,
  csharp: 51,
  'c#': 51,
  cs: 51,
  javascript: 63,
  js: 63,
};

// Map Judge0 numeric IDs back to normalized language names
const ID_TO_LANGUAGE = {
  71: 'python',
  92: 'python',
  54: 'cpp',
  52: 'cpp',
  105: 'cpp',
  62: 'java',
  91: 'java',
  50: 'c',
  51: 'csharp',
  63: 'javascript',
  93: 'javascript',
};

function getLanguageId(lang) {
  if (typeof lang === 'number') return lang;
  const l = (lang || 'python').toLowerCase().trim();
  return LANGUAGE_MAP[l] || 71;
}

function normalizeLanguage(lang) {
  if (typeof lang === 'number') {
    return ID_TO_LANGUAGE[lang] || 'python';
  }
  const l = (lang || 'python').toLowerCase().trim();
  if (l === 'c') return 'c';
  if (l === 'cpp' || l === 'c++') return 'cpp';
  if (l === 'java') return 'java';
  if (l === 'csharp' || l === 'c#' || l === 'cs') return 'csharp';
  if (l === 'javascript' || l === 'js') return 'javascript';
  return 'python';
}

/**
 * Execute single test case via Judge0 API (RapidAPI or Self-hosted)
 */
async function executeWithJudge0(sourceCode, languageId, input, expectedOutput) {
  const apiUrl = process.env.JUDGE0_API_URL || 'https://judge0-ce.p.rapidapi.com';
  const apiKey = process.env.JUDGE0_API_KEY;
  const apiHost = process.env.JUDGE0_API_HOST || 'judge0-ce.p.rapidapi.com';

  const { wrappedCode } = sanitizeAndWrapCode(sourceCode, languageId, [{ input, expectedOutput }]);

  const headers = { 'Content-Type': 'application/json' };
  if (apiKey) {
    headers['X-RapidAPI-Key'] = apiKey;
    headers['X-RapidAPI-Host'] = apiHost;
  }

  const payload = {
    source_code: wrappedCode,
    language_id: languageId,
    stdin: input || '',
    expected_output: expectedOutput || '',
  };

  const response = await axios.post(
    `${apiUrl}/submissions?base64_encoded=false&wait=true`,
    payload,
    { headers, timeout: 15000 }
  );

  const data = response.data;
  const stdout = (data.stdout || '').trim().replace(/\r\n/g, '\n');
  const rawStderr = (data.stderr || data.compile_output || '').trim();
  const stderr = sanitizeErrorPaths(rawStderr);
  const expected = (expectedOutput || '').trim().replace(/\r\n/g, '\n');

  // Strict check: stdout must match expectedOutput!
  const isMatch = stdout === expected;
  const isSuccessStatus = data.status?.id === 3 || data.status?.id === null || data.status?.id === undefined;
  const isPassed = isMatch && isSuccessStatus;

  let status = 'ACCEPTED';
  let message = null;

  if (!isPassed) {
    if (
      data.status?.id === 6 ||
      stderr.includes('SyntaxError') ||
      stderr.includes('Compilation Error') ||
      stderr.includes('error:')
    ) {
      status = 'COMPILATION_ERROR';
    } else if (data.status?.id === 5) {
      status = 'TIME_LIMIT_EXCEEDED';
    } else if (data.status?.id >= 7 && data.status?.id <= 12) {
      status = 'RUNTIME_ERROR';
    } else if (stdout.length === 0) {
      status = 'WRONG_ANSWER';
      message = 'Code executed successfully but produced no output. Ensure your function returns a value or prints to stdout.';
    } else {
      status = 'WRONG_ANSWER';
    }
  }

  const displayActual =
    stdout.length > 0
      ? stdout
      : '(No output received. Check your return statement or console output.) (No output produced. Ensure your code prints to stdout/System.out/console.log)';

  return {
    passed: isPassed,
    input,
    expectedOutput: expected,
    actualOutput: displayActual,
    rawActualOutput: stdout,
    error: stderr,
    executionTime: data.time ? `${data.time}s` : '0.05s',
    memory: data.memory ? `${data.memory} KB` : '1200 KB',
    status,
    message,
  };
}

/**
 * Local sandbox runner with pre-processing normalization & path sanitization
 */
async function executeWithLocalSandbox(sourceCode, rawLang, input, expectedOutput) {
  return new Promise((resolve) => {
    const language = normalizeLanguage(rawLang);
    const tempDir = os.tmpdir();
    const uniqueId = `codecraft_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const startTime = Date.now();

    // Run multi-language pre-processing and wrapper
    const { wrappedCode, entryClass } = sanitizeAndWrapCode(sourceCode, language, [{ input, expectedOutput }]);

    let cmd = '';
    let args = [];
    const cleanupFiles = [];
    const cleanupDirs = [];

    const cleanExpected = (expectedOutput || '').trim().replace(/\r\n/g, '\n');

    try {
      if (language === 'python') {
        const filePath = path.join(tempDir, `${uniqueId}.py`);
        fs.writeFileSync(filePath, wrappedCode, 'utf8');
        cleanupFiles.push(filePath);
        cmd = process.env.PYTHON_CMD || (process.platform === 'win32' ? 'python' : 'python3');
        args = [filePath];
      } else if (language === 'javascript') {
        const filePath = path.join(tempDir, `${uniqueId}.js`);
        fs.writeFileSync(filePath, wrappedCode, 'utf8');
        cleanupFiles.push(filePath);
        cmd = 'node';
        args = [filePath];
      } else if (language === 'cpp') {
        const srcPath = path.join(tempDir, `${uniqueId}.cpp`);
        const exePath = path.join(tempDir, `${uniqueId}.exe`);
        fs.writeFileSync(srcPath, wrappedCode, 'utf8');
        cleanupFiles.push(srcPath, exePath);

        // Compile with g++
        try {
          const { execSync } = require('child_process');
          execSync(`g++ -O2 "${srcPath}" -o "${exePath}"`, { timeout: 8000, stdio: 'pipe' });
        } catch (compileErr) {
          const rawErr = compileErr.stderr ? compileErr.stderr.toString() : compileErr.message;
          const errOutput = sanitizeErrorPaths(rawErr);
          cleanupFiles.forEach((f) => { try { if (fs.existsSync(f)) fs.unlinkSync(f); } catch (e) {} });
          return resolve({
            passed: false,
            input,
            expectedOutput: cleanExpected,
            actualOutput: '(No output produced. Ensure your code prints to stdout/System.out/console.log)',
            rawActualOutput: '',
            error: errOutput || 'C++ Compilation Failed',
            executionTime: '0.00s',
            memory: '0 KB',
            status: 'COMPILATION_ERROR',
          });
        }
        cmd = exePath;
        args = [];
      } else if (language === 'c') {
        const srcPath = path.join(tempDir, `${uniqueId}.c`);
        const exePath = path.join(tempDir, `${uniqueId}.exe`);
        fs.writeFileSync(srcPath, wrappedCode, 'utf8');
        cleanupFiles.push(srcPath, exePath);

        // Compile with gcc
        try {
          const { execSync } = require('child_process');
          execSync(`gcc -O2 "${srcPath}" -o "${exePath}"`, { timeout: 8000, stdio: 'pipe' });
        } catch (compileErr) {
          const rawErr = compileErr.stderr ? compileErr.stderr.toString() : compileErr.message;
          const errOutput = sanitizeErrorPaths(rawErr);
          cleanupFiles.forEach((f) => { try { if (fs.existsSync(f)) fs.unlinkSync(f); } catch (e) {} });
          return resolve({
            passed: false,
            input,
            expectedOutput: cleanExpected,
            actualOutput: '(No output received. Check your return statement or console output.)',
            rawActualOutput: '',
            error: errOutput || 'C Compilation Failed',
            executionTime: '0.00s',
            memory: '0 KB',
            status: 'COMPILATION_ERROR',
          });
        }
        cmd = exePath;
        args = [];
      } else if (language === 'java') {
        const javaDir = path.join(tempDir, `${uniqueId}_dir`);
        fs.mkdirSync(javaDir, { recursive: true });
        cleanupDirs.push(javaDir);
        const srcPath = path.join(javaDir, `${entryClass}.java`);
        fs.writeFileSync(srcPath, wrappedCode, 'utf8');

        // Compile with javac
        try {
          const { execSync } = require('child_process');
          execSync(`javac "${srcPath}"`, { timeout: 8000, stdio: 'pipe' });
        } catch (compileErr) {
          const rawErr = compileErr.stderr ? compileErr.stderr.toString() : compileErr.message;
          const errOutput = sanitizeErrorPaths(rawErr);
          cleanupDirs.forEach((d) => { try { fs.rmSync(d, { recursive: true, force: true }); } catch (e) {} });
          return resolve({
            passed: false,
            input,
            expectedOutput: cleanExpected,
            actualOutput: '(No output produced. Ensure your code prints to stdout/System.out/console.log)',
            rawActualOutput: '',
            error: errOutput || 'Java Compilation Failed',
            executionTime: '0.00s',
            memory: '0 KB',
            status: 'COMPILATION_ERROR',
          });
        }
        cmd = 'java';
        args = ['-cp', javaDir, entryClass];
      } else if (language === 'csharp') {
        let csharpCompiler = null;
        try {
          const { execSync } = require('child_process');
          try {
            execSync('which mcs', { stdio: 'pipe' });
            csharpCompiler = 'mcs';
          } catch (e) {
            try {
              execSync('which dotnet', { stdio: 'pipe' });
              csharpCompiler = 'dotnet';
            } catch (e2) {}
          }
        } catch (e) {}

        if (csharpCompiler === 'mcs') {
          const srcPath = path.join(tempDir, `${uniqueId}.cs`);
          const exePath = path.join(tempDir, `${uniqueId}.exe`);
          fs.writeFileSync(srcPath, wrappedCode, 'utf8');
          cleanupFiles.push(srcPath, exePath);

          try {
            const { execSync } = require('child_process');
            execSync(`mcs -out:"${exePath}" "${srcPath}"`, { timeout: 8000, stdio: 'pipe' });
          } catch (compileErr) {
            const rawErr = compileErr.stderr ? compileErr.stderr.toString() : compileErr.message;
            const errOutput = sanitizeErrorPaths(rawErr);
            cleanupFiles.forEach((f) => { try { if (fs.existsSync(f)) fs.unlinkSync(f); } catch (e) {} });
            return resolve({
              passed: false,
              input,
              expectedOutput: cleanExpected,
              actualOutput: '(No output produced. Ensure your code prints to Console.WriteLine)',
              rawActualOutput: '',
              error: errOutput || 'C# Compilation Failed',
              executionTime: '0.00s',
              memory: '0 KB',
              status: 'COMPILATION_ERROR',
            });
          }
          cmd = 'mono';
          args = [exePath];
        } else {
          return resolve({
            passed: false,
            input,
            expectedOutput: cleanExpected,
            actualOutput: '(C# Runtime Not Installed)',
            rawActualOutput: '',
            error: 'C# execution requires .NET SDK (`dotnet`) or Mono (`mcs`) for local execution, or configure JUDGE0_API_KEY for cloud sandboxing.',
            executionTime: '0.00s',
            memory: '0 KB',
            status: 'RUNTIME_ERROR',
            verdict: 'RUNTIME_ERROR',
            message: 'C# execution environment not found on local host. Please configure Judge0 or install .NET SDK / Mono.',
          });
        }
      } else {
        return resolve({
          passed: false,
          input,
          expectedOutput: cleanExpected,
          actualOutput: '(Unsupported execution language)',
          rawActualOutput: '',
          error: `Language ${rawLang} is not supported in local sandbox`,
          executionTime: '0.00s',
          memory: '0 KB',
          status: 'RUNTIME_ERROR',
        });
      }
    } catch (setupErr) {
      return resolve({
        passed: false,
        input,
        expectedOutput: cleanExpected,
        actualOutput: '(Setup Error)',
        rawActualOutput: '',
        error: sanitizeErrorPaths(setupErr.message),
        executionTime: '0.00s',
        memory: '0 KB',
        status: 'RUNTIME_ERROR',
      });
    }

    const doCleanup = () => {
      cleanupFiles.forEach((f) => { try { if (fs.existsSync(f)) fs.unlinkSync(f); } catch (e) {} });
      cleanupDirs.forEach((d) => { try { fs.rmSync(d, { recursive: true, force: true }); } catch (e) {} });
    };

    let processSpawn;
    try {
      processSpawn = spawn(cmd, args);
    } catch (spawnErr) {
      doCleanup();
      return resolve({
        passed: false,
        input,
        expectedOutput: cleanExpected,
        actualOutput: '(Failed to spawn process)',
        rawActualOutput: '',
        error: sanitizeErrorPaths(spawnErr.message),
        executionTime: '0.00s',
        memory: '0 KB',
        status: 'RUNTIME_ERROR',
      });
    }

    let stdout = '';
    let stderr = '';
    let isFinished = false;

    // Handle stdin errors safely
    processSpawn.stdin.on('error', () => {});

    const timer = setTimeout(() => {
      if (!isFinished) {
        isFinished = true;
        try { processSpawn.kill('SIGKILL'); } catch (e) {}
        doCleanup();
        resolve({
          passed: false,
          input,
          expectedOutput: cleanExpected,
          actualOutput: stdout.trim() || '(No output produced. Execution timed out.)',
          rawActualOutput: stdout.trim(),
          error: 'Time Limit Exceeded (4.0s)',
          executionTime: '4.0s',
          memory: '2048 KB',
          status: 'TIME_LIMIT_EXCEEDED',
        });
      }
    }, 4000);

    if (input) {
      processSpawn.stdin.write(input);
      processSpawn.stdin.end();
    } else {
      processSpawn.stdin.end();
    }

    processSpawn.stdout.on('data', (data) => { stdout += data.toString(); });
    processSpawn.stderr.on('data', (data) => { stderr += data.toString(); });

    processSpawn.on('close', (exitCode) => {
      if (isFinished) return;
      isFinished = true;
      clearTimeout(timer);
      doCleanup();

      const duration = ((Date.now() - startTime) / 1000).toFixed(2);
      const cleanActual = stdout.trim().replace(/\r\n/g, '\n');
      const cleanError = sanitizeErrorPaths(stderr.trim());

      if (exitCode !== 0 || cleanError.length > 0) {
        const isCompilation =
          cleanError.includes('SyntaxError') ||
          cleanError.includes('IndentationError') ||
          cleanError.includes('ReferenceError') ||
          cleanError.includes('error:') ||
          cleanError.includes('Compilation');

        const displayActual =
          cleanActual.length > 0
            ? cleanActual
            : '(No output produced. Ensure your code prints to stdout/System.out/console.log)';

        return resolve({
          passed: false,
          input,
          expectedOutput: cleanExpected,
          actualOutput: displayActual,
          rawActualOutput: cleanActual,
          error: cleanError,
          executionTime: `${duration}s`,
          memory: '1280 KB',
          status: isCompilation ? 'COMPILATION_ERROR' : 'RUNTIME_ERROR',
        });
      }

      // Check for empty output false positives
      if (cleanActual.length === 0) {
        return resolve({
          passed: false,
          input,
          expectedOutput: cleanExpected,
          actualOutput: '(No output received. Check your return statement or console output.) (No output produced. Ensure your code prints to stdout/System.out/console.log)',
          rawActualOutput: '',
          error: '',
          executionTime: `${duration}s`,
          memory: '1280 KB',
          status: 'WRONG_ANSWER',
          verdict: 'NO_OUTPUT',
          message: 'No output received. Check your return statement or console output. Ensure your function returns a value or prints to stdout.',
        });
      }

      const isMatch = cleanActual === cleanExpected;
      return resolve({
        passed: isMatch,
        input,
        expectedOutput: cleanExpected,
        actualOutput: cleanActual,
        rawActualOutput: cleanActual,
        error: '',
        executionTime: `${duration}s`,
        memory: '1280 KB',
        status: isMatch ? 'ACCEPTED' : 'WRONG_ANSWER',
      });
    });

    processSpawn.on('error', (err) => {
      if (isFinished) return;
      isFinished = true;
      clearTimeout(timer);
      doCleanup();

      resolve({
        passed: false,
        input,
        expectedOutput: cleanExpected,
        actualOutput: '(Execution Failed)',
        rawActualOutput: '',
        error: sanitizeErrorPaths(err.message),
        executionTime: '0.00s',
        memory: '0 KB',
        status: 'RUNTIME_ERROR',
      });
    });
  });
}

/**
 * Execute single test case with Judge0 or fallback
 */
async function runSingleTestCase(sourceCode, languageId, input, expectedOutput) {
  const shouldUseJudge0 = Boolean(
    (process.env.JUDGE0_API_KEY && process.env.JUDGE0_API_KEY.trim() !== '') ||
    process.env.USE_JUDGE0 === 'true'
  );

  const numLangId = getLanguageId(languageId);
  const normLang = normalizeLanguage(languageId);

  if (shouldUseJudge0) {
    try {
      return await executeWithJudge0(sourceCode, numLangId, input, expectedOutput);
    } catch (err) {
      return await executeWithLocalSandbox(sourceCode, normLang, input, expectedOutput);
    }
  } else {
    return await executeWithLocalSandbox(sourceCode, normLang, input, expectedOutput);
  }
}

/**
 * Execute all test cases for a quest
 */
async function executeQuestTestHarness(sourceCode, languageId, testCases) {
  const numLangId = getLanguageId(languageId);
  const results = [];
  let allPassed = true;
  let finalStatus = 'ACCEPTED';
  let totalTime = 0;

  for (let i = 0; i < testCases.length; i++) {
    const tc = testCases[i];
    const targetExpected = tc.expectedOutput !== undefined ? tc.expectedOutput : (tc.output !== undefined ? tc.output : '');
    const res = await runSingleTestCase(
      sourceCode,
      numLangId,
      tc.input,
      targetExpected
    );

    const timeNum = parseFloat(res.executionTime) || 0.05;
    totalTime += timeNum;

    // Strict evaluation: stdout MUST match expectedOutput
    const cleanActual = (res.rawActualOutput !== undefined ? res.rawActualOutput : res.actualOutput || '').trim();
    const cleanExpected = String(targetExpected || '').trim();
    const isMatch = cleanActual === cleanExpected;

    let tcPassed = res.passed && isMatch;
    let tcStatus = res.status;
    if (!tcPassed && (tcStatus === 'ACCEPTED' || !tcStatus)) {
      tcStatus = 'WRONG_ANSWER';
    }

    const noOutputNotice = '(No output produced. Ensure your code prints to stdout/System.out/console.log)';
    const displayActual = tc.isHidden
      ? (tcPassed ? '[Hidden - Passed]' : '[Hidden - Failed]')
      : (cleanActual.length > 0 ? cleanActual : noOutputNotice);

    const displayExpected = tc.isHidden ? '[Hidden]' : targetExpected;

    results.push({
      testCaseIndex: i + 1,
      passed: tcPassed,
      status: tcStatus,
      input: tc.isHidden ? '[Hidden Test Case]' : tc.input,
      expectedOutput: displayExpected,
      actualOutput: displayActual,
      rawActual: cleanActual,
      error: res.error,
      executionTime: res.executionTime,
      memory: res.memory,
      isHidden: Boolean(tc.isHidden),
      message: res.message || null,
    });

    if (!tcPassed) {
      allPassed = false;
      finalStatus = tcStatus;
      // Halt on first failure
      break;
    }
  }

  const avgTime = `${(totalTime / Math.max(1, results.length)).toFixed(2)}s`;

  return {
    success: allPassed,
    status: finalStatus,
    passedTests: results.filter((r) => r.passed).length,
    totalTests: testCases.length,
    testResults: results,
    executionTime: avgTime,
  };
}

module.exports = {
  LANGUAGE_MAP,
  ID_TO_LANGUAGE,
  getLanguageId,
  normalizeLanguage,
  runSingleTestCase,
  executeQuestTestHarness,
  sanitizeAndWrapCode,
  sanitizeErrorPaths,
};
