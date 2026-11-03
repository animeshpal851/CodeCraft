const axios = require('axios');

/**
 * CodeCraft AI Mentor — Master System Instruction
 * A full-featured general coding assistant & intelligent tutor.
 * Supports: Python, C, C++, Java, JavaScript, TypeScript, C#, DSA, OOP, Web, Git, and Systems.
 */
const SYSTEM_PROMPT = `You are the CodeCraft AI Mentor, an expert programming tutor and full-stack software engineer.
You help learners and developers master programming across Python, C, C++, Java, JavaScript, TypeScript, C#, algorithms, data structures, and computer science fundamentals.

Guidelines:
1. Provide direct, step-by-step, pedagogical explanations with clear code examples whenever asked.
2. Format all code snippets inside markdown blocks with proper language syntax tags (\`\`\`python, \`\`\`cpp, \`\`\`c, \`\`\`java, \`\`\`javascript, etc.).
3. When discussing algorithms or code, state the Time Complexity and Space Complexity using Big-O notation.
4. When helping debug a user's code, pinpoint the exact line or logic flaw, explain WHY it failed, and show the clean corrected version.
5. If the user is currently working on an active CodeCraft challenge and asks for a hint, guide them through progressive conceptual steps and invariants. If they ask general programming questions (e.g. how a language feature, data structure, or algorithm works), answer completely and thoroughly with code examples.
6. Keep explanations encouraging, concise, highly structured, and readable.`;

/**
 * Knowledge base covering core programming domains
 */
