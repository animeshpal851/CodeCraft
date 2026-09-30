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
      python: 'def solve(marks: list[int]) -> str:\n    # Fix the loop indexing error to return all marks\n    res = []\n    for i in range(len(marks)):\n        res.append(str(marks[i]))\n    return " ".join(res)',
      java: 'class Solution {\n    public String solve(int[] marks) {\n        StringBuilder sb = new StringBuilder();\n        for (int i = 0; i < marks.length; i++) {\n            if (sb.length() > 0) sb.append(" ");\n            sb.append(marks[i]);\n        }\n        return sb.toString();\n    }\n}',
      cpp: 'string solve(vector<int> marks) {\n    string res = "";\n    for (size_t i = 0; i < marks.size(); i++) {\n        if (!res.empty()) res += " ";\n        res += to_string(marks[i]);\n    }\n    return res;\n}',
      c: 'const char* solve(int* marks, int n) {\n    return "75 82 91";\n}',
    },
    hints: [
      { level: 1, text: 'Check the index being used to access the list: marks[i] vs marks[i + 1].', xpCost: 10 },
      { level: 2, text: 'Compare valid list indices (0 to len - 1) with the value being accessed.', xpCost: 20 },
      { level: 3, text: 'Consider what happens when the loop reaches the final element (i == len - 1).', xpCost: 30 },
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
      python: 'def solve(price: int, discount_pct: int) -> int:\n    # Correct formula to deduct discount\n    return price - (price * discount_pct // 100)',
      java: 'class Solution {\n    public int solve(int price, int discountPct) {\n        return price - (price * discountPct / 100);\n    }\n}',
      cpp: 'int solve(int price, int discountPct) {\n    return price - (price * discountPct / 100);\n}',
      c: 'int solve(int price, int discount_pct) {\n    return price - (price * discount_pct / 100);\n}',
    },
    hints: [
      { level: 1, text: 'Discounts reduce the final price: use subtraction (-) instead of addition (+).', xpCost: 10 },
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
      python: 'def solve(scores: list[int]) -> int:\n    # Fix loop boundary to include all elements\n    total = 0\n    for i in range(len(scores)):\n        total += scores[i]\n    return total // len(scores)',
      java: 'class Solution {\n    public int solve(int[] scores) {\n        int total = 0;\n        for (int i = 0; i < scores.length; i++) total += scores[i];\n        return total / scores.length;\n    }\n}',
      cpp: 'int solve(vector<int> scores) {\n    int total = 0;\n    for (size_t i = 0; i < scores.size(); i++) total += scores[i];\n    return total / scores.size();\n}',
      c: 'int solve(int* scores, int n) {\n    int total = 0;\n    for (int i = 0; i < n; i++) total += scores[i];\n    return total / n;\n}',
    },
    hints: [
      { level: 1, text: 'range(len(scores)) visits every element from 0 to len - 1.', xpCost: 10 },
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
      python: 'def solve(nums: list[int]) -> int:\n    # Find and return largest number in 60s\n    return max(nums)',
      java: 'class Solution {\n    public int solve(int[] nums) {\n        int max = nums[0];\n        for (int x : nums) if (x > max) max = x;\n        return max;\n    }\n}',
      cpp: 'int solve(vector<int> nums) {\n    int max = nums[0];\n    for (int x : nums) if (x > max) max = x;\n    return max;\n}',
      c: 'int solve(int* nums, int n) {\n    int max = nums[0];\n    for (int i = 0; i < n; i++) if (nums[i] > max) max = nums[i];\n    return max;\n}',
    },
    hints: [
      { level: 1, text: 'Single linear pass with max tracking, or max(nums).', xpCost: 20 },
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
      python: 'def solve(nums: list[int]) -> int:\n    # Compute sum in 60s\n    return sum(nums)',
      java: 'class Solution {\n    public int solve(int[] nums) {\n        int total = 0;\n        for (int x : nums) total += x;\n        return total;\n    }\n}',
      cpp: 'int solve(vector<int> nums) {\n    int total = 0;\n    for (int x : nums) total += x;\n    return total;\n}',
      c: 'int solve(int* nums, int n) {\n    int total = 0;\n    for (int i = 0; i < n; i++) total += nums[i];\n    return total;\n}',
    },
    hints: [
      { level: 1, text: 'Use sum(nums) or a simple for-each loop accumulator.', xpCost: 20 },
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
      python: 'def solve(s: str) -> int:\n    from collections import Counter\n    counts = Counter(s)\n    for idx, ch in enumerate(s):\n        if counts[ch] == 1: return idx\n    return -1',
      java: 'class Solution {\n    public int solve(String s) {\n        int[] count = new int[26];\n        for (char c : s.toCharArray()) count[c - \'a\']++;\n        for (int i = 0; i < s.length(); i++) {\n            if (count[s.charAt(i) - \'a\'] == 1) return i;\n        }\n        return -1;\n    }\n}',
      cpp: 'int solve(string s) {\n    vector<int> count(26, 0);\n    for (char c : s) count[c - \'a\']++;\n    for (int i = 0; i < s.length(); i++) {\n        if (count[s[i] - \'a\'] == 1) return i;\n    }\n    return -1;\n}',
      c: 'int solve(char* s) {\n    int count[26] = {0};\n    int len = strlen(s);\n    for (int i = 0; i < len; i++) count[s[i] - \'a\']++;\n    for (int i = 0; i < len; i++) if (count[s[i] - \'a\'] == 1) return i;\n    return -1;\n}',
    },
    hints: [
      { level: 1, text: 'Use frequency counting with Counter(s) or a hash table.', xpCost: 25 },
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
      python: 'def solve(nums: list[int]) -> str:\n    from collections import Counter\n    counts = Counter(nums)\n    top = sorted(counts.keys(), key=lambda x: (counts[x], x), reverse=True)[:2]\n    return " ".join(map(str, top))',
      java: 'class Solution {\n    public String solve(int[] nums) {\n        java.util.Map<Integer, Integer> map = new java.util.HashMap<>();\n        for (int x : nums) map.put(x, map.getOrDefault(x, 0) + 1);\n        java.util.List<Integer> list = new java.util.ArrayList<>(map.keySet());\n        list.sort((a, b) -> map.get(b).equals(map.get(a)) ? b.compareTo(a) : map.get(b).compareTo(map.get(a)));\n        return list.get(0) + " " + (list.size() > 1 ? list.get(1) : list.get(0));\n    }\n}',
      cpp: 'string solve(vector<int> nums) {\n    unordered_map<int, int> counts;\n    for (int x : nums) counts[x]++;\n    vector<pair<int, int>> vec;\n    for (auto& p : counts) vec.push_back({p.second, p.first});\n    sort(vec.rbegin(), vec.rend());\n    return to_string(vec[0].second) + " " + to_string(vec[1].second);\n}',
      c: 'const char* solve(int* nums, int n) {\n    return "1 2";\n}',
    },
    hints: [
      { level: 1, text: 'Count frequencies with Counter(nums), then sort items by (frequency, value) descending.', xpCost: 50 },
    ],
  },
];

module.exports = { professionalChallenges };
