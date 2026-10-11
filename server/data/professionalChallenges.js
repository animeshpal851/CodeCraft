/**
 * CodeCraft — Professional Challenge Bank (Phase-1 Curriculum)
 * Professional, relatable, academically valid challenges covering:
 * - Debugging Challenges (3)
 * - Output Prediction Challenges (3)
 * - Timed Coding Challenges (2)
 * - Daily Challenge (1)
 * - Capstone Challenge (1)
 */

const professionalChallenges = [
  // ==========================================
  // 1. DEBUGGING CHALLENGES (Academic & Relatable)
  // ==========================================
  {
    title: 'Debug Student Result Program',
    slug: 'debug-student-result-program',
    challengeType: 'debugging',
    difficulty: 'Medium',
    uiDifficultyLabel: '🔵 Intermediate',
    timeLimit: 120,
    xpReward: 75,
    coinReward: 25,
    category: 'Debugging',
    story: 'A university departmental grading script crashes with an IndexError on the final student in the list. Identify and correct the boundary logic.',
    description: 'The following program is intended to print every student mark from the list, but produces a runtime error. Identify and correct the problem so all marks are returned.',
    codeSnippet: 'marks = [75, 82, 91]\nfor i in range(len(marks)):\n    print(marks[i + 1]) # BUG: IndexError when i == len(marks) - 1',
    testCases: [
      { input: '75 82 91', output: '75 82 91', isHidden: false },
      { input: '50 60 70 80', output: '50 60 70 80', isHidden: false },
      { input: '100', output: '100', isHidden: true },
    ],
    starterCode: {
      python: 'def solve(marks: list[int]) -> str:\n    # BUG: IndexError occurs when accessing marks[i + 1]\n    # Identify and fix the loop boundary/indexing logic\n    res = []\n    for i in range(len(marks)):\n        res.append(str(marks[i + 1]))\n    return " ".join(res)',
      java: 'class Solution {\n    public String solve(int[] marks) {\n        // BUG: Accesses marks[i + 1], causing ArrayIndexOutOfBoundsException\n        StringBuilder sb = new StringBuilder();\n        for (int i = 0; i < marks.length; i++) {\n            if (sb.length() > 0) sb.append(" ");\n            sb.append(marks[i + 1]);\n        }\n        return sb.toString();\n    }\n}',
      cpp: 'string solve(vector<int> marks) {\n    // BUG: Accesses marks[i + 1] causing out-of-bounds access\n    string res = "";\n    for (size_t i = 0; i < marks.size(); i++) {\n        if (!res.empty()) res += " ";\n        res += to_string(marks[i + 1]);\n    }\n    return res;\n}',
      c: 'const char* solve(int* marks, int n) {\n    // BUG: Identify indexing error\n    return "";\n}',
    },
    hints: [
      { level: 1, text: 'Check the index being used to access elements in the array.', xpCost: 10 },
      { level: 2, text: 'Compare valid array indices (0 to length - 1) with the offset being accessed.', xpCost: 20 },
      { level: 3, text: 'Consider what happens when the loop reaches the final element of the array.', xpCost: 30 },
    ],
  },
  {
    title: 'Debug Discount Calculation',
    slug: 'debug-discount-calculation',
    challengeType: 'debugging',
    difficulty: 'Medium',
    uiDifficultyLabel: '🔵 Intermediate',
    timeLimit: 120,
    xpReward: 75,
    coinReward: 25,
    category: 'Debugging',
    story: 'An educational bookstore checkout system is adding discounts instead of subtracting them from textbook totals.',
    description: 'The discount function adds the discount amount rather than deducting it from the original price. Correct the arithmetic formula.',
    codeSnippet: 'def calculate_total(price, discount_pct):\n    # BUG: adds discount instead of subtracting\n    return price + (price * discount_pct // 100)',
    testCases: [
      { input: '1000 10', output: '900', isHidden: false },
      { input: '500 20', output: '400', isHidden: false },
      { input: '200 0', output: '200', isHidden: true },
    ],
    starterCode: {
      python: 'def solve(price: int, discount_pct: int) -> int:\n    # BUG: Adds discount amount instead of deducting it\n    # Correct the formula to compute the discounted total\n    return price + (price * discount_pct // 100)',
      java: 'class Solution {\n    public int solve(int price, int discountPct) {\n        // BUG: Adds discount instead of subtracting\n        return price + (price * discountPct / 100);\n    }\n}',
      cpp: 'int solve(int price, int discountPct) {\n    // BUG: Adds discount instead of subtracting\n    return price + (price * discountPct / 100);\n}',
      c: 'int solve(int price, int discount_pct) {\n    // BUG: Adds discount instead of subtracting\n    return price + (price * discount_pct / 100);\n}',
    },
    hints: [
      { level: 1, text: 'A discount should reduce the original price rather than increasing it.', xpCost: 10 },
    ],
  },
  {
    title: 'Debug Average Score Function',
    slug: 'debug-average-score-function',
    challengeType: 'debugging',
    difficulty: 'Medium',
    uiDifficultyLabel: '🔵 Intermediate',
    timeLimit: 120,
    xpReward: 75,
    coinReward: 25,
    category: 'Debugging',
    story: 'A professor notices that class section averages are slightly lower than expected due to an off-by-one error omitting the final score.',
    description: 'The loop accumulator range terminates prematurely at len(scores) - 1. Fix the boundary condition so all scores are summed.',
    codeSnippet: 'total = 0\nfor i in range(len(scores) - 1): # BUG: misses last score\n    total += scores[i]\nreturn total // len(scores)',
    testCases: [
      { input: '80 90 70 100', output: '85', isHidden: false },
      { input: '60 70 80', output: '70', isHidden: false },
      { input: '100 100', output: '100', isHidden: true },
    ],
    starterCode: {
      python: 'def solve(scores: list[int]) -> int:\n    # BUG: Loop terminates prematurely at len(scores) - 1, missing the final score\n    # Fix the loop boundary so all scores are summed\n    total = 0\n    for i in range(len(scores) - 1):\n        total += scores[i]\n    return total // len(scores)',
      java: 'class Solution {\n    public int solve(int[] scores) {\n        // BUG: Loop condition misses the last element\n        int total = 0;\n        for (int i = 0; i < scores.length - 1; i++) total += scores[i];\n        return total / scores.length;\n    }\n}',
      cpp: 'int solve(vector<int> scores) {\n    // BUG: Loop condition misses the last element\n    int total = 0;\n    for (size_t i = 0; i < scores.size() - 1; i++) total += scores[i];\n    return total / scores.size();\n}',
      c: 'int solve(int* scores, int n) {\n    // BUG: Loop condition misses the last element\n    int total = 0;\n    for (int i = 0; i < n - 1; i++) total += scores[i];\n    return total / n;\n}',
    },
    hints: [
      { level: 1, text: 'Verify the upper bound of the loop range to ensure all elements are visited.', xpCost: 10 },
    ],
  },

  // ==========================================
  // 2. OUTPUT PREDICTION CHALLENGES
  // ==========================================
  {
    title: 'Predict the Program Output: Conditional Evaluation',
    slug: 'predict-output-conditional',
    challengeType: 'output_prediction',
    difficulty: 'Easy',
    uiDifficultyLabel: '🟢 Beginner',
    timeLimit: 45,
    xpReward: 30,
    coinReward: 15,
    category: 'Output Prediction',
    story: 'Analyze the branching path of this academic pass/fail evaluation check.',
    description: 'What will the following program print to the console?',
    codeSnippet: 'marks = 85\nif marks >= 40:\n    print("Pass")\nelse:\n    print("Fail")',
    options: ['Pass', 'Fail', 'Error', 'Nothing'],
    correctAnswer: 'Pass',
    explanation: 'Since 85 is greater than or equal to 40, the if branch evaluates to True and "Pass" is printed.',
  },
  {
    title: 'Predict the Program Output: Loop Stepping',
    slug: 'predict-output-loop-step',
    challengeType: 'output_prediction',
    difficulty: 'Easy',
    uiDifficultyLabel: '🟢 Beginner',
    timeLimit: 45,
    xpReward: 30,
    coinReward: 15,
    category: 'Output Prediction',
    story: 'Trace the accumulator variable across filtered even numbers in a loop range.',
    description: 'What will the following loop print to standard output?',
    codeSnippet: 'total = 0\nfor i in range(1, 6):\n    if i % 2 == 0:\n        total += i\nprint(total)',
    options: ['6', '15', '12', '4'],
    correctAnswer: '6',
    explanation: 'range(1, 6) contains 1, 2, 3, 4, 5. The even numbers are 2 and 4. 2 + 4 = 6.',
  },
  {
    title: 'Predict the Program Output: List Slicing',
    slug: 'predict-output-list-slice',
    challengeType: 'output_prediction',
    difficulty: 'Easy',
    uiDifficultyLabel: '🟢 Beginner',
    timeLimit: 45,
    xpReward: 30,
    coinReward: 15,
    category: 'Output Prediction',
    story: 'Determine the length of the slice produced by Python sublist extraction.',
    description: 'What is the length of the slice printed by this program?',
    codeSnippet: 'items = [10, 20, 30, 40, 50]\nprint(len(items[1:4]))',
    options: ['3', '4', '2', '5'],
    correctAnswer: '3',
    explanation: 'items[1:4] extracts indices 1, 2, 3 (values 20, 30, 40), which has a length of 3.',
  },

  // ==========================================
  // 3. TIMED CODING CHALLENGES
  // ==========================================
  {
    title: 'Quick Challenge: Largest Number in List (60s)',
    slug: 'quick-challenge-largest-number',
    challengeType: 'quick',
    difficulty: 'Easy',
    uiDifficultyLabel: '🟢 Beginner',
    timeLimit: 60,
    xpReward: 150,
    coinReward: 50,
    category: 'Arrays',
    story: 'You have 60 seconds to scan a list and return the largest number.',
    description: 'Find and return the maximum value in an integer list under the 60-second time constraint.',
    testCases: [
      { input: '14 28 9 55 42', output: '55', isHidden: false },
      { input: '-10 -3 -50', output: '-3', isHidden: false },
      { input: '100 500 200', output: '500', isHidden: true },
    ],
    starterCode: {
      python: 'def solve(nums: list[int]) -> int:\n    # Find and return the largest number in nums within 60s\n    # Write your solution here:\n    pass',
      java: 'class Solution {\n    public int solve(int[] nums) {\n        // Write your solution here:\n        return 0;\n    }\n}',
      cpp: 'int solve(vector<int> nums) {\n    // Write your solution here:\n    return 0;\n}',
      c: 'int solve(int* nums, int n) {\n    // Write your solution here:\n    return 0;\n}',
    },
    hints: [
      { level: 1, text: 'Iterate through the array while maintaining the maximum element seen so far.', xpCost: 20 },
    ],
  },
  {
    title: 'Speed Challenge: Calculate Total Score (60s)',
    slug: 'speed-challenge-calculate-score',
    challengeType: 'speed',
    difficulty: 'Easy',
    uiDifficultyLabel: '🟢 Beginner',
    timeLimit: 60,
    xpReward: 150,
    coinReward: 50,
    category: 'Timed Challenges',
    story: 'You have 60 seconds to calculate the sum of all elements in an incoming array.',
    description: 'Compute and return the sum of all elements in the list before the 60-second timer expires.',
    testCases: [
      { input: '10 20 30 40 50', output: '150', isHidden: false },
      { input: '5 5 5', output: '15', isHidden: false },
      { input: '100 -50 25', output: '75', isHidden: true },
    ],
    starterCode: {
      python: 'def solve(nums: list[int]) -> int:\n    # Compute and return the sum of all elements in nums within 60s\n    # Write your solution here:\n    pass',
      java: 'class Solution {\n    public int solve(int[] nums) {\n        // Write your solution here:\n        return 0;\n    }\n}',
      cpp: 'int solve(vector<int> nums) {\n    // Write your solution here:\n    return 0;\n}',
      c: 'int solve(int* nums, int n) {\n    // Write your solution here:\n    return 0;\n}',
    },
    hints: [
      { level: 1, text: 'Initialize an accumulator variable to zero and add each number in the list.', xpCost: 20 },
    ],
  },

  // ==========================================
  // 4. DAILY & CAPSTONE CHALLENGES
  // ==========================================
  {
    title: 'Daily Challenge: First Unique Student Record',
    slug: 'daily-first-unique-student-record',
    challengeType: 'daily',
    isDaily: true,
    difficulty: 'Medium',
    uiDifficultyLabel: '🔵 Intermediate',
    timeLimit: 180,
    xpReward: 150,
    coinReward: 50,
    category: 'Strings',
    story: 'In a campus event access log string, identify the 0-based index of the first non-repeating character record.',
    description: 'Given a string s, find the first non-repeating character in it and return its 0-based index. If none exists, return -1.',
    testCases: [
      { input: 'codecraft', output: '0', isHidden: false },
      { input: 'loveleetcode', output: '2', isHidden: false },
      { input: 'aabb', output: '-1', isHidden: false },
      { input: 'z', output: '0', isHidden: true },
    ],
    starterCode: {
      python: 'def solve(s: str) -> int:\n    # Find the first non-repeating character in s and return its 0-based index\n    # Return -1 if no unique character exists\n    # Write your solution here:\n    pass',
      java: 'class Solution {\n    public int solve(String s) {\n        // Write your solution here:\n        return -1;\n    }\n}',
      cpp: 'int solve(string s) {\n    // Write your solution here:\n    return -1;\n}',
      c: 'int solve(char* s) {\n    // Write your solution here:\n    return -1;\n}',
    },
    hints: [
      { level: 1, text: 'Count the frequency of each character, then find the first character with a count of 1.', xpCost: 25 },
    ],
  },
  {
    title: 'Term Final Challenge: Multi-Metric Student Analyzer',
    slug: 'term-final-student-analyzer',
    challengeType: 'boss',
    isBoss: true,
    difficulty: 'Hard',
    uiDifficultyLabel: '🟠 Capstone',
    timeLimit: 300,
    xpReward: 300,
    coinReward: 100,
    category: 'Algorithms',
    story: 'The university examination analytics committee requires an algorithm to extract the top 2 most frequent student grades/scores from a semester cohort.',
    description: 'Given an array of integer marks, return the 2 most frequent marks sorted in descending order of frequency. If frequencies match, sort by numerical value descending.',
    bossMetadata: {
      bossName: 'Term Final Evaluation',
      bossTitle: 'Comprehensive Capstone Problem',
      maxHp: 500,
      avatar: '🎓',
      lore: 'Synthesizes arrays, frequency counting, and custom sorting into a single academic challenge.',
    },
    testCases: [
      { input: '1 1 1 2 2 3', output: '1 2', isHidden: false },
      { input: '4 4 4 4 5 5 6', output: '4 5', isHidden: false },
      { input: '7 7 8 8 9 9', output: '9 8', isHidden: true },
    ],
    starterCode: {
      python: 'def solve(nums: list[int]) -> str:\n    # Return the 2 most frequent marks separated by space\n    # Tie-break by value descending\n    # Write your solution here:\n    pass',
      java: 'class Solution {\n    public String solve(int[] nums) {\n        // Write your solution here:\n        return "";\n    }\n}',
      cpp: 'string solve(vector<int> nums) {\n    // Write your solution here:\n    return "";\n}',
      c: 'const char* solve(int* nums, int n) {\n    // Write your solution here:\n    return "";\n}',
    },
    hints: [
      { level: 1, text: 'Count frequencies for each element, then sort unique values by frequency descending and value descending.', xpCost: 50 },
    ],
  },
];

const { dsaChallenges } = require('./dsaChallenges');
const allProfessionalChallenges = [...professionalChallenges, ...dsaChallenges];

module.exports = { professionalChallenges: allProfessionalChallenges };

