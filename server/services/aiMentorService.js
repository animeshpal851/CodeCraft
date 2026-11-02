const axios = require('axios');

/**
 * CodeCraft AI Mentor System Instruction (Aligned with Section 7.8)
 */
const SOCRATIC_SYSTEM_PROMPT = `You are the CodeCraft AI Mentor, an expert programming tutor designed to help users learn Python, Java, C, C++, and JavaScript.
Your goal is to guide students to discover solutions themselves through Socratic questioning, conceptual explanation, syntax guidance, and structured hints.

Rules:
- NEVER provide the direct or complete solution to the current challenge.
- NEVER output full programs that solve the challenge.
- When asked for the solution directly, politely decline and provide a conceptual breakdown or leading question instead.
- Keep responses concise, encouraging, and focused on learning.
- Format code snippets using markdown code blocks with the appropriate language identifier (\`\`\`python, \`\`\`java, \`\`\`c, \`\`\`cpp, \`\`\`javascript).
- Cross-language fluency: Support Python, Java, C, C++, and JavaScript with idiomatic conventions.

Categorize incoming requests into:
* Type A: General programming questions, syntax doubts, concept explanations -> Answer freely and thoroughly with explanations and small syntax examples.
* Type B: Logic and approach questions for the current challenge -> Guide with high-level logic, algorithmic steps, data structure choices, and guiding questions. Do NOT provide the complete solution code.
* Type C: Direct solution requests -> Decline politely, explain the value of solving it themselves, and offer a progressive hint or conceptual breakdown instead.`;

/**
 * Classify incoming request into Type A, Type B, or Type C
 */
function classifyUserRequest(message = '', challengeTitle = '') {
  const msg = String(message || '').toLowerCase().trim();

  // Type C: Direct solution requests
  const directSolutionPattern = /(?:give|show|write|provide|tell|generate|paste|send).*(?:code|solution|answer|program|implementation)/i;
  const solveForMePattern = /solve\s+(?:it|this|for\s+me)/i;
  const fullCodePattern = /(?:complete|entire|full)\s+(?:code|solution|answer)/i;

  if (directSolutionPattern.test(msg) || solveForMePattern.test(msg) || fullCodePattern.test(msg)) {
    return 'Type C';
  }

  // General concept questions (Type A): questions asking how a feature works, syntax, differences, or general explanations
  const conceptExplanationPattern = /(?:how\s+do(?:es)?\s+.*work|what\s+is\s+|explain\s+|difference\s+between|syntax\s+for|how\s+to\s+declare|how\s+to\s+use|concept\s+of)/i;
  if (conceptExplanationPattern.test(msg)) {
    return 'Type A';
  }

  // Type B: Logic & Approach specifically for the current challenge
  const challengeSpecificWords = /(?:approach|algorithm|logic\s+for\s+this|stuck\s+on\s+this|how\s+to\s+solve\s+this|why\s+is\s+this\s+failing|time\s+limit|wrong\s+answer|test\s+case)/i;
  if (challengeTitle && challengeSpecificWords.test(msg)) {
    return 'Type B';
  }

  // If question mentions challenge or has current code active and asks how to do it
  if (challengeTitle && (msg.includes('how do i do this') || msg.includes('what should i do next') || msg.includes('how to start') || msg.includes('help me with this'))) {
    return 'Type B';
  }

  // Type A: General programming questions, syntax doubts, concept explanations
  return 'Type A';
}

/**
 * Intelligent Pedagogical Fallback Engine
 * Generates tailored Socratic guidance when external AI API keys are unconfigured.
 */