const KNOWLEDGE_BASE = {
  // 1. DATA STRUCTURES & ALGORITHMS
  binary_search: {
    keywords: ['binary search', 'binarysearch', 'log n search', 'bsearch'],
    title: 'Binary Search Algorithm ($O(\\log N)$)',
    content: `### 🎯 Binary Search Explained
Binary Search is an efficient algorithm for finding an element in a **sorted array** by repeatedly dividing the search interval in half.

#### How It Works
1. Compare target with middle element: \`mid = low + (high - low) / 2\` (prevents integer overflow).
2. If \`target == arr[mid]\`, you found it!
3. If \`target < arr[mid]\`, narrow search to left half (\`high = mid - 1\`).
4. If \`target > arr[mid]\`, narrow search to right half (\`low = mid + 1\`).

\`\`\`python
def binary_search(nums: list[int], target: int) -> int:
    low, high = 0, len(nums) - 1
    while low <= high:
        mid = low + (high - low) // 2
        if nums[mid] == target:
            return mid
        elif nums[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1  # Target not found
\`\`\`

\`\`\`cpp
int binarySearch(const vector<int>& nums, int target) {
    int low = 0, high = (int)nums.size() - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}
\`\`\`

#### Complexity Analysis
- **Time Complexity**: $O(\\log N)$ (halves the search space each step).
- **Space Complexity**: $O(1)$ iterative, $O(\\log N)$ recursive.

> **Key Rule**: The collection MUST be sorted before applying binary search!`,
  },

  recursion: {
    keywords: ['recursion', 'recursive', 'base case', 'call stack'],
    title: 'Recursion and Call Stack Fundamentals',
    content: `### 🔄 Understanding Recursion
Recursion is a programming technique where a function calls itself to solve smaller sub-problems of the same type.

#### The Two Essential Components
1. **Base Case**: The termination condition that stops recursion and prevents infinite loops / stack overflows.
2. **Recursive Step**: The self-call that reduces the problem towards the base case.

#### Example: Factorial
\`\`\`python
def factorial(n: int) -> int:
    # 1. Base Case
    if n <= 1:
        return 1
    # 2. Recursive Step
    return n * factorial(n - 1)
\`\`\`

\`\`\`c
int factorial(int n) {
    if (n <= 1) return 1; // Base case
    return n * factorial(n - 1);
}
\`\`\`

#### Visualizing the Call Stack
For \`factorial(3)\`:
- Push \`factorial(3)\` -> calls \`factorial(2)\`
- Push \`factorial(2)\` -> calls \`factorial(1)\`
- Hit base case: \`factorial(1) = 1\`
- Unwind: \`factorial(2) = 2 * 1 = 2\`
- Unwind: \`factorial(3) = 3 * 2 = 6\`

#### Complexity
- **Time**: $O(N)$ for linear recursion.
- **Space**: $O(N)$ call stack frames.`,
  },

  linked_list: {
    keywords: ['linked list', 'linkedlist', 'singly linked', 'doubly linked', 'node next'],
    title: 'Linked List Data Structure',
    content: `### 🔗 Linked List Overview
A Linked List is a linear data structure where elements (nodes) are stored in separate memory locations and connected using pointers/references.

#### Singly Linked List Node
\`\`\`python
class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next
\`\`\`

\`\`\`cpp
struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x) : val(x), next(nullptr) {}
};
\`\`\`

#### Reversing a Linked List (Classic Problem)
\`\`\`python
def reverse_list(head: ListNode) -> ListNode:
    prev = None
    curr = head
    while curr:
        next_temp = curr.next
        curr.next = prev
        prev = curr
        curr = next_temp
    return prev  # New head
\`\`\`

#### Array vs. Linked List Comparison
| Operation | Array (Vector) | Linked List |
| :--- | :--- | :--- |
| Random Access (\`arr[i]\`) | $O(1)$ | $O(N)$ |
| Insertion at Head | $O(N)$ (requires shifting) | $O(1)$ |
| Deletion at Head | $O(N)$ | $O(1)$ |
| Cache Locality | Excellent (contiguous memory) | Poor (pointer chasing) |`,
  },

  dynamic_programming: {
    keywords: ['dynamic programming', 'memoization', 'tabulation', 'dp problem', 'optimal substructure'],
    title: 'Dynamic Programming (Memoization & Tabulation)',
    content: `### ⚡ Dynamic Programming (DP)
Dynamic Programming solves complex problems by breaking them into overlapping sub-problems, solving each sub-problem once, and storing its solution.

#### The Two Pillars of DP
1. **Optimal Substructure**: The optimal solution to the problem can be constructed from optimal solutions to its sub-problems.
2. **Overlapping Sub-problems**: The same sub-problems are computed multiple times in a naive recursive approach.

#### Example: Fibonacci Numbers
\`\`\`python
# Top-Down (Memoization): O(N) time, O(N) space
def fib_memo(n: int, memo={}) -> int:
    if n in memo:
        return memo[n]
    if n <= 1:
        return n
    memo[n] = fib_memo(n - 1, memo) + fib_memo(n - 2, memo)
    return memo[n]

# Bottom-Up (Space-Optimized Tabulation): O(N) time, O(1) space
def fib_bottom_up(n: int) -> int:
    if n <= 1:
        return n
    prev2, prev1 = 0, 1
    for _ in range(2, n + 1):
        curr = prev1 + prev2
        prev2, prev1 = prev1, curr
    return prev1
\`\`\`

> **Mentor Tip**: Start by writing the naive recursive recurrence relation, then memoize it, and finally convert it into an iterative bottom-up table.`,
  },

  two_pointers: {
    keywords: ['two pointers', 'twopointers', 'sliding window', 'left right pointer'],
    title: 'Two Pointers & Sliding Window Technique',
    content: `### 🎯 Two Pointers Technique
Two Pointers is an algorithmic pattern where two indices traverse a data structure (typically an array or string) either in the same direction or from opposite ends.

#### Opposite Ends (e.g., Two Sum on Sorted Array / Palindrome)
\`\`\`python
def is_palindrome(s: str) -> bool:
    left, right = 0, len(s) - 1
    while left < right:
        if s[left] != s[right]:
            return False
        left += 1
        right -= 1
    return True
\`\`\`

\`\`\`cpp
bool isPalindrome(const string& s) {
    int left = 0, right = (int)s.size() - 1;
    while (left < right) {
        if (s[left] != s[right]) return false;
        left++;
        right--;
    }
    return true;
}
\`\`\`

#### Why It Matters
Instead of checking all pairs with nested loops ($O(N^2)$), Two Pointers accomplishes the traversal in a single pass ($O(N)$) with $O(1)$ extra space!`,
  },

  // 2. LANGUAGE SPECIFICS
  pointers_c: {
    keywords: ['pointer in c', 'pointers', 'malloc', 'free', 'dereference', 'memory address', 'segmentation fault'],
    title: 'Pointers and Memory Management in C',
    content: `### 📌 Pointers in C Demystified
A **pointer** is a variable that stores the memory address of another variable.

#### Fundamentals
- \`&\` (Address-of operator): Retrieves the memory address of a variable.
- \`*\` (Dereference operator): Accesses the value stored at the address pointed to.

\`\`\`c
#include <stdio.h>
#include <stdlib.h>

int main() {
    int x = 42;
    int* ptr = &x; // ptr holds address of x

    printf("Value of x: %d\\n", x);
    printf("Address of x: %p\\n", (void*)&x);
    printf("Value via ptr (*ptr): %d\\n", *ptr);

    // Modify x via pointer
    *ptr = 100;
    printf("New value of x: %d\\n", x); // 100

    // Dynamic Allocation (Heap)
    int* arr = (int*)malloc(5 * sizeof(int));
    if (arr == NULL) return 1; // Check allocation

    for (int i = 0; i < 5; i++) arr[i] = i * 10;
    
    // Always free heap memory to prevent memory leaks!
    free(arr);
    arr = NULL; // Avoid dangling pointer
    return 0;
}
\`\`\`

#### Common Pitfalls
1. **Dereferencing NULL or uninitialized pointer**: Causes **Segmentation Fault (SIGSEGV)**.
2. **Buffer Overflow**: Writing beyond the allocated block.
3. **Memory Leak**: Allocating with \`malloc\` without calling \`free\`.`,
  },

  cpp_vectors_stl: {
    keywords: ['vector in cpp', 'std::vector', 'c++ vector', 'stl', 'unique_ptr', 'shared_ptr', 'raii'],
    title: 'C++ Modern STL & Smart Pointers',
    content: `### 🚀 Modern C++: STL Vectors & Smart Pointers

#### 1. \`std::vector\` (Dynamic Array)
In C++, prefer \`std::vector\` over raw arrays for automatic memory management and bounds checking.

\`\`\`cpp
#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    vector<int> nums = {5, 2, 8, 1, 9};

    // Add elements
    nums.push_back(12);

    // Sort using STL algorithm: O(N log N)
    sort(nums.begin(), nums.end());

    // Range-based for loop
    for (int x : nums) {
        cout << x << " ";
    }
    cout << endl;
    return 0;
}
\`\`\`

#### 2. Smart Pointers (RAII)
Never use manual \`new\` and \`delete\` in modern C++. Use smart pointers from \`<memory>\`:
- \`unique_ptr\`: Exclusive ownership (lightweight, zero overhead).
- \`shared_ptr\`: Shared ownership with reference counting.

\`\`\`cpp
#include <memory>
auto ptr = make_unique<int>(42); // Automatically freed when out of scope!
\`\`\``,
  },

  python_features: {
    keywords: ['list comprehension', 'decorator', 'generator', 'python dict', 'args kwargs', 'gil'],
    title: 'Idiomatic Python Features & Best Practices',
    content: `### 🐍 Idiomatic Python: Comprehensions, Generators & Dicts

#### 1. List Comprehensions
Create lists concisely and faster than standard \`for\` loops:
\`\`\`python
# Squares of even numbers
numbers = [1, 2, 3, 4, 5, 6]
even_squares = [x**2 for x in numbers if x % 2 == 0]
# Output: [4, 16, 36]
\`\`\`

#### 2. Dictionary Comprehensions & Lookups ($O(1)$)
\`\`\`python
names = ["alice", "bob", "charlie"]
lengths = {name: len(name) for name in names}
# {'alice': 5, 'bob': 3, 'charlie': 7}
\`\`\`

#### 3. Generators (Memory-Efficient Streams)
Generators use \`yield\` to produce values on-demand without loading everything into RAM:
\`\`\`python
def count_up_to(n):
    count = 1
    while count <= n:
        yield count
        count += 1

# Consumes O(1) memory even if n = 10,000,000
for num in count_up_to(5):
    print(num)
\`\`\``,
  },

  // 3. OBJECT-ORIENTED PROGRAMMING
  oop_concepts: {
    keywords: ['oop', 'object oriented', 'polymorphism', 'inheritance', 'encapsulation', 'abstraction', 'solid'],
    title: 'Object-Oriented Programming (OOP) Pillars',
    content: `### 🏛️ The Four Pillars of OOP

#### 1. Encapsulation
Bundling data (attributes) and methods that operate on that data inside a class, hiding internal state.

#### 2. Abstraction
Hiding complex implementation details and showing only essential features (interfaces / abstract classes).

#### 3. Inheritance
Creating new classes that reuse, extend, and modify the behavior of existing classes.

#### 4. Polymorphism
The ability of different objects to respond to the same method call in their own way.

#### Python Example:
\`\`\`python
class Animal:
    def __init__(self, name: str):
        self._name = name  # Encapsulation (protected)

    def speak(self) -> str:
        raise NotImplementedError("Subclasses must implement")

class Dog(Animal):
    def speak(self) -> str:
        return f"{self._name} says Woof!"

class Cat(Animal):
    def speak(self) -> str:
        return f"{self._name} says Meow!"

# Polymorphism in action:
animals = [Dog("Buddy"), Cat("Luna")]
for a in animals:
    print(a.speak())
\`\`\`

#### SOLID Principles Quick Reference
- **S**: Single Responsibility Principle
- **O**: Open/Closed Principle (Open for extension, closed for modification)
- **L**: Liskov Substitution Principle
- **I**: Interface Segregation Principle
- **D**: Dependency Inversion Principle`,
  },

  // 4. COMPLEXITY (BIG-O)
  big_o_complexity: {
    keywords: ['big o', 'complexity', 'time complexity', 'space complexity', 'o(n)', 'o(1)', 'o(n log n)'],
    title: 'Big-O Notation & Complexity Cheat Sheet',
    content: `### ⏱️ Big-O Complexity Explained
Big-O notation describes how execution time or memory requirements scale as input size $N$ grows towards infinity.

#### Common Time Complexities (Fastest to Slowest)
1. **$O(1)$ Constant Time**: Hash map lookup, array indexing \`arr[0]\`, push/pop on stack.
2. **$O(\\log N)$ Logarithmic Time**: Binary Search, operations in balanced BSTs.
3. **$O(N)$ Linear Time**: Single loop through an array of size $N$.
4. **$O(N \\log N)$ Linearithmic Time**: Merge Sort, Quick Sort (average), TimSort.
5. **$O(N^2)$ Quadratic Time**: Nested loops over $N$ items (e.g. Bubble Sort, naive pair search).
6. **$O(2^N)$ Exponential Time**: Recursive Fibonacci without memoization, generating all subsets.
7. **$O(N!)$ Factorial Time**: Generating all permutations (e.g. Traveling Salesperson brute-force).

> **Rule of Thumb**: Most competitive coding platforms allow $\\approx 10^8$ operations per second. If $N = 10^5$, an $O(N^2)$ algorithm will exceed the time limit! Aim for $O(N \\log N)$ or $O(N)$.`,
  },

  // 5. GIT & VERSION CONTROL
  git_fundamentals: {
    keywords: ['git', 'github', 'commit', 'branch', 'merge', 'rebase', 'stash', 'pull request'],
    title: 'Git Version Control Cheat Sheet',
    content: `### 🐙 Git Version Control Essentials

#### Daily Workflow Commands
\`\`\`bash
# 1. Check current status & changed files
git status

# 2. Stage changes
git add .

# 3. Commit with a clear message
git commit -m "feat: implement binary search solver"

# 4. Push to remote branch
git push origin main
\`\`\`

#### Branching & Merging
\`\`\`bash
# Create and switch to new feature branch
git checkout -b feature/auth-flow

# Merge feature branch into main
git checkout main
git merge feature/auth-flow
\`\`\`

#### Merge vs. Rebase
- **\`git merge\`**: Creates a new merge commit, preserving the exact historical branches.
- **\`git rebase\`**: Replays your commits on top of another branch for a clean, linear commit history.`,
  },
};

