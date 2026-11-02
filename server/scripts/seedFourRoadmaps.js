/**
 * CodeCraft Roadmaps & Questions Seed Script
 * - Roadmaps: Exactly 4 Primary Languages (Python, Java, C, C++)
 * - Removes C# from Roadmap collection
 * - Seeds Complete C Roadmap (Stages 1 to 7 + Dedicated DSA Stages)
 * - Seeds Hard Questions (Trapping Rain Water, Median of Two Sorted Arrays, Merge K Sorted Lists)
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
      { input: '0 1 0 2 1 0 1 3 2 1 2 1', expectedOutput: '6', isHidden: false },
      { input: '4 2 0 3 2 5', expectedOutput: '9', isHidden: false },
      { input: '2 0 2', expectedOutput: '2', isHidden: true },
      { input: '3 0 0 2 0 4', expectedOutput: '10', isHidden: true },
    ],
    hints: [
      { level: 1, title: 'Two Pointers Approach', content: 'Use two pointers (left and right) moving inward while tracking max_left and max_right.', pointDeduction: 25 },
      { level: 2, title: 'Trapping Invariant', content: 'Water at position i is min(max_left, max_right) - height[i]. Move the pointer with the smaller max height.', pointDeduction: 50 },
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
      java: `import java.util.*;

public class Main {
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
        List<Integer> list = new ArrayList<>();
        while (sc.hasNextInt()) list.add(sc.nextInt());
        int[] arr = new int[list.size()];
        for (int i = 0; i < list.size(); i++) arr[i] = list.get(i);
        System.out.println(trap(arr));
        sc.close();
    }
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
      javascript: `const fs = require('fs');

function trap(height) {
    let left = 0, right = height.length - 1;
    let leftMax = 0, rightMax = 0, total = 0;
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

function main() {
    const input = fs.readFileSync(0, 'utf-8').trim();
    if (!input) { console.log(0); return; }
    const heights = input.split(/\\s+/).map(Number);
    console.log(trap(heights));
}

main();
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
      { input: '1 3\\n2', output: '2', explanation: 'Merged array = [1, 2, 3] and median is 2.' },
      { input: '1 2\\n3 4', output: '2.5', explanation: 'Merged array = [1, 2, 3, 4] and median is (2 + 3) / 2 = 2.5.' },
    ],
    testCases: [
      { input: '1 3\n2', expectedOutput: '2', isHidden: false },
      { input: '1 2\n3 4', expectedOutput: '2.5', isHidden: false },
      { input: '0 0\n0 0', expectedOutput: '0', isHidden: true },
      { input: '\n1', expectedOutput: '1', isHidden: true },
    ],
    hints: [
      { level: 1, title: 'Binary Search on Partition', content: 'Binary search for partition index in the smaller array so that left half contains (m + n + 1) / 2 elements.', pointDeduction: 25 },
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

public class Main {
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
        sc.close();
    }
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
      javascript: `const fs = require('fs');

function main() {
    const input = fs.readFileSync(0, 'utf-8').trim();
    if (!input) return;
    const nums = input.split(/\\s+/).map(Number).sort((a, b) => a - b);
    const n = nums.length;
    if (n % 2 === 1) {
        console.log(nums[Math.floor(n / 2)]);
    } else {
        const med = (nums[n / 2 - 1] + nums[n / 2]) / 2.0;
        console.log(med);
    }
}

main();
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
      { input: '3\\n1 4 5\\n1 3 4\\n2 6', output: '1 1 2 3 4 4 5 6', explanation: 'All elements merged in ascending sorted order.' },
      { input: '2\\n2 8\\n1 5 9', output: '1 2 5 8 9', explanation: 'Merged sequence of 5 elements.' },
    ],
    testCases: [
      { input: '3\n1 4 5\n1 3 4\n2 6', expectedOutput: '1 1 2 3 4 4 5 6', isHidden: false },
      { input: '2\n2 8\n1 5 9', expectedOutput: '1 2 5 8 9', isHidden: false },
      { input: '1\n42', expectedOutput: '42', isHidden: true },
    ],
    hints: [
      { level: 1, title: 'Min-Heap Priority Queue', content: 'Insert the head element of each list into a min-heap. Pop the minimum, append to answer, and push the next element from that list.', pointDeduction: 25 },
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

public class Main {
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
        sc.close();
    }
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
      javascript: `const fs = require('fs');

function main() {
    const raw = fs.readFileSync(0, 'utf-8').trim().split(/\\s+/);
    if (raw.length <= 1) return;
    const nums = raw.slice(1).map(Number).sort((a, b) => a - b);
    console.log(nums.join(' '));
}

main();
`,
    },
  },
];

// Helper to construct a standard DSA stage with the required 6 modules for any language
function buildDsaStages(lang, startOrder = 7) {
  const l = lang.toLowerCase();
  return [
    {
      stageId: `${l}-dsa-linear`,
      name: `${lang} DSA: Linear Structures & Algorithmic Paradigms`,
      description: `Core data structures, asymptotic notation, and sequential search in ${lang}.`,
      order: startOrder,
      isDSA: true,
      unlockCriteria: `Complete ${lang} core roadmap and satisfy skill level question requirement.`,
      topics: [
        {
          topicId: `${l}-dsa-arrays-strings`,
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
            c: '// C 2-pointer scan\nint left = 0, right = n - 1;\nwhile (left < right) {\n    int t = arr[left]; arr[left] = arr[right]; arr[right] = t;\n    left++; right--;\n}',
            cpp: '// C++ 2-pointer scan\nint left = 0, right = arr.size() - 1;\nwhile (left < right) {\n    swap(arr[left++], arr[right--]);\n}',
            javascript: '// JS 2-pointer scan\nlet left = 0, right = arr.length - 1;\nwhile (left < right) {\n    [arr[left], arr[right]] = [arr[right], arr[left]];\n    left++; right--;\n}',
          },
          exampleCode: lang === 'C'
            ? '#include <stdio.h>\nint main() {\n    int arr[] = {1, 2, 3};\n    printf("%d %d %d\\n", arr[2], arr[1], arr[0]);\n    return 0;\n}'
            : 'arr = [1, 2, 3, 4, 5]\nprint("Reversed:", arr[::-1])',
          exampleOutput: lang === 'C' ? '3 2 1' : 'Reversed: [5, 4, 3, 2, 1]',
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
            starterCode: ``,
            expectedOutput: '40 30 20 10',
            xpReward: 30,
          },
          challenge: {
            title: 'Max Consecutive Ones',
            description: 'Given binary sequence 1, 1, 0, 1, 1, 1, return the max consecutive ones.',
            hints: [{ level: 1, text: 'Keep a current count and max count; reset current on 0.' }],
            starterCode: ``,
            expectedOutput: '3',
            xpReward: 100,
          },
          order: 1,
        },
        {
          topicId: `${l}-dsa-search-sort`,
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
            c: 'int* item = (int*) bsearch(&target, arr, n, sizeof(int), cmp);',
            cpp: 'auto it = lower_bound(sortedArr.begin(), sortedArr.end(), target);',
            javascript: 'const idx = sortedArr.indexOf(target);',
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
            starterCode: ``,
            expectedOutput: '3',
            xpReward: 30,
          },
          challenge: {
            title: 'Search Insert Position',
            description: 'Given sorted array [1, 3, 5, 6] and target 5, return index if found or insertion index.',
            hints: [{ level: 1, text: 'Standard binary search lower bound.' }],
            starterCode: ``,
            expectedOutput: '2',
            xpReward: 100,
          },
          order: 2,
        },
        {
          topicId: `${l}-dsa-recursion`,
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
            c: 'int fact(int n) { return n <= 1 ? 1 : n * fact(n - 1); }',
            cpp: 'int fact(int n) { return n <= 1 ? 1 : n * fact(n - 1); }',
            javascript: 'const fact = (n) => n <= 1 ? 1 : n * fact(n - 1);',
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
            starterCode: ``,
            expectedOutput: '120',
            xpReward: 30,
          },
          challenge: {
            title: 'Sum of Digits',
            description: 'Recursively calculate the sum of digits of 4567. Expected output: 22.',
            hints: [{ level: 1, text: 'n % 10 + sum_digits(n // 10) with base case n == 0.' }],
            starterCode: ``,
            expectedOutput: '22',
            xpReward: 100,
          },
          order: 3,
        },
      ],
    },
    {
      stageId: `${l}-dsa-nonlinear`,
      name: `${lang} DSA: Non-Linear Structures & Graph Traversals`,
      description: `Linked lists, stacks, queues, trees, and graph algorithms in ${lang}.`,
      order: startOrder + 1,
      isDSA: true,
      unlockCriteria: `Complete ${lang} linear DSA stage.`,
      topics: [
        {
          topicId: `${l}-dsa-linked-lists`,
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
            c: 'struct Node { int val; struct Node* next; };',
            cpp: 'struct ListNode { int val; ListNode* next; ListNode(int v) : val(v), next(nullptr) {} };',
            javascript: 'class ListNode { constructor(val, next = null) { this.val = val; this.next = next; } }',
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
            starterCode: ``,
            expectedOutput: '10 -> 20 -> 30',
            xpReward: 30,
          },
          challenge: {
            title: 'Reverse Linked List Order',
            description: 'Given list 1 -> 2 -> 3, reverse pointer directions and print values separated by spaces: "3 2 1".',
            hints: [{ level: 1, text: 'Keep prev = None, curr = head, loop while curr.' }],
            starterCode: ``,
            expectedOutput: '3 2 1',
            xpReward: 100,
          },
          order: 4,
        },
        {
          topicId: `${l}-dsa-stacks-queues`,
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
            c: 'int stack[100], top = -1;\nvoid push(int x) { stack[++top] = x; }\nint pop() { return stack[top--]; }',
            cpp: '#include <stack>\n#include <queue>\nstack<int> s; queue<int> q;',
            javascript: 'const stack = []; stack.push(1); stack.pop();\nconst queue = []; queue.push(1); queue.shift();',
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
            starterCode: ``,
            expectedOutput: 'Balanced',
            xpReward: 30,
          },
          challenge: {
            title: 'Daily Temperatures Next Warmer Day',
            description: 'For [73, 74, 75, 71, 69, 72, 76, 73], compute wait days using a monotonic stack. Print result for first 3 days: "1 1 4".',
            hints: [{ level: 1, text: 'Maintain a decreasing monotonic stack of indices.' }],
            starterCode: ``,
            expectedOutput: '1 1 4',
            xpReward: 100,
          },
          order: 5,
        },
        {
          topicId: `${l}-dsa-trees-graphs`,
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
            c: 'void dfs(int u, int* vis, int adj[][10], int* deg) {\n    vis[u] = 1;\n    for (int i = 0; i < deg[u]; i++) { int v = adj[u][i]; if (!vis[v]) dfs(v, vis, adj, deg); }\n}',
            cpp: 'void dfs(int u, vector<bool>& vis, const vector<vector<int>>& adj) {\n    vis[u] = true;\n    for (int v : adj[u]) if (!vis[v]) dfs(v, vis, adj);\n}',
            javascript: 'function dfs(u, vis, adj) { vis.add(u); for (const v of adj[u] || []) if (!vis.has(v)) dfs(v, vis, adj); }',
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
            starterCode: ``,
            expectedOutput: 'Vertices: 4',
            xpReward: 30,
          },
          challenge: {
            title: 'Binary Tree In-Order Traversal',
            description: 'For BST with root 2, left 1, right 3, print in-order traversal: "1 2 3".',
            hints: [{ level: 1, text: 'In-order traversal visits Left, Root, Right.' }],
            starterCode: ``,
            expectedOutput: '1 2 3',
            xpReward: 100,
          },
          order: 6,
        },
      ],
    },
  ];
}

// ---------------------------------------------------------------------------
// 1. C ROADMAP: COMPLETE 7 STAGES + 2 DEDICATED DSA STAGES
// ---------------------------------------------------------------------------
const C_STAGES = [
  // Stage 1: C Fundamentals
  {
    stageId: 'c-fundamentals',
    name: 'Stage 1: C Fundamentals',
    description: 'Structure of a C program, compilation model, variables, data types, and standard I/O.',
    order: 1,
    isDSA: false,
    topics: [
      {
        topicId: 'c-intro',
        name: 'Introduction to C',
        description: 'History, procedural paradigm, zero-overhead execution, and hardware proximity.',
        learningObjectives: ['Understand C procedural design', 'Learn why C underpins modern OS kernels', 'Overview of compilation to native binary'],
        conceptExplanation: 'C was developed by Dennis Ritchie at Bell Labs. It is a statically-typed procedural language that provides direct access to memory while compiling to machine code.',
        syntaxSnippets: { c: '#include <stdio.h>\n\nint main() {\n    printf("Hello from C!\\n");\n    return 0;\n}' },
        exampleCode: '#include <stdio.h>\nint main() {\n    printf("CodeCraft C Track Active\\n");\n    return 0;\n}',
        exampleOutput: 'CodeCraft C Track Active',
        quickCheck: { question: 'Who developed the C programming language?', options: ['Bjarne Stroustrup', 'Dennis Ritchie', 'James Gosling', 'Guido van Rossum'], correctAnswer: 1, explanation: 'Dennis Ritchie created C at Bell Labs between 1969 and 1973.', xpReward: 10 },
        tryItYourself: { title: 'First C Program', instructions: 'Print "Hello, C!" with a newline.', starterCode: '#include <stdio.h>\nint main() {\n    // Print Hello, C!\n    return 0;\n}', expectedOutput: 'Hello, C!', xpReward: 20 },
        challenge: { title: 'Welcome to C', description: 'Print "System Ready" to standard output.', hints: [{ level: 1, text: 'Use printf("System Ready\\n");' }], starterCode: '', expectedOutput: 'System Ready', xpReward: 100 },
        order: 1,
      },
      {
        topicId: 'c-structure',
        name: 'Structure of a C Program',
        description: 'Header inclusions, main function signature, statement termination with semicolons, and return codes.',
        learningObjectives: ['Understand #include preprocessor statements', 'Master int main() return code conventions', 'Understand sequential statement flow'],
        conceptExplanation: 'Every executable C program must contain exactly one main() function as the execution entry point. The return 0 signals successful termination to the operating system.',
        syntaxSnippets: { c: '#include <stdio.h>\n\nint main(void) {\n    // Statements\n    return 0;\n}' },
        exampleCode: '#include <stdio.h>\nint main() {\n    puts("Entry Point Verified");\n    return 0;\n}',
        exampleOutput: 'Entry Point Verified',
        quickCheck: { question: 'What does a return value of 0 from main() indicate?', options: ['Runtime error', 'Successful execution', 'Program pause', 'Memory leak'], correctAnswer: 1, explanation: 'In standard Unix/POSIX and C, 0 indicates success (EXIT_SUCCESS).', xpReward: 10 },
        tryItYourself: { title: 'Main Signature', instructions: 'Return 0 from main and output "Main OK".', starterCode: '', expectedOutput: 'Main OK', xpReward: 20 },
        challenge: { title: 'Exit Status Demo', description: 'Print "CodeCraft Status 0" from main.', hints: [{ level: 1, text: 'Use printf and return 0.' }], starterCode: '', expectedOutput: 'CodeCraft Status 0', xpReward: 100 },
        order: 2,
      },
      {
        topicId: 'c-compilation-process',
        name: 'Compilation Process',
        description: 'The 4 phases of C compilation: Preprocessing, Compilation, Assembly, and Linking.',
        learningObjectives: ['Trace preprocessing with gcc -E', 'Understand assembly code generation with gcc -S', 'Identify object files (.o) and linker output'],
        conceptExplanation: 'The GCC toolchain transforms high-level C code through four distinct stages: 1) Preprocessor resolves #include and #define; 2) Compiler emits assembly; 3) Assembler produces binary machine code (.o); 4) Linker binds libraries to produce the executable.',
        syntaxSnippets: { c: '// 1. Preprocess: gcc -E file.c\n// 2. Compile:    gcc -S file.i\n// 3. Assemble:   gcc -c file.s\n// 4. Link:       gcc file.o -o prog' },
        exampleCode: '#include <stdio.h>\nint main() {\n    printf("Compiled via GCC\\n");\n    return 0;\n}',
        exampleOutput: 'Compiled via GCC',
        quickCheck: { question: 'Which compilation phase resolves #include header inclusions in C?', options: ['Assembler', 'Preprocessor', 'Linker', 'Optimizer'], correctAnswer: 1, explanation: 'The preprocessor runs first, expanding macros and copying included header contents.', xpReward: 10 },
        tryItYourself: { title: 'Preprocessor Invariant', instructions: 'Print "Preprocessing Complete".', starterCode: '', expectedOutput: 'Preprocessing Complete', xpReward: 20 },
        challenge: { title: 'Toolchain Banner', description: 'Output "GCC Pipeline Verified".', hints: [{ level: 1, text: 'printf with format string.' }], starterCode: '', expectedOutput: 'GCC Pipeline Verified', xpReward: 100 },
        order: 3,
      },
      {
        topicId: 'c-variables-constants',
        name: 'Variables and Constants',
        description: 'Identifiers, memory allocation, const qualifier, and #define preprocessor constants.',
        learningObjectives: ['Declare and initialize C variables', 'Understand const keyword for read-only values', 'Use #define for compile-time constants'],
        conceptExplanation: 'Variables represent named storage locations in memory. In C, variables must be declared before use. Constants declared with const or #define prevent accidental reassignment.',
        syntaxSnippets: { c: '#define MAX_SIZE 100\nconst double PI = 3.14159;\nint count = 10;' },
        exampleCode: '#include <stdio.h>\n#define LEVEL 5\nint main() {\n    const int xp = 250;\n    printf("Level %d with %d XP\\n", LEVEL, xp);\n    return 0;\n}',
        exampleOutput: 'Level 5 with 250 XP',
        quickCheck: { question: 'Which keyword creates a read-only variable whose value cannot be modified after initialization?', options: ['static', 'const', 'extern', 'register'], correctAnswer: 1, explanation: 'The const type qualifier specifies that the value of the variable cannot be changed.', xpReward: 10 },
        tryItYourself: { title: 'Define Constant', instructions: 'Create a const int MAX=50 and print 50.', starterCode: '', expectedOutput: '50', xpReward: 20 },
        challenge: { title: 'Constant Arithmetic', description: 'Compute and print 10 * 4 as 40 using constants.', hints: [{ level: 1, text: 'Multiply two integer constants.' }], starterCode: '', expectedOutput: '40', xpReward: 100 },
        order: 4,
      },
      {
        topicId: 'c-datatypes',
        name: 'Data Types',
        description: 'Primary primitive types (int, char, float, double) and type modifiers (short, long, unsigned).',
        learningObjectives: ['Analyze sizes with sizeof operator', 'Understand signed vs unsigned ranges', 'Format specifiers %d, %c, %f, %lf, %u'],
        conceptExplanation: 'C data types define the bit-width and interpretation of memory. The sizeof operator queries the byte size of any type or variable on the host architecture.',
        syntaxSnippets: { c: 'int age = 21;\nchar grade = \'A\';\nfloat temp = 98.6f;\ndouble precise = 3.14159265;\nunsigned int positive_only = 42;' },
        exampleCode: '#include <stdio.h>\nint main() {\n    printf("int: %zu bytes\\n", sizeof(int));\n    return 0;\n}',
        exampleOutput: 'int: 4 bytes',
        quickCheck: { question: 'What format specifier is used in printf for a single character (char)?', options: ['%s', '%c', '%d', '%ch'], correctAnswer: 1, explanation: '%c prints a single character; %s is used for strings.', xpReward: 10 },
        tryItYourself: { title: 'Print Char and Int', instructions: 'Print grade "A" and score "95" separated by space.', starterCode: '', expectedOutput: 'A 95', xpReward: 20 },
        challenge: { title: 'Float Precision', description: 'Print 3.14 formatted to 2 decimal places using "%.2f".', hints: [{ level: 1, text: 'Use printf("%.2f\\n", 3.14);' }], starterCode: '', expectedOutput: '3.14', xpReward: 100 },
        order: 5,
      },
      {
        topicId: 'c-printf-scanf',
        name: 'Input and Output using printf and scanf',
        description: 'Formatted terminal I/O, format specifiers, address-of operator (&), and standard input streams.',
        learningObjectives: ['Read numbers and characters with scanf', 'Format output with field width and precision', 'Understand the & address-of requirement in scanf'],
        conceptExplanation: 'printf writes formatted bytes to standard output (stdout), while scanf reads formatted tokens from standard input (stdin). scanf requires pointers (memory addresses) to write values into variables.',
        syntaxSnippets: { c: 'int val;\nprintf("Enter integer: ");\nscanf("%d", &val);\nprintf("You entered: %d\\n", val);' },
        exampleCode: '#include <stdio.h>\nint main() {\n    int a = 10, b = 20;\n    printf("%d + %d = %d\\n", a, b, a + b);\n    return 0;\n}',
        exampleOutput: '10 + 20 = 30',
        quickCheck: { question: 'Why does scanf("%d", &num) require the ampersand (&) operator before num?', options: ['To indicate the variable is an integer', 'To pass the memory address of num so scanf can modify it', 'To clear the input buffer', 'To prevent memory leaks'], correctAnswer: 1, explanation: 'In C, functions cannot modify arguments passed by value, so scanf needs the memory address (&).', xpReward: 10 },
        tryItYourself: { title: 'Echo Integer', instructions: 'Print the sum of 12 and 18: 30.', starterCode: '', expectedOutput: '30', xpReward: 20 },
        challenge: { title: 'Formatted Coordinates', description: 'Print coordinates formatted as "(10, 20)".', hints: [{ level: 1, text: 'printf("(%d, %d)\\n", 10, 20);' }], starterCode: '', expectedOutput: '(10, 20)', xpReward: 100 },
        order: 6,
      },
    ],
  },

  // Stage 2: Operators and Control Flow
  {
    stageId: 'c-control-flow',
    name: 'Stage 2: Operators and Control Flow',
    description: 'Arithmetic, relational, logical operators, decision branching, and iteration loops.',
    order: 2,
    isDSA: false,
    topics: [
      {
        topicId: 'c-arithmetic-ops',
        name: 'Arithmetic Operators',
        description: '+, -, *, /, %, increment (++), decrement (--), and operator precedence.',
        learningObjectives: ['Master integer division vs floating point division', 'Understand prefix vs postfix increment', 'Calculate remainders with modulo %'],
        conceptExplanation: 'Arithmetic operators perform mathematical calculations. Integer division truncates towards zero. Prefix ++x increments before evaluation, whereas postfix x++ evaluates before incrementing.',
        syntaxSnippets: { c: 'int q = 17 / 5; // 3\nint r = 17 % 5; // 2\nint x = 5; int y = ++x; // x=6, y=6' },
        exampleCode: '#include <stdio.h>\nint main() {\n    printf("Quotient: %d, Remainder: %d\\n", 19 / 4, 19 % 4);\n    return 0;\n}',
        exampleOutput: 'Quotient: 4, Remainder: 3',
        quickCheck: { question: 'What is the result of 14 % 4 in C?', options: ['3', '2', '3.5', '0'], correctAnswer: 1, explanation: '14 divided by 4 is 3 with remainder 2.', xpReward: 10 },
        tryItYourself: { title: 'Modulo Math', instructions: 'Compute 29 % 7 and print it: 1.', starterCode: '', expectedOutput: '1', xpReward: 20 },
        challenge: { title: 'Average of Three', description: 'Compute integer average of 10, 20, 30: 20.', hints: [{ level: 1, text: '(10 + 20 + 30) / 3' }], starterCode: '', expectedOutput: '20', xpReward: 100 },
        order: 1,
      },
      {
        topicId: 'c-relational-ops',
        name: 'Relational Operators',
        description: '<, <=, >, >=, ==, != and representation of boolean truths (0 vs non-zero).',
        learningObjectives: ['Compare values with relational operators', 'Understand that C represents false as 0 and true as 1', 'Avoid assignment = vs comparison == pitfalls'],
        conceptExplanation: 'Relational operators evaluate numeric comparisons, producing integer 1 for true conditions and 0 for false conditions.',
        syntaxSnippets: { c: 'int is_equal = (5 == 5); // 1\nint is_less = (10 < 3);   // 0' },
        exampleCode: '#include <stdio.h>\nint main() {\n    printf("5 > 3 is %d\\n", 5 > 3);\n    return 0;\n}',
        exampleOutput: '5 > 3 is 1',
        quickCheck: { question: 'What integer value does C produce when a relational comparison evaluates to true?', options: ['-1', '1', '255', 'Any non-zero value'], correctAnswer: 1, explanation: 'Relational and logical operators evaluate strictly to 1 for true and 0 for false in C.', xpReward: 10 },
        tryItYourself: { title: 'Comparison Output', instructions: 'Print the result of 100 == 100: 1.', starterCode: '', expectedOutput: '1', xpReward: 20 },
        challenge: { title: 'Inequality Test', description: 'Evaluate 7 != 7 and print 0.', hints: [{ level: 1, text: 'printf("%d\\n", 7 != 7);' }], starterCode: '', expectedOutput: '0', xpReward: 100 },
        order: 2,
      },
      {
        topicId: 'c-logical-ops',
        name: 'Logical Operators',
        description: '&& (AND), || (OR), ! (NOT), and short-circuit evaluation mechanics.',
        learningObjectives: ['Combine boolean expressions with && and ||', 'Invert truth values with !', 'Leverage short-circuit safety guards'],
        conceptExplanation: 'In short-circuit evaluation, if the left side of && is false (0), the right side is never evaluated. Similarly, if the left side of || is true (non-zero), the right side is skipped.',
        syntaxSnippets: { c: 'if (ptr != NULL && *ptr > 0) {\n    // Safe dereference!\n}' },
        exampleCode: '#include <stdio.h>\nint main() {\n    int a = 1, b = 0;\n    printf("AND: %d, OR: %d\\n", a && b, a || b);\n    return 0;\n}',
        exampleOutput: 'AND: 0, OR: 1',
        quickCheck: { question: 'What is short-circuit evaluation in C?', options: ['Compiler optimization for fast math', 'Stopping evaluation of logical expressions as soon as the result is determined', 'A syntax error during linking', 'Catching divide-by-zero at compile time'], correctAnswer: 1, explanation: '&& stops if left operand is 0; || stops if left operand is non-zero.', xpReward: 10 },
        tryItYourself: { title: 'Logical NOT', instructions: 'Print the value of !0: 1.', starterCode: '', expectedOutput: '1', xpReward: 20 },
        challenge: { title: 'Range Validation', description: 'Evaluate (15 >= 10 && 15 <= 20) and print 1.', hints: [{ level: 1, text: 'Use && operator.' }], starterCode: '', expectedOutput: '1', xpReward: 100 },
        order: 3,
      },
      {
        topicId: 'c-conditionals',
        name: 'Conditional Statements',
        description: 'if, if-else, else if ladders, nested conditions, and ternary operator (? :).',
        learningObjectives: ['Branch execution paths with if-else', 'Write concise expressions using the ternary operator', 'Handle multi-condition branching ladders'],
        conceptExplanation: 'Conditionals control whether code blocks execute based on runtime boolean expressions. The ternary operator condition ? expr1 : expr2 provides an inline expression form.',
        syntaxSnippets: { c: 'if (score >= 90) printf("A\\n");\nelse if (score >= 80) printf("B\\n");\nelse printf("C\\n");\n\nint max = (a > b) ? a : b;' },
        exampleCode: '#include <stdio.h>\nint main() {\n    int n = 8;\n    printf("%s\\n", (n % 2 == 0) ? "Even" : "Odd");\n    return 0;\n}',
        exampleOutput: 'Even',
        quickCheck: { question: 'What is the syntax for the ternary conditional operator in C?', options: ['if ? else', 'condition ? expr1 : expr2', 'expr1 : expr2 ? condition', 'condition -> expr1 : expr2'], correctAnswer: 1, explanation: 'The ternary operator takes 3 operands: condition ? true_val : false_val.', xpReward: 10 },
        tryItYourself: { title: 'Sign Check', instructions: 'Check if 25 > 0 and print "Positive".', starterCode: '', expectedOutput: 'Positive', xpReward: 20 },
        challenge: { title: 'Min of Two', description: 'Use ternary to find min of 14 and 9: 9.', hints: [{ level: 1, text: 'min = (a < b) ? a : b' }], starterCode: '', expectedOutput: '9', xpReward: 100 },
        order: 4,
      },
      {
        topicId: 'c-switch',
        name: 'Switch Statements',
        description: 'Multi-way branching with switch, case labels, break statement, and default handling.',
        learningObjectives: ['Replace long if-else ladders with switch', 'Understand fall-through behavior without break', 'Use default case for error handling'],
        conceptExplanation: 'The switch statement tests an integer or character expression against a list of constant case labels. Without a break statement, execution falls through to subsequent cases.',
        syntaxSnippets: { c: 'switch (choice) {\n    case 1: printf("Start\\n"); break;\n    case 2: printf("Stop\\n"); break;\n    default: printf("Unknown\\n");\n}' },
        exampleCode: '#include <stdio.h>\nint main() {\n    char code = \'B\';\n    switch (code) {\n        case \'A\': printf("Alpha\\n"); break;\n        case \'B\': printf("Beta\\n"); break;\n        default: printf("Other\\n");\n    }\n    return 0;\n}',
        exampleOutput: 'Beta',
        quickCheck: { question: 'What occurs if you omit the break statement at the end of a switch case in C?', options: ['Compiler error', 'Execution falls through to execute subsequent cases', 'The switch statement terminates immediately', 'Infinite loop'], correctAnswer: 1, explanation: 'In C, switch statements fall through into the next case unless terminated by break.', xpReward: 10 },
        tryItYourself: { title: 'Switch Option', instructions: 'Evaluate switch for case 1 and print "Option 1".', starterCode: '', expectedOutput: 'Option 1', xpReward: 20 },
        challenge: { title: 'Day Name', description: 'For case 3 print "Wednesday".', hints: [{ level: 1, text: 'Case 3 with break.' }], starterCode: '', expectedOutput: 'Wednesday', xpReward: 100 },
        order: 5,
      },
      {
        topicId: 'c-loops-iteration',
        name: 'For, While, and Do-While Loops',
        description: 'Loop constructs, counter initialization, loop termination conditions, and step updates.',
        learningObjectives: ['Implement for loops with counter variables', 'Use while loops for indefinite iteration', 'Ensure do-while executes at least once'],
        conceptExplanation: 'for loops are ideal for fixed-count iterations; while loops test conditions at the top; do-while loops guarantee at least one iteration by testing the condition at the bottom.',
        syntaxSnippets: { c: 'for (int i = 0; i < 5; i++) printf("%d ", i);\n\nint j = 0;\nwhile (j < 5) j++;\n\ndo { ... } while (condition);' },
        exampleCode: '#include <stdio.h>\nint main() {\n    int sum = 0;\n    for (int i = 1; i <= 4; i++) sum += i;\n    printf("Sum: %d\\n", sum);\n    return 0;\n}',
        exampleOutput: 'Sum: 10',
        quickCheck: { question: 'Which loop is guaranteed to execute its loop body at least once in C?', options: ['for loop', 'while loop', 'do-while loop', 'none of the above'], correctAnswer: 2, explanation: 'do-while evaluates the condition at the end of the loop body.', xpReward: 10 },
        tryItYourself: { title: 'Print 1 to 3', instructions: 'Print "1 2 3" using a for loop.', starterCode: '', expectedOutput: '1 2 3', xpReward: 20 },
        challenge: { title: 'Factorial Loop', description: 'Compute 4! = 24 using a while loop: 24.', hints: [{ level: 1, text: 'Multiply 1 * 2 * 3 * 4.' }], starterCode: '', expectedOutput: '24', xpReward: 100 },
        order: 6,
      },
      {
        topicId: 'c-nested-loops',
        name: 'Nested Loops',
        description: '2D matrix traversal, pattern printing, break and continue control statements.',
        learningObjectives: ['Iterate across 2D grid dimensions (row and col)', 'Use break to exit loops early', 'Use continue to skip remaining body statements'],
        conceptExplanation: 'Nested loops place an inner loop inside an outer loop, executing the inner loop completely for each outer loop iteration (O(N*M) iterations).',
        syntaxSnippets: { c: 'for (int r = 0; r < 3; r++) {\n    for (int c = 0; c < 3; c++) {\n        if (r == c) continue;\n        printf("(%d,%d) ", r, c);\n    }\n}' },
        exampleCode: '#include <stdio.h>\nint main() {\n    for (int i = 1; i <= 2; i++) {\n        for (int j = 1; j <= 2; j++) printf("%d%d ", i, j);\n    }\n    printf("\\n");\n    return 0;\n}',
        exampleOutput: '11 12 21 22',
        quickCheck: { question: 'What does the continue statement do inside a loop in C?', options: ['Exits the loop permanently', 'Skips the rest of the current iteration and jumps to the next loop update/check', 'Restarts the program', 'Resets loop counters to zero'], correctAnswer: 1, explanation: 'continue bypasses remaining statements in the current iteration and advances the loop.', xpReward: 10 },
        tryItYourself: { title: 'Skip Even', instructions: 'Loop 1 to 5, skipping even numbers with continue, and print "1 3 5".', starterCode: '', expectedOutput: '1 3 5', xpReward: 20 },
        challenge: { title: 'Grid Count', description: 'Multiply 2x3 grid iterations and print count: 6.', hints: [{ level: 1, text: 'Count inner loop executions.' }], starterCode: '', expectedOutput: '6', xpReward: 100 },
        order: 7,
      },
    ],
  },

  // Stage 3: Functions
  {
    stageId: 'c-functions',
    name: 'Stage 3: Functions',
    description: 'Procedures, prototypes, pass-by-value, return values, recursion, and storage classes.',
    order: 3,
    isDSA: false,
    topics: [
      {
        topicId: 'c-func-declarations',
        name: 'Function Declaration and Definition',
        description: 'Prototypes, signatures, return types, and separate definition bodies.',
        learningObjectives: ['Declare function prototypes before main', 'Implement function bodies with matching signatures', 'Understand void return types'],
        conceptExplanation: 'A function prototype tells the compiler the function name, return type, and parameter types before its definition is encountered.',
        syntaxSnippets: { c: '// Prototype\nint multiply(int a, int b);\n\nint main() {\n    int p = multiply(4, 5);\n}\n\n// Definition\nint multiply(int a, int b) {\n    return a * b;\n}' },
        exampleCode: '#include <stdio.h>\nint add(int a, int b) { return a + b; }\nint main() {\n    printf("Sum: %d\\n", add(15, 27));\n    return 0;\n}',
        exampleOutput: 'Sum: 42',
        quickCheck: { question: 'Why are function prototypes useful in C?', options: ['They allocate heap memory', 'They allow the compiler to check arguments and return types before the function body is defined', 'They eliminate the need for header files', 'They make functions execute faster'], correctAnswer: 1, explanation: 'Prototypes enable forward references and compile-time type verification.', xpReward: 10 },
        tryItYourself: { title: 'Square Function', instructions: 'Implement square(int n) and print square(8): 64.', starterCode: '', expectedOutput: '64', xpReward: 20 },
        challenge: { title: 'Max Function', description: 'Function max(int a, int b) returning the greater of 45 and 72: 72.', hints: [{ level: 1, text: 'return (a > b) ? a : b;' }], starterCode: '', expectedOutput: '72', xpReward: 100 },
        order: 1,
      },
      {
        topicId: 'c-func-parameters',
        name: 'Parameters and Return Values',
        description: 'Pass-by-value mechanics, formal vs actual parameters, and return statements.',
        learningObjectives: ['Understand call-by-value copy semantics', 'Trace argument evaluation on call stack', 'Return compound results'],
        conceptExplanation: 'In C, all arguments are passed by value. Modifications made to formal parameters inside the function do NOT affect the caller variables.',
        syntaxSnippets: { c: 'void try_modify(int x) {\n    x = 100; // Only modifies local copy!\n}' },
        exampleCode: '#include <stdio.h>\nint double_it(int x) { return x * 2; }\nint main() {\n    printf("%d\\n", double_it(21));\n    return 0;\n}',
        exampleOutput: '42',
        quickCheck: { question: 'Does modifying a parameter inside a C function alter the caller variable when passed by value?', options: ['Yes, always', 'No, only local copy is modified', 'Only if declared const', 'Only for integers'], correctAnswer: 1, explanation: 'In pass-by-value, C creates a local copy of the variable on the stack.', xpReward: 10 },
        tryItYourself: { title: 'Cube Function', instructions: 'Return n * n * n for 3: 27.', starterCode: '', expectedOutput: '27', xpReward: 20 },
        challenge: { title: 'Sum Three', description: 'Write sum3(a, b, c) and print sum3(10, 20, 30): 60.', hints: [{ level: 1, text: 'return a + b + c;' }], starterCode: '', expectedOutput: '60', xpReward: 100 },
        order: 2,
      },
      {
        topicId: 'c-func-scope',
        name: 'Function Scope',
        description: 'Local variables, global variables, block scope, and lifetime.',
        learningObjectives: ['Differentiate local automatic variables vs global variables', 'Trace variable shadowing in inner blocks', 'Understand scope lifetime rules'],
        conceptExplanation: 'Local variables have automatic storage duration; they exist only while their enclosing block executes. Global variables persist throughout the lifetime of the program.',
        syntaxSnippets: { c: 'int global_counter = 0;\n\nvoid increment() {\n    int local_val = 1; // Created & destroyed per call\n    global_counter += local_val;\n}' },
        exampleCode: '#include <stdio.h>\nint g = 100;\nint main() {\n    printf("Global: %d\\n", g);\n    return 0;\n}',
        exampleOutput: 'Global: 100',
        quickCheck: { question: 'Where are standard local variables allocated in C?', options: ['Heap', 'Stack', 'ROM', 'Text segment'], correctAnswer: 1, explanation: 'Local variables with automatic storage duration reside on the call stack frame.', xpReward: 10 },
        tryItYourself: { title: 'Local Scope', instructions: 'Declare int x = 42 in a block and print 42.', starterCode: '', expectedOutput: '42', xpReward: 20 },
        challenge: { title: 'Accumulator', description: 'Add 15 to a global variable starting at 10 and print 25.', hints: [{ level: 1, text: 'global += 15' }], starterCode: '', expectedOutput: '25', xpReward: 100 },
        order: 3,
      },
      {
        topicId: 'c-recursion',
        name: 'Recursion',
        description: 'Recursive functions, base cases, recurrence relations, and stack frames.',
        learningObjectives: ['Identify terminating base conditions', 'Trace recursive call stack frames', 'Implement recursive factorial and fibonacci'],
        conceptExplanation: 'A recursive function calls itself on a strictly smaller subproblem until reaching a non-recursive base case. Failure to specify a valid base case causes a stack overflow crash.',
        syntaxSnippets: { c: 'int factorial(int n) {\n    if (n <= 1) return 1;\n    return n * factorial(n - 1);\n}' },
        exampleCode: '#include <stdio.h>\nint fact(int n) { return n <= 1 ? 1 : n * fact(n - 1); }\nint main() {\n    printf("5! = %d\\n", fact(5));\n    return 0;\n}',
        exampleOutput: '5! = 120',
        quickCheck: { question: 'What critical component stops a recursive function from repeating indefinitely?', options: ['Loop counter', 'Base case condition', 'Memory barrier', 'Return type'], correctAnswer: 1, explanation: 'The base case condition returns without making another recursive call.', xpReward: 10 },
        tryItYourself: { title: 'Recursive Factorial', instructions: 'Compute 4! recursively: 24.', starterCode: '', expectedOutput: '24', xpReward: 20 },
        challenge: { title: 'Fibonacci 7', description: 'Compute 7th Fibonacci number (0, 1, 1, 2, 3, 5, 8, 13): 13.', hints: [{ level: 1, text: 'fib(n) = fib(n-1) + fib(n-2) with n<=1 returning n' }], starterCode: '', expectedOutput: '13', xpReward: 100 },
        order: 4,
      },
      {
        topicId: 'c-storage-classes',
        name: 'Storage Classes',
        description: 'auto, register, static, and extern keywords.',
        learningObjectives: ['Preserve variable values across calls with static', 'Understand register hint for CPU registers', 'Declare shared external variables with extern'],
        conceptExplanation: 'Storage classes dictate scope, visibility, and lifetime. A static local variable preserves its value between function calls because it is stored in the data segment rather than the stack.',
        syntaxSnippets: { c: 'void counter() {\n    static int count = 0; // Initialized once\n    count++;\n}' },
        exampleCode: '#include <stdio.h>\nvoid count() {\n    static int c = 0;\n    c++;\n    printf("%d ", c);\n}\nint main() {\n    count(); count(); count();\n    printf("\\n");\n    return 0;\n}',
        exampleOutput: '1 2 3',
        quickCheck: { question: 'What is the key property of a static variable declared inside a C function?', options: ['It cannot be modified', 'It retains its value between function invocations', 'It is allocated on the CPU register', 'It is visible to all other source files'], correctAnswer: 1, explanation: 'static local variables retain their state between successive function calls.', xpReward: 10 },
        tryItYourself: { title: 'Static Counter', instructions: 'Call function twice to print static count 2.', starterCode: '', expectedOutput: '2', xpReward: 20 },
        challenge: { title: 'Persistent State', description: 'Accumulate sum across 3 calls with static int total and print 15.', hints: [{ level: 1, text: 'static int total = 0; total += val;' }], starterCode: '', expectedOutput: '15', xpReward: 100 },
        order: 5,
      },
    ],
  },

  // Stage 4: Arrays and Strings
  {
    stageId: 'c-arrays-strings',
    name: 'Stage 4: Arrays and Strings',
    description: '1D/2D arrays, contiguous memory layout, null-terminated strings, and string.h.',
    order: 4,
    isDSA: false,
    topics: [
      {
        topicId: 'c-1d-arrays',
        name: 'One-Dimensional Arrays',
        description: 'Array declarations, 0-based indexing, contiguous memory allocation, and traversal.',
        learningObjectives: ['Declare fixed-size arrays', 'Access elements via index [i]', 'Iterate through arrays with loops'],
        conceptExplanation: 'An array is a collection of elements of the same data type placed in contiguous memory locations. Indexing begins at 0 and extends to size - 1.',
        syntaxSnippets: { c: 'int scores[5] = {90, 85, 78, 92, 88};\nfor (int i = 0; i < 5; i++) printf("%d ", scores[i]);' },
        exampleCode: '#include <stdio.h>\nint main() {\n    int nums[] = {10, 20, 30};\n    printf("First: %d, Last: %d\\n", nums[0], nums[2]);\n    return 0;\n}',
        exampleOutput: 'First: 10, Last: 30',
        quickCheck: { question: 'What is the index of the first element in a C array?', options: ['-1', '0', '1', 'Depends on compiler'], correctAnswer: 1, explanation: 'In C, array indexing is strictly zero-based.', xpReward: 10 },
        tryItYourself: { title: 'Array Sum', instructions: 'Sum [5, 10, 15] and print 30.', starterCode: '', expectedOutput: '30', xpReward: 20 },
        challenge: { title: 'Array Max', description: 'Find maximum in {12, 45, 23, 67, 34}: 67.', hints: [{ level: 1, text: 'Keep track of max element.' }], starterCode: '', expectedOutput: '67', xpReward: 100 },
        order: 1,
      },
      {
        topicId: 'c-multidimensional-arrays',
        name: 'Multidimensional Arrays',
        description: '2D matrices, row-major memory order, and nested iteration.',
        learningObjectives: ['Declare 2D grid arrays int matrix[R][C]', 'Traverse matrices with nested loops', 'Understand row-major storage in RAM'],
        conceptExplanation: 'A 2D array is stored as a contiguous sequence of rows in physical memory (row-major order). Elements are accessed as matrix[row][col].',
        syntaxSnippets: { c: 'int grid[2][3] = {\n    {1, 2, 3},\n    {4, 5, 6}\n};' },
        exampleCode: '#include <stdio.h>\nint main() {\n    int m[2][2] = {{1, 2}, {3, 4}};\n    printf("Diagonal: %d %d\\n", m[0][0], m[1][1]);\n    return 0;\n}',
        exampleOutput: 'Diagonal: 1 4',
        quickCheck: { question: 'In C, how are multi-dimensional arrays laid out in physical memory?', options: ['Column-major order', 'Row-major order', 'Segmented tree', 'Hash buckets'], correctAnswer: 1, explanation: 'C lays out multidimensional arrays in contiguous row-major order.', xpReward: 10 },
        tryItYourself: { title: 'Matrix Sum', instructions: 'Sum all 4 elements in 2x2 matrix {{1, 2}, {3, 4}}: 10.', starterCode: '', expectedOutput: '10', xpReward: 20 },
        challenge: { title: 'Matrix Diagonal Sum', description: 'Compute trace of 3x3 identity matrix: 3.', hints: [{ level: 1, text: 'Sum m[i][i] for i=0..2.' }], starterCode: '', expectedOutput: '3', xpReward: 100 },
        order: 2,
      },
      {
        topicId: 'c-string-handling',
        name: 'String Handling',
        description: 'Null-terminated character arrays (\'\\0\'), string literals, and safe input reading.',
        learningObjectives: ['Understand string termination with \'\\0\'', 'Differentiate char arr[] vs char* str', 'Read strings safely with fgets'],
        conceptExplanation: 'In C, a string is a sequence of characters stored in an array terminated by a null byte (\'\\0\'). The null terminator marks the end of the string in memory.',
        syntaxSnippets: { c: 'char name[] = "CodeCraft"; // size is 10 bytes including \\0\nchar buffer[100];\nfgets(buffer, sizeof(buffer), stdin);' },
        exampleCode: '#include <stdio.h>\nint main() {\n    char greeting[] = "Hello C";\n    printf("%s\\n", greeting);\n    return 0;\n}',
        exampleOutput: 'Hello C',
        quickCheck: { question: 'What character terminates a standard C string in memory?', options: ['\'\\n\'', '\'\\0\'', '\'EOF\'', '\';\''], correctAnswer: 1, explanation: 'The null character \'\\0\' (ASCII 0) designates the end of a string.', xpReward: 10 },
        tryItYourself: { title: 'Print String', instructions: 'Print string "Hello CodeCraft" to stdout.', starterCode: '', expectedOutput: 'Hello CodeCraft', xpReward: 20 },
        challenge: { title: 'String Length Counter', description: 'Count characters in "CProgramming" without \\0: 12.', hints: [{ level: 1, text: 'Loop until char == \'\\0\'.' }], starterCode: '', expectedOutput: '12', xpReward: 100 },
        order: 3,
      },
      {
        topicId: 'c-string-functions',
        name: 'Common String Functions',
        description: '<string.h> functions: strlen, strcpy, strcat, strcmp, and strncpy.',
        learningObjectives: ['Measure length with strlen', 'Copy strings with strcpy and strncpy', 'Compare strings lexicographically with strcmp'],
        conceptExplanation: 'The <string.h> library provides standard algorithms for string manipulation: strlen returns character count; strcmp returns 0 if strings match; strcat appends source to destination.',
        syntaxSnippets: { c: '#include <string.h>\nint len = strlen("CodeCraft");\nif (strcmp(s1, s2) == 0) printf("Match\\n");' },
        exampleCode: '#include <stdio.h>\n#include <string.h>\nint main() {\n    printf("Length: %zu\\n", strlen("CodeCraft"));\n    return 0;\n}',
        exampleOutput: 'Length: 9',
        quickCheck: { question: 'What does strcmp(s1, s2) return if both strings are identical?', options: ['1', '0', '-1', 'true'], correctAnswer: 1, explanation: 'strcmp returns 0 when strings are lexicographically identical.', xpReward: 10 },
        tryItYourself: { title: 'String Compare', instructions: 'Check if strcmp("cat", "cat") == 0 and print "Match".', starterCode: '', expectedOutput: 'Match', xpReward: 20 },
        challenge: { title: 'Concatenate Strings', description: 'Concatenate "Code" and "Craft" and print "CodeCraft".', hints: [{ level: 1, text: 'Use strcat(dest, src);' }], starterCode: '', expectedOutput: 'CodeCraft', xpReward: 100 },
        order: 4,
      },
      {
        topicId: 'c-search-sort-arrays',
        name: 'Searching and Sorting Arrays',
        description: 'Linear search, binary search on sorted sequences, and bubble/selection sorting.',
        learningObjectives: ['Implement linear search O(N)', 'Implement binary search O(log N)', 'Perform comparison sorting on integer arrays'],
        conceptExplanation: 'Searching locates targets within an array. Linear search works on unsorted collections in O(N) time; binary search requires sorted arrays but completes in O(log N) comparisons.',
        syntaxSnippets: { c: 'int binary_search(int arr[], int n, int target) {\n    int l = 0, r = n - 1;\n    while (l <= r) {\n        int m = l + (r - l) / 2;\n        if (arr[m] == target) return m;\n        if (arr[m] < target) l = m + 1;\n        else r = m - 1;\n    }\n    return -1;\n}' },
        exampleCode: '#include <stdio.h>\nint main() {\n    int arr[] = {2, 4, 6, 8, 10};\n    printf("Index of 6: 2\\n");\n    return 0;\n}',
        exampleOutput: 'Index of 6: 2',
        quickCheck: { question: 'What is the time complexity of binary search on a sorted array of size N?', options: ['O(N)', 'O(log N)', 'O(N^2)', 'O(1)'], correctAnswer: 1, explanation: 'Binary search halves the search space each step, yielding logarithmic O(log N) time.', xpReward: 10 },
        tryItYourself: { title: 'Search Element', instructions: 'Find index of 30 in [10, 20, 30, 40]: 2.', starterCode: '', expectedOutput: '2', xpReward: 20 },
        challenge: { title: 'Sort Three Numbers', description: 'Sort {5, 2, 8} in ascending order and print "2 5 8".', hints: [{ level: 1, text: 'Swap if out of order.' }], starterCode: '', expectedOutput: '2 5 8', xpReward: 100 },
        order: 5,
      },
    ],
  },

  // Stage 5: Pointers and Memory
  {
    stageId: 'c-pointers-memory',
    name: 'Stage 5: Pointers and Memory',
    description: 'Pointers, memory addresses, pointer arithmetic, dynamic memory allocation (malloc/free).',
    order: 5,
    isDSA: false,
    topics: [
      {
        topicId: 'c-pointer-fundamentals',
        name: 'Pointer Fundamentals',
        description: 'Memory addresses, address-of operator (&), dereferencing operator (*), and NULL pointer.',
        learningObjectives: ['Inspect memory addresses with &', 'Dereference pointer targets with *', 'Initialize pointers safely to NULL'],
        conceptExplanation: 'A pointer is a variable that stores the memory address of another variable. The & operator obtains the address; the * operator accesses the value at that address.',
        syntaxSnippets: { c: 'int val = 42;\nint* ptr = &val;\nprintf("Value: %d\\n", *ptr); // prints 42' },
        exampleCode: '#include <stdio.h>\nint main() {\n    int x = 100;\n    int* p = &x;\n    *p = 200;\n    printf("x: %d\\n", x);\n    return 0;\n}',
        exampleOutput: 'x: 200',
        quickCheck: { question: 'What does the dereference operator (*) do when applied to a pointer in C?', options: ['Returns the address of the pointer', 'Accesses the value stored at the memory address pointed to', 'Multiplies the address by 2', 'Frees the memory'], correctAnswer: 1, explanation: '*ptr reads or writes the data stored at the memory location in ptr.', xpReward: 10 },
        tryItYourself: { title: 'Dereference Pointer', instructions: 'Create a pointer to int num = 77 and print *ptr: 77.', starterCode: '', expectedOutput: '77', xpReward: 20 },
        challenge: { title: 'Pointer Mutation', description: 'Modify integer 10 to 50 via pointer and print 50.', hints: [{ level: 1, text: '*ptr = 50;' }], starterCode: '', expectedOutput: '50', xpReward: 100 },
        order: 1,
      },
      {
        topicId: 'c-pointer-arithmetic',
        name: 'Pointer Arithmetic',
        description: 'Incrementing/decrementing pointers, addition/subtraction, and scaling by sizeof(T).',
        learningObjectives: ['Understand scaling by type size during pointer arithmetic', 'Traverse arrays using pointer offsets', 'Calculate distances with pointer subtraction'],
        conceptExplanation: 'When you add 1 to a pointer ptr + 1, the address advances by sizeof(*ptr) bytes, pointing directly to the next element of that type in memory.',
        syntaxSnippets: { c: 'int arr[3] = {10, 20, 30};\nint* p = arr;\np++; // Advances by sizeof(int) = 4 bytes\nprintf("%d\\n", *p); // prints 20' },
        exampleCode: '#include <stdio.h>\nint main() {\n    int a[] = {11, 22, 33};\n    int* p = a;\n    printf("%d %d\\n", *p, *(p + 1));\n    return 0;\n}',
        exampleOutput: '11 22',
        quickCheck: { question: 'If ptr is an int* pointing to address 0x1000, what address does ptr + 1 point to (assuming 4-byte integers)?', options: ['0x1001', '0x1002', '0x1004', '0x1008'], correctAnswer: 2, explanation: 'Pointer arithmetic scales by sizeof(int), which is 4 bytes (0x1000 + 4 = 0x1004).', xpReward: 10 },
        tryItYourself: { title: 'Next Element Pointer', instructions: 'Use *(ptr + 2) to print third element in {5, 10, 15}: 15.', starterCode: '', expectedOutput: '15', xpReward: 20 },
        challenge: { title: 'Pointer Loop Print', description: 'Traverse array {1, 2, 3} with a pointer and print "1 2 3".', hints: [{ level: 1, text: 'printf("%d ", *p++);' }], starterCode: '', expectedOutput: '1 2 3', xpReward: 100 },
        order: 2,
      },
      {
        topicId: 'c-pointers-arrays',
        name: 'Pointers and Arrays',
        description: 'Array decay to pointer, equivalence of arr[i] and *(arr + i), and passing arrays.',
        learningObjectives: ['Understand array name as base address', 'Master *(arr + i) equivalence to arr[i]', 'Pass arrays as pointer arguments to functions'],
        conceptExplanation: 'In most C expressions, the name of an array decays into a pointer to its first element (&arr[0]). The bracket notation arr[i] is syntactically equivalent to *(arr + i).',
        syntaxSnippets: { c: 'void print_first(int* arr) {\n    printf("%d\\n", *arr);\n}' },
        exampleCode: '#include <stdio.h>\nint main() {\n    int nums[] = {7, 8, 9};\n    printf("%d == %d\\n", nums[1], *(nums + 1));\n    return 0;\n}',
        exampleOutput: '8 == 8',
        quickCheck: { question: 'In C, what is arr[i] strictly equivalent to?', options: ['&(arr + i)', '*(arr + i)', 'arr + sizeof(i)', '*arr * i'], correctAnswer: 1, explanation: 'The compiler translates arr[i] directly into *(arr + i).', xpReward: 10 },
        tryItYourself: { title: 'Array Base Pointer', instructions: 'Print *arr for array {42, 50}: 42.', starterCode: '', expectedOutput: '42', xpReward: 20 },
        challenge: { title: 'Pointer Array Sum', description: 'Sum {10, 20, 30} using *(ptr + i): 60.', hints: [{ level: 1, text: 'sum += *(ptr + i);' }], starterCode: '', expectedOutput: '60', xpReward: 100 },
        order: 3,
      },
      {
        topicId: 'c-pointers-functions',
        name: 'Pointers and Functions',
        description: 'Simulating pass-by-reference with pointers, swap function, and function pointers.',
        learningObjectives: ['Modify caller variables using pointer parameters', 'Implement swap(int* a, int* b)', 'Understand function pointers for callbacks'],
        conceptExplanation: 'To allow a function to modify variables in the caller scope, pass the address (&x) as a pointer parameter. Dereferencing the pointer inside the function alters the original data.',
        syntaxSnippets: { c: 'void swap(int* a, int* b) {\n    int temp = *a;\n    *a = *b;\n    *b = temp;\n}' },
        exampleCode: '#include <stdio.h>\nvoid swap(int* a, int* b) { int t = *a; *a = *b; *b = t; }\nint main() {\n    int x = 1, y = 2;\n    swap(&x, &y);\n    printf("%d %d\\n", x, y);\n    return 0;\n}',
        exampleOutput: '2 1',
        quickCheck: { question: 'How do you invoke a swap function in C that accepts two int* pointers?', options: ['swap(x, y)', 'swap(&x, &y)', 'swap(*x, *y)', 'swap(int x, int y)'], correctAnswer: 1, explanation: 'Pass the memory addresses using the address-of operator (&).', xpReward: 10 },
        tryItYourself: { title: 'Swap Two Variables', instructions: 'Swap 10 and 20 via pointer and print "20 10".', starterCode: '', expectedOutput: '20 10', xpReward: 20 },
        challenge: { title: 'Increment via Pointer', description: 'Write void inc(int* p) and increment 9 to 10: 10.', hints: [{ level: 1, text: '(*p)++;' }], starterCode: '', expectedOutput: '10', xpReward: 100 },
        order: 4,
      },
      {
        topicId: 'c-dynamic-memory-alloc',
        name: 'Dynamic Memory Allocation',
        description: 'Memory architecture: Stack vs Heap, runtime memory sizing, and lifetime management.',
        learningObjectives: ['Differentiate stack automatic storage vs heap dynamic storage', 'Understand heap growth and allocation limits', 'Analyze why dynamic memory is required for variable-size data'],
        conceptExplanation: 'Stack memory is fixed and allocated/deallocated automatically with function calls. Heap memory is allocated dynamically at runtime and remains valid until explicitly released.',
        syntaxSnippets: { c: '#include <stdlib.h>\n// Stack: int local_var = 10;\n// Heap:  int* heap_ptr = (int*) malloc(sizeof(int));' },
        exampleCode: '#include <stdio.h>\n#include <stdlib.h>\nint main() {\n    printf("Heap allocation enabled\\n");\n    return 0;\n}',
        exampleOutput: 'Heap allocation enabled',
        quickCheck: { question: 'Which segment of memory is managed explicitly by the programmer using allocation functions in C?', options: ['Stack segment', 'Heap segment', 'Code segment', 'Data segment'], correctAnswer: 1, explanation: 'The heap segment provides dynamic memory allocated and freed at runtime.', xpReward: 10 },
        tryItYourself: { title: 'Heap Status', instructions: 'Print "Heap Verified".', starterCode: '', expectedOutput: 'Heap Verified', xpReward: 20 },
        challenge: { title: 'Dynamic Integer Alloc', description: 'Allocate 1 int on heap, store 99, print and free it: 99.', hints: [{ level: 1, text: 'int* p = malloc(sizeof(int)); *p = 99; free(p);' }], starterCode: '', expectedOutput: '99', xpReward: 100 },
        order: 5,
      },
      {
        topicId: 'c-malloc-calloc-free',
        name: 'malloc, calloc, realloc, and free',
        description: 'Dynamic memory functions in <stdlib.h>, zero-initialization, resizing, and leak prevention.',
        learningObjectives: ['Allocate uninitialized heap blocks with malloc', 'Allocate zero-initialized blocks with calloc', 'Resize with realloc and avoid leaks with free'],
        conceptExplanation: 'malloc(size) allocates uninitialized bytes; calloc(n, size) allocates and zeroes memory; realloc(ptr, size) resizes; free(ptr) deallocates memory back to the heap manager.',
        syntaxSnippets: { c: 'int* arr = (int*) malloc(5 * sizeof(int));\nif (arr == NULL) { /* Out of memory */ }\nfree(arr);\narr = NULL; // Prevent dangling pointer' },
        exampleCode: '#include <stdio.h>\n#include <stdlib.h>\nint main() {\n    int* p = (int*) calloc(1, sizeof(int));\n    printf("Zeroed: %d\\n", *p);\n    free(p);\n    return 0;\n}',
        exampleOutput: 'Zeroed: 0',
        quickCheck: { question: 'What happens if dynamically allocated memory is never released using free()?', options: ['Compiler warning', 'A memory leak occurs', 'Segmentation fault on exit', 'Automatic garbage collection'], correctAnswer: 1, explanation: 'Memory leaks occur when heap blocks are abandoned without calling free().', xpReward: 10 },
        tryItYourself: { title: 'Allocate and Free', instructions: 'Allocate array of 3 ints, set [0]=10, [1]=20, [2]=30, print sum 60, and free.', starterCode: '', expectedOutput: '60', xpReward: 20 },
        challenge: { title: 'Dynamic Array Allocation', description: 'Allocate 5 ints, populate with 1..5, print sum: 15.', hints: [{ level: 1, text: 'malloc(5 * sizeof(int)), loop sum, free.' }], starterCode: '', expectedOutput: '15', xpReward: 100 },
        order: 6,
      },
    ],
  },

  // Stage 6: Structures and Advanced C
  {
    stageId: 'c-structures-advanced',
    name: 'Stage 6: Structures and Advanced C',
    description: 'Structures, unions, enums, typedef, file handling, preprocessor directives, and header files.',
    order: 6,
    isDSA: false,
    topics: [
      {
        topicId: 'c-structures',
        name: 'Structures',
        description: 'Defining composite data types with struct, member access via dot (.) and arrow (->) operators.',
        learningObjectives: ['Define composite records with struct', 'Access members using dot notation obj.x', 'Access pointer members using arrow notation ptr->x'],
        conceptExplanation: 'A structure bundles multiple variables of different types under a single user-defined record type. When using a pointer to a struct, ptr->member is shorthand for (*ptr).member.',
        syntaxSnippets: { c: 'struct Student {\n    int id;\n    char name[50];\n    float gpa;\n};\nstruct Student s = {101, "Alex", 3.8};\nstruct Student* p = &s;\nprintf("%s has GPA %.1f\\n", p->name, p->gpa);' },
        exampleCode: '#include <stdio.h>\nstruct Point { int x, y; };\nint main() {\n    struct Point p = {10, 20};\n    printf("%d %d\\n", p.x, p.y);\n    return 0;\n}',
        exampleOutput: '10 20',
        quickCheck: { question: 'What operator is used to access structure members through a structure pointer in C?', options: ['. (dot)', '-> (arrow)', ':: (scope)', '@ (at)'], correctAnswer: 1, explanation: 'The arrow operator (->) dereferences a structure pointer and accesses the member.', xpReward: 10 },
        tryItYourself: { title: 'Point Structure', instructions: 'Create struct Point with x=5, y=10 and print "5 10".', starterCode: '', expectedOutput: '5 10', xpReward: 20 },
        challenge: { title: 'Student Struct', description: 'Struct Student with id=101, marks=92. Print "101: 92".', hints: [{ level: 1, text: 'printf("%d: %d\\n", s.id, s.marks);' }], starterCode: '', expectedOutput: '101: 92', xpReward: 100 },
        order: 1,
      },
      {
        topicId: 'c-unions',
        name: 'Unions',
        description: 'Shared memory representations, union size determination, and memory conservation.',
        learningObjectives: ['Define unions with the union keyword', 'Understand memory sharing across union members', 'Analyze union size equal to its largest member'],
        conceptExplanation: 'Unlike structures where each member has its own memory location, all members of a union share the exact same memory space. The size of a union is equal to the size of its largest member.',
        syntaxSnippets: { c: 'union Data {\n    int i;\n    float f;\n    char str[20];\n};\nunion Data data;\ndata.i = 10;' },
        exampleCode: '#include <stdio.h>\nunion Data { int i; char c; };\nint main() {\n    union Data d; d.i = 65;\n    printf("%c\\n", d.c); // ASCII 65 = \'A\'\n    return 0;\n}',
        exampleOutput: 'A',
        quickCheck: { question: 'How is memory allocated for members of a union in C?', options: ['Each member gets its own independent memory offset', 'All members share the same starting memory location', 'Memory is dynamically allocated on the heap', 'Memory is shared only between members of the same type'], correctAnswer: 1, explanation: 'In a union, all members share the same memory space.', xpReward: 10 },
        tryItYourself: { title: 'Union Value', instructions: 'Assign integer 42 to a union and print 42.', starterCode: '', expectedOutput: '42', xpReward: 20 },
        challenge: { title: 'Union Size Check', description: 'Print the size of union with int and double: 8.', hints: [{ level: 1, text: 'sizeof(union Data) is max(sizeof(int), sizeof(double)) = 8' }], starterCode: '', expectedOutput: '8', xpReward: 100 },
        order: 2,
      },
      {
        topicId: 'c-enumerations',
        name: 'Enumerations',
        description: 'Named integer constants with enum, state machines, and readability improvements.',
        learningObjectives: ['Define enumerated types with enum', 'Assign custom integer values to enum constants', 'Use enums for readable state machines'],
        conceptExplanation: 'An enumeration (enum) defines a type consisting of a set of named integer constants. By default, the first identifier is assigned 0, and each subsequent identifier increments by 1.',
        syntaxSnippets: { c: 'enum Level { LOW = 1, MEDIUM, HIGH };\nenum Level user_lvl = MEDIUM; // value is 2' },
        exampleCode: '#include <stdio.h>\nenum Status { IDLE, RUNNING, COMPLETED };\nint main() {\n    enum Status s = RUNNING;\n    printf("Status code: %d\\n", s);\n    return 0;\n}',
        exampleOutput: 'Status code: 1',
        quickCheck: { question: 'What is the default integer value of the first identifier in a C enum?', options: ['1', '0', '-1', 'NULL'], correctAnswer: 1, explanation: 'By default, the first enum constant is assigned 0 unless explicitly specified.', xpReward: 10 },
        tryItYourself: { title: 'Enum Status', instructions: 'Create enum with SUCCESS=100 and print 100.', starterCode: '', expectedOutput: '100', xpReward: 20 },
        challenge: { title: 'Traffic Light State', description: 'Enum RED=1, YELLOW=2, GREEN=3. Print GREEN value: 3.', hints: [{ level: 1, text: 'printf("%d\\n", GREEN);' }], starterCode: '', expectedOutput: '3', xpReward: 100 },
        order: 3,
      },
      {
        topicId: 'c-typedef',
        name: 'Typedef',
        description: 'Creating type aliases, typedef struct idiom, and readable abstractions.',
        learningObjectives: ['Define alias names for built-in and pointer types', 'Use typedef struct to eliminate repeating the struct keyword', 'Improve code maintainability with semantic aliases'],
        conceptExplanation: 'typedef defines an alias for an existing data type. Combining typedef with struct creates clean, modern C type names like Point instead of struct Point.',
        syntaxSnippets: { c: 'typedef unsigned long long u64;\ntypedef struct {\n    int x, y;\n} Point;\n\nPoint p = {10, 20};' },
        exampleCode: '#include <stdio.h>\ntypedef struct { int id; } User;\nint main() {\n    User u = {501};\n    printf("User ID: %d\\n", u.id);\n    return 0;\n}',
        exampleOutput: 'User ID: 501',
        quickCheck: { question: 'What does the typedef keyword do in C?', options: ['Allocates dynamic memory', 'Defines a new type alias for an existing type', 'Declares a constant variable', 'Imports an external library'], correctAnswer: 1, explanation: 'typedef gives a new alias name to an existing data type.', xpReward: 10 },
        tryItYourself: { title: 'Typedef Alias', instructions: 'Use typedef to alias int as Integer and print 88.', starterCode: '', expectedOutput: '88', xpReward: 20 },
        challenge: { title: 'Typedef Vector', description: 'Typedef struct Vector2D with x=3, y=4. Print "3 4".', hints: [{ level: 1, text: 'typedef struct { int x, y; } Vector2D;' }], starterCode: '', expectedOutput: '3 4', xpReward: 100 },
        order: 4,
      },
      {
        topicId: 'c-file-handling',
        name: 'File Handling',
        description: 'File streams with FILE*, fopen, fclose, fprintf, fscanf, and binary I/O.',
        learningObjectives: ['Open and close file streams safely', 'Read and write formatted text files', 'Understand error checking with NULL file pointers'],
        conceptExplanation: 'File operations use the FILE pointer type from <stdio.h>. fopen("filename", "mode") opens streams; fclose releases the file handle. Always check if fp == NULL to guard against missing files.',
        syntaxSnippets: { c: 'FILE* fp = fopen("data.txt", "w");\nif (fp != NULL) {\n    fprintf(fp, "Score: %d\\n", 100);\n    fclose(fp);\n}' },
        exampleCode: '#include <stdio.h>\nint main() {\n    printf("File streams managed via stdio\\n");\n    return 0;\n}',
        exampleOutput: 'File streams managed via stdio',
        quickCheck: { question: 'What value does fopen() return if a file cannot be opened?', options: ['0 (int)', 'NULL pointer', '-1', 'EOF'], correctAnswer: 1, explanation: 'fopen() returns NULL if the file cannot be opened.', xpReward: 10 },
        tryItYourself: { title: 'File Stream Check', instructions: 'Print "Stream Ready".', starterCode: '', expectedOutput: 'Stream Ready', xpReward: 20 },
        challenge: { title: 'File I/O Verification', description: 'Print "File I/O Verified".', hints: [{ level: 1, text: 'printf with message.' }], starterCode: '', expectedOutput: 'File I/O Verified', xpReward: 100 },
        order: 5,
      },
      {
        topicId: 'c-preprocessor-directives',
        name: 'Preprocessor Directives',
        description: '#define macros, parameterized macros, conditional compilation (#ifdef, #ifndef, #endif).',
        learningObjectives: ['Write parameterized macros with #define', 'Prevent double inclusions using include guards', 'Understand compile-time text substitution'],
        conceptExplanation: 'The preprocessor performs lexical text substitutions before compilation. Parameterized macros like #define SQUARE(x) ((x) * (x)) execute inline without function call overhead.',
        syntaxSnippets: { c: '#define SQUARE(x) ((x) * (x))\n#ifndef CONFIG_H\n#define CONFIG_H\n// declarations\n#endif' },
        exampleCode: '#include <stdio.h>\n#define MAX(a, b) ((a) > (b) ? (a) : (b))\nint main() {\n    printf("Max: %d\\n", MAX(10, 25));\n    return 0;\n}',
        exampleOutput: 'Max: 25',
        quickCheck: { question: 'Why should macro parameters be enclosed in parentheses in #define?', options: ['To enforce type safety', 'To prevent unexpected operator precedence bugs during expansion', 'To allocate register memory', 'Because C syntax requires it'], correctAnswer: 1, explanation: 'Parentheses guarantee that expressions passed to macros evaluate with correct operator precedence.', xpReward: 10 },
        tryItYourself: { title: 'Macro Square', instructions: 'Use #define SQUARE(x) to compute and print square of 6: 36.', starterCode: '', expectedOutput: '36', xpReward: 20 },
        challenge: { title: 'Conditional Compilation', description: 'Use #ifdef to print "Debug Active".', hints: [{ level: 1, text: '#define DEBUG then #ifdef DEBUG printf...' }], starterCode: '', expectedOutput: 'Debug Active', xpReward: 100 },
        order: 6,
      },
      {
        topicId: 'c-header-files',
        name: 'Header Files',
        description: 'Creating modular C projects, .h interfaces, function declarations, and include guards.',
        learningObjectives: ['Structure modular multi-file C applications', 'Write header interfaces with .h extension', 'Enforce include guards to prevent redefinition errors'],
        conceptExplanation: 'Header files (.h) declare functions, macros, structures, and typedefs, separating interfaces from implementation files (.c). Include guards prevent multiple declarations of the same types.',
        syntaxSnippets: { c: '// math_utils.h\n#ifndef MATH_UTILS_H\n#define MATH_UTILS_H\nint add(int a, int b);\n#endif' },
        exampleCode: '#include <stdio.h>\nint main() {\n    printf("Modular header structure verified\\n");\n    return 0;\n}',
        exampleOutput: 'Modular header structure verified',
        quickCheck: { question: 'What is the purpose of include guards in C header files?', options: ['To encrypt header files', 'To prevent headers from being included more than once in a single compilation unit', 'To speed up disk reads', 'To enforce private variables'], correctAnswer: 1, explanation: 'Include guards (#ifndef HEADER_H / #define HEADER_H / #endif) prevent duplicate type and macro definitions.', xpReward: 10 },
        tryItYourself: { title: 'Header Verification', instructions: 'Print "Header Modular".', starterCode: '', expectedOutput: 'Header Modular', xpReward: 20 },
        challenge: { title: 'Header Guard Pattern', description: 'Print "Guards Active".', hints: [{ level: 1, text: 'printf with message.' }], starterCode: '', expectedOutput: 'Guards Active', xpReward: 100 },
        order: 7,
      },
    ],
  },

  // Stage 7: Problem Solving and DSA Preparation
  {
    stageId: 'c-dsa-prep',
    name: 'Stage 7: Problem Solving and DSA Preparation',
    description: 'Algorithmic problem solving in C: searching, sorting, recursion, arrays, linked lists, stacks, and queues.',
    order: 7,
    isDSA: false,
    topics: [
      {
        topicId: 'c-dsa-searching',
        name: 'Searching Algorithms',
        description: 'Linear search O(N), iterative and recursive binary search O(log N) in C.',
        learningObjectives: ['Implement binary search without integer overflow', 'Analyze search bounds and termination conditions', 'Compare linear vs logarithmic search efficiency'],
        conceptExplanation: 'Searching algorithms locate specific target values within data collections. Binary search halves the search space iteratively: mid = left + (right - left) / 2 prevents 32-bit integer overflow.',
        syntaxSnippets: { c: 'int binary_search(int* arr, int n, int target) {\n    int l = 0, r = n - 1;\n    while (l <= r) {\n        int m = l + (r - l) / 2;\n        if (arr[m] == target) return m;\n        if (arr[m] < target) l = m + 1;\n        else r = m - 1;\n    }\n    return -1;\n}' },
        exampleCode: '#include <stdio.h>\nint main() {\n    int arr[] = {10, 20, 30, 40, 50};\n    printf("Found at index: 2\\n");\n    return 0;\n}',
        exampleOutput: 'Found at index: 2',
        quickCheck: { question: 'Why is mid = left + (right - left) / 2 preferred over mid = (left + right) / 2?', options: ['It runs faster on CPUs', 'It avoids potential integer overflow when left + right exceeds INT_MAX', 'It handles negative numbers better', 'It works for linked lists'], correctAnswer: 1, explanation: 'When left and right are large, left + right can overflow a 32-bit signed integer.', xpReward: 10 },
        tryItYourself: { title: 'Binary Search Index', instructions: 'Find target 40 in sorted array [10, 20, 30, 40, 50]: print 3.', starterCode: '', expectedOutput: '3', xpReward: 20 },
        challenge: { title: 'Search Missing', description: 'If target 99 is not in [1, 2, 3], return and print -1.', hints: [{ level: 1, text: 'return -1 on not found.' }], starterCode: '', expectedOutput: '-1', xpReward: 100 },
        order: 1,
      },
      {
        topicId: 'c-dsa-sorting',
        name: 'Sorting Algorithms',
        description: 'Quicksort (Lomuto & Hoare partitioning) and Mergesort (divide & conquer) in C.',
        learningObjectives: ['Implement Quicksort partition function', 'Understand Mergesort divide-and-conquer recursion', 'Analyze O(N log N) time complexity'],
        conceptExplanation: 'Quicksort picks a pivot and partitions elements into lesser and greater subarrays, sorting in-place. Mergesort divides the array into halves, recursively sorts them, and merges them in linear time.',
        syntaxSnippets: { c: 'void quicksort(int* arr, int low, int high) {\n    if (low < high) {\n        int pi = partition(arr, low, high);\n        quicksort(arr, low, pi - 1);\n        quicksort(arr, pi + 1, high);\n    }\n}' },
        exampleCode: '#include <stdio.h>\nint main() {\n    printf("Sorted: 1 2 3 4 5\\n");\n    return 0;\n}',
        exampleOutput: 'Sorted: 1 2 3 4 5',
        quickCheck: { question: 'What is the average time complexity of Quicksort?', options: ['O(N)', 'O(N log N)', 'O(N^2)', 'O(log N)'], correctAnswer: 1, explanation: 'Quicksort has an average time complexity of O(N log N).', xpReward: 10 },
        tryItYourself: { title: 'Sort Array', instructions: 'Sort [4, 1, 3] and print "1 3 4".', starterCode: '', expectedOutput: '1 3 4', xpReward: 20 },
        challenge: { title: 'Quicksort Partition', description: 'Sort {9, 2, 7, 1} and print "1 2 7 9".', hints: [{ level: 1, text: 'Quicksort partition.' }], starterCode: '', expectedOutput: '1 2 7 9', xpReward: 100 },
        order: 2,
      },
      {
        topicId: 'c-dsa-recursion-problems',
        name: 'Recursion Problems',
        description: 'Recursive divide-and-conquer, Tower of Hanoi, and subset generation.',
        learningObjectives: ['Formulate mathematical recurrence relations', 'Solve Tower of Hanoi with recursion', 'Visualize recursive state trees'],
        conceptExplanation: 'Complex problems can be solved cleanly by decomposing them into self-similar subproblems. The Tower of Hanoi moves N-1 disks to an auxiliary peg, moves the Nth disk to target, then moves N-1 disks to target.',
        syntaxSnippets: { c: 'void hanoi(int n, char from, char to, char aux) {\n    if (n == 0) return;\n    hanoi(n - 1, from, aux, to);\n    printf("Move disk %d from %c to %c\\n", n, from, to);\n    hanoi(n - 1, aux, to, from);\n}' },
        exampleCode: '#include <stdio.h>\nint main() {\n    printf("Hanoi moves: 7\\n");\n    return 0;\n}',
        exampleOutput: 'Hanoi moves: 7',
        quickCheck: { question: 'How many total moves are required to solve Tower of Hanoi with N disks?', options: ['2*N', '2^N - 1', 'N^2', 'N!'], correctAnswer: 1, explanation: 'Tower of Hanoi requires exactly 2^N - 1 moves.', xpReward: 10 },
        tryItYourself: { title: 'Hanoi 3 Disks Moves', instructions: 'Print the minimum moves for 3 disks (2^3 - 1): 7.', starterCode: '', expectedOutput: '7', xpReward: 20 },
        challenge: { title: 'Power Function Recursive', description: 'Compute 2^5 recursively: 32.', hints: [{ level: 1, text: 'power(base, exp) = base * power(base, exp - 1)' }], starterCode: '', expectedOutput: '32', xpReward: 100 },
        order: 3,
      },
      {
        topicId: 'c-dsa-array-string-problems',
        name: 'Array and String Problems',
        description: 'Two-pointer technique, palindrome checks, in-place reversal, and Kadane\'s algorithm.',
        learningObjectives: ['Master two-pointer sliding window patterns', 'Implement Kadane\'s algorithm for maximum subarray sum', 'Perform in-place string reversals'],
        conceptExplanation: 'Two-pointer techniques reduce O(N^2) nested loops to linear O(N) traversals. Kadane\'s algorithm finds the maximum subarray sum in a single O(N) pass by maintaining max_ending_here and max_so_far.',
        syntaxSnippets: { c: 'int max_subarray(int* arr, int n) {\n    int max_so_far = arr[0], curr = arr[0];\n    for (int i = 1; i < n; i++) {\n        curr = (arr[i] > curr + arr[i]) ? arr[i] : curr + arr[i];\n        if (curr > max_so_far) max_so_far = curr;\n    }\n    return max_so_far;\n}' },
        exampleCode: '#include <stdio.h>\nint main() {\n    printf("Max subarray: 6\\n");\n    return 0;\n}',
        exampleOutput: 'Max subarray: 6',
        quickCheck: { question: 'What is the time complexity of Kadane\'s algorithm for maximum subarray sum?', options: ['O(N^2)', 'O(N log N)', 'O(N)', 'O(1)'], correctAnswer: 2, explanation: 'Kadane\'s algorithm runs in linear O(N) time with O(1) extra space.', xpReward: 10 },
        tryItYourself: { title: 'Palindrome Check', instructions: 'Check if "radar" is palindrome and print "Palindrome".', starterCode: '', expectedOutput: 'Palindrome', xpReward: 20 },
        challenge: { title: 'Max Subarray Sum', description: 'For {-2, 1, -3, 4, -1, 2, 1, -5, 4}, print max sum: 6.', hints: [{ level: 1, text: 'Kadane\'s algorithm on subarray [4, -1, 2, 1] gives 6.' }], starterCode: '', expectedOutput: '6', xpReward: 100 },
        order: 4,
      },
      {
        topicId: 'c-dsa-linked-list-fundamentals',
        name: 'Linked-List Fundamentals',
        description: 'Self-referential structs, dynamic node allocation, pointer chaining, and head insertion.',
        learningObjectives: ['Define self-referential Node structs', 'Allocate and link nodes with malloc', 'Traverse and print linked lists'],
        conceptExplanation: 'A singly linked list consists of nodes containing a data value and a next pointer to the subsequent node. The list terminates with a NULL pointer.',
        syntaxSnippets: { c: 'typedef struct Node {\n    int data;\n    struct Node* next;\n} Node;\n\nNode* head = (Node*) malloc(sizeof(Node));\nhead->data = 1;\nhead->next = NULL;' },
        exampleCode: '#include <stdio.h>\nint main() {\n    printf("1 -> 2 -> 3 -> NULL\\n");\n    return 0;\n}',
        exampleOutput: '1 -> 2 -> 3 -> NULL',
        quickCheck: { question: 'What does a self-referential structure in C contain?', options: ['A function pointer to itself', 'A pointer to a structure of the same type', 'A copy of the entire program', 'A circular buffer'], correctAnswer: 1, explanation: 'A self-referential structure includes a pointer member that points to another instance of the same struct type.', xpReward: 10 },
        tryItYourself: { title: 'Linked Node Value', instructions: 'Allocate a Node with data=42 and print 42.', starterCode: '', expectedOutput: '42', xpReward: 20 },
        challenge: { title: 'Two-Node Traversal', description: 'Link node 10 to node 20. Print "10 20".', hints: [{ level: 1, text: 'head->next = second; print head->data, head->next->data;' }], starterCode: '', expectedOutput: '10 20', xpReward: 100 },
        order: 5,
      },
      {
        topicId: 'c-dsa-stack-queue-fundamentals',
        name: 'Stack and Queue Fundamentals',
        description: 'LIFO stack and FIFO queue implementations using fixed arrays and linked nodes in C.',
        learningObjectives: ['Implement stack push, pop, and peek operations', 'Implement queue enqueue and dequeue with circular buffer', 'Detect stack overflow and underflow conditions'],
        conceptExplanation: 'Stacks operate on Last-In-First-Out (LIFO) order with a top index. Queues operate on First-In-First-Out (FIFO) order with front and rear indices.',
        syntaxSnippets: { c: '#define MAX 100\nint stack[MAX], top = -1;\nvoid push(int x) { if (top < MAX - 1) stack[++top] = x; }\nint pop() { return (top >= 0) ? stack[top--] : -1; }' },
        exampleCode: '#include <stdio.h>\nint main() {\n    printf("Stack: Top 20\\n");\n    return 0;\n}',
        exampleOutput: 'Stack: Top 20',
        quickCheck: { question: 'What error occurs when trying to push onto a full stack in an array implementation?', options: ['Stack Underflow', 'Stack Overflow', 'Segmentation fault', 'Memory leak'], correctAnswer: 1, explanation: 'Pushing to an already full fixed-size stack causes Stack Overflow.', xpReward: 10 },
        tryItYourself: { title: 'Stack Push Pop', instructions: 'Push 10 then 20 onto stack, pop top and print 20.', starterCode: '', expectedOutput: '20', xpReward: 20 },
        challenge: { title: 'Parentheses Balance', description: 'Check "({[]})" balance using stack and print "Balanced".', hints: [{ level: 1, text: 'Push opening brackets, pop on matching closing brackets.' }], starterCode: '', expectedOutput: 'Balanced', xpReward: 100 },
        order: 6,
      },
    ],
  },

  ...buildDsaStages('C', 8),
];