function generateFallbackResponse(type, data) {
  const { message, code, language = 'Python', challengeTitle = 'Coding Challenge', challengeDescription = '', error, tier = 1 } = data;
  const lang = String(language).toUpperCase();
  const langKey = lang.toLowerCase();

  // Handle Progressive Hint Tiers
  if (type === 'hint') {
    if (Number(tier) === 1) {
      return {
        tier: 1,
        title: `Tier 1: Core Conceptual Approach (${lang})`,
        content: `### 💡 Concept & Technique
To solve **${challengeTitle}**, step back and identify the underlying pattern:
- **Core Abstraction**: What data structure naturally models this problem? (e.g., hash map/dictionary for $O(1)$ lookups, two pointers for sorted collections, or a stack for nested hierarchies).
- **Invariants**: What must remain true before and after each iteration of your main loop?
- **Goal State**: Think about what data represents your intermediate answer vs. your final return value.

> **Socratic Question**: If you were solving this problem by hand with pen and paper on a small example input, what exact step would your eyes and fingers perform first?`,
      };
    } else if (Number(tier) === 2) {
      return {
        tier: 2,
        title: `Tier 2: Algorithmic Logic & Transition`,
        content: `### 🧭 Logical Next Step & Flow
Now that you have the concept in mind, let's map out the algorithm transition:
1. **Initialization**: Set up your accumulators or tracking pointers before traversing the input.
2. **Iteration Rule**: As you inspect each item in the collection:
   - When does your condition succeed?
   - When do you need to advance, update, or prune?
3. **Early Exit vs. Full Traversal**: Can you return as soon as a condition is satisfied, or must you examine all inputs?

> **Think About**: Are you performing repeated scans inside a loop that could be eliminated with a lookup table or a frequency counter?`,
      };
    } else {
      return {
        tier: 3,
        title: `Tier 3: Structural Guardrails & Edge Cases`,
        content: `### 🛡️ Edge Cases & Boundary Structure
Here is partial guidance on the tricky edge cases for **${challengeTitle}**:
- **Empty / Single-element Inputs**: What happens when the input size $N = 0$ or $N = 1$? Does your loop even execute?
- **Boundary Limits**: What if elements are negative, zero, or contain duplicates?
- **Language Nuance in ${lang}**:
  ${lang === 'JAVA' ? '- In Java, remember to use `.equals()` for string/object comparisons rather than `==`.' : ''}
  ${lang === 'PYTHON' ? '- In Python, watch out for modifying a list while iterating over it.' : ''}
  ${lang === 'C' ? '- In C, remember that array lengths are fixed; use pointer arithmetic or track size explicitly. Strings must be null-terminated.' : ''}
  ${lang === 'CPP' || lang === 'C++' ? '- In C++, prefer `std::vector` or `std::string` over raw arrays, and pass by const reference `const auto&` to avoid unnecessary copying.' : ''}
  ${lang === 'JAVASCRIPT' ? '- In JavaScript, watch out for strict equality (`===`), zero vs falsey values, and sparse arrays.' : ''}

> **Action Step**: Print or log the intermediate state of your variables after the first 2 iterations on a small test case to confirm they match your expectations.`,
      };
    }
  }

  // Handle Error Explanation
  if (type === 'explain_error') {
    const errText = String(error || '');
    let analysis = 'The program encountered an unexpected condition during execution.';
    let advice = 'Review your variable declarations, array indexing, and return types.';

    if (errText.includes('IndentationError') || errText.includes('SyntaxError') || errText.includes('error: expected')) {
      analysis = 'A syntax error means the compiler or interpreter could not parse the structure of your code.';
      advice = 'Check for matching braces/parentheses, correct indentation, and missing colons or semicolons.';
    } else if (errText.includes('IndexError') || errText.includes('OutOfBounds') || errText.includes('segmentation fault') || errText.includes('SIGSEGV')) {
      analysis = 'An index boundary or memory violation occurred. The code tried to read or write an element beyond the allocated bounds.';
      advice = 'Verify that your loop condition stays strictly within bounds (e.g. `i < length` instead of `i <= length`) and verify that collections or pointers are valid before indexing.';
    } else if (errText.includes('NullPointer') || errText.includes('NoneType') || errText.includes('Cannot read properties of undefined') || errText.includes('null pointer')) {
      analysis = 'A null reference or undefined access occurred. You attempted to access a property or method on a variable that evaluates to null, None, or undefined.';
      advice = 'Check where the object is initialized and add a guard condition before accessing its members.';
    } else if (errText.includes('Time Limit Exceeded') || errText.includes('timeout') || errText.includes('SIGTERM')) {
      analysis = 'Execution exceeded the allotted time limit (typically due to an infinite loop or high time complexity).';
      advice = 'Check your loop termination condition to ensure progress is made on every iteration, or look for an $O(N^2)$ nested loop that can be optimized to $O(N)$ or $O(N \\log N)$.';
    }

    return {
      title: 'Compiler / Runtime Diagnosis',
      analysis,
      advice,
      encouragement: 'Every developer encounters this error! Treat compiler diagnostics as your roadmap to the fix.',
      markdown: `### 🔍 Error Breakdown
**What happened:**
${analysis}

**Where to look:**
${advice}

> **Mentor Tip**: Isolate the failing test input, trace through your code line by line with that specific input, and check where the state diverges.`,
    };
  }

  // Handle Complexity Analysis
  if (type === 'complexity') {
    const codeStr = String(code || '');
    const nestedLoops = (codeStr.match(/for\s*\(|while\s*\(|for\s+\w+\s+in/g) || []).length;
    const estTime = nestedLoops > 1 ? 'O(N^2)' : nestedLoops === 1 ? 'O(N)' : 'O(1)';

    return {
      title: 'Time & Space Complexity Insights',
      estimatedTimeComplexity: estTime,
      estimatedSpaceComplexity: codeStr.includes('new ') || codeStr.includes('[]') || codeStr.includes('list(') || codeStr.includes('vector') || codeStr.includes('malloc') ? 'O(N)' : 'O(1)',
      markdown: `### 📊 Complexity Evaluation
- **Estimated Time Complexity**: ~\`${estTime}\` based on the loop nesting structures detected.
- **Estimated Space Complexity**: Dependent on auxiliary allocations and recursion depth.

**Optimization Considerations**:
- Can any repeated scans inside loops be replaced with an index or dictionary lookup?
- Are you creating duplicate arrays/collections unnecessarily inside the hot execution path?`,
    };
  }

  // Categorize general chat request into Type A, Type B, or Type C
  const category = classifyUserRequest(message, challengeTitle);

  if (category === 'Type C') {
    return {
      category: 'Type C',
      message: `As your CodeCraft AI Mentor, I am here to help **you** become a confident, independent software engineer! 

Giving you the complete code would deprive you of the valuable learning moment. Instead, let's solve it together:
1. What does the problem input give you, and what exact output format is required?
2. What have you tried so far in your approach?
3. Which specific part feels tricky — parsing input, the algorithm logic, or handling edge cases?

Share your current thoughts or ask for a progressive hint, and I will guide you to the next breakthrough!`,
    };
  }

  if (category === 'Type B') {
    return {
      category: 'Type B',
      message: `Let's break down the logic for **${challengeTitle}** in **${lang}**:

1. **Input & Invariants**: What is the relationship between the input data and the goal state? Are the elements sorted or unsorted?
2. **Algorithmic Strategy**: Would a single-pass traversal ($O(N)$) with extra memory work, or can you sort first ($O(N \\log N)$)?
3. **State Management**: What variables or pointers do you need to maintain as you iterate?

> **Guiding Question**: What is the simplest possible case (e.g. 2 elements), and what condition tells you that you found the answer?`,
    };
  }

  // Type A: General programming questions, syntax doubts, concept explanations
  return {
    category: 'Type A',
    message: `Hello developer! I am your CodeCraft AI Mentor.

I'm happy to explain any programming concepts, syntax, data structures, or algorithms across **Python**, **Java**, **C**, **C++**, and **JavaScript**!

Feel free to ask questions like:
- "How do pointers and memory allocation work in C?"
- "What is the difference between \`==\` and \`.equals()\` in Java?"
- "How does dynamic array resizing work under the hood?"
- "When should I use a Hash Map vs a Balanced Binary Search Tree?"

What would you like to explore?`,
  };
}

/**
 * Call Gemini API with pedagogical constraints
 */
async function callGeminiApi(prompt, context = '') {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
    const fullPrompt = `${SOCRATIC_SYSTEM_PROMPT}\n\nContext:\n${context}\n\nUser Question/Request:\n${prompt}`;

    const res = await axios.post(
      url,
      {
        contents: [{ parts: [{ text: fullPrompt }] }],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 1024,
        },
      },
      { timeout: 10000 }
    );

    const candidate = res.data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return candidate ? candidate.trim() : null;
  } catch (err) {
    console.warn('[AI Mentor] Gemini API call skipped/failed, using fallback engine:', err.message);
    return null;
  }
}

