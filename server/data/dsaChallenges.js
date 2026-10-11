const dsaChallenges = [
  {
    title: 'Reverse a Linked List',
    slug: 'reverse-linked-list',
    challengeType: 'dsa',
    isDSA: true,
    difficulty: 'Easy',
    uiDifficultyLabel: '🟢 Beginner',
    category: 'Linked Lists',
    topics: ['Linked Lists'],
    timeLimit: 120,
    xpReward: 100,
    coinReward: 30,
    story: 'Reconstruct a linear data sequence by inverting all pointer directions in-place.',
    description: 'Given an array of integer values representing nodes of a singly linked list in order, reverse the list and return the values in reversed order separated by spaces.',
    inputFormat: 'Space-separated integers representing the linked list node values.',
    outputFormat: 'Space-separated integers representing the reversed linked list.',
    constraints: '0 <= number of nodes <= 5000, -5000 <= node value <= 5000',
    examples: [
      {
        input: '1 2 3 4 5',
        output: '5 4 3 2 1',
        explanation: 'The linked list 1->2->3->4->5 reversed becomes 5->4->3->2->1.'
      },
      {
        input: '10 20',
        output: '20 10',
        explanation: 'The linked list 10->20 reversed becomes 20->10.'
      }
    ],
    testCases: [
      { input: '1 2 3 4 5', output: '5 4 3 2 1', isHidden: false },
      { input: '10 20 30', output: '30 20 10', isHidden: false },
      { input: '7', output: '7', isHidden: false },
      { input: '-1 -2 -3 4', output: '4 -3 -2 -1', isHidden: true },
      { input: '100 200 300 400', output: '400 300 200 100', isHidden: true }
    ],
    starterCode: {
      python: `def solve(nums: list[int]) -> str:
    # Reverse the linked list elements and return as space-separated string
    # Write your solution here:
    pass`,
      java: `class Solution {
    public String solve(int[] nums) {
        // Write your solution here:
        return "";
    }
}`,
      cpp: `string solve(vector<int> nums) {
    // Write your solution here:
    return "";
}`,
      c: `char* solve(int* nums, int n) {
    // Write your solution here:
    return "";
}`
    },
    hints: [
      {
        level: 1,
        text: 'Iterate through the list from right to left, or use two pointers to swap elements toward the center.',
        xpCost: 15
      },
      {
        level: 2,
        text: 'In Python, map the reversed list to strings and join with a space: " ".join(map(str, nums[::-1])).',
        xpCost: 30
      }
    ]
  },
  {
    title: 'Valid Parentheses',
    slug: 'valid-parentheses',
    challengeType: 'dsa',
    isDSA: true,
    difficulty: 'Easy',
    uiDifficultyLabel: '🟢 Beginner',
    category: 'Stacks & Queues',
    topics: ['Stacks & Queues'],
    timeLimit: 120,
    xpReward: 100,
    coinReward: 30,
    story: 'Ensure syntax trees and expressions are balanced with properly paired delimiter brackets.',
    description: "Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid. Open brackets must be closed by the same type of brackets in the correct order. Return 'true' if valid, or 'false' otherwise.",
    inputFormat: 'A string s consisting of parentheses characters.',
    outputFormat: "'true' if the brackets are balanced, 'false' otherwise.",
    constraints: '1 <= s.length <= 10^4, s consists of parentheses only: ()[]{}',
    examples: [
      {
        input: '()',
        output: 'true',
        explanation: 'Open round bracket is closed by matching round bracket.'
      },
      {
        input: '()[]{}',
        output: 'true',
        explanation: 'All three bracket pairs are closed in valid sequence.'
      },
      {
        input: '(]',
        output: 'false',
        explanation: 'Mismatched closing bracket.'
      }
    ],
    testCases: [
      { input: '()', output: 'true', isHidden: false },
      { input: '()[]{}', output: 'true', isHidden: false },
      { input: '(]', output: 'false', isHidden: false },
      { input: '([)]', output: 'false', isHidden: true },
      { input: '{[]}', output: 'true', isHidden: true }
    ],
    starterCode: {
      python: `def solve(s: str) -> str:
    # Use a stack to verify matching brackets
    # Return "true" or "false"
    pass`,
      java: `class Solution {
    public String solve(String s) {
        // Write your solution here:
        return "false";
    }
}`,
      cpp: `string solve(string s) {
    // Write your solution here:
    return "false";
}`,
      c: `char* solve(char* s) {
    // Write your solution here:
    return "false";
}`
    },
    hints: [
      {
        level: 1,
        text: 'Use a LIFO stack. Push opening brackets onto the stack; when encountering a closing bracket, verify that the top matches.',
        xpCost: 15
      },
      {
        level: 2,
        text: 'Use a dictionary mapping each closing bracket to its matching open bracket: {")": "(", "}": "{", "]": "["}.',
        xpCost: 30
      }
    ]
  },
  {
    title: 'Maximum Depth of Binary Tree',
    slug: 'max-depth-binary-tree',
    challengeType: 'dsa',
    isDSA: true,
    difficulty: 'Easy',
    uiDifficultyLabel: '🟢 Beginner',
    category: 'Binary Trees & BST',
    topics: ['Binary Trees & BST'],
    timeLimit: 120,
    xpReward: 100,
    coinReward: 30,
    story: 'Measure the hierarchical tier depth of a binary decision network.',
    description: "Given the level-order traversal of a binary tree (where 'null' represents an empty child), calculate and return its maximum depth. The maximum depth is the number of nodes along the longest path from the root node to the farthest leaf node.",
    inputFormat: "Space-separated node values in level-order, using 'null' for absent nodes.",
    outputFormat: 'An integer representing the maximum depth of the binary tree.',
    constraints: 'The number of nodes in the tree is in the range [0, 10^4]. -100 <= Node.val <= 100',
    examples: [
      {
        input: '3 9 20 null null 15 7',
        output: '3',
        explanation: 'Root 3 is depth 1, nodes 9 and 20 are depth 2, nodes 15 and 7 are depth 3.'
      },
      {
        input: '1 null 2',
        output: '2',
        explanation: 'Root 1 has right child 2, giving depth 2.'
      }
    ],
    testCases: [
      { input: '3 9 20 null null 15 7', output: '3', isHidden: false },
      { input: '1 null 2', output: '2', isHidden: false },
      { input: '1', output: '1', isHidden: false },
      { input: '1 2 3 4 5', output: '3', isHidden: true }
    ],
    starterCode: {
      python: `def solve(nodes: list) -> int:
    # nodes contains level-order tree tokens (e.g. ['3', 9, 20, 'null', ...])
    # Return the maximum depth as an integer
    pass`,
      java: `class Solution {
    public int solve(String[] nodes) {
        // Write your solution here:
        return 0;
    }
}`,
      cpp: `int solve(vector<string> nodes) {
    // Write your solution here:
    return 0;
}`,
      c: `int solve(char** nodes, int n) {
    // Write your solution here:
    return 0;
}`
    },
    hints: [
      {
        level: 1,
        text: 'A BFS queue level-by-level traversal counts each level until the queue of valid node indices is empty.',
        xpCost: 15
      },
      {
        level: 2,
        text: 'Convert nodes to string tokens: tokens = [str(x) for x in nodes]. Track children indices: left child of node i is 2*i+1, right is 2*i+2.',
        xpCost: 30
      }
    ]
  },
  {
    title: 'Two Sum: Target Pair',
    slug: 'two-sum-target-pair',
    challengeType: 'dsa',
    isDSA: true,
    difficulty: 'Easy',
    uiDifficultyLabel: '🟢 Beginner',
    category: 'Hash Tables & Sets',
    topics: ['Hash Tables & Sets'],
    timeLimit: 120,
    xpReward: 100,
    coinReward: 30,
    story: 'Optimize key-value lookups to find complementary values in O(N) amortized time.',
    description: 'Given an array of integers and a target sum, find two distinct numbers that add up to the target using a Hash Set or Hash Map. Return the two numbers in ascending order separated by a space, or "-1" if no such pair exists.',
    inputFormat: 'The first integer is the target sum, followed by space-separated array values.',
    outputFormat: 'Two space-separated integers in ascending order: "smaller larger", or "-1".',
    constraints: '2 <= array length <= 10^5, -10^9 <= target, array values <= 10^9',
    examples: [
      {
        input: '9 2 7 11 15',
        output: '2 7',
        explanation: 'Target is 9. In array [2, 7, 11, 15], 2 + 7 = 9. Output is "2 7".'
      },
      {
        input: '6 3 2 4',
        output: '2 4',
        explanation: 'Target is 6. In array [3, 2, 4], 2 + 4 = 6. Output is "2 4".'
      }
    ],
    testCases: [
      { input: '9 2 7 11 15', output: '2 7', isHidden: false },
      { input: '6 3 2 4', output: '2 4', isHidden: false },
      { input: '10 1 2 3', output: '-1', isHidden: false },
      { input: '8 4 4 1 5', output: '4 4', isHidden: true }
    ],
    starterCode: {
      python: `def solve(nums: list[int]) -> str:
    # nums[0] is the target, nums[1:] is the integer array
    # Return two numbers in ascending order "a b", or "-1"
    pass`,
      java: `class Solution {
    public String solve(int[] nums) {
        // Write your solution here:
        return "-1";
    }
}`,
      cpp: `string solve(vector<int> nums) {
    // Write your solution here:
    return "-1";
}`,
      c: `char* solve(int* nums, int n) {
    // Write your solution here:
    return "-1";
}`
    },
    hints: [
      {
        level: 1,
        text: 'Store visited elements in a hash set. For each x, check if (target - x) is in the set.',
        xpCost: 15
      },
      {
        level: 2,
        text: 'When found, return f"{min(x, target-x)} {max(x, target-x)}". If the loop finishes without finding a pair, return "-1".',
        xpCost: 30
      }
    ]
  },
  {
    title: 'Binary Search on Sorted Array',
    slug: 'binary-search-sorted-array',
    challengeType: 'dsa',
    isDSA: true,
    difficulty: 'Easy',
    uiDifficultyLabel: '🟢 Beginner',
    category: 'Binary Search',
    topics: ['Binary Search'],
    timeLimit: 120,
    xpReward: 100,
    coinReward: 30,
    story: 'Halve the search space logarithmically at each step to find target keys in O(log N) time.',
    description: 'Given an integer array nums sorted in ascending order and a target value, write an O(log n) binary search algorithm to return the 0-based index of target in the array. If target does not exist, return -1.',
    inputFormat: 'The first integer is the target value, followed by space-separated sorted array elements.',
    outputFormat: 'The 0-based index of target, or -1 if not found.',
    constraints: '1 <= array length <= 10^4, -10^4 < nums[i], target < 10^4. All elements are unique and sorted.',
    examples: [
      {
        input: '9 -1 0 3 5 9 12',
        output: '4',
        explanation: 'Target 9 exists at index 4 in [-1, 0, 3, 5, 9, 12].'
      },
      {
        input: '2 -1 0 3 5 9 12',
        output: '-1',
        explanation: 'Target 2 does not exist in the array, return -1.'
      }
    ],
    testCases: [
      { input: '9 -1 0 3 5 9 12', output: '4', isHidden: false },
      { input: '2 -1 0 3 5 9 12', output: '-1', isHidden: false },
      { input: '5 5', output: '0', isHidden: false },
      { input: '1 2 4 6 8 10', output: '-1', isHidden: true },
      { input: '12 -1 0 3 5 9 12', output: '5', isHidden: true }
    ],
    starterCode: {
      python: `def solve(nums: list[int]) -> int:
    # nums[0] is target, nums[1:] is the sorted array
    # Return 0-based index of target, or -1
    pass`,
      java: `class Solution {
    public int solve(int[] nums) {
        // Write your solution here:
        return -1;
    }
}`,
      cpp: `int solve(vector<int> nums) {
    // Write your solution here:
    return -1;
}`,
      c: `int solve(int* nums, int n) {
    // Write your solution here:
    return -1;
}`
    },
    hints: [
      {
        level: 1,
        text: 'Maintain pointers left = 0 and right = len(arr) - 1. Compute mid = (left + right) // 2.',
        xpCost: 15
      },
      {
        level: 2,
        text: 'If arr[mid] == target return mid. If arr[mid] < target, search right half (left = mid + 1). Else search left half (right = mid - 1).',
        xpCost: 30
      }
    ]
  },
  {
    title: 'Graph Breadth-First Search Traversal',
    slug: 'graph-bfs-traversal',
    challengeType: 'dsa',
    isDSA: true,
    difficulty: 'Medium',
    uiDifficultyLabel: '🔵 Intermediate',
    category: 'Graph BFS & DFS',
    topics: ['Graph BFS & DFS'],
    timeLimit: 180,
    xpReward: 150,
    coinReward: 45,
    story: 'Explore networked nodes tier-by-tier to identify shortest traversal pathways.',
    description: 'Given the number of vertices V and a list of undirected edges (as pairs of integers u v), perform a Breadth-First Search (BFS) starting from vertex 0 (visiting adjacent neighbors in ascending numerical order). Return the traversal order as space-separated node IDs.',
    inputFormat: 'First integer is V, second integer is E, followed by 2*E integers representing edge pairs.',
    outputFormat: 'Space-separated node IDs in order of BFS visitation.',
    constraints: '1 <= V <= 1000, 0 <= E <= 2000, 0 <= u, v < V',
    examples: [
      {
        input: '5 4 0 1 0 2 1 3 2 4',
        output: '0 1 2 3 4',
        explanation: 'From 0, visit 1 and 2. From 1, visit 3. From 2, visit 4.'
      },
      {
        input: '4 3 0 1 0 2 0 3',
        output: '0 1 2 3',
        explanation: 'From 0, neighbors 1, 2, 3 are visited in ascending order.'
      }
    ],
    testCases: [
      { input: '5 4 0 1 0 2 1 3 2 4', output: '0 1 2 3 4', isHidden: false },
      { input: '4 3 0 1 0 2 0 3', output: '0 1 2 3', isHidden: false },
      { input: '3 2 0 1 1 2', output: '0 1 2', isHidden: true },
      { input: '4 4 0 1 1 2 2 3 3 0', output: '0 1 3 2', isHidden: true }
    ],
    starterCode: {
      python: `from collections import deque, defaultdict

def solve(nums: list[int]) -> str:
    # nums[0] = V, nums[1] = E, followed by E pairs of (u, v)
    # Perform BFS starting at vertex 0. Return space-separated visited nodes.
    pass`,
      java: `class Solution {
    public String solve(int[] nums) {
        // Write your solution here:
        return "";
    }
}`,
      cpp: `string solve(vector<int> nums) {
    // Write your solution here:
    return "";
}`,
      c: `char* solve(int* nums, int n) {
    // Write your solution here:
    return "";
}`
    },
    hints: [
      {
        level: 1,
        text: 'Build an adjacency list from the edge pairs. Sort each neighbor list to ensure ascending visit order.',
        xpCost: 20
      },
      {
        level: 2,
        text: 'Use a FIFO queue and a visited set. Start with queue = deque([0]) and visited = {0}. While queue has elements, popleft and enqueue unvisited neighbors.',
        xpCost: 40
      }
    ]
  },
  {
    title: 'Climbing Stairs',
    slug: 'climbing-stairs',
    challengeType: 'dsa',
    isDSA: true,
    difficulty: 'Easy',
    uiDifficultyLabel: '🟢 Beginner',
    category: 'Dynamic Programming',
    topics: ['Dynamic Programming'],
    timeLimit: 120,
    xpReward: 100,
    coinReward: 30,
    story: 'Formulate overlapping subproblems and memoize transitions to reach optimal state solutions.',
    description: 'You are climbing a staircase. It takes n steps to reach the top. Each time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top? Solve using dynamic programming with O(n) time and O(1) space.',
    inputFormat: 'A single integer n.',
    outputFormat: 'An integer representing the number of distinct ways to climb to the top.',
    constraints: '1 <= n <= 45',
    examples: [
      {
        input: '2',
        output: '2',
        explanation: 'There are two ways: 1 step + 1 step, or 2 steps.'
      },
      {
        input: '3',
        output: '3',
        explanation: 'There are three ways: 1+1+1, 1+2, or 2+1.'
      }
    ],
    testCases: [
      { input: '2', output: '2', isHidden: false },
      { input: '3', output: '3', isHidden: false },
      { input: '4', output: '5', isHidden: false },
      { input: '5', output: '8', isHidden: true },
      { input: '6', output: '13', isHidden: true }
    ],
    starterCode: {
      python: `def solve(n: int) -> int:
    # Compute distinct ways to climb n stairs using DP
    # Return total ways as integer
    pass`,
      java: `class Solution {
    public int solve(int n) {
        // Write your solution here:
        return 0;
    }
}`,
      cpp: `int solve(int n) {
    // Write your solution here:
    return 0;
}`,
      c: `int solve(int n) {
    // Write your solution here:
    return 0;
}`
    },
    hints: [
      {
        level: 1,
        text: 'To reach step n, you must arrive from either step n-1 or step n-2. Thus dp[n] = dp[n-1] + dp[n-2].',
        xpCost: 15
      },
      {
        level: 2,
        text: 'Base cases: dp[1] = 1, dp[2] = 2. You only need two variables (a, b) to iterate from step 3 up to n in O(1) space.',
        xpCost: 30
      }
    ]
  },
  {
    title: 'Longest Increasing Subsequence',
    slug: 'longest-increasing-subsequence',
    challengeType: 'dsa',
    isDSA: true,
    difficulty: 'Hard',
    uiDifficultyLabel: '🟣 Advanced',
    category: 'Dynamic Programming',
    topics: ['Dynamic Programming', 'Hard Problem Mode'],
    timeLimit: 180,
    xpReward: 200,
    coinReward: 60,
    story: 'Harness advanced recurrence relations and patience sorting to extract maximum non-contiguous sequences.',
    description: 'Given an integer array nums, return the length of the longest strictly increasing subsequence. A subsequence is a sequence derived from an array by deleting some or no elements without changing the order of the remaining elements.',
    inputFormat: 'Space-separated integers representing the array nums.',
    outputFormat: 'An integer representing the length of the longest strictly increasing subsequence.',
    constraints: '1 <= nums.length <= 2500, -10^4 <= nums[i] <= 10^4',
    examples: [
      {
        input: '10 9 2 5 3 7 101 18',
        output: '4',
        explanation: 'The longest increasing subsequence is [2, 3, 7, 101], with length 4.'
      },
      {
        input: '0 1 0 3 2 3',
        output: '4',
        explanation: 'The longest increasing subsequence is [0, 1, 2, 3], with length 4.'
      },
      {
        input: '7 7 7 7 7',
        output: '1',
        explanation: 'Strictly increasing subsequence of equal elements has length 1.'
      }
    ],
    testCases: [
      { input: '10 9 2 5 3 7 101 18', output: '4', isHidden: false },
      { input: '0 1 0 3 2 3', output: '4', isHidden: false },
      { input: '7 7 7 7 7', output: '1', isHidden: false },
      { input: '1 3 6 7 9 4 10 5 6', output: '6', isHidden: true }
    ],
    starterCode: {
      python: `def solve(nums: list[int]) -> int:
    # Return the length of the longest strictly increasing subsequence in nums
    # Write your solution here:
    pass`,
      java: `class Solution {
    public int solve(int[] nums) {
        // Write your solution here:
        return 0;
    }
}`,
      cpp: `int solve(vector<int> nums) {
    // Write your solution here:
    return 0;
}`,
      c: `int solve(int* nums, int n) {
    // Write your solution here:
    return 0;
}`
    },
    hints: [
      {
        level: 1,
        text: 'DP approach: dp[i] represents length of LIS ending at index i. For each j < i with nums[j] < nums[i], dp[i] = max(dp[i], dp[j] + 1).',
        xpCost: 25
      },
      {
        level: 2,
        text: 'O(N log N) approach: Maintain a tails array where tails[i] is the smallest tail of all increasing subsequences of length i+1. Use bisect_left to find the replacement position.',
        xpCost: 50
      }
    ]
  }
];

module.exports = { dsaChallenges };
