import { questionsAPI, challengesAPI, questsAPI } from '../services/api';

export const STARTER_TEMPLATES = {
  python: `# Write your Python 3 solution here\ndef solve():\n    pass\n`,
  c: `#include <stdio.h>\n\nint main() {\n    // Write your C solution here\n    return 0;\n}\n`,
  cpp: `#include <iostream>\n#include <vector>\n#include <string>\nusing namespace std;\n\nint main() {\n    // Write your C++ solution here\n    return 0;\n}\n`,
};

function ensureString(val, fallback = '') {
  if (typeof val === 'string' && val.trim().length > 0) {
    return val;
  }
  return fallback;
}

export function normalizeStarterTemplates(rawTemplates, rawStarterCode) {
  const result = {
    python: STARTER_TEMPLATES.python,
    c: STARTER_TEMPLATES.c,
    cpp: STARTER_TEMPLATES.cpp,
  };

  // 1. Process rawTemplates if object
  if (rawTemplates && typeof rawTemplates === 'object' && !Array.isArray(rawTemplates)) {
    if (typeof rawTemplates.python === 'string' && rawTemplates.python.trim()) {
      result.python = rawTemplates.python;
    }
    if (typeof rawTemplates.c === 'string' && rawTemplates.c.trim()) {
      result.c = rawTemplates.c;
    }
    if (typeof rawTemplates.cpp === 'string' && rawTemplates.cpp.trim()) {
      result.cpp = rawTemplates.cpp;
    }
  }

  // 2. Process rawStarterCode
  if (rawStarterCode) {
    if (typeof rawStarterCode === 'object' && !Array.isArray(rawStarterCode)) {
      if (typeof rawStarterCode.python === 'string' && rawStarterCode.python.trim()) {
        result.python = rawStarterCode.python;
      }
      if (typeof rawStarterCode.c === 'string' && rawStarterCode.c.trim()) {
        result.c = rawStarterCode.c;
      }
      if (typeof rawStarterCode.cpp === 'string' && rawStarterCode.cpp.trim()) {
        result.cpp = rawStarterCode.cpp;
      }
    } else if (typeof rawStarterCode === 'string' && rawStarterCode.trim()) {
      // If starterCode is a plain string, assign to python by default
      result.python = rawStarterCode;
    }
  }

  return result;
}

export function normalizeSampleTestCases(doc) {
  let list = [];
  if (Array.isArray(doc.sampleTestCases) && doc.sampleTestCases.length > 0) {
    list = doc.sampleTestCases;
  } else if (Array.isArray(doc.testCases) && doc.testCases.length > 0) {
    list = doc.testCases.filter((tc) => !tc.isHidden);
  }

  return list.map((tc, idx) => ({
    index: idx + 1,
    input: tc.input !== undefined && tc.input !== null ? String(tc.input) : '',
    output: tc.output !== undefined && tc.output !== null
      ? String(tc.output)
      : (tc.expectedOutput !== undefined && tc.expectedOutput !== null ? String(tc.expectedOutput) : ''),
    expectedOutput: tc.expectedOutput !== undefined && tc.expectedOutput !== null
      ? String(tc.expectedOutput)
      : (tc.output !== undefined && tc.output !== null ? String(tc.output) : ''),
    explanation: tc.explanation ? String(tc.explanation) : '',
  }));
}

