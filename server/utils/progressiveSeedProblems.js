/**
 * CodeCraft: 3 Progressive Seed Problems (Novice, Apprentice, Warrior)
 * Complete with multi-language starter templates, reference solutions,
 * visible test cases, and hidden edge cases.
 */

const PROGRESSIVE_PROBLEMS = [
  // =========================================================================
  // TIER 1: NOVICE — The Battery Saver Mode
  // =========================================================================
  {
    id: 'quest-novice-01',
    tierNumber: 1,
    tierName: 'Novice',
    title: 'The Battery Saver Mode',
    slug: 'battery-saver-mode',
    technicalTopic: 'Conditionals & Thresholds',
    difficulty: 'Easy',
    xpReward: 50,
    coinReward: 10,
    storyLore:
      'Your tactical cyberdeck is running on auxiliary power during a nighttime server raid. Auxiliary reserves are rapidly draining, and the onboard battery regulator needs a lightning-fast firmware governor. Given an integer battery percentage B (0 to 100), implement the governor: output "Ultra Low Power" if B < 20, "Normal" if 20 <= B <= 80, and "Full Juice" if B > 80.',
    interviewSpec: {
      description:
        'Given a single integer B representing battery percentage (0 <= B <= 100), output the corresponding power profile string according to threshold guidelines.',
      inputFormat: 'A single integer B on standard input (0 <= B <= 100).',
      outputFormat: 'Print "Ultra Low Power", "Normal", or "Full Juice" (case-sensitive).',
      constraints: '0 <= B <= 100 | Time limit: 1.0s | Memory limit: 256MB',
      complexity: 'Time: O(1) | Space: O(1)',
      examples: [
        { input: '14', output: 'Ultra Low Power', explanation: '14 is strictly less than 20.' },
        { input: '50', output: 'Normal', explanation: '50 is between 20 and 80 inclusive.' },
        { input: '95', output: 'Full Juice', explanation: '95 is strictly greater than 80.' },
      ],
    },
    testCases: [
      { input: '14', expectedOutput: 'Ultra Low Power', isHidden: false },
      { input: '50', expectedOutput: 'Normal', isHidden: false },
      { input: '95', expectedOutput: 'Full Juice', isHidden: false },
      { input: '20', expectedOutput: 'Normal', isHidden: true }, // Boundary lower inclusive
      { input: '80', expectedOutput: 'Normal', isHidden: true }, // Boundary upper inclusive
      { input: '0', expectedOutput: 'Ultra Low Power', isHidden: true }, // Minimum bound
      { input: '100', expectedOutput: 'Full Juice', isHidden: true }, // Maximum bound
    ],
    starterTemplates: {
      python: `import sys

def solve():
    raw = sys.stdin.read().strip()
    if not raw:
        return
    b = int(raw)
    # Write your battery power governor logic here:
    # - Output "Ultra Low Power" if b < 20
    # - Output "Normal" if 20 <= b <= 80
    # - Output "Full Juice" if b > 80
    pass

if __name__ == '__main__':
    solve()
`,
      javascript: `const fs = require('fs');

function solve() {
    const raw = fs.readFileSync(0, 'utf-8').trim();
    if (!raw) return;
    const b = parseInt(raw, 10);
    // Write your battery power governor logic here:
    // Output "Ultra Low Power", "Normal", or "Full Juice"
}

solve();
`,
      cpp: `#include <iostream>
using namespace std;

int main() {
    int b;
    if (cin >> b) {
        // Write your solution here
    }
    return 0;
}
`,
      java: `import java.util.Scanner;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextInt()) {
            int b = sc.nextInt();
            // Write your solution here
        }
    }
}
`,
    },
    referenceSolutions: {
      python: `import sys

def solve():
    raw = sys.stdin.read().strip()
    if not raw:
        return
    b = int(raw)
    if b < 20:
        print("Ultra Low Power")
    elif b <= 80:
        print("Normal")
    else:
        print("Full Juice")

if __name__ == '__main__':
    solve()
`,
      javascript: `const fs = require('fs');

function solve() {
    const raw = fs.readFileSync(0, 'utf-8').trim();
    if (!raw) return;
    const b = parseInt(raw, 10);
    if (b < 20) {
        console.log('Ultra Low Power');
    } else if (b <= 80) {
        console.log('Normal');
    } else {
        console.log('Full Juice');
    }
}

solve();
`,
      cpp: `#include <iostream>
using namespace std;

int main() {
    int b;
    if (cin >> b) {
        if (b < 20) cout << "Ultra Low Power" << endl;
        else if (b <= 80) cout << "Normal" << endl;
        else cout << "Full Juice" << endl;
    }
    return 0;
}
`,
      java: `import java.util.Scanner;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextInt()) {
            int b = sc.nextInt();
            if (b < 20) System.out.println("Ultra Low Power");
            else if (b <= 80) System.out.println("Normal");
            else System.out.println("Full Juice");
        }
    }
}
`,
    },
  },

  // =========================================================================
  // TIER 2: APPRENTICE — Beacon Palindrome Checksum
  // =========================================================================
  {
    id: 'quest-apprentice-02',
    tierNumber: 2,
    tierName: 'Apprentice',
    title: 'Beacon Palindrome Checksum',
    slug: 'beacon-palindrome-checksum',
    technicalTopic: 'Loops & Two-Pointer Strings',
    difficulty: 'Medium',
    xpReward: 100,
    coinReward: 25,
    storyLore:
      'Deep space satellite relays are beaming telemetry packets through cosmic radiation. Corrupted electromagnetic noise frequently inverts radio frames. To verify beacon integrity, filter out all non-alphanumeric noise and test whether the transmission reads identically forward and backward (case-insensitive). If intact, output "CLEARED"; otherwise, output "CORRUPTED".',
    interviewSpec: {
      description:
        'Given a string S containing ASCII characters, determine if it is a palindrome considering only alphanumeric characters and ignoring cases.',
      inputFormat: 'A single line containing string S on standard input.',
      outputFormat: 'Print "CLEARED" if palindrome, otherwise "CORRUPTED".',
      constraints: '0 <= length(S) <= 10^5 | Time limit: 1.0s | Memory limit: 256MB',
      complexity: 'Time: O(N) | Space: O(1) two-pointer',
      examples: [
        { input: 'radar', output: 'CLEARED', explanation: 'Reads the same forward and reverse.' },
        { input: 'cipher', output: 'CORRUPTED', explanation: 'Reverse is rehpic != cipher.' },
        { input: 'A man, a plan, a canal: Panama', output: 'CLEARED', explanation: 'Alphanumeric characters form amanaplanacanalpanama.' },
      ],
    },
    testCases: [
      { input: 'radar', expectedOutput: 'CLEARED', isHidden: false },
      { input: 'cipher', expectedOutput: 'CORRUPTED', isHidden: false },
      { input: 'A man, a plan, a canal: Panama', expectedOutput: 'CLEARED', isHidden: false },
      { input: ' ', expectedOutput: 'CLEARED', isHidden: true }, // Empty alphanumeric string is valid
      { input: '0P', expectedOutput: 'CORRUPTED', isHidden: true }, // Digit and character mismatch
      { input: 'Was it a car or a cat I saw?', expectedOutput: 'CLEARED', isHidden: true }, // Multi-word sentence
      { input: 'race a car', expectedOutput: 'CORRUPTED', isHidden: true }, // Near-match edge failure
    ],
    starterTemplates: {
      python: `import sys

def solve():
    raw = sys.stdin.read()
    # Write your palindrome checksum logic here:
    # Print "CLEARED" if valid palindrome, else "CORRUPTED"
    pass

if __name__ == '__main__':
    solve()
`,
      javascript: `const fs = require('fs');

function solve() {
    const raw = fs.readFileSync(0, 'utf-8');
    // Write your palindrome checksum logic here:
    // Print "CLEARED" if valid palindrome, else "CORRUPTED"
}

solve();
`,
      cpp: `#include <iostream>
#include <string>
#include <cctype>
using namespace std;

int main() {
    string s;
    getline(cin, s);
    // Write your two-pointer palindrome solution here
    return 0;
}
`,
      java: `import java.util.Scanner;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.hasNextLine() ? sc.nextLine() : "";
        // Write your solution here
    }
}
`,
    },
    referenceSolutions: {
      python: `import sys

def solve():
    raw = sys.stdin.read()
    filtered = [ch.lower() for ch in raw if ch.isalnum()]
    left, right = 0, len(filtered) - 1
    is_pal = True
    while left < right:
        if filtered[left] != filtered[right]:
            is_pal = False
            break
        left += 1
        right -= 1
    print("CLEARED" if is_pal else "CORRUPTED")

if __name__ == '__main__':
    solve()
`,
      javascript: `const fs = require('fs');

function solve() {
    const raw = fs.readFileSync(0, 'utf-8');
    const filtered = raw.toLowerCase().replace(/[^a-z0-9]/g, '');
    let left = 0, right = filtered.length - 1;
    let isPal = true;
    while (left < right) {
        if (filtered[left] !== filtered[right]) {
            isPal = false;
            break;
        }
        left++;
        right--;
    }
    console.log(isPal ? 'CLEARED' : 'CORRUPTED');
}

solve();
`,
      cpp: `#include <iostream>
#include <string>
#include <cctype>
using namespace std;

int main() {
    string s;
    getline(cin, s);
    string clean = "";
    for (char c : s) {
        if (isalnum((unsigned char)c)) clean += tolower((unsigned char)c);
    }
    int l = 0, r = (int)clean.length() - 1;
    bool ok = true;
    while (l < r) {
        if (clean[l] != clean[r]) { ok = false; break; }
        l++; r--;
    }
    cout << (ok ? "CLEARED" : "CORRUPTED") << endl;
    return 0;
}
`,
      java: `import java.util.Scanner;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.hasNextLine() ? sc.nextLine() : "";
        StringBuilder sb = new StringBuilder();
        for (char c : s.toCharArray()) {
            if (Character.isLetterOrDigit(c)) {
                sb.append(Character.toLowerCase(c));
            }
        }
        String clean = sb.toString();
        int l = 0, r = clean.length() - 1;
        boolean ok = true;
        while (l < r) {
            if (clean.charAt(l) != clean.charAt(r)) {
                ok = false;
                break;
            }
            l++;
            r--;
        }
        System.out.println(ok ? "CLEARED" : "CORRUPTED");
    }
}
`,
    },
  },

  // =========================================================================
  // TIER 3: WARRIOR — Syntax Bracket Shield
  // =========================================================================
  {
    id: 'quest-warrior-03',
    tierNumber: 3,
    tierName: 'Warrior',
    title: 'Syntax Bracket Shield',
    slug: 'syntax-bracket-shield',
    technicalTopic: 'Stacks & Hash Maps',
    difficulty: 'Hard',
    xpReward: 150,
    coinReward: 40,
    storyLore:
      'An intrusion attempt is trying to inject malformed AST command payloads into the mainframe. The firewall gate must parse every bracket block in LIFO order before execution. Given a string S containing characters "(", ")", "{", "}", "[", "]", determine whether opening brackets are closed in the exact correct nested sequence. Print "VALID" if authorized, otherwise "INVALID".',
    interviewSpec: {
      description:
        'Given a string S containing just the characters "(", ")", "{", "}", "[", "]", determine if the input string is valid using a LIFO stack.',
      inputFormat: 'A single line containing bracket string S on standard input.',
      outputFormat: 'Print "VALID" if brackets are balanced, otherwise "INVALID".',
      constraints: '0 <= length(S) <= 10^5 | Characters in {"(", ")", "{", "}", "[", "]"} | Time limit: 1.0s | Memory limit: 256MB',
      complexity: 'Time: O(N) | Space: O(N) stack',
      examples: [
        { input: '{[()]}', output: 'VALID', explanation: 'All braces closed in proper nested order.' },
        { input: '([)]', output: 'INVALID', explanation: 'Square bracket closed before parenthesis.' },
        { input: '()[]{}', output: 'VALID', explanation: 'Adjacent valid bracket pairs.' },
      ],
    },
    testCases: [
      { input: '{[()]}', expectedOutput: 'VALID', isHidden: false },
      { input: '([)]', expectedOutput: 'INVALID', isHidden: false },
      { input: '()[]{}', expectedOutput: 'VALID', isHidden: false },
      { input: '(', expectedOutput: 'INVALID', isHidden: true }, // Unclosed single open bracket
      { input: ']', expectedOutput: 'INVALID', isHidden: true }, // Closing bracket with empty stack
      { input: '', expectedOutput: 'VALID', isHidden: true }, // Empty string is valid base case
      { input: '{[()()]}', expectedOutput: 'VALID', isHidden: true }, // Nested repeating balanced structure
    ],
    starterTemplates: {
      python: `import sys

def solve():
    raw = sys.stdin.read().strip()
    # Write your stack-based bracket validator here:
    # Print "VALID" if balanced, else "INVALID"
    pass

if __name__ == '__main__':
    solve()
`,
      javascript: `const fs = require('fs');

function solve() {
    const raw = fs.readFileSync(0, 'utf-8').trim();
    // Write your stack-based bracket validator here:
    // Print "VALID" if balanced, else "INVALID"
}

solve();
`,
      cpp: `#include <iostream>
#include <string>
#include <stack>
using namespace std;

int main() {
    string s;
    if (cin >> s) {
        // Write your stack solution here
    } else {
        cout << "VALID" << endl;
    }
    return 0;
}
`,
      java: `import java.util.Scanner;
import java.util.ArrayDeque;
import java.util.Deque;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.hasNext() ? sc.next().trim() : "";
        // Write your solution here
    }
}
`,
    },
    referenceSolutions: {
      python: `import sys

def solve():
    raw = sys.stdin.read().strip()
    if not raw:
        print("VALID")
        return
    stack = []
    pairs = {')': '(', '}': '{', ']': '['}
    for ch in raw:
        if ch in pairs:
            if not stack or stack[-1] != pairs[ch]:
                print("INVALID")
                return
            stack.pop()
        elif ch in pairs.values():
            stack.append(ch)
    print("VALID" if len(stack) == 0 else "INVALID")

if __name__ == '__main__':
    solve()
`,
      javascript: `const fs = require('fs');

function solve() {
    const raw = fs.readFileSync(0, 'utf-8').trim();
    if (!raw) {
        console.log('VALID');
        return;
    }
    const stack = [];
    const pairs = { ')': '(', '}': '{', ']': '[' };
    for (let i = 0; i < raw.length; i++) {
        const ch = raw[i];
        if (pairs[ch]) {
            if (stack.length === 0 || stack[stack.length - 1] !== pairs[ch]) {
                console.log('INVALID');
                return;
            }
            stack.pop();
        } else if (ch === '(' || ch === '{' || ch === '[') {
            stack.push(ch);
        }
    }
    console.log(stack.length === 0 ? 'VALID' : 'INVALID');
}

solve();
`,
      cpp: `#include <iostream>
#include <string>
#include <stack>
using namespace std;

int main() {
    string s;
    if (!(cin >> s) || s.empty()) {
        cout << "VALID" << endl;
        return 0;
    }
    stack<char> st;
    for (char c : s) {
        if (c == '(' || c == '{' || c == '[') {
            st.push(c);
        } else {
            if (st.empty()) { cout << "INVALID" << endl; return 0; }
            char top = st.top();
            if ((c == ')' && top != '(') ||
                (c == '}' && top != '{') ||
                (c == ']' && top != '[')) {
                cout << "INVALID" << endl;
                return 0;
            }
            st.pop();
        }
    }
    cout << (st.empty() ? "VALID" : "INVALID") << endl;
    return 0;
}
`,
      java: `import java.util.Scanner;
import java.util.ArrayDeque;
import java.util.Deque;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.hasNext() ? sc.next().trim() : "";
        if (s.isEmpty()) {
            System.out.println("VALID");
            return;
        }
        Deque<Character> st = new ArrayDeque<>();
        for (char c : s.toCharArray()) {
            if (c == '(' || c == '{' || c == '[') {
                st.push(c);
            } else {
                if (st.isEmpty()) {
                    System.out.println("INVALID");
                    return;
                }
                char top = st.pop();
                if ((c == ')' && top != '(') ||
                    (c == '}' && top != '{') ||
                    (c == ']' && top != '[')) {
                    System.out.println("INVALID");
                    return;
                }
            }
        }
        System.out.println(st.isEmpty() ? "VALID" : "INVALID");
    }
}
`,
    },
  },
];

module.exports = {
  PROGRESSIVE_PROBLEMS,
};
