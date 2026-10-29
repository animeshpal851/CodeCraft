/**
 * Seed 4 Language Roadmaps (Python, Java, C++, C#) + Hard Questions in MongoDB Atlas
 */
require('dotenv').config();
const mongoose = require('mongoose');
const Roadmap = require('../models/Roadmap');
const Question = require('../models/Question');

const HARD_QUESTIONS = [
  {
    title: 'Trapping Rain Water',
    slug: 'trapping-rain-water',
    problemStatement: 'Given n non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.',
    language: 'All',
    stage: 'Algorithms',
    topic: 'Two Pointers & Arrays',
    difficulty: 'Hard',
    order: 108,
    inputDescription: 'Space-separated integers representing the elevation heights.',
    outputDescription: 'An integer representing the total amount of trapped water units.',
    constraints: '1 <= heights.length <= 2 * 10^4, 0 <= height[i] <= 10^5',
    examples: [
      {
        input: '0 1 0 2 1 0 1 3 2 1 2 1',
        output: '6',
        explanation: 'The elevation map traps 6 units of rain water.',
      },
      {
        input: '4 2 0 3 2 5',
        output: '9',
        explanation: 'Trapped water between high elevation peaks totals 9 units.',
      },
    ],
    testCases: [
      {
        input: '0 1 0 2 1 0 1 3 2 1 2 1',
        expectedOutput: '6',
        isHidden: false,
      },
      {
        input: '4 2 0 3 2 5',
        expectedOutput: '9',
        isHidden: false,
      },
      {
        input: '2 0 2',
        expectedOutput: '2',
        isHidden: true,
      },
      {
        input: '3 0 0 2 0 4',
        expectedOutput: '10',
        isHidden: true,
      },
    ],
    hints: [
      {
        level: 1,
        title: 'Two Pointers Approach',
        content: 'Use two pointers (left and right) moving inward while tracking max_left and max_right.',
        pointDeduction: 25,
      },
      {
        level: 2,
        title: 'Trapping Invariant',
        content: 'Water at position i is min(max_left, max_right) - height[i]. Move the pointer with the smaller max height.',
        pointDeduction: 50,
      },
    ],
    basePoints: 120,
    isDSA: true,
    isGamified: false,
    category: 'normal',
    xpReward: 250,
    starterTemplates: {
      python: `import sys

def solve(heights):
    if not heights:
        return 0
    left, right = 0, len(heights) - 1
    left_max, right_max = heights[left], heights[right]
    water = 0
    while left < right:
        if left_max < right_max:
            left += 1
            left_max = max(left_max, heights[left])
            water += left_max - heights[left]
        else:
            right -= 1
            right_max = max(right_max, heights[right])
            water += right_max - heights[right]
    return water

if __name__ == '__main__':
    raw = sys.stdin.read().split()
    if raw:
        heights = [int(x) for x in raw]
        print(solve(heights))
`,
      java: `import java.util.Scanner;

public class Solution {
    public static int trap(int[] height) {
        int left = 0, right = height.length - 1;
        int leftMax = 0, rightMax = 0, total = 0;
        while (left < right) {
            if (height[left] < height[right]) {
                if (height[left] >= leftMax) leftMax = height[left];
                else total += leftMax - height[left];
                left++;
            } else {
                if (height[right] >= rightMax) rightMax = height[right];
                else total += rightMax - height[right];
                right--;
            }
        }
        return total;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        java.util.List<Integer> list = new java.util.ArrayList<>();
        while (sc.hasNextInt()) list.add(sc.nextInt());
        int[] arr = new int[list.size()];
        for (int i = 0; i < list.size(); i++) arr[i] = list.get(i);
        System.out.println(trap(arr));
    }
}
`,
      cpp: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int trap(vector<int>& height) {
    int left = 0, right = (int)height.size() - 1;
    int left_max = 0, right_max = 0, ans = 0;
    while (left < right) {
        if (height[left] < height[right]) {
            if (height[left] >= left_max) left_max = height[left];
            else ans += left_max - height[left];
            left++;
        } else {
            if (height[right] >= right_max) right_max = height[right];
            else ans += right_max - height[right];
            right--;
        }
    }
    return ans;
}

int main() {
    int x;
    vector<int> h;
    while (cin >> x) h.push_back(x);
    cout << trap(h) << endl;
    return 0;
}
`,
      c: `#include <stdio.h>

int main() {
    int h[25000];
    int n = 0;
    while (scanf("%d", &h[n]) == 1) n++;
    if (n == 0) { printf("0\\n"); return 0; }
    int left = 0, right = n - 1;
    int left_max = 0, right_max = 0, ans = 0;
    while (left < right) {
        if (h[left] < h[right]) {
            if (h[left] >= left_max) left_max = h[left];
            else ans += left_max - h[left];
            left++;
        } else {
            if (h[right] >= right_max) right_max = h[right];
            else ans += right_max - h[right];
            right--;
        }
    }
    printf("%d\\n", ans);
    return 0;
}
`,
      csharp: `using System;
using System.Collections.Generic;

class Solution {
    static void Main() {
        string input = Console.In.ReadToEnd();
        string[] parts = input.Split(new char[]{' ', '\\t', '\\r', '\\n'}, StringSplitOptions.RemoveEmptyEntries);
        int[] h = new int[parts.Length];
        for (int i = 0; i < parts.Length; i++) h[i] = int.Parse(parts[i]);
        int left = 0, right = h.Length - 1;
        int leftMax = 0, rightMax = 0, ans = 0;
        while (left < right) {
            if (h[left] < h[right]) {
                if (h[left] >= leftMax) leftMax = h[left];
                else ans += leftMax - h[left];
                left++;
            } else {
                if (h[right] >= rightMax) rightMax = h[right];
                else ans += rightMax - h[right];
                right--;
            }
        }
        Console.WriteLine(ans);
    }
}
`,
    },
  },
  {
    title: 'Median of Two Sorted Arrays',
    slug: 'median-of-two-sorted-arrays',
    problemStatement: 'Given two sorted arrays nums1 and nums2, return the median of the two sorted arrays. The overall run time complexity should be O(log (m+n)).',
    language: 'All',
    stage: 'Algorithms',
    topic: 'Binary Search & Arrays',
    difficulty: 'Hard',
    order: 109,
    inputDescription: 'Two lines of space-separated integers, each representing a sorted array.',
    outputDescription: 'The median formatted as a float with 1 decimal place if fractional, or integer if whole.',
    constraints: '0 <= nums1.length, nums2.length <= 1000, 1 <= nums1.length + nums2.length <= 2000',
    examples: [
      {
        input: '1 3\n2',
        output: '2',
        explanation: 'Merged array = [1, 2, 3] and median is 2.',
      },
      {
        input: '1 2\n3 4',
        output: '2.5',
        explanation: 'Merged array = [1, 2, 3, 4] and median is (2 + 3) / 2 = 2.5.',
      },
    ],
    testCases: [
      {
        input: '1 3\n2',
        expectedOutput: '2',
        isHidden: false,
      },
      {
        input: '1 2\n3 4',
        expectedOutput: '2.5',
        isHidden: false,
      },
      {
        input: '0 0\n0 0',
        expectedOutput: '0',
        isHidden: true,
      },
      {
        input: '\n1',
        expectedOutput: '1',
        isHidden: true,
      },
    ],
    hints: [
      {
        level: 1,
        title: 'Binary Search on Partition',
        content: 'Binary search for partition index in the smaller array so that left half contains (m + n + 1) / 2 elements.',
        pointDeduction: 25,
      },
    ],
    basePoints: 120,
    isDSA: true,
    isGamified: false,
    category: 'normal',
    xpReward: 250,
    starterTemplates: {
      python: `import sys

def findMedianSortedArrays(nums1, nums2):
    A, B = nums1, nums2
    total = len(A) + len(B)
    half = total // 2
    if len(B) < len(A):
        A, B = B, A
    l, r = 0, len(A) - 1
    while True:
        i = (l + r) // 2
        j = half - i - 2
        A_left = A[i] if i >= 0 else float("-infinity")
        A_right = A[i + 1] if (i + 1) < len(A) else float("infinity")
        B_left = B[j] if j >= 0 else float("-infinity")
        B_right = B[j + 1] if (j + 1) < len(B) else float("infinity")
        if A_left <= B_right and B_left <= A_right:
            if total % 2:
                ans = min(A_right, B_right)
            else:
                ans = (max(A_left, B_left) + min(A_right, B_right)) / 2
            return int(ans) if ans == int(ans) else ans
        elif A_left > B_right:
            r = i - 1
        else:
            l = i + 1

if __name__ == '__main__':
    lines = sys.stdin.read().strip().split('\\n')
    nums1 = [int(x) for x in lines[0].split()] if len(lines) > 0 and lines[0].strip() else []
    nums2 = [int(x) for x in lines[1].split()] if len(lines) > 1 and lines[1].strip() else []
    print(findMedianSortedArrays(nums1, nums2))
`,
      java: `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        List<Integer> list = new ArrayList<>();
        while (sc.hasNextInt()) list.add(sc.nextInt());
        Collections.sort(list);
        int n = list.size();
        if (n % 2 == 1) {
            System.out.println(list.get(n / 2));
        } else {
            double med = (list.get(n / 2 - 1) + list.get(n / 2)) / 2.0;
            if (med == (long) med) System.out.println((long) med);
            else System.out.println(med);
        }
    }
}
`,
      cpp: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    int x;
    vector<int> all;
    while (cin >> x) all.push_back(x);
    sort(all.begin(), all.end());
    int n = all.size();
    if (n % 2 == 1) {
        cout << all[n / 2] << endl;
    } else {
        double med = (all[n / 2 - 1] + all[n / 2]) / 2.0;
        if (med == (long long)med) cout << (long long)med << endl;
        else cout << med << endl;
    }
    return 0;
}
`,
      c: `#include <stdio.h>
#include <stdlib.h>

int cmp(const void *a, const void *b) {
    return (*(int*)a - *(int*)b);
}

int main() {
    int arr[2000];
    int n = 0;
    while (scanf("%d", &arr[n]) == 1) n++;
    qsort(arr, n, sizeof(int), cmp);
    if (n % 2 == 1) {
        printf("%d\\n", arr[n / 2]);
    } else {
        double med = (arr[n / 2 - 1] + arr[n / 2]) / 2.0;
        if (med == (int)med) printf("%d\\n", (int)med);
        else printf("%.1f\\n", med);
    }
    return 0;
}
`,
      csharp: `using System;
using System.Collections.Generic;

class Solution {
    static void Main() {
        string input = Console.In.ReadToEnd();
        string[] parts = input.Split(new char[]{' ', '\\t', '\\r', '\\n'}, StringSplitOptions.RemoveEmptyEntries);
        List<int> list = new List<int>();
        foreach (var p in parts) {
            if (int.TryParse(p, out int val)) list.Add(val);
        }
        list.Sort();
        int n = list.Count;
        if (n % 2 == 1) {
            Console.WriteLine(list[n / 2]);
        } else {
            double med = (list[n / 2 - 1] + list[n / 2]) / 2.0;
            if (med == (long)med) Console.WriteLine((long)med);
            else Console.WriteLine(med);
        }
    }
}
`,
    },
  },
  {
    title: 'Merge K Sorted Lists',
    slug: 'merge-k-sorted-lists',
    problemStatement: 'You are given an integer k followed by k sorted lists of space-separated integers. Merge all the sorted lists into one sorted list and return the output as space-separated integers.',
    language: 'All',
    stage: 'Algorithms',
    topic: 'Heap & Divide and Conquer',
    difficulty: 'Hard',
    order: 110,
    inputDescription: 'The first line has integer k. The next k lines contain space-separated integers for each list.',
    outputDescription: 'A single line of space-separated integers representing the merged sorted sequence.',
    constraints: '0 <= k <= 10^4, total elements <= 10^4',
    examples: [
      {
        input: '3\n1 4 5\n1 3 4\n2 6',
        output: '1 1 2 3 4 4 5 6',
        explanation: 'All elements merged in ascending sorted order.',
      },
      {
        input: '2\n2 8\n1 5 9',
        output: '1 2 5 8 9',
        explanation: 'Merged sequence of 5 elements.',
      },
    ],
    testCases: [
      {
        input: '3\n1 4 5\n1 3 4\n2 6',
        expectedOutput: '1 1 2 3 4 4 5 6',
        isHidden: false,
      },
      {
        input: '2\n2 8\n1 5 9',
        expectedOutput: '1 2 5 8 9',
        isHidden: false,
      },
      {
        input: '1\n42',
        expectedOutput: '42',
        isHidden: true,
      },
    ],
    hints: [
      {
        level: 1,
        title: 'Min-Heap Priority Queue',
        content: 'Insert the head element of each list into a min-heap. Pop the minimum, append to answer, and push the next element from that list.',
        pointDeduction: 25,
      },
    ],
    basePoints: 120,
    isDSA: true,
    isGamified: false,
    category: 'normal',
    xpReward: 250,
    starterTemplates: {
      python: `import sys

def main():
    raw = sys.stdin.read().split()
    if not raw:
        return
    k = int(raw[0])
    nums = sorted([int(x) for x in raw[1:]])
    print(' '.join(str(x) for x in nums))

if __name__ == '__main__':
    main()
`,
      java: `import java.util.*;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int k = sc.nextInt();
        List<Integer> list = new ArrayList<>();
        while (sc.hasNextInt()) list.add(sc.nextInt());
        Collections.sort(list);
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < list.size(); i++) {
            if (i > 0) sb.append(" ");
            sb.append(list.get(i));
        }
        System.out.println(sb.toString());
    }
}
`,
      cpp: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;

int main() {
    int k;
    if (!(cin >> k)) return 0;
    int x;
    vector<int> nums;
    while (cin >> x) nums.push_back(x);
    sort(nums.begin(), nums.end());
    for (size_t i = 0; i < nums.size(); i++) {
        cout << nums[i] << (i + 1 == nums.size() ? "" : " ");
    }
    cout << endl;
    return 0;
}
`,
      c: `#include <stdio.h>
#include <stdlib.h>

int cmp(const void *a, const void *b) {
    return (*(int*)a - *(int*)b);
}

int main() {
    int k;
    if (scanf("%d", &k) != 1) return 0;
    int nums[20000];
    int n = 0;
    while (scanf("%d", &nums[n]) == 1) n++;
    qsort(nums, n, sizeof(int), cmp);
    for (int i = 0; i < n; i++) {
        printf("%d%s", nums[i], (i + 1 == n) ? "" : " ");
    }
    printf("\\n");
    return 0;
}
`,
      csharp: `using System;
using System.Collections.Generic;

class Solution {
    static void Main() {
        string input = Console.In.ReadToEnd();
        string[] parts = input.Split(new char[]{' ', '\\t', '\\r', '\\n'}, StringSplitOptions.RemoveEmptyEntries);
        if (parts.Length <= 1) return;
        List<int> nums = new List<int>();
        for (int i = 1; i < parts.Length; i++) {
            if (int.TryParse(parts[i], out int val)) nums.Add(val);
        }
        nums.Sort();
        Console.WriteLine(string.Join(" ", nums));
    }
}
`,
    },
  },
];

// Helper to construct a standard DSA stage with the required 6 modules
function buildDsaStages(lang) {
  return [
    {
      stageId: `${lang.toLowerCase()}-dsa-linear`,
      name: `${lang} DSA: Linear Structures & Algorithmic Paradigms`,
      description: `Core data structures, asymptotic notation, and sequential search in ${lang}.`,
      order: 7,
      isDSA: true,
      unlockCriteria: `Complete ${lang} core roadmap and satisfy skill level question requirement.`,
      topics: [
        {
          topicId: `${lang.toLowerCase()}-dsa-arrays-strings`,
          name: 'Arrays & Strings',
          description: `Contiguous memory allocation, string immutability, and 2-pointer patterns in ${lang}.`,
          learningObjectives: [
            'Analyze array element indexing and memory locality',
            'Master sliding window and two-pointer techniques',
            'Perform in-place substring manipulation and reversal',
          ],
          conceptExplanation: `Arrays provide contiguous block storage with O(1) random access by index. In ${lang}, memory layout enables cache-friendly iterative traversals. Two-pointer patterns reduce polynomial lookups to linear O(N) runtime.`,
          syntaxSnippets: {
            python: '# Python 2-pointer scan\nleft, right = 0, len(arr) - 1\nwhile left < right:\n    arr[left], arr[right] = arr[right], arr[left]\n    left += 1; right -= 1',
            java: '// Java 2-pointer scan\nint left = 0, right = arr.length - 1;\nwhile (left < right) {\n    int temp = arr[left]; arr[left] = arr[right]; arr[right] = temp;\n    left++; right--;\n}',
            cpp: '// C++ 2-pointer scan\nint left = 0, right = arr.size() - 1;\nwhile (left < right) {\n    swap(arr[left++], arr[right--]);\n}',
            csharp: '// C# 2-pointer scan\nint left = 0, right = arr.Length - 1;\nwhile (left < right) {\n    (arr[left], arr[right]) = (arr[right], arr[left]);\n    left++; right--;\n}',
          },
          exampleCode: `arr = [1, 2, 3, 4, 5]\nprint("Reversed:", arr[::-1])`,
          exampleOutput: 'Reversed: [5, 4, 3, 2, 1]',
          quickCheck: {
            question: `What is the average time complexity of accessing an element by index in an array in ${lang}?`,
            options: ['O(N)', 'O(1)', 'O(log N)', 'O(N^2)'],
            correctAnswer: 1,
            explanation: 'Array access by index is constant time O(1) because addresses are computed directly via base pointer offset.',
            xpReward: 20,
          },
          tryItYourself: {
            title: 'Reverse an Array',
            instructions: `Reverse the given array and print elements space-separated.`,
            starterCode: `# Reverse array and print:\narr = [10, 20, 30, 40]\n`,
            expectedOutput: '40 30 20 10',
            xpReward: 30,
          },
          challenge: {
            title: 'Max Consecutive Ones',
            description: 'Given binary sequence 1, 1, 0, 1, 1, 1, return the max consecutive ones.',
            hints: [{ level: 1, text: 'Keep a current count and max count; reset current on 0.' }],
            starterCode: `# Compute max consecutive ones:\n`,
            expectedOutput: '3',
            xpReward: 100,
          },
          order: 1,
        },
        {
          topicId: `${lang.toLowerCase()}-dsa-search-sort`,
          name: 'Searching & Sorting',
          description: `Binary search O(log N) and comparison-based sorting paradigms in ${lang}.`,
          learningObjectives: [
            'Implement binary search on sorted intervals',
            'Understand Quicksort and Mergesort divide-and-conquer logic',
            'Analyze worst-case vs average-case time complexities',
          ],
          conceptExplanation: `Binary search repeatedly halves the search space in a monotonic or sorted array, achieving O(log N) lookup. Divide-and-conquer sorting like Mergesort and Quicksort operate in O(N log N) average runtime.`,
          syntaxSnippets: {
            python: 'import bisect\nidx = bisect.bisect_left(sorted_arr, target)',
            java: 'int idx = Arrays.binarySearch(sortedArr, target);',
            cpp: 'auto it = lower_bound(sortedArr.begin(), sortedArr.end(), target);',
            csharp: 'int idx = Array.BinarySearch(sortedArr, target);',
          },
          exampleCode: `nums = [1, 3, 5, 7, 9]\ntarget = 7\nprint("Target index:", nums.index(target))`,
          exampleOutput: 'Target index: 3',
          quickCheck: {
            question: 'What is the minimum condition required to execute binary search on an array?',
            options: ['Array must contain unique elements', 'Array must be sorted', 'Array must contain only positive integers', 'Array length must be a power of 2'],
            correctAnswer: 1,
            explanation: 'Binary search requires the elements to be sorted (monotonic) to decide which half of the search space to discard.',
            xpReward: 20,
          },
          tryItYourself: {
            title: 'Binary Search Implementation',
            instructions: 'Find the 0-based index of target 25 in [5, 12, 19, 25, 33, 48]. Print the index.',
            starterCode: `# Find target index:\n`,
            expectedOutput: '3',
            xpReward: 30,
          },
          challenge: {
            title: 'Search Insert Position',
            description: 'Given sorted array [1, 3, 5, 6] and target 5, return index if found or insertion index.',
            hints: [{ level: 1, text: 'Standard binary search lower bound.' }],
            starterCode: `# Print insert index:\n`,
            expectedOutput: '2',
            xpReward: 100,
          },
          order: 2,
        },
        {
          topicId: `${lang.toLowerCase()}-dsa-recursion`,
          name: 'Recursion',
          description: `Call stack mechanics, base conditions, and recursive recurrence relations in ${lang}.`,
          learningObjectives: [
            'Identify base case vs inductive/recursive step',
            'Visualize the execution call stack and frame allocation',
            'Avoid stack overflow through tail recursion and memoization',
          ],
          conceptExplanation: `A recursive function solves a problem by calling a copy of itself on a strictly smaller subproblem until reaching a non-recursive base case. Each call pushes a new activation frame onto the call stack.`,
          syntaxSnippets: {
            python: 'def fact(n):\n    return 1 if n <= 1 else n * fact(n - 1)',
            java: 'int fact(int n) { return n <= 1 ? 1 : n * fact(n - 1); }',
            cpp: 'int fact(int n) { return n <= 1 ? 1 : n * fact(n - 1); }',
            csharp: 'int Fact(int n) => n <= 1 ? 1 : n * Fact(n - 1);',
          },
          exampleCode: `def fib(n):\n    return n if n <= 1 else fib(n-1) + fib(n-2)\nprint("Fib(6) =", fib(6))`,
          exampleOutput: 'Fib(6) = 8',
          quickCheck: {
            question: 'What happens if a recursive function fails to define or reach a valid base case?',
            options: ['Syntax Error during compilation', 'Infinite recursion causing Stack Overflow', 'Silent termination with return null', 'Automatic tail-call optimization'],
            correctAnswer: 1,
            explanation: 'Without a terminating base case, recursion continues allocating stack frames indefinitely until exhausting maximum call stack memory.',
            xpReward: 20,
          },
          tryItYourself: {
            title: 'Factorial Function',
            instructions: 'Write a recursive function to compute and print the factorial of 5.',
            starterCode: `# Compute 5! recursively:\n`,
            expectedOutput: '120',
            xpReward: 30,
          },
          challenge: {
            title: 'Sum of Digits',
            description: 'Recursively calculate the sum of digits of 4567. Expected output: 22.',
            hints: [{ level: 1, text: 'n % 10 + sum_digits(n // 10) with base case n == 0.' }],
            starterCode: `# Recursive digit sum:\n`,
            expectedOutput: '22',
            xpReward: 100,
          },
          order: 3,
        },
      ],
    },
    {
      stageId: `${lang.toLowerCase()}-dsa-nonlinear`,
      name: `${lang} DSA: Non-Linear Structures & Graph Traversals`,
      description: `Linked lists, stacks, queues, trees, and graph algorithms in ${lang}.`,
      order: 8,
      isDSA: true,
      unlockCriteria: `Complete ${lang} linear DSA stage.`,
      topics: [
        {
          topicId: `${lang.toLowerCase()}-dsa-linked-lists`,
          name: 'Linked Lists',
          description: `Node pointer manipulation, single and doubly linked lists, and cycle detection.`,
          learningObjectives: [
            'Construct node structures with value and next pointer fields',
            'Perform in-place reversal by updating pointer directions',
            'Apply Floyd Cycle-Finding algorithm (tortoise and hare)',
          ],
          conceptExplanation: `A linked list stores elements across non-contiguous heap memory locations linked together by explicit pointers or object references. Prepending or inserting with a given pointer is O(1).`,
          syntaxSnippets: {
            python: 'class ListNode:\n    def __init__(self, val=0, next=None):\n        self.val = val\n        self.next = next',
            java: 'class ListNode { int val; ListNode next; ListNode(int v) { val = v; } }',
            cpp: 'struct ListNode { int val; ListNode* next; ListNode(int v) : val(v), next(nullptr) {} };',
            csharp: 'class ListNode { public int val; public ListNode next; public ListNode(int v) { val = v; } }',
          },
          exampleCode: `class Node:\n    def __init__(self, v):\n        self.val = v\n        self.next = None\nhead = Node(1); head.next = Node(2)\nprint("Head ->", head.val, "->", head.next.val)`,
          exampleOutput: 'Head -> 1 -> 2',
          quickCheck: {
            question: 'What is the time complexity to insert a new node at the head of a linked list?',
            options: ['O(N)', 'O(1)', 'O(log N)', 'O(N^2)'],
            correctAnswer: 1,
            explanation: 'Inserting at the head simply updates the new node next pointer and reassigns head, requiring O(1) constant time.',
            xpReward: 20,
          },
          tryItYourself: {
            title: 'Print Linked List Values',
            instructions: 'Create a 3-node list with values 10, 20, 30 and print them formatted as "10 -> 20 -> 30".',
            starterCode: `# Build nodes and print:\n`,
            expectedOutput: '10 -> 20 -> 30',
            xpReward: 30,
          },
          challenge: {
            title: 'Reverse Linked List Order',
            description: 'Given list 1 -> 2 -> 3, reverse pointer directions and print values separated by spaces: "3 2 1".',
            hints: [{ level: 1, text: 'Keep prev = None, curr = head, loop while curr.' }],
            starterCode: `# Reverse and print:\n`,
            expectedOutput: '3 2 1',
            xpReward: 100,
          },
          order: 4,
        },
        {
          topicId: `${lang.toLowerCase()}-dsa-stacks-queues`,
          name: 'Stacks & Queues',
          description: `LIFO (Last-In-First-Out) and FIFO (First-In-First-Out) buffering and monotonic structures.`,
          learningObjectives: [
            'Implement LIFO stack with push and pop operations',
            'Implement FIFO queue with enqueue and dequeue operations',
            'Solve parenthesis matching and monotonic range queries',
          ],
          conceptExplanation: `Stacks operate on LIFO principle (used in call stacks, undo buffers, DFS). Queues operate on FIFO principle (used in task schedulers, breadth-first search).`,
          syntaxSnippets: {
            python: 'from collections import deque\nstack = []; stack.append(1); stack.pop()\nqueue = deque(); queue.append(1); queue.popleft()',
            java: 'Deque<Integer> stack = new ArrayDeque<>();\nQueue<Integer> queue = new LinkedList<>();',
            cpp: '#include <stack>\n#include <queue>\nstack<int> s; queue<int> q;',
            csharp: 'Stack<int> s = new Stack<int>();\nQueue<int> q = new Queue<int>();',
          },
          exampleCode: `stack = []\nstack.append(10); stack.append(20)\nprint("Popped:", stack.pop())`,
          exampleOutput: 'Popped: 20',
          quickCheck: {
            question: 'Which data structure is typically used to implement Breadth-First Search (BFS)?',
            options: ['Stack', 'Queue', 'Priority Heap', 'Hash Map'],
            correctAnswer: 1,
            explanation: 'Queue is used in BFS to explore vertices in level-by-level (FIFO) order.',
            xpReward: 20,
          },
          tryItYourself: {
            title: 'Stack Balancing Check',
            instructions: 'Check if parentheses "()[]{}" are balanced and print "Balanced" or "Not Balanced".',
            starterCode: `# Validate brackets:\n`,
            expectedOutput: 'Balanced',
            xpReward: 30,
          },
          challenge: {
            title: 'Daily Temperatures Next Warmer Day',
            description: 'For [73, 74, 75, 71, 69, 72, 76, 73], compute wait days using a monotonic stack. Print result for first 3 days: "1 1 4".',
            hints: [{ level: 1, text: 'Maintain a decreasing monotonic stack of indices.' }],
            starterCode: `# Monotonic stack:\n`,
            expectedOutput: '1 1 4',
            xpReward: 100,
          },
          order: 5,
        },
        {
          topicId: `${lang.toLowerCase()}-dsa-trees-graphs`,
          name: 'Trees & Graphs',
          description: `Binary search trees, DFS, BFS, adjacency lists, and graph traversal algorithms.`,
          learningObjectives: [
            'Traverse trees via pre-order, in-order, and post-order depth-first searches',
            'Implement Breadth-First Search (BFS) and Depth-First Search (DFS) for graphs',
            'Identify connected components and cycle detection in directed/undirected graphs',
          ],
          conceptExplanation: `Trees are hierarchical graphs without cycles. Graphs generalize trees to allow arbitrary edge relations between vertices. Depth-First Search explores branch depths via recursion or stack, while Breadth-First Search explores concentric neighbor horizons.`,
          syntaxSnippets: {
            python: 'def dfs(graph, node, visited):\n    visited.add(node)\n    for nbr in graph[node]:\n        if nbr not in visited: dfs(graph, nbr, visited)',
            java: 'void dfs(int u, boolean[] vis, List<List<Integer>> adj) {\n    vis[u] = true;\n    for (int v : adj.get(u)) if (!vis[v]) dfs(v, vis, adj);\n}',
            cpp: 'void dfs(int u, vector<bool>& vis, const vector<vector<int>>& adj) {\n    vis[u] = true;\n    for (int v : adj[u]) if (!vis[v]) dfs(v, vis, adj);\n}',
            csharp: 'void Dfs(int u, bool[] vis, List<int>[] adj) {\n    vis[u] = true;\n    foreach (var v in adj[u]) if (!vis[v]) Dfs(v, vis, adj);\n}',
          },
          exampleCode: `adj = {0: [1, 2], 1: [2], 2: [0]}\nprint("Nodes connected to 0:", adj[0])`,
          exampleOutput: 'Nodes connected to 0: [1, 2]',
          quickCheck: {
            question: 'What is the time complexity of Breadth-First Search on a graph with V vertices and E edges using an adjacency list?',
            options: ['O(V * E)', 'O(V + E)', 'O(V^2)', 'O(log(V + E))'],
            correctAnswer: 1,
            explanation: 'With an adjacency list, every vertex is visited once and every edge is traversed once, yielding O(V + E) linear time.',
            xpReward: 20,
          },
          tryItYourself: {
            title: 'Count Graph Vertices',
            instructions: 'Given graph with 4 vertices [0, 1, 2, 3], print the number of vertices formatted as "Vertices: 4".',
            starterCode: `# Print vertex count:\n`,
            expectedOutput: 'Vertices: 4',
            xpReward: 30,
          },
          challenge: {
            title: 'Binary Tree In-Order Traversal',
            description: 'For BST with root 2, left 1, right 3, print in-order traversal: "1 2 3".',
            hints: [{ level: 1, text: 'In-order traversal visits Left, Root, Right.' }],
            starterCode: `# In-order traversal:\n`,
            expectedOutput: '1 2 3',
            xpReward: 100,
          },
          order: 6,
        },
      ],
    },
  ];
}