export function normalizeGuidedWorkflow(rawGw, doc) {
  const sampleCases = normalizeSampleTestCases(doc);
  const title = doc.title || 'Algorithmic Challenge';
  const topic = doc.topic || doc.category || doc.technicalTopic || 'DSA';
  const problemDesc = doc.problemStatement || doc.description || doc.story || doc.directSpec || doc.storyLore || title;

  const defaultGw = {
    problemInterpretation: problemDesc,
    keyConcepts: [topic, 'Input Invariants & Constraints', 'Algorithmic Efficiency & Space Complexity'],
    constraintsBreakdown: [
      {
        constraint: doc.constraints || 'Standard memory & CPU bounds (1.0s, 256MB)',
        implication: 'Algorithm must operate within sub-second thresholds without excessive heap allocation.',
      },
    ],
    exampleWalkthrough: sampleCases.length > 0
      ? sampleCases.slice(0, 3).map((sc, i) => ({
          step: i + 1,
          title: `Sample Case #${sc.index || i + 1}`,
          stateVisual: sc.input || 'Sample Input',
          explanation: sc.explanation || `Processes input and yields ${sc.expectedOutput}`,
        }))
      : [
          { step: 1, title: 'Input Parse', stateVisual: 'Reading params', explanation: 'Receive and validate input arguments.' },
          { step: 2, title: 'Transformation', stateVisual: 'Core compute', explanation: 'Run transformation steps.' },
          { step: 3, title: 'Result Verification', stateVisual: 'Output state', explanation: 'Return verified result.' },
        ],
    approachTradeoffs: [
      {
        name: 'Brute Force Method',
        timeComplexity: 'O(N²)',
        spaceComplexity: 'O(1)',
        pros: 'Straightforward to implement and reason about initially',
        cons: 'May hit time limits when N > 10,000',
      },
      {
        name: 'Optimal Linear / Logarithmic Method',
        timeComplexity: 'O(N) or O(N log N)',
        spaceComplexity: 'O(1) or O(N)',
        pros: 'Easily handles up to 10^5 elements within 100ms',
        cons: 'Requires precise boundary checks and invariant maintenance',
      },
    ],
    progressiveHints: Array.isArray(doc.hints) && doc.hints.length > 0
      ? doc.hints.map((h, i) => ({
          level: h.level || i + 1,
          title: h.title || `Cognitive Guidance Level ${h.level || i + 1}`,
          content: h.content || h.text || '',
        }))
      : [
          { level: 1, title: 'Analyze Inputs & Edge Cases', content: 'Consider the smallest and largest possible inputs, such as empty or negative numbers.' },
          { level: 2, title: 'Choose the Right Invariant', content: 'Can a hash map, two pointers, or monotonic stack eliminate redundant operations?' },
          { level: 3, title: 'Detailed Implementation Guide', content: 'Step through your code with the sample test cases before submitting.' },
        ],
    pseudocodeGuide: '// 1. Initialize result structure\n// 2. Iterate or scan with invariant\n// 3. Update intermediate state\n// 4. Return formatted answer',
    complexityAnalysis: {
      time: 'O(N)',
      space: 'O(1)',
      explanation: 'Optimal algorithmic design guarantees linear scan with constant auxiliary memory.',
    },
    aiTakeaways: [
      'Always examine problem constraints to select the optimal time complexity class.',
      'Check edge cases (empty input, duplicates, maximum bounds) before writing code.',
      'Write modular code with descriptive variable naming.',
    ],
  };

  if (!rawGw || typeof rawGw !== 'object') {
    return defaultGw;
  }

  return {
    problemInterpretation: ensureString(rawGw.problemInterpretation, defaultGw.problemInterpretation),
    keyConcepts: Array.isArray(rawGw.keyConcepts) && rawGw.keyConcepts.length > 0
      ? rawGw.keyConcepts
      : defaultGw.keyConcepts,
    constraintsBreakdown: Array.isArray(rawGw.constraintsBreakdown) && rawGw.constraintsBreakdown.length > 0
      ? rawGw.constraintsBreakdown
      : defaultGw.constraintsBreakdown,
    exampleWalkthrough: Array.isArray(rawGw.exampleWalkthrough) && rawGw.exampleWalkthrough.length > 0
      ? rawGw.exampleWalkthrough
      : defaultGw.exampleWalkthrough,
    approachTradeoffs: Array.isArray(rawGw.approachTradeoffs) && rawGw.approachTradeoffs.length > 0
      ? rawGw.approachTradeoffs
      : defaultGw.approachTradeoffs,
    progressiveHints: Array.isArray(rawGw.progressiveHints) && rawGw.progressiveHints.length > 0
      ? rawGw.progressiveHints
      : defaultGw.progressiveHints,
    pseudocodeGuide: ensureString(rawGw.pseudocodeGuide, defaultGw.pseudocodeGuide),
    complexityAnalysis: {
      time: ensureString(rawGw.complexityAnalysis?.time, defaultGw.complexityAnalysis.time),
      space: ensureString(rawGw.complexityAnalysis?.space, defaultGw.complexityAnalysis.space),
      explanation: ensureString(rawGw.complexityAnalysis?.explanation, defaultGw.complexityAnalysis.explanation),
    },
    aiTakeaways: Array.isArray(rawGw.aiTakeaways) && rawGw.aiTakeaways.length > 0
      ? rawGw.aiTakeaways
      : defaultGw.aiTakeaways,
  };
}