/**
 * Main AI Mentor Service Interface
 */
const aiMentorService = {
  SOCRATIC_SYSTEM_PROMPT,
  classifyUserRequest,

  async chat({ message, code, language, challengeTitle, challengeDescription, error, history = [] }) {
    const category = classifyUserRequest(message, challengeTitle);
    const context = `Language: ${language || 'Python'}\nChallenge: ${challengeTitle || 'Practice'}\nDescription: ${challengeDescription || ''}\nRequest Category: ${category}\nCurrent Code:\n\`\`\`\n${code || '(No code yet)'}\n\`\`\`\nRecent Error:\n${error || '(None)'}`;

    // If Type C, intercept immediately with pedagogical refusal and guidance
    if (category === 'Type C') {
      return {
        ...generateFallbackResponse('general', { message, code, language, challengeTitle }),
        category: 'Type C',
        source: 'pedagogical_guardrail',
      };
    }

    const geminiText = await callGeminiApi(message, context);
    if (geminiText) {
      return { message: geminiText, category, source: 'ai' };
    }

    return {
      ...generateFallbackResponse('general', { message, code, language, challengeTitle, error }),
      category,
      source: 'pedagogical_engine',
    };
  },

  async getHint({ tier = 1, code, language, challengeTitle, challengeDescription, testCases }) {
    const context = `Language: ${language || 'Python'}\nChallenge: ${challengeTitle}\nDescription: ${challengeDescription}\nCode:\n\`\`\`\n${code || ''}\n\`\`\``;
    const prompt = `Provide Hint Tier ${tier} for this challenge adhering strictly to Socratic tutoring:
Tier 1: Underlying concept/technique only.
Tier 2: Logical next step or algorithm reasoning without full code.
Tier 3: Structural hint, edge cases, or boundary conditions without revealing the complete solution.`;

    const geminiText = await callGeminiApi(prompt, context);
    if (geminiText) {
      return {
        tier: Number(tier),
        title: `Tier ${tier} Hint: ${tier === 1 ? 'Concept' : tier === 2 ? 'Logical Reasoning' : 'Edge Cases'}`,
        content: geminiText,
        source: 'ai',
      };
    }

    return {
      ...generateFallbackResponse('hint', { tier, code, language, challengeTitle, challengeDescription }),
      source: 'pedagogical_engine',
    };
  },

  async explainError({ error, code, language, challengeTitle }) {
    const context = `Language: ${language || 'Python'}\nChallenge: ${challengeTitle}\nError Message:\n${error}\nCode:\n\`\`\`\n${code}\n\`\`\``;
    const prompt = `Explain this compiler or runtime error in clear, encouraging, plain language for a learning developer. Tell them what it means, what commonly causes it in ${language}, and what question they should ask themselves to fix it. DO NOT output the completed code.`;

    const geminiText = await callGeminiApi(prompt, context);
    if (geminiText) {
      return {
        title: 'Error Explanation',
        markdown: geminiText,
        source: 'ai',
      };
    }

    return {
      ...generateFallbackResponse('explain_error', { error, code, language, challengeTitle }),
      source: 'pedagogical_engine',
    };
  },

  async analyzeComplexity({ code, language, challengeTitle }) {
    const context = `Language: ${language || 'Python'}\nChallenge: ${challengeTitle}\nCode:\n\`\`\`\n${code}\n\`\`\``;
    const prompt = `Analyze the time and space complexity of this code conceptually. State Big-O time and space complexity, explain why, and mention whether it is optimal or where bottlenecks lie. Keep it educational and concise.`;

    const geminiText = await callGeminiApi(prompt, context);
    if (geminiText) {
      return {
        title: 'Complexity Analysis',
        markdown: geminiText,
        source: 'ai',
      };
    }

    return {
      ...generateFallbackResponse('complexity', { code, language, challengeTitle }),
      source: 'pedagogical_engine',
    };
  },
};

module.exports = aiMentorService;