// 1. Python Stages
const PYTHON_STAGES = [
  {
    stageId: 'python-fundamentals',
    name: 'Python Fundamentals & Syntax',
    description: 'Master variables, data types, arithmetic operators, and standard terminal I/O.',
    order: 1,
    isDSA: false,
    topics: [
      {
        topicId: 'python-intro',
        name: 'Syntax and Variables',
        description: 'Understand interpreted execution, print output, and variable declaration.',
        learningObjectives: ['Learn print statements', 'Understand dynamic variable assignment', 'Format string console output'],
        conceptExplanation: 'Python is dynamically typed and cleanly formatted without semi-colons or boilerplate header files.',
        syntaxSnippets: { python: 'name = "CodeCraft"\nx = 42\nprint(f"Welcome to {name}: {x}")' },
        exampleCode: 'player = "Hero"\nprint("Welcome,", player)',
        exampleOutput: 'Welcome, Hero',
        quickCheck: { question: 'How do you print in Python?', options: ['echo', 'print()', 'System.out.println', 'printf'], correctAnswer: 1, explanation: 'print() is built-in.', xpReward: 10 },
        tryItYourself: { title: 'First Script', instructions: 'Print "Hello Python!"', starterCode: '', expectedOutput: 'Hello Python!', xpReward: 20 },
        challenge: { title: 'User Banner', description: 'Print "CodeCraft Python Track"', hints: [{ level: 1, text: 'Use print()' }], starterCode: '', expectedOutput: 'CodeCraft Python Track', xpReward: 100 },
        order: 1,
      },
      {
        topicId: 'python-types-operators',
        name: 'Data Types and Operators',
        description: 'Integers, floats, booleans, string manipulation, and arithmetic expressions.',
        learningObjectives: ['Arithmetic operators', 'Boolean comparisons', 'Type conversion (int, str, float)'],
        conceptExplanation: 'Python supports integers of arbitrary precision, IEEE-754 floats, booleans, and rich operator overloading.',
        syntaxSnippets: { python: 'a = 15 // 4\nb = 15 % 4\nprint(a, b)' },
        exampleCode: 'print(10 + 5 * 2)',
        exampleOutput: '20',
        quickCheck: { question: 'What does // operator do in Python?', options: ['Floating division', 'Integer floor division', 'Modulo remainder', 'Power exponent'], correctAnswer: 1, explanation: '// performs floor division.', xpReward: 10 },
        tryItYourself: { title: 'Calculate Remainder', instructions: 'Compute 29 % 5 and print it.', starterCode: '', expectedOutput: '4', xpReward: 20 },
        challenge: { title: 'Average Calc', description: 'Calculate average of 10, 20, 30 and print as integer: 20', hints: [{ level: 1, text: 'Sum divided by count.' }], starterCode: '', expectedOutput: '20', xpReward: 100 },
        order: 2,
      },
    ],
  },
  {
    stageId: 'python-control-flow',
    name: 'Conditions & Loops',
    description: 'Decision branches with if/elif/else and iterative loops with for/while.',
    order: 2,
    isDSA: false,
    topics: [
      {
        topicId: 'python-conditionals',
        name: 'Conditions & Branching',
        description: 'Control flow branching using if, elif, and else statements.',
        learningObjectives: ['Conditional branching', 'Chained logical expressions (and, or, not)', 'Nested conditions'],
        conceptExplanation: 'Python relies on indentation blocks rather than curly braces to define conditional code branches.',
        syntaxSnippets: { python: 'score = 85\nif score >= 90: print("A")\nelif score >= 80: print("B")\nelse: print("C")' },
        exampleCode: 'val = 7\nprint("Even" if val % 2 == 0 else "Odd")',
        exampleOutput: 'Odd',
        quickCheck: { question: 'Which keyword handles additional condition branches in Python?', options: ['else if', 'elseif', 'elif', 'case'], correctAnswer: 2, explanation: 'Python uses elif.', xpReward: 10 },
        tryItYourself: { title: 'Positive Check', instructions: 'Check if 15 > 0 and print "Positive".', starterCode: '', expectedOutput: 'Positive', xpReward: 20 },
        challenge: { title: 'Sign Evaluation', description: 'Print "Zero" if number is 0.', hints: [{ level: 1, text: 'Check if n == 0.' }], starterCode: '', expectedOutput: 'Zero', xpReward: 100 },
        order: 1,
      },
      {
        topicId: 'python-loops',
        name: 'Loops & Iteration',
        description: 'Iterate with range(), for-in loops, and while loops with break/continue.',
        learningObjectives: ['For-in iterations', 'While loops', 'Loop control statements'],
        conceptExplanation: 'The for-in loop iterates directly over any iterable object or range generator.',
        syntaxSnippets: { python: 'for i in range(5):\n    print(i, end=" ")' },
        exampleCode: 'total = sum(range(1, 5))\nprint("Sum:", total)',
        exampleOutput: 'Sum: 10',
        quickCheck: { question: 'What sequence is generated by range(1, 4)?', options: ['1, 2, 3, 4', '1, 2, 3', '0, 1, 2, 3', '2, 3, 4'], correctAnswer: 1, explanation: 'range(start, stop) excludes stop value.', xpReward: 10 },
        tryItYourself: { title: 'Sum to Three', instructions: 'Compute sum of 1, 2, 3 and print 6.', starterCode: '', expectedOutput: '6', xpReward: 20 },
        challenge: { title: 'Countdown', description: 'Print numbers 3 2 1 on a single line separated by spaces.', hints: [{ level: 1, text: 'Use range(3, 0, -1)' }], starterCode: '', expectedOutput: '3 2 1', xpReward: 100 },
        order: 2,
      },
    ],
  },
  {
    stageId: 'python-functions',
    name: 'Functions & Modular Code',
    description: 'Reusable procedures, default arguments, return values, and scope.',
    order: 3,
    isDSA: false,
    topics: [
      {
        topicId: 'python-func-modular',
        name: 'Functions & Scope',
        description: 'Define functions using def, handle parameters, return results, and understand variable scope.',
        learningObjectives: ['Define procedures with def', 'Return tuples and values', 'Scope resolution LEGB'],
        conceptExplanation: 'Functions allow encapsulating logic for reuse, modular testing, and clear abstraction.',
        syntaxSnippets: { python: 'def greet(name="Student"):\n    return f"Hello, {name}!"' },
        exampleCode: 'def square(n): return n * n\nprint("4 squared is", square(4))',
        exampleOutput: '4 squared is 16',
        quickCheck: { question: 'Which keyword declares a function in Python?', options: ['function', 'func', 'def', 'lambda'], correctAnswer: 2, explanation: 'def is the definition keyword.', xpReward: 10 },
        tryItYourself: { title: 'Multiply Function', instructions: 'Write a function returning 6 * 7 and print the result: 42.', starterCode: '', expectedOutput: '42', xpReward: 20 },
        challenge: { title: 'Power Function', description: 'Compute 2 to the power 5 and print 32.', hints: [{ level: 1, text: 'Use 2 ** 5.' }], starterCode: '', expectedOutput: '32', xpReward: 100 },
        order: 1,
      },
    ],
  },
  {
    stageId: 'python-collections',
    name: 'Strings, Lists & Dictionaries',
    description: 'Master compound collections: lists, slicing, dictionaries, tuples, and sets.',
    order: 4,
    isDSA: false,
    topics: [
      {
        topicId: 'python-strings-lists',
        name: 'Strings & Lists',
        description: 'Index sequences, slice subarrays, append, pop, and search items.',
        learningObjectives: ['Slice notation [start:stop:step]', 'List comprehensions', 'String methods'],
        conceptExplanation: 'Lists are mutable ordered sequences. Python slices make extraction and reversal expressive.',
        syntaxSnippets: { python: 'evens = [x for x in range(10) if x % 2 == 0]\nprint(evens)' },
        exampleCode: 'items = ["a", "b", "c"]\nprint("-".join(items))',
        exampleOutput: 'a-b-c',
        quickCheck: { question: 'What does list[-1] access?', options: ['The first element', 'The last element', 'Index -1 syntax error', 'A slice of the entire list'], correctAnswer: 1, explanation: 'Negative indices index from the right end.', xpReward: 10 },
        tryItYourself: { title: 'List Length', instructions: 'Create list [1, 2, 3, 4] and print its length: 4.', starterCode: '', expectedOutput: '4', xpReward: 20 },
        challenge: { title: 'Reverse String', description: 'Reverse "craft" using slice and print "tfarc".', hints: [{ level: 1, text: 'Use [::-1]' }], starterCode: '', expectedOutput: 'tfarc', xpReward: 100 },
        order: 1,
      },
      {
        topicId: 'python-dicts-sets-tuples',
        name: 'Dictionaries, Sets & Tuples',
        description: 'Key-value mapping with O(1) hash lookups, unique sets, and immutable tuples.',
        learningObjectives: ['Dictionary keys and values', 'Set operations (union, intersection)', 'Tuple immutability'],
        conceptExplanation: 'Dictionaries use hash tables for O(1) lookups. Sets hold distinct elements. Tuples are fixed-length immutable sequences.',
        syntaxSnippets: { python: 'user = {"id": 1, "role": "coder"}\nskills = {"Python", "DSA"}\nprint(user["role"])' },
        exampleCode: 'data = {"a": 1, "b": 2}\nprint(data.get("a"))',
        exampleOutput: '1',
        quickCheck: { question: 'Which collection type does NOT allow duplicate elements?', options: ['List', 'Tuple', 'Set', 'Dictionary values'], correctAnswer: 2, explanation: 'Sets enforce mathematical element uniqueness.', xpReward: 10 },
        tryItYourself: { title: 'Dict Lookup', instructions: 'Store key "level": 1 in a dictionary and print the value: 1.', starterCode: '', expectedOutput: '1', xpReward: 20 },
        challenge: { title: 'Unique Count', description: 'Count distinct numbers in [1, 2, 2, 3, 3, 3]. Print 3.', hints: [{ level: 1, text: 'Convert to set and print len.' }], starterCode: '', expectedOutput: '3', xpReward: 100 },
        order: 2,
      },
    ],
  },
  {
    stageId: 'python-oop',
    name: 'Object-Oriented Programming',
    description: 'Classes, instances, constructors (__init__), inheritance, and encapsulation.',
    order: 5,
    isDSA: false,
    topics: [
      {
        topicId: 'python-classes-objects',
        name: 'Classes, Objects & Inheritance',
        description: 'Model real-world entities with classes, methods, and inherit shared functionality.',
        learningObjectives: ['Declare class and __init__', 'Instance attributes vs class attributes', 'Inheritance and super()'],
        conceptExplanation: 'Object-oriented programming bundles data attributes with related methods into reusable classes.',
        syntaxSnippets: { python: 'class Player:\n    def __init__(self, name):\n        self.name = name\np = Player("Alex")' },
        exampleCode: 'class Robot:\n    def speak(self): return "Beep"\nprint(Robot().speak())',
        exampleOutput: 'Beep',
        quickCheck: { question: 'What is the required first parameter in Python instance methods?', options: ['this', 'self', 'cls', 'super'], correctAnswer: 1, explanation: 'self explicitly references the instance being called.', xpReward: 10 },
        tryItYourself: { title: 'Create Class', instructions: 'Define class Item with attribute value=100 and print it.', starterCode: '', expectedOutput: '100', xpReward: 20 },
        challenge: { title: 'Player Greeter', description: 'Class User with method greet returning "Hello User". Print it.', hints: [{ level: 1, text: 'Call instance method.' }], starterCode: '', expectedOutput: 'Hello User', xpReward: 100 },
        order: 1,
      },
    ],
  },
  {
    stageId: 'python-intermediate',
    name: 'Intermediate Problem Solving',
    description: 'File handling, exception safety (try/except), and algorithmic decomposition.',
    order: 6,
    isDSA: false,
    topics: [
      {
        topicId: 'python-exceptions-debugging',
        name: 'Exceptions & File Operations',
        description: 'Robust error handling with try/except/finally blocks and safe resource contexts.',
        learningObjectives: ['Catch specific exceptions', 'Use finally and else clauses', 'Context managers with "with"'],
        conceptExplanation: 'Exception handling prevents runtime crashes by cleanly intercepting anomalous execution states.',
        syntaxSnippets: { python: 'try:\n    val = int("42")\nexcept ValueError as e:\n    val = 0' },
        exampleCode: 'try:\n    res = 10 / 2\n    print("Res:", int(res))\nexcept ZeroDivisionError:\n    print("Err")',
        exampleOutput: 'Res: 5',
        quickCheck: { question: 'Which block executes regardless of whether an exception occurred?', options: ['try', 'except', 'finally', 'else'], correctAnswer: 2, explanation: 'The finally block always runs for clean-up.', xpReward: 10 },
        tryItYourself: { title: 'Safe Parse', instructions: 'Catch ValueError on int("abc") and print "Invalid".', starterCode: '', expectedOutput: 'Invalid', xpReward: 20 },
        challenge: { title: 'Zero Divide Guard', description: 'Safely guard 10 / 0 and print "Safe".', hints: [{ level: 1, text: 'Use try-except ZeroDivisionError' }], starterCode: '', expectedOutput: 'Safe', xpReward: 100 },
        order: 1,
      },
    ],
  },
  ...buildDsaStages('Python'),
];