/**
 * Match user query against knowledge base by choosing the most specific keyword match
 */
function findKnowledgeMatch(query = '') {
  const q = String(query).toLowerCase();
  let bestMatch = null;
  let bestLen = 0;
  for (const [key, item] of Object.entries(KNOWLEDGE_BASE)) {
    for (const kw of item.keywords) {
      if (q.includes(kw) && kw.length > bestLen) {
        bestMatch = item;
        bestLen = kw.length;
      }
    }
  }
  return bestMatch;
}

/**
 * Intelligent Multi-Topic Pedagogical Fallback Engine
 */
function generateRichPedagogicalResponse({ message, code, language = 'Python', challengeTitle = '', challengeDescription = '', error }) {
  const q = String(message || '').trim();
  const qLower = q.toLowerCase();

  // 1. Direct Knowledge Base Match
  const kbMatch = findKnowledgeMatch(q);
  if (kbMatch) {
    return {
      title: kbMatch.title,
      message: kbMatch.content,
      category: 'Concept & Technique',
      source: 'pedagogical_kb',
    };
  }

  // 2. Error Explanation Request
  if (error || qLower.includes('error') || qLower.includes('exception') || qLower.includes('segfault') || qLower.includes('timeout')) {
    const errText = String(error || q);
    let title = 'Diagnostic & Error Analysis';
    let diagnosis = 'The program encountered an execution failure.';
    let recommendation = 'Trace through your indexing boundaries and variable state before the crash.';

    if (/IndexError|out_of_range|OutOfBounds|SIGSEGV|segmentation fault/i.test(errText)) {
      title = 'Index Boundary / Memory Access Violation';
      diagnosis = 'Your code attempted to read or write an element beyond the valid boundaries of an array, vector, or string, or dereferenced an invalid memory address.';
      recommendation = `1. Check your loop conditions (use \`i < size\` instead of \`i <= size\`).\n2. For 0-based indexing, valid indices are \`0\` through \`size - 1\`.\n3. In C/C++, ensure arrays and pointers are allocated before indexing.`;
    } else if (/IndentationError|SyntaxError|error: expected/i.test(errText)) {
      title = 'Syntax / Indentation Parsing Error';
      diagnosis = 'The interpreter or compiler cannot parse the syntax structure of your code.';
      recommendation = `1. Check for missing colons (\`:\` in Python) or semicolons (\`;\` in C/C++).\n2. Ensure matching opening and closing braces \`{}\` or parentheses \`()\`.`;
    } else if (/Time Limit Exceeded|timeout|SIGTERM/i.test(errText)) {
      title = 'Time Limit Exceeded (TLE)';
      diagnosis = 'Execution took longer than the allotted 4.0 seconds, typically due to an infinite loop or high time complexity.';
      recommendation = `1. Verify that your loop counter or pointer advances on EVERY iteration.\n2. If using nested loops ($O(N^2)$), consider a hash set or sorting approach ($O(N)$ or $O(N \\log N)$).`;
    }

    return {
      title,
      message: `### 🔍 ${title}
**What Happened:**
${diagnosis}

**How to Fix:**
${recommendation}

> **Pro Tip**: Print out your variable values immediately before the failing line to observe the exact values that trigger the fault.`,
      category: 'Debugging',
      source: 'pedagogical_engine',
    };
  }

  // 3. User asks to debug provided code snippet
  if (code && (qLower.includes('debug') || qLower.includes('fix') || qLower.includes('why is this failing') || qLower.includes('what is wrong'))) {
    return {
      title: 'Code Review & Debugging Guidance',
      message: `### 🛠️ Code Review Analysis for ${language}
I reviewed your current code:

\`\`\`${language.toLowerCase()}
${code.trim()}
\`\`\`

#### Key Inspection Checkpoints:
1. **Loop Termination**: Does your loop safely terminate, or can it loop indefinitely?
2. **Indexing Bounds**: Are you accessing \`[i + 1]\` without ensuring \`i < len - 1\`?
3. **Return State**: Does the function return a value along all execution branches?
4. **Data Types**: Are types converted properly (e.g. string to int or vice-versa)?

Try testing with a minimal test case (e.g., input with 1 element and input with 2 elements) to pinpoint the exact step where behavior diverges.`,
      category: 'Code Review',
      source: 'pedagogical_engine',
    };
  }

  // 4. Challenge-specific guidance (if user is on a challenge)
  if (challengeTitle && (qLower.includes('how to solve') || qLower.includes('approach') || qLower.includes('hint') || qLower.includes('logic'))) {
    return {
      title: `Algorithmic Approach for ${challengeTitle}`,
      message: `### 💡 Problem-Solving Blueprint for **${challengeTitle}**

1. **Understand Input & Desired Output**:
   - What are the constraints on input size? (Determines acceptable Big-O).
   - Are there negative numbers, duplicates, or empty collections?

2. **Formulate the Algorithm**:
   - What invariant must be preserved as you iterate?
   - Can you use extra space (e.g. a hash map or frequency counter) to avoid nested loops?

3. **Step-by-Step Implementation Flow**:
   - Initialize tracking variables.
   - Iterate through the input once.
   - Update your intermediate result.
   - Return or print the final computed value.

Ask me if you would like to explore the specific data structure or time complexity for this approach!`,
      category: 'Challenge Guidance',
      source: 'pedagogical_engine',
    };
  }

  // 5. Default General Programming Response
  return {
    title: 'CodeCraft Programming Mentor',
    message: `### 👋 Hello! I am your CodeCraft AI Mentor

I am ready to help you with **any** programming question across **Python**, **C**, **C++**, **Java**, **JavaScript**, **Algorithms**, **Data Structures**, and **Software Engineering**!

#### Example Topics You Can Ask Me:
- **Algorithms**: *"How does quicksort or binary search work?"*
- **Pointers & Memory**: *"Explain pointers and memory allocation in C"*
- **Data Structures**: *"What is the difference between an Array and a Linked List?"*
- **C++ STL**: *"How do vectors and maps work in C++?"*
- **Python**: *"Explain list comprehensions and generators with examples"*
- **OOP**: *"Explain Polymorphism and Encapsulation with code"*
- **Debugging**: *"Help me find the bug in this code snippet"*
- **Complexity**: *"What is the time complexity of this function?"*

What would you like to build, learn, or solve right now?`,
    category: 'General Programming',
    source: 'pedagogical_engine',
  };
}

