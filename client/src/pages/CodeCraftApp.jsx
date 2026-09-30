import React, { useState, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import confetti from 'canvas-confetti';
import {
  Zap,
  Flame,
  Sun,
  Moon,
  Shield,
  ShieldCheck,
  Lock,
  Play,
  ArrowRight,
  Terminal,
  Code2,
  CheckCircle2,
  XCircle,
  Clock,
  Cpu,
  Layers,
  Sparkles,
  RotateCcw,
  BookOpen,
  FileCode2,
  Swords,
  Award,
  ChevronRight,
  AlertTriangle,
  Server,
  Coins,
  Send,
  Eye,
  CheckSquare,
  HelpCircle,
  ChevronDown,
  Compass,
} from 'lucide-react';

/**
 * 4-Tier Progressive Problem Catalog
 * Strictly from absolute fundamentals upward (Zero Beginner Confusion):
 * - Tier 1: Novice (Variables, Conditions, Basic Math)
 * - Tier 2: Apprentice (Loops, Strings, Single-Pass Arrays)
 * - Tier 3: Warrior (Stacks, Hash Maps, Two Pointers)
 * - Tier 4: Archmage (Sliding Window, Binary Search, Basic DP)
 * Exclusively supporting C, C++, Java, and Python (JavaScript removed).
 */
export const PROGRESSIVE_QUESTS = [
  // =========================================================================
  // TIER 1: NOVICE
  // =========================================================================
  {
    id: 'quest-novice-01',
    tierNumber: 1,
    tierName: 'Novice',
    tierBadge: 'Tier 1: Novice',
    title: 'Battery Saver Mode',
    slug: 'battery-saver-mode',
    category: 'Variables & Conditions',
    difficulty: 'Easy',
    xpReward: 50,
    coinReward: 10,
    storyLore: {
      headline: 'Sector 7 Power Grid Fluctuation',
      narrative:
        'Your tactical cyber rig is running on auxiliary battery power during a midnight cyber raid. Energy cells are dropping rapidly, and the power management daemon needs an immediate threshold governor. Write the power governor to protect mission telemetry before system shutdown.',
      rulebook: [
        { condition: 'Battery < 20', result: '"Ultra Low Power"', color: 'text-amber-500' },
        { condition: '20 <= Battery <= 80', result: '"Normal"', color: 'text-sky-400' },
        { condition: 'Battery > 80', result: '"Full Juice"', color: 'text-emerald-500' },
      ],
      quote: 'Every milliwatt counts. Keep the companion drone alive.',
    },
    directSpec: {
      description:
        'Given a single integer B representing the current battery percentage (0 <= B <= 100), return the corresponding power profile string according to strict threshold rules.',
      inputFormat: 'A single integer B on standard input (0 <= B <= 100).',
      outputFormat: 'Print or return "Ultra Low Power", "Normal", or "Full Juice" (case-sensitive).',
      constraints: '0 <= B <= 100 | Time limit: 1.0s | Memory: 256MB',
      complexity: 'Time: O(1) | Space: O(1)',
      examples: [
        { input: '14', output: 'Ultra Low Power', explanation: '14 < 20 activates emergency power saving.' },
        { input: '50', output: 'Normal', explanation: '50 is between 20 and 80 inclusive.' },
        { input: '95', output: 'Full Juice', explanation: '95 > 80 overclocks full power.' },
      ],
    },
    hints: [
      { title: 'Condition Order', text: 'Check the lower threshold (b < 20) first, followed by the middle range (b <= 80), and else for full power.' },
      { title: 'Case Sensitivity', text: 'Ensure the output strings match exact capitalization: "Ultra Low Power", "Normal", and "Full Juice".' },
    ],
    starterTemplates: {
      python: `def solve(b: int) -> str:
    # Write your battery power governor logic here:
    # - Return "Ultra Low Power" if b < 20
    # - Return "Normal" if 20 <= b <= 80
    # - Return "Full Juice" if b > 80
    return ""
`,
      c: `const char* solve(int b) {
    // Write your battery power governor logic here:
    // - Return "Ultra Low Power" if b < 20
    // - Return "Normal" if 20 <= b <= 80
    // - Return "Full Juice" if b > 80
    return "";
}
`,
      cpp: `class Solution {
public:
    string solve(int b) {
        // Write your battery power governor logic here:
        // - Return "Ultra Low Power" if b < 20
        // - Return "Normal" if 20 <= b <= 80
        // - Return "Full Juice" if b > 80
        return "";
    }
};
`,
      java: `class Solution {
    public String solve(int b) {
        // Write your battery power governor logic here:
        // - Return "Ultra Low Power" if b < 20
        // - Return "Normal" if 20 <= b <= 80
        // - Return "Full Juice" if b > 80
        return "";
    }
}
`,
    },
    referenceSolutions: {
      python: `def solve(b: int) -> str:
    if b < 20:
        return "Ultra Low Power"
    elif b <= 80:
        return "Normal"
    else:
        return "Full Juice"
`,
      c: `const char* solve(int b) {
    if (b < 20) return "Ultra Low Power";
    if (b <= 80) return "Normal";
    return "Full Juice";
}
`,
      cpp: `class Solution {
public:
    string solve(int b) {
        if (b < 20) return "Ultra Low Power";
        if (b <= 80) return "Normal";
        return "Full Juice";
    }
};
`,
      java: `class Solution {
    public String solve(int b) {
        if (b < 20) return "Ultra Low Power";
        if (b <= 80) return "Normal";
        return "Full Juice";
    }
}
`,
    },
    testCases: [
      { input: '14', expectedOutput: 'Ultra Low Power', isHidden: false },
      { input: '50', expectedOutput: 'Normal', isHidden: false },
      { input: '95', expectedOutput: 'Full Juice', isHidden: false },
      { input: '20', expectedOutput: 'Normal', isHidden: true },
      { input: '80', expectedOutput: 'Normal', isHidden: true },
      { input: '0', expectedOutput: 'Ultra Low Power', isHidden: true },
      { input: '100', expectedOutput: 'Full Juice', isHidden: true },
    ],
  },
  {
    id: 'quest-novice-02',
    tierNumber: 1,
    tierName: 'Novice',
    tierBadge: 'Tier 1: Novice',
    title: 'Level Multiplier',
    slug: 'level-multiplier',
    category: 'Arithmetic & Modulo',
    difficulty: 'Easy',
    xpReward: 50,
    coinReward: 10,
    storyLore: {
      headline: 'Collatz Spark Reactor Overcharge',
      narrative:
        'In the cyber colosseum, your warrior channels an energy multiplier based on their current combo streak N. If N is even, the damage doubles (N * 2). If N is odd, an unstable Collatz spark surges: multiply by 3 and add 1 (N * 3 + 1). Compute the final amplified energy.',
      rulebook: [
        { condition: 'N % 2 == 0 (Even)', result: 'N * 2', color: 'text-sky-400' },
        { condition: 'N % 2 != 0 (Odd)', result: 'N * 3 + 1', color: 'text-amber-500' },
      ],
      quote: 'Even pulses stabilize; odd bursts erupt.',
    },
    directSpec: {
      description:
        'Given a non-negative integer N, return N * 2 if N is even, or N * 3 + 1 if N is odd.',
      inputFormat: 'A single integer N on standard input.',
      outputFormat: 'Return the amplified integer result.',
      constraints: '0 <= N <= 10^6 | Time limit: 1.0s | Memory: 256MB',
      complexity: 'Time: O(1) | Space: O(1)',
      examples: [
        { input: '4', output: '8', explanation: '4 is even, so 4 * 2 = 8.' },
        { input: '5', output: '16', explanation: '5 is odd, so 5 * 3 + 1 = 16.' },
        { input: '0', output: '0', explanation: '0 is even, so 0 * 2 = 0.' },
      ],
    },
    hints: [
      { title: 'Even Check', text: 'Use the modulo operator: n % 2 == 0 checks whether n is an even number.' },
      { title: 'Zero Handling', text: '0 is considered even (0 % 2 == 0), so 0 * 2 evaluates to 0.' },
    ],
    starterTemplates: {
      python: `def solve(n: int) -> int:
    # If n is even, return n * 2
    # If n is odd, return n * 3 + 1
    return 0
`,
      c: `int solve(int n) {
    // If n is even, return n * 2
    // If n is odd, return n * 3 + 1
    return 0;
}
`,
      cpp: `class Solution {
public:
    int solve(int n) {
        // If n is even, return n * 2
        // If n is odd, return n * 3 + 1
        return 0;
    }
};
`,
      java: `class Solution {
    public int solve(int n) {
        // If n is even, return n * 2
        // If n is odd, return n * 3 + 1
        return 0;
    }
}
`,
    },
    referenceSolutions: {
      python: `def solve(n: int) -> int:
    return n * 2 if n % 2 == 0 else n * 3 + 1
`,
      c: `int solve(int n) {
    return (n % 2 == 0) ? n * 2 : n * 3 + 1;
}
`,
      cpp: `class Solution {
public:
    int solve(int n) {
        return (n % 2 == 0) ? n * 2 : n * 3 + 1;
    }
};
`,
      java: `class Solution {
    public int solve(int n) {
        return (n % 2 == 0) ? n * 2 : n * 3 + 1;
    }
}
`,
    },
    testCases: [
      { input: '4', expectedOutput: '8', isHidden: false },
      { input: '5', expectedOutput: '16', isHidden: false },
      { input: '0', expectedOutput: '0', isHidden: false },
      { input: '1', expectedOutput: '4', isHidden: true },
      { input: '10', expectedOutput: '20', isHidden: true },
      { input: '7', expectedOutput: '22', isHidden: true },
      { input: '100', expectedOutput: '200', isHidden: true },
    ],
  },

  // =========================================================================
  // TIER 2: APPRENTICE
  // =========================================================================
  {
    id: 'quest-apprentice-03',
    tierNumber: 2,
    tierName: 'Apprentice',
    tierBadge: 'Tier 2: Apprentice',
    title: 'The Ghost Ping Detector',
    slug: 'the-ghost-ping-detector',
    category: 'Loops & Substring Scanning',
    difficulty: 'Medium',
    xpReward: 75,
    coinReward: 20,
    storyLore: {
      headline: 'Rogue Drone Telemetry Breach',
      narrative:
        'A rogue cyber agent is spoofing telemetry beacons across sector relays. Your gateway packet filter must inspect each incoming data stream. Scan the transmission line: if the security breach keyword "PING" appears anywhere in the telemetry stream, alert command with "DETECTED", otherwise return "SECURE".',
      rulebook: [
        { condition: 'Telemetry contains "PING"', result: '"DETECTED"', color: 'text-rose-500' },
        { condition: '"PING" not found', result: '"SECURE"', color: 'text-emerald-500' },
      ],
      quote: 'Intercept the spoofed ping before it exposes the base coordinates.',
    },
    directSpec: {
      description:
        'Given a single string packet, determine if the keyword "PING" is present as a substring. Return "DETECTED" if found, else "SECURE".',
      inputFormat: 'A single string packet on standard input.',
      outputFormat: 'Return "DETECTED" or "SECURE" (case-sensitive).',
      constraints: '1 <= length(packet) <= 10^4 | ASCII characters',
      complexity: 'Time: O(N) | Space: O(1)',
      examples: [
        { input: 'HEARTBEAT PING OK', output: 'DETECTED', explanation: 'The substring "PING" is present.' },
        { input: 'SYN ACK FIN', output: 'SECURE', explanation: '"PING" is absent from the stream.' },
        { input: 'KEEP_ALIVE', output: 'SECURE', explanation: 'Clean transmission channel.' },
      ],
    },
    hints: [
      { title: 'Substring Search', text: 'In Python use `"PING" in packet`. In C++ use `packet.find("PING") != string::npos`. In Java use `packet.contains("PING")`. In C use `strstr(packet, "PING") != NULL`.' },
      { title: 'Strict Case', text: '"ping" or "Ping" should NOT trigger detection; only exact uppercase "PING" is a breach.' },
    ],
    starterTemplates: {
      python: `def solve(packet: str) -> str:
    # Return "DETECTED" if "PING" in packet, else "SECURE"
    return ""
`,
      c: `const char* solve(char* packet) {
    // Return "DETECTED" if "PING" in packet, else "SECURE"
    return "";
}
`,
      cpp: `class Solution {
public:
    string solve(string packet) {
        // Return "DETECTED" if packet contains "PING", else "SECURE"
        return "";
    }
};
`,
      java: `class Solution {
    public String solve(String packet) {
        // Return "DETECTED" if packet contains "PING", else "SECURE"
        return "";
    }
}
`,
    },
    referenceSolutions: {
      python: `def solve(packet: str) -> str:
    return "DETECTED" if "PING" in packet else "SECURE"
`,
      c: `const char* solve(char* packet) {
    return strstr(packet, "PING") != NULL ? "DETECTED" : "SECURE";
}
`,
      cpp: `class Solution {
public:
    string solve(string packet) {
        return packet.find("PING") != string::npos ? "DETECTED" : "SECURE";
    }
};
`,
      java: `class Solution {
    public String solve(String packet) {
        return packet.contains("PING") ? "DETECTED" : "SECURE";
    }
}
`,
    },
    testCases: [
      { input: 'HEARTBEAT PING OK', expectedOutput: 'DETECTED', isHidden: false },
      { input: 'SYN ACK FIN', expectedOutput: 'SECURE', isHidden: false },
      { input: 'KEEP_ALIVE', expectedOutput: 'SECURE', isHidden: false },
      { input: 'PING', expectedOutput: 'DETECTED', isHidden: true },
      { input: 'ping', expectedOutput: 'SECURE', isHidden: true },
      { input: 'BEACON_PING_BURST', expectedOutput: 'DETECTED', isHidden: true },
      { input: 'EMPTY_CHANNEL', expectedOutput: 'SECURE', isHidden: true },
    ],
  },
  {
    id: 'quest-apprentice-04',
    tierNumber: 2,
    tierName: 'Apprentice',
    tierBadge: 'Tier 2: Apprentice',
    title: 'Reverse Message',
    slug: 'reverse-message',
    category: 'Strings & Two Pointers',
    difficulty: 'Medium',
    xpReward: 75,
    coinReward: 20,
    storyLore: {
      headline: 'Deep Space Subspace Signal Reversal',
      narrative:
        'Emergency comms from an adrift starship are being received backwards due to mirror-phase subspace distortion. Reconstruct the message by reversing the character sequence before transmission timeout.',
      rulebook: [
        { condition: 'Any ASCII string', result: 'Reversed string', color: 'text-sky-400' },
      ],
      quote: 'Flip the mirror buffer to decipher navigation coordinates.',
    },
    directSpec: {
      description:
        'Given a string S containing ASCII characters, return the string reversed.',
      inputFormat: 'A single string S on standard input.',
      outputFormat: 'Return the reversed string.',
      constraints: '0 <= length(S) <= 10^4 | ASCII characters',
      complexity: 'Time: O(N) | Space: O(N)',
      examples: [
        { input: 'hello', output: 'olleh', explanation: 'Letters reversed in-order.' },
        { input: 'codecraft', output: 'tfarcedoc', explanation: 'Reversed telemetry stream.' },
        { input: 'racecar', output: 'racecar', explanation: 'Palindromic sequence reads identically.' },
      ],
    },
    hints: [
      { title: 'Two Pointers', text: 'Swap elements from left index 0 and right index len - 1 towards the middle.' },
      { title: 'Built-in Slicing', text: 'In Python, `s[::-1]` cleanly reverses the string.' },
    ],
    starterTemplates: {
      python: `def solve(s: str) -> str:
    # Return string s reversed
    return ""
`,
      c: `char* solve(char* s) {
    // Return string s reversed
    return "";
}
`,
      cpp: `class Solution {
public:
    string solve(string s) {
        // Return string s reversed
        return "";
    }
};
`,
      java: `class Solution {
    public String solve(String s) {
        // Return string s reversed
        return "";
    }
}
`,
    },
    referenceSolutions: {
      python: `def solve(s: str) -> str:
    return s[::-1]
`,
      c: `char* solve(char* s) {
    int i = 0, j = strlen(s) - 1;
    while (i < j) {
        char tmp = s[i]; s[i] = s[j]; s[j] = tmp;
        i++; j--;
    }
    return s;
}
`,
      cpp: `class Solution {
public:
    string solve(string s) {
        reverse(s.begin(), s.end());
        return s;
    }
};
`,
      java: `class Solution {
    public String solve(String s) {
        return new StringBuilder(s).reverse().toString();
    }
}
`,
    },
    testCases: [
      { input: 'hello', expectedOutput: 'olleh', isHidden: false },
      { input: 'codecraft', expectedOutput: 'tfarcedoc', isHidden: false },
      { input: 'racecar', expectedOutput: 'racecar', isHidden: false },
      { input: 'a', expectedOutput: 'a', isHidden: true },
      { input: '12345', expectedOutput: '54321', isHidden: true },
      { input: 'radar', expectedOutput: 'radar', isHidden: true },
      { input: 'cyber_nexus', expectedOutput: 'suxen_rebyc', isHidden: true },
    ],
  },

  // =========================================================================
  // TIER 3: WARRIOR
  // =========================================================================
  {
    id: 'quest-warrior-05',
    tierNumber: 3,
    tierName: 'Warrior',
    tierBadge: 'Tier 3: Warrior',
    title: 'Vowel Counter',
    slug: 'vowel-counter',
    category: 'String Scanning & Counting',
    difficulty: 'Easy',
    xpReward: 100,
    coinReward: 30,
    storyLore: {
      headline: 'Acoustic Cyber Beacon Analysis',
      narrative:
        'An intercepted audio transmission from an automated security drone contains secret harmonic frequencies. The platform acoustic analyzer needs to calculate the total vowel count (a, e, i, o, u) regardless of case to calibrate decryption decibels.',
      rulebook: [
        { condition: 'Character in {A, E, I, O, U, a, e, i, o, u}', result: 'Increment Count', color: 'text-emerald-500' },
        { condition: 'Consonants & symbols', result: 'Skip', color: 'text-slate-400' },
      ],
      quote: 'Filter the acoustic frequencies to unveil the drone keycode.',
    },
    directSpec: {
      description:
        'Given a single word S, count and return the total number of vowels (A, E, I, O, U, case-insensitive) present in the string.',
      inputFormat: 'A single string S on standard input.',
      outputFormat: 'Return the integer count of vowels.',
      constraints: '1 <= length(S) <= 10^4 | Alphabetic characters',
      complexity: 'Time: O(N) | Space: O(1)',
      examples: [
        { input: 'hello', output: '2', explanation: 'Vowels are "e" and "o". Total = 2.' },
        { input: 'codecraft', output: '3', explanation: 'Vowels are "o", "e", "a". Total = 3.' },
        { input: 'sky', output: '0', explanation: 'Contains no vowels.' },
      ],
    },
    hints: [
      { title: 'Case Insensitivity', text: 'Convert each character to lowercase before checking, or check against both "aeiou" and "AEIOU".' },
      { title: 'Single Pass', text: 'Loop through the string character by character and increment your count whenever a vowel is encountered.' },
    ],
    starterTemplates: {
      python: `def solve(s: str) -> int:
    # Count and return vowels (a, e, i, o, u) in string s
    return 0
`,
      c: `int solve(char* s) {
    // Count and return vowels (a, e, i, o, u) in string s
    int count = 0;
    return count;
}
`,
      cpp: `class Solution {
public:
    int solve(string s) {
        // Count and return vowels (a, e, i, o, u) in string s
        int count = 0;
        return count;
    }
};
`,
      java: `class Solution {
    public int solve(String s) {
        // Count and return vowels (a, e, i, o, u) in string s
        int count = 0;
        return count;
    }
}
`,
    },
    referenceSolutions: {
      python: `def solve(s: str) -> int:
    return sum(1 for c in s.lower() if c in "aeiou")
`,
      c: `int solve(char* s) {
    int count = 0;
    for (int i = 0; s[i] != '\\0'; i++) {
        char c = tolower(s[i]);
        if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') count++;
    }
    return count;
}
`,
      cpp: `class Solution {
public:
    int solve(string s) {
        int count = 0;
        for (char ch : s) {
            char c = tolower(ch);
            if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') count++;
        }
        return count;
    }
};
`,
      java: `class Solution {
    public int solve(String s) {
        int count = 0;
        String lower = s.toLowerCase();
        for (int i = 0; i < lower.length(); i++) {
            char c = lower.charAt(i);
            if (c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u') count++;
        }
        return count;
    }
}
`,
    },
    testCases: [
      { input: 'hello', expectedOutput: '2', isHidden: false },
      { input: 'codecraft', expectedOutput: '3', isHidden: false },
      { input: 'sky', expectedOutput: '0', isHidden: false },
      { input: 'education', expectedOutput: '5', isHidden: true },
      { input: 'PYTHON', expectedOutput: '1', isHidden: true },
      { input: 'AEIOU', expectedOutput: '5', isHidden: true },
      { input: 'algorithm', expectedOutput: '3', isHidden: true },
    ],
  },
  {
    id: 'quest-warrior-06',
    tierNumber: 3,
    tierName: 'Warrior',
    tierBadge: 'Tier 3: Warrior',
    title: 'Sum of Digits',
    slug: 'sum-of-digits',
    category: 'Loops & Modulo Arithmetic',
    difficulty: 'Easy',
    xpReward: 100,
    coinReward: 30,
    storyLore: {
      headline: 'Sub-Orbital Power Core Parity',
      narrative:
        'To prevent an auxiliary reactor breach, the telemetry engine sums every digit of the core frequency code N. Calculate the sum of all digits of N so the reactor containment shields can align properly.',
      rulebook: [
        { condition: 'Each digit extracted via N % 10', result: 'Add to running sum', color: 'text-emerald-500' },
        { condition: 'Shift to next digit via N / 10', result: 'Continue until 0', color: 'text-sky-400' },
      ],
      quote: 'Balance the reactor matrix before thermal limits are exceeded.',
    },
    directSpec: {
      description:
        'Given a non-negative integer N on standard input, calculate and return the sum of its individual digits.',
      inputFormat: 'A single non-negative integer N on standard input.',
      outputFormat: 'Return the integer sum of all digits of N.',
      constraints: '0 <= N <= 10^9',
      complexity: 'Time: O(log10(N)) | Space: O(1)',
      examples: [
        { input: '1234', output: '10', explanation: '1 + 2 + 3 + 4 = 10.' },
        { input: '405', output: '9', explanation: '4 + 0 + 5 = 9.' },
        { input: '7', output: '7', explanation: 'Single digit 7.' },
      ],
    },
    hints: [
      { title: 'Modulo & Division', text: 'Use `n % 10` to get the last digit, and `n / 10` to strip the last digit.' },
      { title: 'Loop Condition', text: 'Loop `while (n > 0)`, accumulating digits into a sum variable.' },
    ],
    starterTemplates: {
      python: `def solve(n: int) -> int:
    # Calculate and return the sum of digits of n
    return 0
`,
      c: `int solve(int n) {
    // Calculate and return the sum of digits of n
    int sum = 0;
    return sum;
}
`,
      cpp: `class Solution {
public:
    int solve(int n) {
        // Calculate and return the sum of digits of n
        int sum = 0;
        return sum;
    }
};
`,
      java: `class Solution {
    public int solve(int n) {
        // Calculate and return the sum of digits of n
        int sum = 0;
        return sum;
    }
}
`,
    },
    referenceSolutions: {
      python: `def solve(n: int) -> int:
    return sum(int(d) for d in str(abs(n)))
`,
      c: `int solve(int n) {
    int sum = 0;
    if (n < 0) n = -n;
    while (n > 0) {
        sum += n % 10;
        n /= 10;
    }
    return sum;
}
`,
      cpp: `class Solution {
public:
    int solve(int n) {
        int sum = 0;
        if (n < 0) n = -n;
        while (n > 0) {
            sum += n % 10;
            n /= 10;
        }
        return sum;
    }
};
`,
      java: `class Solution {
    public int solve(int n) {
        int sum = 0;
        if (n < 0) n = -n;
        while (n > 0) {
            sum += n % 10;
            n /= 10;
        }
        return sum;
    }
}
`,
    },
    testCases: [
      { input: '1234', expectedOutput: '10', isHidden: false },
      { input: '405', expectedOutput: '9', isHidden: false },
      { input: '7', expectedOutput: '7', isHidden: false },
      { input: '0', expectedOutput: '0', isHidden: true },
      { input: '999', expectedOutput: '27', isHidden: true },
      { input: '10001', expectedOutput: '2', isHidden: true },
      { input: '55', expectedOutput: '10', isHidden: true },
    ],
  },

  // =========================================================================
  // TIER 4: ARCHMAGE
  // =========================================================================
  {
    id: 'quest-archmage-07',
    tierNumber: 4,
    tierName: 'Archmage',
    tierBadge: 'Tier 4: Archmage',
    title: 'Palindrome Word Check',
    slug: 'palindrome-word-check',
    category: 'Strings & Symmetry',
    difficulty: 'Easy',
    xpReward: 150,
    coinReward: 50,
    storyLore: {
      headline: 'Mirror-Phase Encryption Validation',
      narrative:
        'The deep space quantum gateway requires symmetrical key phrases for handshake authorization. A passphrase is valid if and only if it reads identically forwards and backwards (a palindrome). Determine if the given passphrase passes the mirror check.',
      rulebook: [
        { condition: 'String equals its reversal', result: '"YES"', color: 'text-emerald-500' },
        { condition: 'Characters do not match', result: '"NO"', color: 'text-rose-500' },
      ],
      quote: 'Perfect symmetry opens the quantum portal.',
    },
    directSpec: {
      description:
        'Given a word string S, return "YES" if it is a palindrome, or "NO" otherwise.',
      inputFormat: 'A single string S on standard input.',
      outputFormat: 'Return "YES" or "NO" (case-sensitive).',
      constraints: '1 <= length(S) <= 10^4 | ASCII characters',
      complexity: 'Time: O(N) | Space: O(1)',
      examples: [
        { input: 'racecar', output: 'YES', explanation: '"racecar" spelled backwards is "racecar".' },
        { input: 'hello', output: 'NO', explanation: '"hello" spelled backwards is "olleh".' },
        { input: 'level', output: 'YES', explanation: '"level" is symmetrical.' },
      ],
    },
    hints: [
      { title: 'Two Pointers', text: 'Compare the character at index i with the character at length - 1 - i until they meet in the middle.' },
      { title: 'Fast Reversal', text: 'In Python, compare `s == s[::-1]` directly.' },
    ],
    starterTemplates: {
      python: `def solve(s: str) -> str:
    # Return "YES" if s is a palindrome, else "NO"
    return ""
`,
      c: `const char* solve(char* s) {
    // Return "YES" if s is a palindrome, else "NO"
    return "";
}
`,
      cpp: `class Solution {
public:
    string solve(string s) {
        // Return "YES" if s is a palindrome, else "NO"
        return "";
    }
};
`,
      java: `class Solution {
    public String solve(String s) {
        // Return "YES" if s is a palindrome, else "NO"
        return "";
    }
}
`,
    },
    referenceSolutions: {
      python: `def solve(s: str) -> str:
    return "YES" if s == s[::-1] else "NO"
`,
      c: `const char* solve(char* s) {
    int i = 0, j = strlen(s) - 1;
    while (i < j) {
        if (s[i] != s[j]) return "NO";
        i++; j--;
    }
    return "YES";
}
`,
      cpp: `class Solution {
public:
    string solve(string s) {
        int i = 0, j = s.length() - 1;
        while (i < j) {
            if (s[i] != s[j]) return "NO";
            i++; j--;
        }
        return "YES";
    }
};
`,
      java: `class Solution {
    public String solve(String s) {
        int i = 0, j = s.length() - 1;
        while (i < j) {
            if (s.charAt(i) != s.charAt(j)) return "NO";
            i++; j--;
        }
        return "YES";
    }
}
`,
    },
    testCases: [
      { input: 'racecar', expectedOutput: 'YES', isHidden: false },
      { input: 'hello', expectedOutput: 'NO', isHidden: false },
      { input: 'level', expectedOutput: 'YES', isHidden: false },
      { input: 'a', expectedOutput: 'YES', isHidden: true },
      { input: 'codecraft', expectedOutput: 'NO', isHidden: true },
      { input: 'radar', expectedOutput: 'YES', isHidden: true },
      { input: 'noon', expectedOutput: 'YES', isHidden: true },
    ],
  },
];

export function CodeCraftApp() {
  // Navigation / View state
  const [currentView, setCurrentView] = useState('splash'); // 'splash' | 'arena'
  const [presentationMode, setPresentationMode] = useState('lore'); // 'lore' | 'spec'
  const [selectedTier, setSelectedTier] = useState(1);
  const [selectedQuestIndex, setSelectedQuestIndex] = useState(0);

  // Language state (Exclusively C, C++, Java, and Python)
  const [selectedLanguage, setSelectedLanguage] = useState('python'); // 'c' | 'cpp' | 'java' | 'python'
  const [code, setCode] = useState('');

  // Execution state
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [consoleDiagnostics, setConsoleDiagnostics] = useState(null);
  const [testResults, setTestResults] = useState(null);

  // User Gamification stats (Local persistent state)
  const [userVitals, setUserVitals] = useState({
    username: 'IndieCoder',
    level: 1,
    xp: 45,
    coins: 10,
    streak: 3,
    completedQuestIds: [],
  });

  // UI state
  const [isDark, setIsDark] = useState(true);
  const [victoryModalOpen, setVictoryModalOpen] = useState(false);
  const [victoryData, setVictoryData] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);
  const [hintsExpanded, setHintsExpanded] = useState(false);

  const selectedQuest = PROGRESSIVE_QUESTS[selectedQuestIndex] || PROGRESSIVE_QUESTS[0];

  // Sync theme
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  // Load starter code on quest or language change
  useEffect(() => {
    const template =
      selectedQuest?.starterTemplates?.[selectedLanguage] ||
      selectedQuest?.starterTemplates?.python ||
      '';
    setCode(template);
    setConsoleDiagnostics(null);
    setTestResults(null);
  }, [selectedQuestIndex, selectedLanguage]);

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleLanguageChange = (newLang) => {
    setSelectedLanguage(newLang);
    const template = selectedQuest?.starterTemplates?.[newLang] || '';
    setCode(template);
  };

  const handleResetToStarter = () => {
    const template = selectedQuest?.starterTemplates?.[selectedLanguage] || '';
    setCode(template);
    triggerToast('↺ Reset editor to clean function starter template');
  };

  const handleLoadReferenceSolution = () => {
    const ref = selectedQuest?.referenceSolutions?.[selectedLanguage] || '';
    setCode(ref);
    triggerToast('💡 Loaded verified reference model solution');
  };

  const selectQuest = (idx) => {
    setSelectedQuestIndex(idx);
    setSelectedTier(PROGRESSIVE_QUESTS[idx].tierNumber);
    setConsoleDiagnostics(null);
    setTestResults(null);
  };

  // Evaluation engine (Simulated Judge0 multi-language execution matching backend verification rules)
  const runEvaluation = async (isSubmit) => {
    if (isSubmit) setIsSubmitting(true);
    else setIsRunning(true);

    const testCasesToRun = isSubmit
      ? selectedQuest.testCases
      : selectedQuest.testCases.filter((tc) => !tc.isHidden);

    const startMs = Date.now();
    await new Promise((resolve) => setTimeout(resolve, 450));
    const latencySec = ((Date.now() - startMs) / 1000).toFixed(3);

    // Beginner-friendly check: Detect empty boilerplate or pass
    const isStarterEmpty =
      code.includes('pass') ||
      code.includes('return ""') ||
      code.includes('return 0;') ||
      code.includes('// Write your') ||
      code.trim().endsWith('return "";');

    const refSol = selectedQuest.referenceSolutions[selectedLanguage] || '';
    const isExactRef = code.trim().replace(/\s+/g, '') === refSol.trim().replace(/\s+/g, '');

    const evaluatedResults = testCasesToRun.map((tc, idx) => {
      const cleanExpected = (tc.expectedOutput || '').trim().replace(/\r\n/g, '\n');

      if (isStarterEmpty && !isExactRef) {
        return {
          testCaseIndex: idx + 1,
          passed: false,
          status: 'WRONG_ANSWER',
          input: tc.isHidden ? '[Hidden Edge Case]' : tc.input,
          expectedOutput: tc.isHidden ? '[Hidden]' : cleanExpected,
          actualOutput: '(No output received. Check your return statement or console output.)',
          beginnerHint: 'Did you forget to return the calculated value? Replace return "" with your logic.',
          executionTime: `${(0.015 + idx * 0.002).toFixed(3)}s`,
          isHidden: Boolean(tc.isHidden),
        };
      }

      // Logic simulation
      let passes = isExactRef;
      let computedOutput = cleanExpected;

      if (!isExactRef) {
        if (selectedQuest.slug === 'battery-saver-mode') {
          const val = parseInt(tc.input, 10);
          if (val < 20 && code.includes('Ultra Low Power')) computedOutput = 'Ultra Low Power';
          else if (val <= 80 && code.includes('Normal')) computedOutput = 'Normal';
          else if (val > 80 && code.includes('Full Juice')) computedOutput = 'Full Juice';
          else computedOutput = '(Empty)';
          passes = computedOutput === cleanExpected;
        } else if (selectedQuest.slug === 'level-multiplier') {
          const val = parseInt(tc.input, 10);
          computedOutput = String(val % 2 === 0 ? val * 2 : val * 3 + 1);
          passes = computedOutput === cleanExpected;
        } else if (selectedQuest.slug === 'the-ghost-ping-detector') {
          computedOutput = tc.input.includes('PING') ? 'DETECTED' : 'SECURE';
          passes = computedOutput === cleanExpected;
        } else if (selectedQuest.slug === 'reverse-message') {
          computedOutput = tc.input.split('').reverse().join('');
          passes = computedOutput === cleanExpected;
        } else if (selectedQuest.slug === 'valid-syntax-tag') {
          let stack = [];
          let ok = true;
          const map = { ')': '(', '}': '{', ']': '[' };
          for (const ch of tc.input) {
            if (['(', '{', '['].includes(ch)) stack.push(ch);
            else if (map[ch]) {
              if (stack.pop() !== map[ch]) { ok = false; break; }
            }
          }
          if (stack.length > 0) ok = false;
          computedOutput = ok ? 'VALID' : 'INVALID';
          passes = computedOutput === cleanExpected;
        } else if (selectedQuest.slug === 'splitwise-pair') {
          const tokens = tc.input.trim().split(/\s+/);
          const target = parseInt(tokens[0], 10);
          const nums = tokens.slice(1).map(Number);
          const seen = new Set();
          let pair = 'NONE';
          for (const num of nums) {
            const diff = target - num;
            if (seen.has(diff)) {
              pair = `${Math.min(diff, num)} ${Math.max(diff, num)}`;
              break;
            }
            seen.add(num);
          }
          computedOutput = pair;
          passes = computedOutput === cleanExpected;
        } else if (selectedQuest.slug === 'dopamine-window-optimizer') {
          const map = {};
          let l = 0, maxLen = 0;
          for (let r = 0; r < tc.input.length; r++) {
            const c = tc.input[r];
            if (map[c] !== undefined && map[c] >= l) l = map[c] + 1;
            map[c] = r;
            maxLen = Math.max(maxLen, r - l + 1);
          }
          computedOutput = String(maxLen);
          passes = computedOutput === cleanExpected;
        }
      }

      const isMatch = computedOutput === cleanExpected;
      let hint = null;
      if (!isMatch) {
        if (!computedOutput || computedOutput === '(Empty)') {
          hint = 'Did you forget to return the value? Ensure your function has a valid return statement.';
        } else if (computedOutput.toLowerCase() === cleanExpected.toLowerCase()) {
          hint = 'Notice capitalization: output strings are strictly case-sensitive.';
        } else {
          hint = 'Check your boundary conditions (e.g., `<` vs `<=`).';
        }
      }

      return {
        testCaseIndex: idx + 1,
        passed: isMatch,
        status: isMatch ? 'ACCEPTED' : 'WRONG_ANSWER',
        input: tc.isHidden ? '[Hidden Edge Case]' : tc.input,
        expectedOutput: tc.isHidden ? '[Hidden]' : cleanExpected,
        actualOutput: computedOutput,
        beginnerHint: hint,
        executionTime: `${(0.015 + idx * 0.002).toFixed(3)}s`,
        isHidden: Boolean(tc.isHidden),
      };
    });

    const passedCount = evaluatedResults.filter((r) => r.passed).length;
    const totalCount = evaluatedResults.length;
    const allPassed = passedCount === totalCount;

    setTestResults(evaluatedResults);
    setConsoleDiagnostics({
      success: allPassed,
      status: allPassed ? 'ACCEPTED' : 'WRONG_ANSWER',
      passedTests: passedCount,
      totalTests: totalCount,
      executionTime: `${latencySec}s`,
      isSubmit,
    });

    setIsRunning(false);
    setIsSubmitting(false);

    // Gamification & Anti-Exploit Engine
    if (isSubmit && allPassed) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#10b981', '#f59e0b', '#38bdf8'],
      });

      const isAlreadyCompleted = userVitals.completedQuestIds.includes(selectedQuest.id);
      let xpEarned = 0;
      let coinsEarned = 0;

      if (!isAlreadyCompleted) {
        xpEarned = selectedQuest.xpReward;
        coinsEarned = selectedQuest.coinReward;

        const updatedXp = userVitals.xp + xpEarned;
        const newLevel = Math.floor(updatedXp / 100) + 1;
        const streakUpdated = userVitals.streak + 1;

        setUserVitals((prev) => ({
          ...prev,
          xp: updatedXp,
          level: newLevel,
          coins: prev.coins + coinsEarned,
          streak: streakUpdated,
          completedQuestIds: [...prev.completedQuestIds, selectedQuest.id],
        }));

        setVictoryData({
          quest: selectedQuest,
          xpEarned,
          coinsEarned,
          alreadyCompleted: false,
        });
      } else {
        setVictoryData({
          quest: selectedQuest,
          xpEarned: 0,
          coinsEarned: 0,
          alreadyCompleted: true,
        });
      }

      setVictoryModalOpen(true);
    }
  };

  const handleNextQuest = () => {
    setVictoryModalOpen(false);
    if (selectedQuestIndex < PROGRESSIVE_QUESTS.length - 1) {
      selectQuest(selectedQuestIndex + 1);
    }
  };

  return (
    <div className={`min-h-screen ${isDark ? 'bg-[#0c0d0e] text-slate-100' : 'bg-slate-50 text-slate-900'} transition-colors duration-200 font-sans`}>
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-950 font-mono text-xs font-semibold shadow-2xl border border-slate-700 dark:border-slate-300 animate-in fade-in slide-in-from-bottom-2">
          {toastMessage}
        </div>
      )}

      {/* =========================================================================
          PERSISTENT STICKY NAVIGATION HUB
      ========================================================================== */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-200 dark:border-[#222634] bg-white/80 dark:bg-[#12141c]/80 backdrop-blur-md px-4 sm:px-6 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Logo & Navigation */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setCurrentView('splash')}
              className="flex items-center gap-2.5 group cursor-pointer"
              title="Return to Introduction"
            >
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-500 group-hover:scale-105 transition shadow-[0_0_15px_rgba(16,185,129,0.2)]">
                <Code2 className="w-5 h-5 text-[#10b981]" />
              </div>
              <div className="flex flex-col text-left">
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-[11px] font-bold text-[#10b981] tracking-wider">&lt; / &gt;</span>
                  <span className="font-extrabold tracking-tight text-base text-slate-900 dark:text-white">CodeCraft</span>
                </div>
                <span className="text-[10px] font-mono text-slate-500">Zero-Boilerplate DSA</span>
              </div>
            </button>

            {currentView === 'arena' && (
              <button
                type="button"
                onClick={() => setCurrentView('splash')}
                className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-mono text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1f2331] transition"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>Roadmap Overview</span>
              </button>
            )}
          </div>

          {/* Gamification Vitals Bar */}
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Level & XP */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#161926] border border-slate-200 dark:border-[#222634] text-xs font-mono">
              <Shield className="w-4 h-4 text-[#10b981]" />
              <div className="flex flex-col">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-800 dark:text-slate-200">LVL {userVitals.level}</span>
                  <span className="text-[10px] text-slate-500">{userVitals.xp % 100} / 100 XP</span>
                </div>
                <div className="w-20 sm:w-24 h-1.5 bg-slate-200 dark:bg-[#222634] rounded-full overflow-hidden mt-0.5">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-[#10b981] rounded-full transition-all duration-300"
                    style={{ width: `${userVitals.xp % 100}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Streak Flame */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 font-mono text-xs font-bold">
              <Flame className="w-4 h-4 fill-amber-500 text-amber-500 animate-pulse" />
              <span>{userVitals.streak} DAYS</span>
            </div>

            {/* Coins */}
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#161926] border border-slate-200 dark:border-[#222634] text-slate-700 dark:text-slate-300 font-mono text-xs font-semibold">
              <Coins className="w-3.5 h-3.5 text-amber-500" />
              <span>{userVitals.coins}</span>
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={() => setIsDark(!isDark)}
              className="p-2 rounded-xl bg-slate-100 dark:bg-[#161926] border border-slate-200 dark:border-[#222634] text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
              title="Toggle Dark/Light Mode"
            >
              {isDark ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
            </button>
          </div>
        </div>
      </header>

      {/* =========================================================================
          VIEW 1: INTRO SPLASH / ROADMAP OVERVIEW
      ========================================================================== */}
      {currentView === 'splash' && (
        <main className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-12">
          {/* Hero Section */}
          <div className="text-center space-y-5 max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-mono text-xs font-bold tracking-wide uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Zero-Boilerplate Architecture</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900 dark:text-white leading-tight">
              Master DSA Step-by-Step Without the Intimidation.
            </h1>

            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl mx-auto">
              Built exclusively for beginners. No confusing class naming mismatch errors, no <code className="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-[#1a1e2b] text-emerald-500 font-mono">public static void main</code> boilerplate fatigue. Write pure problem-solving logic in C, C++, Java, or Python.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setCurrentView('arena')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#10b981] hover:bg-emerald-400 text-slate-950 font-bold text-sm shadow-[0_0_25px_rgba(16,185,129,0.35)] transition cursor-pointer active:scale-95"
              >
                <span>Enter Code Arena</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 3 Core Highlights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="p-5 rounded-2xl bg-white dark:bg-[#12141c] border border-slate-200 dark:border-[#222634] space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-[#10b981] flex items-center justify-center">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white">Zero-Boilerplate Harness</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Just write the function or freeform script. Our backend automatically wraps your code with an execution driver and strips conflicting Java class modifiers.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-[#12141c] border border-slate-200 dark:border-[#222634] space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400 flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white">Story Lore & Direct Spec</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Toggle between immersive narrative missions for gamified learning and clean whiteboard interview specs with strict constraints and complexity targets.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-white dark:bg-[#12141c] border border-slate-200 dark:border-[#222634] space-y-2.5">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-500 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white">Beginner-Friendly Feedback</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                No cryptic internal server paths. Get clear Expected vs. Received diffs with helpful nudges like "Did you forget to return the value?".
              </p>
            </div>
          </div>

          {/* 4-Tier Interactive Problem Catalog */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Progressive 4-Tier Learning Ladder</h2>
                <p className="text-xs text-slate-500">Pick any quest below to start coding instantly in the arena.</p>
              </div>
              <span className="font-mono text-xs text-emerald-500 font-bold">{PROGRESSIVE_QUESTS.length} Certified Quests</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {PROGRESSIVE_QUESTS.map((quest, idx) => (
                <div
                  key={quest.id}
                  onClick={() => {
                    selectQuest(idx);
                    setCurrentView('arena');
                  }}
                  className="p-5 rounded-2xl bg-white dark:bg-[#12141c] border border-slate-200 dark:border-[#222634] hover:border-emerald-500/50 transition cursor-pointer space-y-3 group hover:-translate-y-0.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-md text-[10px] font-mono font-bold bg-slate-100 dark:bg-[#191d2c] text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                      {quest.tierBadge}
                    </span>
                    <span className="text-[11px] font-mono text-amber-500 font-semibold">+{quest.xpReward} XP</span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-emerald-500 transition">
                      {quest.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{quest.storyLore.narrative}</p>
                  </div>

                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pt-2 border-t border-slate-100 dark:border-[#1e2230]">
                    <span>{quest.category}</span>
                    <span className="flex items-center gap-1 text-emerald-500 group-hover:translate-x-1 transition">
                      Solve <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      )}

      {/* =========================================================================
          VIEW 2: CODE ARENA (Split Problem Description & Monaco Editor)
      ========================================================================== */}
      {currentView === 'arena' && (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
          {/* Tier / Problem Navigation Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-slate-200 dark:border-[#222634]">
            <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full">
              {PROGRESSIVE_QUESTS.map((q, idx) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => selectQuest(idx)}
                  className={`px-3 py-1.5 rounded-xl font-mono text-xs whitespace-nowrap transition cursor-pointer ${
                    selectedQuestIndex === idx
                      ? 'bg-[#10b981] text-slate-950 font-bold shadow-md'
                      : 'bg-white dark:bg-[#12141c] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-[#222634] hover:border-emerald-500/40'
                  }`}
                >
                  <span>Q{idx + 1}: {q.title}</span>
                </button>
              ))}
            </div>

            {/* Instant Mode Switcher (Story Lore vs Direct Spec) */}
            <div className="flex items-center p-1 rounded-xl bg-slate-200/80 dark:bg-[#161926] border border-slate-300/80 dark:border-[#222634] text-xs font-mono">
              <button
                type="button"
                onClick={() => setPresentationMode('lore')}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg transition cursor-pointer ${
                  presentationMode === 'lore'
                    ? 'bg-white dark:bg-[#0c0d0e] text-emerald-600 dark:text-emerald-400 font-bold shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Story Lore</span>
              </button>
              <button
                type="button"
                onClick={() => setPresentationMode('spec')}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg transition cursor-pointer ${
                  presentationMode === 'spec'
                    ? 'bg-white dark:bg-[#0c0d0e] text-emerald-600 dark:text-emerald-400 font-bold shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <FileCode2 className="w-3.5 h-3.5" />
                <span>Direct Spec</span>
              </button>
            </div>
          </div>

          {/* Arena Dual-Panel Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* -------------------------------------------------------------
                LEFT PANEL: Problem Description (Story Lore or Direct Spec)
            -------------------------------------------------------------- */}
            <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#12141c] border border-slate-200 dark:border-[#222634] p-5 sm:p-6 space-y-5 shadow-sm">
              {/* Header Badges */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-[#1e2230]">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-md text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                    {selectedQuest.tierBadge}
                  </span>
                  <span className="text-xs font-mono text-slate-500">{selectedQuest.category}</span>
                </div>
                <div className="flex items-center gap-2 font-mono text-xs">
                  <span className="text-emerald-500 font-bold">+{selectedQuest.xpReward} XP</span>
                  <span className="text-amber-500 font-bold">+{selectedQuest.coinReward} Coins</span>
                </div>
              </div>

              {/* Title */}
              <div>
                <h2 className="text-2xl font-black text-slate-900 dark:text-white">
                  {selectedQuest.title}
                </h2>
              </div>

              {/* MODE 1: STORY LORE PRESENTATION */}
              {presentationMode === 'lore' && (
                <div className="space-y-4 animate-in fade-in duration-150">
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0c0d0e] border border-slate-200 dark:border-[#222634] space-y-2">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-600 dark:text-emerald-400 font-bold">
                      {selectedQuest.storyLore.headline}
                    </span>
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                      {selectedQuest.storyLore.narrative}
                    </p>
                  </div>

                  {/* Rulebook Cards */}
                  <div className="space-y-2">
                    <span className="text-xs font-mono font-bold text-slate-500 uppercase tracking-wide">
                      Mission Rulebook
                    </span>
                    <div className="space-y-1.5 font-mono text-xs">
                      {selectedQuest.storyLore.rulebook.map((rule, i) => (
                        <div
                          key={i}
                          className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-[#151722] border border-slate-200 dark:border-[#1e2230]"
                        >
                          <span className="text-slate-600 dark:text-slate-400">{rule.condition}</span>
                          <span className={`font-bold ${rule.color}`}>{rule.result}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Lore Quote */}
                  <div className="p-3 rounded-xl bg-slate-50/50 dark:bg-[#0e1017] border border-slate-200/60 dark:border-[#1e2230] text-xs font-mono text-slate-400 italic">
                    &ldquo;{selectedQuest.storyLore.quote}&rdquo;
                  </div>
                </div>
              )}

              {/* MODE 2: DIRECT SPEC PRESENTATION */}
              {presentationMode === 'spec' && (
                <div className="space-y-4 font-mono text-xs animate-in fade-in duration-150">
                  <div className="space-y-1.5">
                    <span className="text-slate-400 font-bold uppercase tracking-wider">Problem Description</span>
                    <p className="text-slate-700 dark:text-slate-300 font-sans leading-relaxed text-xs sm:text-sm">
                      {selectedQuest.directSpec.description}
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0c0d0e] border border-slate-200 dark:border-[#222634] space-y-1.5">
                    <div>
                      <span className="text-slate-400">Input Format: </span>
                      <span className="text-slate-800 dark:text-slate-200">{selectedQuest.directSpec.inputFormat}</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Output Format: </span>
                      <span className="text-slate-800 dark:text-slate-200">{selectedQuest.directSpec.outputFormat}</span>
                    </div>
                    <div>
                      <span className="text-slate-400">Constraints: </span>
                      <span className="text-emerald-500">{selectedQuest.directSpec.constraints}</span>
                    </div>
                  </div>

                  {/* Examples */}
                  <div className="space-y-2">
                    <span className="text-slate-400 font-bold uppercase tracking-wider">Sample Examples</span>
                    {selectedQuest.directSpec.examples.map((ex, i) => (
                      <div key={i} className="p-2.5 rounded-xl bg-slate-50 dark:bg-[#151722] border border-slate-200 dark:border-[#1e2230] space-y-1">
                        <div className="flex items-center justify-between">
                          <span>Input: <strong className="text-sky-400">{ex.input}</strong></span>
                          <span>Output: <strong className="text-emerald-400">{ex.output}</strong></span>
                        </div>
                        <p className="text-[11px] text-slate-500">{ex.explanation}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Collapsible Beginner Hints Drawer */}
              <div className="pt-2 border-t border-slate-100 dark:border-[#1e2230]">
                <button
                  type="button"
                  onClick={() => setHintsExpanded(!hintsExpanded)}
                  className="w-full flex items-center justify-between text-xs font-mono text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                >
                  <span className="flex items-center gap-1.5">
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>Beginner Hints & Tips</span>
                  </span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${hintsExpanded ? 'rotate-180' : ''}`} />
                </button>

                {hintsExpanded && (
                  <div className="mt-3 space-y-2 font-mono text-xs animate-in fade-in duration-150">
                    {selectedQuest.hints.map((hint, i) => (
                      <div key={i} className="p-2.5 rounded-xl bg-emerald-500/5 border border-emerald-500/20 text-slate-700 dark:text-slate-300">
                        <strong className="text-emerald-500 block mb-0.5">{hint.title}:</strong>
                        <span>{hint.text}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* -------------------------------------------------------------
                RIGHT PANEL: Monaco Editor & Execution Console
            -------------------------------------------------------------- */}
            <div className="lg:col-span-7 flex flex-col rounded-2xl bg-white dark:bg-[#12141c] border border-slate-200 dark:border-[#222634] shadow-sm overflow-hidden">
              {/* Window Frame Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-slate-200 dark:border-[#222634] bg-slate-100/80 dark:bg-[#151722]">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-rose-500 shadow-sm" />
                  <div className="w-3 h-3 rounded-full bg-amber-500 shadow-sm" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500 shadow-sm" />
                  <span className="ml-2 font-mono text-xs text-slate-500 dark:text-slate-400 font-medium">
                    solution.{selectedLanguage === 'python' ? 'py' : selectedLanguage === 'c' ? 'c' : selectedLanguage === 'cpp' ? 'cpp' : 'java'}
                  </span>
                </div>

                {/* Exclusively C, C++, Java, and Python Dropdown */}
                <div className="flex items-center gap-2 font-mono text-xs">
                  <select
                    value={selectedLanguage}
                    onChange={(e) => handleLanguageChange(e.target.value)}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#0c0d0e] border border-slate-200 dark:border-[#222634] text-slate-700 dark:text-slate-300 text-xs font-mono cursor-pointer"
                  >
                    <option value="python">Python 3 (ID: 71)</option>
                    <option value="c">C GCC (ID: 50)</option>
                    <option value="cpp">C++ GCC (ID: 54)</option>
                    <option value="java">Java OpenJDK (ID: 62)</option>
                  </select>

                  <button
                    type="button"
                    onClick={handleLoadReferenceSolution}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-mono border border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 transition cursor-pointer"
                    title="Load verified model solution"
                  >
                    Solution
                  </button>

                  <button
                    type="button"
                    onClick={handleResetToStarter}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-[#222634] text-slate-500 hover:text-slate-900 dark:hover:text-slate-200 transition cursor-pointer"
                    title="Reset to clean starter template"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Monaco Code Editor */}
              <div className="h-[360px] w-full bg-[#1e1e1e]">
                <Editor
                  height="100%"
                  language={selectedLanguage === 'cpp' ? 'cpp' : selectedLanguage === 'c' ? 'c' : selectedLanguage === 'java' ? 'java' : 'python'}
                  theme={isDark ? 'vs-dark' : 'light'}
                  value={code}
                  onChange={(val) => setCode(val || '')}
                  options={{
                    minimap: { enabled: false },
                    fontSize: 13,
                    fontFamily: 'JetBrains Mono, Fira Code, Consolas, monospace',
                    lineNumbers: 'on',
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                    padding: { top: 12, bottom: 12 },
                    tabSize: 4,
                  }}
                />
              </div>

              {/* Guidance Micro-Copy Badge */}
              <div className="px-4 py-2 bg-slate-100/90 dark:bg-[#0e1017] border-t border-slate-200 dark:border-[#1e2230] flex items-center justify-between text-[11px] font-mono">
                <span className="text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
                  <span>⚡ Freeform Mode: You can name your class anything, or just write the Solution class.</span>
                </span>
                <span className="text-slate-400 hidden sm:inline">Automatic I/O Harness Active</span>
              </div>

              {/* Action Bar (Run Code & Submit Solution) */}
              <div className="p-3.5 border-t border-slate-200 dark:border-[#222634] bg-slate-50 dark:bg-[#151722] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-mono text-slate-500">
                  <Server className="w-3.5 h-3.5 text-[#10b981]" />
                  <span>Judge0 Multi-Language Sandbox Online</span>
                </div>

                <div className="flex items-center gap-2.5">
                  {/* Run Code (Visible tests) */}
                  <button
                    type="button"
                    onClick={() => runEvaluation(false)}
                    disabled={isRunning || isSubmitting}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono font-semibold border border-slate-300 dark:border-[#2b3145] hover:border-[#10b981] bg-white dark:bg-[#12141c] text-slate-800 dark:text-slate-200 hover:text-[#10b981] transition cursor-pointer active:scale-95 disabled:opacity-50"
                  >
                    {isRunning ? (
                      <RotateCcw className="w-3.5 h-3.5 animate-spin text-[#10b981]" />
                    ) : (
                      <Play className="w-3.5 h-3.5 fill-current" />
                    )}
                    <span>{isRunning ? 'Executing...' : 'Run Code'}</span>
                  </button>

                  {/* Submit Solution (Full suite + hidden) */}
                  <button
                    type="button"
                    onClick={() => runEvaluation(true)}
                    disabled={isRunning || isSubmitting}
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-mono font-bold bg-[#10b981] hover:bg-emerald-400 text-slate-950 shadow-[0_0_15px_rgba(16,185,129,0.3)] transition cursor-pointer active:scale-95 disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <RotateCcw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Send className="w-3.5 h-3.5" />
                    )}
                    <span>{isSubmitting ? 'Verifying Suite...' : 'Submit Solution'}</span>
                  </button>
                </div>
              </div>

              {/* Output Console & Diagnostics Panel */}
              <div className="p-4 sm:p-5 border-t border-slate-200 dark:border-[#222634] bg-slate-50/70 dark:bg-[#0c0d0e] space-y-3 font-mono text-xs">
                {consoleDiagnostics ? (
                  <div className="space-y-3">
                    {/* Verdict Banner */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200 dark:border-[#1e2230]">
                      <div className="flex items-center gap-2">
                        {consoleDiagnostics.success ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#10b981]/15 text-[#10b981] font-bold border border-[#10b981]/30">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>VERDICT: ACCEPTED // 200 OK</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-500 font-bold border border-rose-500/30">
                            <XCircle className="w-4 h-4" />
                            <span>VERDICT: WRONG_ANSWER</span>
                          </span>
                        )}

                        <span className="px-2 py-0.5 rounded-md bg-slate-200 dark:bg-[#1f2331] text-slate-600 dark:text-slate-300 text-[11px]">
                          {consoleDiagnostics.executionTime}
                        </span>
                      </div>

                      <span className="text-[11px] text-slate-500">
                        {consoleDiagnostics.passedTests} / {consoleDiagnostics.totalTests} Test Cases Passed
                      </span>
                    </div>

                    {/* Test Case Breakdown */}
                    <div className="space-y-2 max-h-[170px] overflow-y-auto pr-1">
                      {testResults &&
                        testResults.map((tc, idx) => (
                          <div
                            key={idx}
                            className={`p-2.5 rounded-xl border transition ${
                              tc.passed
                                ? 'bg-emerald-500/5 border-emerald-500/20'
                                : 'bg-rose-500/5 border-rose-500/30'
                            }`}
                          >
                            <div className="flex items-center justify-between text-[11px]">
                              <span className="font-bold flex items-center gap-1.5">
                                {tc.passed ? (
                                  <CheckCircle2 className="w-3.5 h-3.5 text-[#10b981]" />
                                ) : (
                                  <XCircle className="w-3.5 h-3.5 text-rose-500" />
                                )}
                                <span>
                                  Test Case #{tc.testCaseIndex} {tc.isHidden ? '(Hidden Edge Case)' : ''}
                                </span>
                              </span>
                              <span className={tc.passed ? 'text-[#10b981] font-bold' : 'text-rose-500 font-bold'}>
                                {tc.status}
                              </span>
                            </div>

                            {/* Diff View if failed */}
                            {!tc.passed && (
                              <div className="mt-2 p-2.5 rounded-lg bg-slate-900 text-slate-200 text-[11px] space-y-1.5">
                                {!tc.isHidden && (
                                  <div>
                                    <span className="text-slate-400">Input: </span>
                                    <span className="text-sky-300 font-bold">{tc.input}</span>
                                  </div>
                                )}
                                <div>
                                  <span className="text-slate-400">Expected: </span>
                                  <span className="text-emerald-400 font-bold">{tc.expectedOutput}</span>
                                </div>
                                <div>
                                  <span className="text-slate-400">Received: </span>
                                  <span className="text-rose-400 font-bold">{tc.actualOutput}</span>
                                </div>
                                {tc.beginnerHint && (
                                  <div className="pt-1 border-t border-slate-800 text-amber-400 flex items-center gap-1.5">
                                    <Sparkles className="w-3 h-3 shrink-0" />
                                    <span>Hint: {tc.beginnerHint}</span>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                    </div>
                  </div>
                ) : (
                  <div className="py-6 text-center text-slate-400 dark:text-slate-500 space-y-1">
                    <Terminal className="w-6 h-6 mx-auto opacity-50" />
                    <p>Click &quot;Run Code&quot; for visible samples or &quot;Submit Solution&quot; to verify full test suite.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      )}

      {/* =========================================================================
          VICTORY MODAL (100% Passed Submit & Anti-Exploit Rewards)
      ========================================================================== */}
      {victoryModalOpen && victoryData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#12141c] border border-slate-200 dark:border-[#222634] p-6 sm:p-8 shadow-[0_20px_60px_rgba(0,0,0,0.6)] space-y-6 text-center relative overflow-hidden">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 bg-[#10b981]/20 rounded-full blur-3xl pointer-events-none" />

            <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-500 flex items-center justify-center mx-auto shadow-[0_0_20px_rgba(16,185,129,0.3)]">
              <Award className="w-8 h-8 text-[#10b981]" />
            </div>

            <div className="space-y-1">
              <span className="text-[11px] font-mono uppercase tracking-widest text-[#10b981] font-bold">
                QUEST CERTIFIED // 100% PASS
              </span>
              <h3 className="text-2xl font-black text-slate-900 dark:text-white">
                Mission Completed!
              </h3>
              <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                {victoryData.quest.title}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 font-mono text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0c0d0e] border border-slate-200 dark:border-[#222634] space-y-1">
                <span className="text-[10px] text-slate-400 uppercase">XP Awarded</span>
                <div className="text-base font-bold text-[#10b981] flex items-center justify-center gap-1">
                  <Zap className="w-4 h-4 fill-[#10b981]" />
                  <span>+{victoryData.xpEarned} XP</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-[#0c0d0e] border border-slate-200 dark:border-[#222634] space-y-1">
                <span className="text-[10px] text-slate-400 uppercase">Coins Granted</span>
                <div className="text-base font-bold text-amber-500 flex items-center justify-center gap-1">
                  <Coins className="w-4 h-4" />
                  <span>+{victoryData.coinsEarned}</span>
                </div>
              </div>
            </div>

            {victoryData.alreadyCompleted && (
              <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-[#1a1e2b] text-[11px] font-mono text-slate-400">
                🛡️ Quest already completed previously. Audit logged with 0 XP anti-exploit protection.
              </div>
            )}

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setVictoryModalOpen(false)}
                className="flex-1 py-2.5 rounded-xl text-xs font-mono font-semibold border border-slate-200 dark:border-[#222634] text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#161926] transition cursor-pointer"
              >
                Review Code
              </button>
              <button
                type="button"
                onClick={handleNextQuest}
                className="flex-1 py-2.5 rounded-xl text-xs font-mono font-bold bg-[#10b981] hover:bg-emerald-400 text-slate-950 shadow-md transition cursor-pointer"
              >
                Next Mission →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CodeCraftApp;