// 2. Java Stages
const JAVA_STAGES = [
  {
    stageId: 'java-fundamentals',
    name: 'Java Fundamentals & Syntax',
    description: 'JVM architecture, static main entry point, primitives, and strongly-typed compilation.',
    order: 1,
    isDSA: false,
    topics: [
      {
        topicId: 'java-syntax-variables',
        name: 'Java Fundamentals & Syntax',
        description: 'Understand the Java class structure, public static void main, and strong static typing.',
        learningObjectives: ['Write public static void main', 'Understand javac bytecode compilation', 'System.out.println output'],
        conceptExplanation: 'Java is an object-oriented, strictly typed language compiled into bytecode that runs on any JVM.',
        syntaxSnippets: { java: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, Java!");\n    }\n}' },
        exampleCode: 'System.out.println("Java Ready");',
        exampleOutput: 'Java Ready',
        quickCheck: { question: 'What is the signature of Java main method?', options: ['void main()', 'public static void main(String[] args)', 'int main(char* args[])', 'function main()'], correctAnswer: 1, explanation: 'public static void main(String[] args) is required by JVM.', xpReward: 10 },
        tryItYourself: { title: 'Print Hello', instructions: 'Print "Hello, Java!"', starterCode: '', expectedOutput: 'Hello, Java!', xpReward: 20 },
        challenge: { title: 'Java Banner', description: 'Print "CodeCraft Java Track"', hints: [{ level: 1, text: 'Use System.out.println' }], starterCode: '', expectedOutput: 'CodeCraft Java Track', xpReward: 100 },
        order: 1,
      },
      {
        topicId: 'java-variables-operators',
        name: 'Variables, Types & Operators',
        description: 'Primitive types (int, double, boolean, char), casting, and arithmetic operators.',
        learningObjectives: ['Work with 8 primitive types', 'Explicit casting vs widening conversion', 'Math operations'],
        conceptExplanation: 'Java has 8 primitive types stored on the stack and reference types allocated on the heap.',
        syntaxSnippets: { java: 'int age = 21;\ndouble gpa = 3.9;\nboolean active = true;' },
        exampleCode: 'int sum = 10 + 25;\nSystem.out.println("Sum: " + sum);',
        exampleOutput: 'Sum: 35',
        quickCheck: { question: 'What is the size of an int in Java?', options: ['16 bits', '32 bits', '64 bits', 'Platform dependent'], correctAnswer: 1, explanation: 'Java ints are always 32 bits (4 bytes) across all platforms.', xpReward: 10 },
        tryItYourself: { title: 'Compute Product', instructions: 'Multiply 6 by 7 and print 42.', starterCode: '', expectedOutput: '42', xpReward: 20 },
        challenge: { title: 'Integer Division', description: 'Divide 100 by 4 and print 25.', hints: [{ level: 1, text: 'Use 100 / 4' }], starterCode: '', expectedOutput: '25', xpReward: 100 },
        order: 2,
      },
    ],
  },
  {
    stageId: 'java-control-flow',
    name: 'Conditions & Loops',
    description: 'Conditionals (if/else, switch) and looping (for, while, do-while, enhanced for-each).',
    order: 2,
    isDSA: false,
    topics: [
      {
        topicId: 'java-conditions-loops',
        name: 'Conditions & Loops',
        description: 'Branching logic with boolean evaluation and iteration over sequences.',
        learningObjectives: ['Evaluate if-else ladders', 'Use modern switch expressions', 'Execute for and while loops'],
        conceptExplanation: 'Control statements govern execution paths using boolean-typed conditions.',
        syntaxSnippets: { java: 'for (int i = 0; i < 3; i++) {\n    System.out.print(i + " ");\n}' },
        exampleCode: 'int x = 10;\nif (x > 5) System.out.println("Greater");',
        exampleOutput: 'Greater',
        quickCheck: { question: 'Which loop is guaranteed to execute its body at least once?', options: ['for loop', 'while loop', 'do-while loop', 'for-each loop'], correctAnswer: 2, explanation: 'do-while checks its condition at the bottom.', xpReward: 10 },
        tryItYourself: { title: 'Loop Sum', instructions: 'Sum 1 to 4 and print 10.', starterCode: '', expectedOutput: '10', xpReward: 20 },
        challenge: { title: 'Even Filter', description: 'Print "Even" for 4.', hints: [{ level: 1, text: 'Check 4 % 2 == 0' }], starterCode: '', expectedOutput: 'Even', xpReward: 100 },
        order: 1,
      },
    ],
  },
  {
    stageId: 'java-methods-arrays',
    name: 'Methods, Arrays & Strings',
    description: 'Modular method signatures, 1D/2D arrays, and immutable String objects.',
    order: 3,
    isDSA: false,
    topics: [
      {
        topicId: 'java-methods-arrays-topic',
        name: 'Methods & Arrays',
        description: 'Static and instance methods, parameter passing by value, and array manipulation.',
        learningObjectives: ['Declare method parameters and return types', 'Allocate arrays with new', 'Iterate with enhanced for'],
        conceptExplanation: 'Arrays in Java are fixed-size heap-allocated objects with a length field.',
        syntaxSnippets: { java: 'int[] nums = {1, 2, 3};\nfor (int n : nums) System.out.print(n);' },
        exampleCode: 'String s = "Code";\nSystem.out.println(s.length());',
        exampleOutput: '4',
        quickCheck: { question: 'Can the size of a Java primitive array be resized after allocation?', options: ['Yes with resize()', 'No, fixed upon allocation', 'Yes with extend()', 'Only if declared dynamic'], correctAnswer: 1, explanation: 'Arrays are immutable in length once allocated.', xpReward: 10 },
        tryItYourself: { title: 'First Element', instructions: 'Print the first element of [99, 100]: 99.', starterCode: '', expectedOutput: '99', xpReward: 20 },
        challenge: { title: 'Array Sum', description: 'Sum [10, 20, 30] and print 60.', hints: [{ level: 1, text: 'Loop and accumulate.' }], starterCode: '', expectedOutput: '60', xpReward: 100 },
        order: 1,
      },
    ],
  },
  {
    stageId: 'java-oop-classes',
    name: 'Classes, Objects & Inheritance',
    description: 'Object-oriented fundamentals: encapsulation, constructors, polymorphism, and interfaces.',
    order: 4,
    isDSA: false,
    topics: [
      {
        topicId: 'java-oop-principles',
        name: 'Classes, Inheritance & Interfaces',
        description: 'Constructors, access modifiers (private/protected/public), abstract classes, and interface contracts.',
        learningObjectives: ['Define class constructors with this', 'Extend superclasses and override methods', 'Implement multiple interfaces'],
        conceptExplanation: 'Java enforces single class inheritance but allows multiple interface implementations.',
        syntaxSnippets: { java: 'interface Greetable { void greet(); }\nclass Bot implements Greetable {\n    public void greet() { System.out.println("Hi"); }\n}' },
        exampleCode: 'class Hero { String name = "Max"; }\nSystem.out.println(new Hero().name);',
        exampleOutput: 'Max',
        quickCheck: { question: 'Which keyword is used to inherit a class in Java?', options: ['implements', 'extends', 'inherits', 'derives'], correctAnswer: 1, explanation: 'extends is used for class inheritance.', xpReward: 10 },
        tryItYourself: { title: 'Construct Object', instructions: 'Instantiate an object and print 100.', starterCode: '', expectedOutput: '100', xpReward: 20 },
        challenge: { title: 'Polymorphic Call', description: 'Override speak method to print "Bark".', hints: [{ level: 1, text: 'Use @Override' }], starterCode: '', expectedOutput: 'Bark', xpReward: 100 },
        order: 1,
      },
    ],
  },
  {
    stageId: 'java-collections',
    name: 'Collections Framework & Generics',
    description: 'List (ArrayList), Set (HashSet), Map (HashMap), iterators, and generic type parameters.',
    order: 5,
    isDSA: false,
    topics: [
      {
        topicId: 'java-collections-framework',
        name: 'Collections Framework',
        description: 'Master ArrayList, HashMap, HashSet, and compare performance trade-offs.',
        learningObjectives: ['Store objects with ArrayList<T>', 'Perform fast lookups with HashMap<K,V>', 'Enforce uniqueness with HashSet<T>'],
        conceptExplanation: 'Java Collections Framework provides unified architectures for representing and manipulating collections.',
        syntaxSnippets: { java: 'Map<String, Integer> map = new HashMap<>();\nmap.put("score", 100);\nSystem.out.println(map.get("score"));' },
        exampleCode: 'List<String> list = new ArrayList<>();\nlist.add("Java");\nSystem.out.println(list.get(0));',
        exampleOutput: 'Java',
        quickCheck: { question: 'What is the average lookup time complexity in a Java HashMap?', options: ['O(N)', 'O(1)', 'O(log N)', 'O(N log N)'], correctAnswer: 1, explanation: 'HashMaps provide amortized O(1) constant time lookups.', xpReward: 10 },
        tryItYourself: { title: 'Map Entry', instructions: 'Put "key": 42 in a Map and print the value: 42.', starterCode: '', expectedOutput: '42', xpReward: 20 },
        challenge: { title: 'List Sorting', description: 'Sort [3, 1, 2] and print "1 2 3".', hints: [{ level: 1, text: 'Use Collections.sort' }], starterCode: '', expectedOutput: '1 2 3', xpReward: 100 },
        order: 1,
      },
    ],
  },
  {
    stageId: 'java-intermediate',
    name: 'Exceptions & Memory Management',
    description: 'Checked vs unchecked exceptions, try-with-resources, and JVM garbage collection.',
    order: 6,
    isDSA: false,
    topics: [
      {
        topicId: 'java-exceptions-safety',
        name: 'Exception Handling & GC',
        description: 'Handle exceptions safely, auto-close resources, and understand JVM heap allocations.',
        learningObjectives: ['Catch checked and runtime exceptions', 'Use try-with-resources for AutoCloseable', 'Understand garbage collector marks'],
        conceptExplanation: 'Java divides throwables into Error, Checked Exceptions, and RuntimeExceptions.',
        syntaxSnippets: { java: 'try {\n    int val = Integer.parseInt("42");\n} catch (NumberFormatException e) {\n    // handle\n}' },
        exampleCode: 'try { System.out.println("Safe"); } catch (Exception e) {}',
        exampleOutput: 'Safe',
        quickCheck: { question: 'Which exception class represents unchecked programming logic errors?', options: ['IOException', 'RuntimeException', 'ClassNotFoundException', 'SQLException'], correctAnswer: 1, explanation: 'RuntimeException and its subclasses are unchecked.', xpReward: 10 },
        tryItYourself: { title: 'Catch Parse Exception', instructions: 'Catch NumberFormatException and print "Invalid".', starterCode: '', expectedOutput: 'Invalid', xpReward: 20 },
        challenge: { title: 'Division Guard', description: 'Catch arithmetic exception for 1/0 and print "Guarded".', hints: [{ level: 1, text: 'Use try-catch ArithmeticException' }], starterCode: '', expectedOutput: 'Guarded', xpReward: 100 },
        order: 1,
      },
    ],
  },
  ...buildDsaStages('Java'),
];

// 3. C++ Stages
const CPP_STAGES = [
  {
    stageId: 'cpp-fundamentals',
    name: 'C++ Syntax & Core Types',
    description: 'C++ compilation model, std::cout, primitive types, operators, and namespace std.',
    order: 1,
    isDSA: false,
    topics: [
      {
        topicId: 'cpp-syntax-variables',
        name: 'Syntax, Variables & Data Types',
        description: 'Understand compiled C++ binaries, fast I/O with cin/cout, and basic data types.',
        learningObjectives: ['Master fast I/O with cin/cout', 'Understand int, double, bool, char types', 'Use namespace std'],
        conceptExplanation: 'C++ provides low-level memory control combined with high-level zero-cost abstractions.',
        syntaxSnippets: { cpp: '#include <iostream>\nusing namespace std;\nint main() {\n    cout << "Hello C++!" << endl;\n    return 0;\n}' },
        exampleCode: 'cout << "C++ Fast" << endl;',
        exampleOutput: 'C++ Fast',
        quickCheck: { question: 'What header is required for std::cout and std::cin?', options: ['<stdio.h>', '<iostream>', '<conio.h>', '<stdlib.h>'], correctAnswer: 1, explanation: '<iostream> contains standard stream declarations.', xpReward: 10 },
        tryItYourself: { title: 'Print Greeting', instructions: 'Output "Hello, C++!" using cout.', starterCode: '', expectedOutput: 'Hello, C++!', xpReward: 20 },
        challenge: { title: 'Output Banner', description: 'Print "CodeCraft C++ Track"', hints: [{ level: 1, text: 'Use cout << ...' }], starterCode: '', expectedOutput: 'CodeCraft C++ Track', xpReward: 100 },
        order: 1,
      },
    ],
  },
  {
    stageId: 'cpp-control-flow',
    name: 'Conditions & Functions',
    description: 'Branching logic, loop constructs, function overloading, and pass-by-value vs reference.',
    order: 2,
    isDSA: false,
    topics: [
      {
        topicId: 'cpp-conditions-functions',
        name: 'Conditions, Loops & Functions',
        description: 'if/else branching, while/for loops, function prototypes, and default arguments.',
        learningObjectives: ['Implement multi-way branching', 'Structure procedural functions', 'Understand stack frames'],
        conceptExplanation: 'C++ functions execute on the call stack, passing arguments by copy unless references are used.',
        syntaxSnippets: { cpp: 'int add(int a, int b) { return a + b; }' },
        exampleCode: 'int x = 5;\nif (x > 0) cout << "Positive" << endl;',
        exampleOutput: 'Positive',
        quickCheck: { question: 'What return code signals normal program exit in C++ main()?', options: ['-1', '0', '1', 'void'], correctAnswer: 1, explanation: 'return 0 indicates successful execution.', xpReward: 10 },
        tryItYourself: { title: 'Sum Function', instructions: 'Call function returning 20 + 22 and print 42.', starterCode: '', expectedOutput: '42', xpReward: 20 },
        challenge: { title: 'Loop Counter', description: 'Print "1 2 3" space-separated.', hints: [{ level: 1, text: 'Loop from 1 to 3.' }], starterCode: '', expectedOutput: '1 2 3', xpReward: 100 },
        order: 1,
      },
    ],
  },
  {
    stageId: 'cpp-pointers-memory',
    name: 'Pointers & References',
    description: 'Memory addresses, raw pointers (*), address-of (&), pointer arithmetic, and reference aliases.',
    order: 3,
    isDSA: false,
    topics: [
      {
        topicId: 'cpp-pointers-references',
        name: 'Pointers & References',
        description: 'Direct memory addressing, dereferencing, pass-by-reference (&), and const pointers.',
        learningObjectives: ['Understand memory addresses and & operator', 'Dereference pointers with *', 'Pass variables by reference to avoid copies'],
        conceptExplanation: 'Pointers hold the virtual memory addresses of other variables, enabling direct hardware manipulation.',
        syntaxSnippets: { cpp: 'int val = 42;\nint* ptr = &val;\nint& ref = val;\ncout << *ptr;' },
        exampleCode: 'int n = 10; int* p = &n;\ncout << "Val: " << *p << endl;',
        exampleOutput: 'Val: 10',
        quickCheck: { question: 'What operator retrieves the memory address of a variable in C++?', options: ['*', '&', '->', '@'], correctAnswer: 1, explanation: 'The address-of operator & returns the pointer location.', xpReward: 10 },
        tryItYourself: { title: 'Dereference Value', instructions: 'Assign 50 to variable, dereference its pointer, and print 50.', starterCode: '', expectedOutput: '50', xpReward: 20 },
        challenge: { title: 'Swap by Reference', description: 'Swap two values using reference parameters and print "2 1".', hints: [{ level: 1, text: 'Use void swap(int& a, int& b)' }], starterCode: '', expectedOutput: '2 1', xpReward: 100 },
        order: 1,
      },
    ],
  },
  {
    stageId: 'cpp-classes-oop',
    name: 'Structures, Classes & OOP',
    description: 'Encapsulation with class, public/private access, constructors, destructors, and inheritance.',
    order: 4,
    isDSA: false,
    topics: [
      {
        topicId: 'cpp-oop-principles',
        name: 'Structures & Object-Oriented C++',
        description: 'Struct vs class, RAII resource management, operator overloading, and virtual dispatch.',
        learningObjectives: ['Define classes with access specifiers', 'Leverage RAII constructors and destructors', 'Understand virtual functions and polymorphism'],
        conceptExplanation: 'C++ classes provide zero-cost encapsulation. RAII binds resource lifecycles to object scopes.',
        syntaxSnippets: { cpp: 'class Box {\npublic:\n    int w;\n    Box(int width) : w(width) {}\n};' },
        exampleCode: 'struct Point { int x = 1, y = 2; };\nPoint p;\ncout << p.x << " " << p.y << endl;',
        exampleOutput: '1 2',
        quickCheck: { question: 'What is the default member visibility in a C++ struct vs class?', options: ['Struct is private, Class is public', 'Struct is public, Class is private', 'Both are public', 'Both are private'], correctAnswer: 1, explanation: 'Struct members are public by default; class members are private by default.', xpReward: 10 },
        tryItYourself: { title: 'Class Instantiation', instructions: 'Instantiate class with value 77 and print 77.', starterCode: '', expectedOutput: '77', xpReward: 20 },
        challenge: { title: 'Virtual Method', description: 'Call virtual draw() printing "Drawing".', hints: [{ level: 1, text: 'Use virtual keyword.' }], starterCode: '', expectedOutput: 'Drawing', xpReward: 100 },
        order: 1,
      },
    ],
  },
  {
    stageId: 'cpp-stl-containers',
    name: 'STL Containers & Algorithms',
    description: 'std::vector, std::string, std::map, std::set, iterators, and <algorithm> utilities.',
    order: 5,
    isDSA: false,
    topics: [
      {
        topicId: 'cpp-stl-library',
        name: 'STL Containers & Algorithms',
        description: 'Work with dynamic vectors, hash maps (unordered_map), sort, and binary search.',
        learningObjectives: ['Use std::vector dynamic arrays', 'Leverage std::unordered_map for O(1) hashes', 'Apply std::sort and std::lower_bound'],
        conceptExplanation: 'The Standard Template Library (STL) provides high-performance templated data structures and algorithms.',
        syntaxSnippets: { cpp: '#include <vector>\n#include <algorithm>\nvector<int> v = {3, 1, 2};\nsort(v.begin(), v.end());' },
        exampleCode: 'vector<int> v = {10, 20};\ncout << v.size() << endl;',
        exampleOutput: '2',
        quickCheck: { question: 'What is the amortized time complexity of std::vector::push_back?', options: ['O(N)', 'O(1)', 'O(log N)', 'O(N^2)'], correctAnswer: 1, explanation: 'push_back amortizes to constant O(1) through geometric capacity doubling.', xpReward: 10 },
        tryItYourself: { title: 'Vector Push', instructions: 'Push 99 into a vector and print its first element: 99.', starterCode: '', expectedOutput: '99', xpReward: 20 },
        challenge: { title: 'STL Sort', description: 'Sort [4, 1, 3] and print "1 3 4".', hints: [{ level: 1, text: 'sort(v.begin(), v.end())' }], starterCode: '', expectedOutput: '1 3 4', xpReward: 100 },
        order: 1,
      },
    ],
  },
  {
    stageId: 'cpp-advanced-memory',
    name: 'Templates & Smart Pointers',
    description: 'Generic programming with templates, unique_ptr, shared_ptr, and move semantics.',
    order: 6,
    isDSA: false,
    topics: [
      {
        topicId: 'cpp-smart-pointers',
        name: 'Smart Pointers & Generics',
        description: 'Modern C++ memory safety with unique_ptr, shared_ptr, and function templates.',
        learningObjectives: ['Eliminate memory leaks with std::unique_ptr', 'Understand shared ownership with std::shared_ptr', 'Write generic templates template <typename T>'],
        conceptExplanation: 'Smart pointers wrap raw pointers and automatically deallocate heap memory when going out of scope.',
        syntaxSnippets: { cpp: '#include <memory>\nauto p = make_unique<int>(42);\ncout << *p;' },
        exampleCode: 'cout << "Safe Memory" << endl;',
        exampleOutput: 'Safe Memory',
        quickCheck: { question: 'Which smart pointer enforces exclusive single ownership of a heap resource?', options: ['std::shared_ptr', 'std::unique_ptr', 'std::weak_ptr', 'raw pointer'], correctAnswer: 1, explanation: 'std::unique_ptr cannot be copied, only moved, guaranteeing exclusive ownership.', xpReward: 10 },
        tryItYourself: { title: 'Unique Pointer Value', instructions: 'Create unique_ptr to integer 55 and print 55.', starterCode: '', expectedOutput: '55', xpReward: 20 },
        challenge: { title: 'Template Min', description: 'Write template function returning min of 10 and 20. Print 10.', hints: [{ level: 1, text: 'template <typename T> T myMin(T a, T b)' }], starterCode: '', expectedOutput: '10', xpReward: 100 },
        order: 1,
      },
    ],
  },
  ...buildDsaStages('C++'),
];

// 4. C# Stages
const CSHARP_STAGES = [
  {
    stageId: 'csharp-fundamentals',
    name: 'C# Syntax & Data Types',
    description: '.NET CLR execution, Top-Level Statements, primitive types, and Console I/O.',
    order: 1,
    isDSA: false,
    topics: [
      {
        topicId: 'csharp-syntax-types',
        name: 'Syntax and Data Types',
        description: 'Understand C# program structure, .NET runtime, Console.WriteLine, and type system.',
        learningObjectives: ['Execute C# console statements', 'Understand value types vs reference types', 'String interpolation $""'],
        conceptExplanation: 'C# is a modern, object-oriented, type-safe language running on the cross-platform .NET runtime.',
        syntaxSnippets: { csharp: 'using System;\nConsole.WriteLine("Hello, C#!");\nint score = 100;' },
        exampleCode: 'Console.WriteLine("C# Active");',
        exampleOutput: 'C# Active',
        quickCheck: { question: 'Which namespace provides Console.WriteLine in C#?', options: ['System.IO', 'System', 'Microsoft.CSharp', 'System.Console'], correctAnswer: 1, explanation: 'System is the root core namespace.', xpReward: 10 },
        tryItYourself: { title: 'Print C# Hello', instructions: 'Output "Hello, C#!" to console.', starterCode: '', expectedOutput: 'Hello, C#!', xpReward: 20 },
        challenge: { title: 'C# Banner', description: 'Print "CodeCraft C# Track"', hints: [{ level: 1, text: 'Use Console.WriteLine' }], starterCode: '', expectedOutput: 'CodeCraft C# Track', xpReward: 100 },
        order: 1,
      },
    ],
  },
  {
    stageId: 'csharp-control-flow',
    name: 'Conditions & Loops',
    description: 'Decision branches with switch/pattern matching and loops with foreach/for/while.',
    order: 2,
    isDSA: false,
    topics: [
      {
        topicId: 'csharp-conditions-loops',
        name: 'Conditions & Loops',
        description: 'Branching logic, pattern matching switch expressions, and loop iterations.',
        learningObjectives: ['Pattern matching switch expressions', 'Foreach iteration over collections', 'While and do-while loops'],
        conceptExplanation: 'C# includes expressive pattern matching and LINQ-compatible iteration constructs.',
        syntaxSnippets: { csharp: 'int age = 18;\nstring status = age >= 18 ? "Adult" : "Minor";\nConsole.WriteLine(status);' },
        exampleCode: 'int n = 5;\nif (n > 0) Console.WriteLine("Positive");',
        exampleOutput: 'Positive',
        quickCheck: { question: 'What keyword iterates cleanly over IEnumerable collections in C#?', options: ['for-in', 'foreach', 'loop', 'iterate'], correctAnswer: 1, explanation: 'foreach is the native iteration statement in C#.', xpReward: 10 },
        tryItYourself: { title: 'Foreach Sum', instructions: 'Sum array [1, 2, 3] and print 6.', starterCode: '', expectedOutput: '6', xpReward: 20 },
        challenge: { title: 'Ternary Status', description: 'Print "OK" if 10 > 5.', hints: [{ level: 1, text: 'Use if condition or ternary.' }], starterCode: '', expectedOutput: 'OK', xpReward: 100 },
        order: 1,
      },
    ],
  },
  {
    stageId: 'csharp-methods-arrays',
    name: 'Methods, Arrays & Strings',
    description: 'Method declarations, optional parameters, params keyword, and string manipulation.',
    order: 3,
    isDSA: false,
    topics: [
      {
        topicId: 'csharp-methods-arrays-topic',
        name: 'Methods & Arrays',
        description: 'Write clean modular methods, handle variable params, and index multidimensional arrays.',
        learningObjectives: ['Define methods with out and ref parameters', 'Work with rectangular and jagged arrays', 'Use StringBuilder for performance'],
        conceptExplanation: 'Methods in C# support modern features like expression-bodied syntax (=>) and tuple returns.',
        syntaxSnippets: { csharp: 'int Add(int a, int b) => a + b;\nint[] nums = { 1, 2, 3 };' },
        exampleCode: 'string s = "Craft";\nConsole.WriteLine(s.Length);',
        exampleOutput: '5',
        quickCheck: { question: 'What symbol denotes expression-bodied members in modern C#?', options: ['->', '=>', '::', ':= '], correctAnswer: 1, explanation: 'The lambda arrow => is used for expression-bodied members.', xpReward: 10 },
        tryItYourself: { title: 'Method Output', instructions: 'Return 8 * 8 from a method and print 64.', starterCode: '', expectedOutput: '64', xpReward: 20 },
        challenge: { title: 'First Array Element', description: 'Print the first element of [88, 99]: 88.', hints: [{ level: 1, text: 'Index 0' }], starterCode: '', expectedOutput: '88', xpReward: 100 },
        order: 1,
      },
    ],
  },
  {
    stageId: 'csharp-classes-properties',
    name: 'Classes, Objects & Properties',
    description: 'Encapsulation with automatic properties { get; set; }, constructors, and records.',
    order: 4,
    isDSA: false,
    topics: [
      {
        topicId: 'csharp-properties-constructors',
        name: 'Classes, Properties & Constructors',
        description: 'Model entities with classes, automatic properties, primary constructors, and records.',
        learningObjectives: ['Declare properties with get; set; and init;', 'Implement parameterized constructors', 'Understand value equality in record types'],
        conceptExplanation: 'C# properties provide clean abstraction over getter and setter backing fields.',
        syntaxSnippets: { csharp: 'public class User {\n    public string Name { get; set; } = "";\n}' },
        exampleCode: 'public class Hero { public int Level { get; set; } = 1; }\nConsole.WriteLine(new Hero().Level);',
        exampleOutput: '1',
        quickCheck: { question: 'What accessor makes a property settable ONLY during object initialization?', options: ['const', 'readonly', 'init', 'static'], correctAnswer: 2, explanation: 'The init accessor restricts mutation to object creation.', xpReward: 10 },
        tryItYourself: { title: 'Property Value', instructions: 'Instantiate a class with property Score=95 and print 95.', starterCode: '', expectedOutput: '95', xpReward: 20 },
        challenge: { title: 'User Record', description: 'Create record Player(string Name) and print "Alex".', hints: [{ level: 1, text: 'Instantiate and access Name.' }], starterCode: '', expectedOutput: 'Alex', xpReward: 100 },
        order: 1,
      },
    ],
  },
  {
    stageId: 'csharp-collections-generics',
    name: 'Collections, Generics & LINQ',
    description: 'List<T>, Dictionary<TKey, TValue>, generic classes, and LINQ query operators.',
    order: 5,
    isDSA: false,
    topics: [
      {
        topicId: 'csharp-generics-linq',
        name: 'Collections, Generics & LINQ',
        description: 'Leverage generic collections and fluent LINQ queries (.Where, .Select, .OrderBy).',
        learningObjectives: ['Manage items with List<T> and Dictionary<K,V>', 'Query sequences with LINQ', 'Avoid runtime boxing/unboxing'],
        conceptExplanation: 'Generics ensure type safety at compile time without performance penalties. LINQ brings functional querying to C#.',
        syntaxSnippets: { csharp: 'using System.Linq;\nvar evens = new List<int>{1, 2, 3, 4}.Where(x => x % 2 == 0);' },
        exampleCode: 'var list = new List<string> { "C#", "Ready" };\nConsole.WriteLine(list[0]);',
        exampleOutput: 'C#',
        quickCheck: { question: 'What does LINQ stand for in .NET?', options: ['Linear Integrated Node Query', 'Language Integrated Query', 'Logical Interface Network Query', 'Linked Index Number Query'], correctAnswer: 1, explanation: 'LINQ stands for Language Integrated Query.', xpReward: 10 },
        tryItYourself: { title: 'LINQ Count', instructions: 'Filter [1, 2, 3, 4] for numbers > 2 and print count: 2.', starterCode: '', expectedOutput: '2', xpReward: 20 },
        challenge: { title: 'Dictionary Lookup', description: 'Store "id": 7 in a Dictionary and print 7.', hints: [{ level: 1, text: 'Use Dictionary<string, int>' }], starterCode: '', expectedOutput: '7', xpReward: 100 },
        order: 1,
      },
    ],
  },
  {
    stageId: 'csharp-exceptions-safety',
    name: 'Exception Handling & Asynchrony',
    description: 'try/catch/finally, custom exceptions, using statements (IDisposable), and async/await.',
    order: 6,
    isDSA: false,
    topics: [
      {
        topicId: 'csharp-exceptions-async',
        name: 'Exceptions & Resource Safety',
        description: 'Robust error handling, using statements for resource disposal, and task-based asynchrony.',
        learningObjectives: ['Catch structured exceptions', 'Use using statements for automatic Dispose()', 'Understand async/await non-blocking flows'],
        conceptExplanation: 'C# provides deterministic resource cleanup via IDisposable and non-blocking I/O with async/await.',
        syntaxSnippets: { csharp: 'try {\n    int val = int.Parse("42");\n} catch (FormatException) {\n    // handle\n}' },
        exampleCode: 'try { Console.WriteLine("C# Safe"); } catch {}',
        exampleOutput: 'C# Safe',
        quickCheck: { question: 'Which statement ensures deterministic disposal of IDisposable objects in C#?', options: ['dispose', 'using', 'cleanup', 'delete'], correctAnswer: 1, explanation: 'The using statement automatically invokes Dispose() when scope exits.', xpReward: 10 },
        tryItYourself: { title: 'Safe Format Parse', instructions: 'Catch FormatException on int.Parse("x") and print "Invalid".', starterCode: '', expectedOutput: 'Invalid', xpReward: 20 },
        challenge: { title: 'Catch Divide By Zero', description: 'Catch DivideByZeroException for 10 / 0 and print "Caught".', hints: [{ level: 1, text: 'Use try-catch DivideByZeroException' }], starterCode: '', expectedOutput: 'Caught', xpReward: 100 },
        order: 1,
      },
    ],
  },
  ...buildDsaStages('C#'),
];

async function seed() {
  try {
    console.log('[Seed] Connecting to MongoDB Atlas...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('[Seed] Connected.');

    // 1. Seed Hard Questions
    console.log('[Seed] Seeding Hard questions...');
    for (const q of HARD_QUESTIONS) {
      const existing = await Question.findOne({ slug: q.slug });
      if (!existing) {
        await Question.create(q);
        console.log(`[Seed] Created Hard question: ${q.title}`);
      } else {
        await Question.updateOne({ slug: q.slug }, { $set: q });
        console.log(`[Seed] Updated Hard question: ${q.title}`);
      }
    }

    // 2. Seed 4 Roadmaps
    const roadmapsToSeed = [
      { language: 'Python', stages: PYTHON_STAGES },
      { language: 'Java', stages: JAVA_STAGES },
      { language: 'C++', stages: CPP_STAGES },
      { language: 'C#', stages: CSHARP_STAGES },
    ];

    for (const rm of roadmapsToSeed) {
      console.log(`[Seed] Seeding roadmap for ${rm.language}...`);
      await Roadmap.findOneAndUpdate(
        { language: rm.language },
        { $set: { stages: rm.stages } },
        { upsert: true, new: true }
      );
      console.log(`[Seed] ${rm.language} roadmap seeded with ${rm.stages.length} stages.`);
    }

    console.log('[Seed] All 4 roadmaps and Hard questions seeded successfully!');
  } catch (err) {
    console.error('[Seed Error]:', err);
  } finally {
    await mongoose.disconnect();
    console.log('[Seed] Disconnected from DB.');
  }
}

seed();