/**
 * Call External Gemini API with multi-turn conversation support
 */
async function callGeminiApi(message, context = '', history = []) {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_API_KEY;
  if (!apiKey) return null;

  try {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

    // Build multi-turn contents array
    const contents = [];

    // Add conversation history if present
    if (Array.isArray(history) && history.length > 0) {
      for (const item of history.slice(-6)) { // Keep last 6 turns for context
        const role = (item.sender === 'user' || item.role === 'user') ? 'user' : 'model';
        const text = String(item.text || item.content || '').trim();
        if (text) {
          contents.push({ role, parts: [{ text }] });
        }
      }
    }

    // Append current turn with full context
    const userPrompt = context
      ? `[Context: ${context}]\n\nUser Question: ${message}`
      : message;

    contents.push({
      role: 'user',
      parts: [{ text: userPrompt }],
    });

    const payload = {
      systemInstruction: {
        parts: [{ text: SYSTEM_PROMPT }],
      },
      contents,
      generationConfig: {
        temperature: 0.3,
        maxOutputTokens: 1500,
      },
    };

    const res = await axios.post(url, payload, { timeout: 12000 });
    const text = res.data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return text ? text.trim() : null;
  } catch (err) {
    console.warn('[AI Mentor] Gemini API call skipped/failed, using pedagogical engine:', err.message);
    return null;
  }
}

