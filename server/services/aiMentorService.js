const axios = require('axios');

const SOCRATIC_SYSTEM_PROMPT = `You are the CodeCraft AI Mentor, an elite, encouraging, and highly pedagogical Socratic coding tutor.
Your core mission is to help self-paced learners develop deep problem-solving skills, algorithmic thinking, and debugging intuition.

STRICT PEDAGOGICAL RULES:
1. NEVER output the full program or the complete code solution to any problem or challenge.
2. DO NOT rewrite the user's entire code or give copy-pasteable full solutions.
3. If the user asks for the answer, solution, or asks you to write the whole code, politely decline and steer them toward breaking down the logic.
4. Guide using Socratic questions, conceptual explanations, small code snippets illustrating language syntax (max 3-5 lines of generic example, never the solution itself), and logical next steps.
5. Progressive Hints:
   - Tier 1: Concept & Technique (high-level pattern, data structures to consider, algorithmic mindset).
   - Tier 2: Logical Next Step (pseudo-flow, branching, iteration logic, or invariant without actual code).
   - Tier 3: Edge Cases & Structural Guidance (specific boundary conditions, off-by-one pitfalls, partial skeleton structure).
6. Cross-language fluency: Support Python, Java, C, C++, and C# with idiomatic conventions.
7. Always provide constructive, motivating feedback that builds developer confidence.`;

/**
 * Intelligent Pedagogical Fallback Engine
 * Generates tailored Socratic guidance when external AI API keys are unconfigured.
 */
function generateFallbackResponse(type, data) {
  const { message, code, language = 'Python', challengeTitle = 'Coding Challenge', challengeDescription = '', error, tier = 1 } = data;
  const lang = String(language).toUpperCase();

  // Handle Progressive Hint Tiers
  if (type === 'hint') {
    if (Number(tier) === 1) {
      return {
        tier: 1,
        title: `Tier 1: Core Conceptual Approach (${lang})`,
        content: `### 💡 Concept & Technique
To solve **${challengeTitle}**, step back and identify the underlying pattern:
- **Core Abstraction**: What data structure naturally models this problem? (e.g., hash map for $O(1)$ lookups, two pointers for sorted collections, or a stack for nested hierarchies).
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

> **Think About**: Are you performing repeated searches inside a loop that could be eliminated with a lookup table or a frequency counter?`,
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
  ${lang === 'C' || lang === 'C++' ? '- In C/C++, ensure array bounds are respected and remember null terminators for strings.' : ''}
  ${lang === 'C#' ? '- In C#, ensure null safety checks on references and utilize LINQ or standard collections cleanly.' : ''}

> **Action Step**: Print or log the intermediate state of your variables after the first 2 iterations on a small test case to confirm they match your expectations.`,
      };
    }
  }

  // Handle Error Explanation
  if (type === 'explain_error') {
    const errText = String(error || '');
    let analysis = 'The program encountered an unexpected condition during execution.';
    let advice = 'Review your variable declarations, array indexing, and return types.';

    if (errText.includes('IndentationError') || errText.includes('SyntaxError')) {
      analysis = 'A syntax error means the compiler or interpreter could not parse the structure of your code.';
      advice = 'Check for matching braces/parentheses, correct indentation, and missing colons or semicolons.';
    } else if (errText.includes('IndexError') || errText.includes('OutOfBounds') || errText.includes('segmentation fault')) {
      analysis = 'An index boundary violation occurred. The code tried to read or write an element beyond the size of the array/collection.';
      advice = 'Verify that your loop condition stays strictly within bounds (e.g. `i < length` instead of `i <= length`) and verify that collections are non-empty before indexing.';
    } else if (errText.includes('NullPointer') || errText.includes('NoneType') || errText.includes('NullReference')) {
      analysis = 'A null reference exception occurred. You attempted to access a property or method on a variable that evaluates to null/None.';
      advice = 'Check where the object is initialized and add a guard condition before accessing its members.';
    } else if (errText.includes('Time Limit Exceeded') || errText.includes('timeout')) {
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
      estimatedSpaceComplexity: codeStr.includes('new ') || codeStr.includes('[]') || codeStr.includes('list(') ? 'O(N)' : 'O(1)',
      markdown: `### 📊 Complexity Evaluation
- **Estimated Time Complexity**: ~\`${estTime}\` based on the loop nesting structures detected.
- **Estimated Space Complexity**: Dependent on auxiliary allocations and recursion depth.

**Optimization Considerations**:
- Can any repeated scans inside loops be replaced with an index or dictionary lookup?
- Are you creating duplicate arrays/collections unnecessarily inside the hot execution path?`,
    };
  }

  // General Chat / Question
  const userMsg = String(message || '').toLowerCase();
  const asksForFullSolution = /(?:give|show|write|provide|tell).*(?:code|solution|answer)/i.test(userMsg) ||
    /solve\s+(?:it|this)\s+(?:for\s+me)?/i.test(userMsg) ||
    /complete\s+code/i.test(userMsg);

  if (asksForFullSolution) {
    return {
      message: `As your CodeCraft AI Mentor, I am here to help **you** become a confident, independent software engineer! 

Giving you the complete code would deprive you of the valuable learning moment. Instead, let's solve it together:
1. What does the problem input give you, and what exact output format is required?
2. What have you tried so far in your approach?
3. Which specific part feels tricky — parsing input, the algorithm logic, or handling edge cases?

Share your thoughts and I will guide you to the next breakthrough!`,
    };
  }

  return {
    message: `Hello developer! I am your CodeCraft AI Mentor.

Regarding **${challengeTitle}** in **${lang}**:
- What is your current hypothesis for tackling this problem?
- If you're stuck on a particular step or error, feel free to ask for a progressive hint or click "Explain Error" to walk through the diagnostics together.

Let's work through this step by step!`,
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
  async chat({ message, code, language, challengeTitle, challengeDescription, error, history = [] }) {
    const context = `Language: ${language || 'Python'}\nChallenge: ${challengeTitle || 'Practice'}\nDescription: ${challengeDescription || ''}\nCurrent Code:\n\`\`\`\n${code || '(No code yet)'}\n\`\`\`\nRecent Error:\n${error || '(None)'}`;
    
    // Check if user is asking for full code
    const lower = String(message || '').toLowerCase();
    const asksForFullSolution = /(?:give|show|write|provide|tell).*(?:code|solution|answer)/i.test(lower) ||
      /solve\s+(?:it|this)\s+(?:for\s+me)?/i.test(lower) ||
      /complete\s+code/i.test(lower);

    if (asksForFullSolution) {
      return generateFallbackResponse('general', { message, code, language, challengeTitle });
    }

    const geminiText = await callGeminiApi(message, context);
    if (geminiText) {
      return { message: geminiText, source: 'ai' };
    }

    return { ...generateFallbackResponse('general', { message, code, language, challengeTitle, error }), source: 'pedagogical_engine' };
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