export function normalizeProblem(rawDoc) {
  if (!rawDoc || typeof rawDoc !== 'object') return null;

  const doc = rawDoc.toObject ? rawDoc.toObject() : { ...rawDoc };
  const starterTemplates = normalizeStarterTemplates(doc.starterTemplates, doc.starterCode);
  const sampleTestCases = normalizeSampleTestCases(doc);
  const guidedWorkflow = normalizeGuidedWorkflow(doc.guidedWorkflow, doc);

  const hints = Array.isArray(doc.hints) && doc.hints.length > 0
    ? doc.hints.map((h, i) => ({
        level: h.level || i + 1,
        title: h.title || `Hint ${h.level || i + 1}`,
        content: h.content || h.text || '',
        pointDeduction: h.pointDeduction !== undefined ? h.pointDeduction : (h.level || i + 1) * 25,
      }))
    : [
        { level: 1, title: 'Conceptual Direction', content: 'Break down the requirements and examine sample inputs.', pointDeduction: 25 },
        { level: 2, title: 'Algorithmic Approach', content: 'Choose an optimal data structure to track intermediate state.', pointDeduction: 50 },
        { level: 3, title: 'Detailed Guidance & Edge Cases', content: 'Verify boundary values (empty array, zero, negative bounds) before returning.', pointDeduction: 75 },
      ];

  const difficulty = doc.difficulty || 'Easy';
  const stage = doc.stage || doc.levelName || (doc.isDSA ? 'Data Structures & Algorithms' : 'Programming Fundamentals');
  const topic = doc.topic || doc.category || doc.technicalTopic || 'DSA';

  return {
    _id: String(doc._id || ''),
    title: doc.title || 'Untitled Problem',
    slug: doc.slug || (doc.title ? doc.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') : ''),
    problemStatement: doc.problemStatement || doc.description || doc.story || doc.directSpec || doc.storyLore || '',
    difficulty,
    stage,
    topic,
    technicalTopic: topic,
    category: topic,
    order: doc.order || doc.level || 1,
    level: doc.level || 1,
    tier: doc.tier || doc.level || 1,
    levelName: stage,
    inputDescription: doc.inputDescription || doc.formalSpec?.inputFormat || '',
    outputDescription: doc.outputDescription || doc.formalSpec?.outputFormat || '',
    constraints: doc.constraints || doc.formalSpec?.constraints || '',
    examples: Array.isArray(doc.examples) ? doc.examples : (doc.formalSpec?.examples || []),
    starterTemplates,
    starterCode: starterTemplates,
    sampleTestCases,
    testCases: sampleTestCases,
    hints,
    guidedWorkflow,
    formalSpec: {
      inputFormat: doc.inputDescription || doc.formalSpec?.inputFormat || '',
      outputFormat: doc.outputDescription || doc.formalSpec?.outputFormat || '',
      constraints: doc.constraints || doc.formalSpec?.constraints || '',
      examples: Array.isArray(doc.examples) ? doc.examples : (doc.formalSpec?.examples || []),
    },
    basePoints: doc.basePoints || doc.points || doc.xpReward || 100,
    xpReward: doc.xpReward || doc.basePoints || 100,
    coinsReward: doc.coinsReward || 25,
    isDSA: Boolean(doc.isDSA),
    isSolved: Boolean(doc.isSolved),
    story: doc.story || doc.storyLore || '',
    storyLore: doc.storyLore || doc.story || '',
  };
}

export async function fetchProblemWithFallback(id, options = {}) {
  const { signal } = options;
  let lastError = null;
  let hasTimeout = false;
  let hasNetworkError = false;
  let hasDbError = false;

  // 1. Try questionsAPI
  try {
    const res = await questionsAPI.getOne(id, { signal });
    if (res.data?.question) {
      return { success: true, problem: normalizeProblem(res.data.question) };
    }
  } catch (err) {
    lastError = err;
    if (err.code === 'ECONNABORTED' || err.message?.toLowerCase().includes('timeout')) hasTimeout = true;
    if (!err.response) hasNetworkError = true;
    if (err.response?.status === 500 || err.response?.status === 503) {
      const msg = err.response?.data?.message?.toLowerCase() || '';
      if (msg.includes('mongo') || msg.includes('database') || msg.includes('topology')) hasDbError = true;
    }
  }

  // 2. Try challengesAPI
  try {
    const res = await challengesAPI.getOne(id, { signal });
    if (res.data?.challenge) {
      return { success: true, problem: normalizeProblem(res.data.challenge) };
    }
  } catch (err) {
    lastError = err;
    if (err.code === 'ECONNABORTED' || err.message?.toLowerCase().includes('timeout')) hasTimeout = true;
    if (!err.response) hasNetworkError = true;
  }

  // 3. Try questsAPI
  try {
    const res = await questsAPI.getOne(id, { signal });
    if (res.data?.quest) {
      return { success: true, problem: normalizeProblem(res.data.quest) };
    }
  } catch (err) {
    lastError = err;
    if (err.code === 'ECONNABORTED' || err.message?.toLowerCase().includes('timeout')) hasTimeout = true;
    if (!err.response) hasNetworkError = true;
  }

  // Classify failure
  let errorType = 'NOT_FOUND';
  let message = 'Problem not found in problem bank.';

  if (hasTimeout) {
    errorType = 'TIMEOUT';
    message = 'Request timed out while connecting to the code execution server. Please retry.';
  } else if (hasDbError) {
    errorType = 'DATABASE_ERROR';
    message = 'Database connection error. Atlas database is temporarily unreachable. Please retry.';
  } else if (hasNetworkError) {
    errorType = 'NETWORK_ERROR';
    message = 'Unable to connect to the backend server. Please verify your connection and retry.';
  } else if (lastError?.response?.status === 404) {
    errorType = 'NOT_FOUND';
    message = 'The requested problem could not be found or has been moved.';
  } else if (lastError?.response?.status >= 500) {
    errorType = 'SERVER_ERROR';
    message = 'Internal server error encountered while loading challenge. Please retry.';
  }

  return {
    success: false,
    errorType,
    message,
    originalError: lastError,
  };
}