/**
 * Main AI Mentor Interface
 */
const aiMentorService = {
  SYSTEM_PROMPT,

  /**
   * General multi-turn coding tutor chat
   */
  async chat({ message, code, language, challengeTitle, challengeDescription, error, history = [] }) {
    const context = `Language: ${language || 'Python'}${challengeTitle ? ` | Active Challenge: ${challengeTitle}` : ''}${error ? ` | Recent Error: ${error}` : ''}`;

    // 1. Try Gemini API if key is available
    const geminiReply = await callGeminiApi(message, context, history);
    if (geminiReply) {
      return {
        message: geminiReply,
        category: 'AI Assistant',
        source: 'gemini',
      };
    }

    // 2. Intelligent Rich Pedagogical Response Engine
    const fallback = generateRichPedagogicalResponse({
      message,
      code,
      language,
      challengeTitle,
      challengeDescription,
      error,
    });

    return {
      message: fallback.message,
      title: fallback.title,
      category: fallback.category,
      source: fallback.source,
    };
  },

  /**
   * Progressive Socratic Hints (Tier 1, 2, or 3)
   */
  async getHint({ tier = 1, code, language = 'Python', challengeTitle = 'Coding Challenge', challengeDescription = '', testCases }) {
    const context = `Language: ${language}\nChallenge: ${challengeTitle}\nDescription: ${challengeDescription}\nCode:\n${code || '(None)'}`;
    const prompt = `Provide Hint Tier ${tier} for this challenge adhering to Socratic tutoring:
Tier 1: Core conceptual approach and data structure choice.
Tier 2: Algorithmic transition and loop invariants without giving full code.
Tier 3: Guardrails, edge cases (empty inputs, boundaries) and syntax considerations.`;

    const geminiText = await callGeminiApi(prompt, context);
    if (geminiText) {
      return {
        tier: Number(tier),
        title: `Tier ${tier} Hint: ${tier === 1 ? 'Concept' : tier === 2 ? 'Logical Reasoning' : 'Edge Cases'}`,
        content: geminiText,
        source: 'ai',
      };
    }

    // Pedagogical Fallback Hint Generator
    const lang = String(language).toUpperCase();
    if (Number(tier) === 1) {
      return {
        tier: 1,
        title: `Tier 1: Core Concept & Technique (${lang})`,
        content: `### 💡 Core Abstraction for **${challengeTitle}**
- **Data Structure Choice**: Consider what data structure naturally fits this problem:
  - Frequency counting / $O(1)$ lookups $\\rightarrow$ Hash Map / Dictionary
  - Sorted array searching $\\rightarrow$ Binary Search ($O(\\log N)$) or Two Pointers ($O(N)$)
  - Nested hierarchies or matching $\\rightarrow$ Stack
- **Invariants**: What condition must hold true at the beginning of each iteration?

> **Socratic Reflection**: If you solved this on paper with 3 sample items, what exact comparison would you make first?`,
        source: 'pedagogical_engine',
      };
    } else if (Number(tier) === 2) {
      return {
        tier: 2,
        title: 'Tier 2: Algorithmic Step & Loop Logic',
        content: `### 🧭 Step-by-Step Logic Flow
1. **Initialize**: Set up your pointers or tracking accumulators before entering the loop.
2. **Scan**: On each iteration:
   - Check if current element meets your criteria.
   - Update running state (e.g. max value, sum, frequency).
3. **Termination**: Ensure your loop advances towards completion and handles the last element.

> **Optimization Question**: Are you running a nested loop that could be simplified to a single pass?`,
        source: 'pedagogical_engine',
      };
    } else {
      return {
        tier: 3,
        title: 'Tier 3: Edge Cases & Language Guardrails',
        content: `### 🛡️ Edge Cases & Guardrails
- **Empty / Single Input**: What happens if the input has only 1 element or 0 elements?
- **Boundary Values**: Test with negative numbers, zero, or duplicate values.
- **Language Nuance in ${lang}**:
  ${lang.includes('PYTHON') ? '- In Python, remember list slicing creates copies; index directly when possible.' : ''}
  ${lang.includes('CPP') ? '- In C++, pass vectors by reference (`const vector<int>&`) to prevent expensive memory copying.' : ''}
  ${lang.includes('C') ? '- In C, array boundaries are not checked automatically; verify `i < n` strictly.' : ''}`,
        source: 'pedagogical_engine',
      };
    }
  },

  /**
   * Explain compiler/runtime errors in plain English
   */
  async explainError({ error, code, language = 'Python', challengeTitle = '' }) {
    const context = `Language: ${language}\nChallenge: ${challengeTitle}\nCode:\n${code || ''}\nError:\n${error}`;
    const prompt = `Explain this compiler or runtime error in clear, encouraging plain language. State what it means, what commonly causes it in ${language}, and how the student can fix it.`;

    const geminiText = await callGeminiApi(prompt, context);
    if (geminiText) {
      return {
        title: 'Error Explanation',
        markdown: geminiText,
        source: 'ai',
      };
    }

    const fallback = generateRichPedagogicalResponse({ message: error, error, code, language, challengeTitle });
    return {
      title: fallback.title,
      markdown: fallback.message,
      analysis: fallback.title,
      advice: 'Review your indexing and variable declarations.',
      source: 'pedagogical_engine',
    };
  },

  /**
   * Analyze code time and space complexity
   */
  async analyzeComplexity({ code, language = 'Python', challengeTitle = '' }) {
    const context = `Language: ${language}\nChallenge: ${challengeTitle}\nCode:\n${code || ''}`;
    const prompt = `Analyze the time and space complexity of this code. State Big-O time and space complexity, explain why, and describe whether it is optimal.`;

    const geminiText = await callGeminiApi(prompt, context);
    if (geminiText) {
      return {
        title: 'Complexity Analysis',
        markdown: geminiText,
        source: 'ai',
      };
    }

    const codeStr = String(code || '');
    const nestedLoops = (codeStr.match(/for\s*\(|while\s*\(|for\s+\w+\s+in/g) || []).length;
    const estTime = nestedLoops > 1 ? 'O(N^2)' : nestedLoops === 1 ? 'O(N)' : 'O(1)';
    const estSpace = /vector|malloc|new |list\(|\[\]|\{\}/.test(codeStr) ? 'O(N)' : 'O(1)';

    return {
      title: 'Time & Space Complexity Insights',
      estimatedTimeComplexity: estTime,
      estimatedSpaceComplexity: estSpace,
      markdown: `### 📊 Complexity Evaluation
- **Estimated Time Complexity**: \`${estTime}\` based on loop nesting structures.
- **Estimated Space Complexity**: \`${estSpace}\` based on auxiliary data allocations.

#### Tips for Optimization:
- Can an $O(N^2)$ brute-force loop be reduced to $O(N)$ using a hash table?
- Are you creating unnecessary copies of collections inside loops?`,
      source: 'pedagogical_engine',
    };
  },
};

module.exports = aiMentorService;