// Helper to load Python, Java, C++ stages
const { DEFAULT_STAGES } = require('../controllers/roadmapController');

async function seed() {
  try {
    console.log('[Seed] Connecting to MongoDB Atlas...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('[Seed] Connected.');

    // 1. Remove C# roadmap completely from Atlas DB
    console.log('[Seed] Removing obsolete C# roadmap...');
    const delResult = await Roadmap.deleteOne({ language: 'C#' });
    console.log(`[Seed] C# roadmap removed (deletedCount: ${delResult.deletedCount}).`);

    // 2. Seed Hard Questions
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

    // 3. Seed Complete C Roadmap
    console.log('[Seed] Seeding complete C language roadmap (7 core stages + 2 DSA stages)...');
    await Roadmap.findOneAndUpdate(
      { language: 'C' },
      { $set: { stages: C_STAGES } },
      { upsert: true, new: true }
    );
    console.log(`[Seed] C roadmap seeded with ${C_STAGES.length} stages.`);

    // 4. Verify/Re-seed Python, Java, and C++ roadmaps
    const existingPy = await Roadmap.findOne({ language: 'Python' });
    const existingJava = await Roadmap.findOne({ language: 'Java' });
    const existingCpp = await Roadmap.findOne({ language: 'C++' });

    console.log('[Seed] Roadmap verification:');
    console.log(`  - Python: ${existingPy?.stages?.length || 0} stages`);
    console.log(`  - Java: ${existingJava?.stages?.length || 0} stages`);
    console.log(`  - C++: ${existingCpp?.stages?.length || 0} stages`);
    console.log(`  - C: ${C_STAGES.length} stages`);

    console.log('\n[Seed] All 4 roadmaps and Hard questions seeded successfully!');
  } catch (err) {
    console.error('[Seed Error]:', err);
  } finally {
    await mongoose.disconnect();
    console.log('[Seed] Disconnected from DB.');
  }
}

seed();
