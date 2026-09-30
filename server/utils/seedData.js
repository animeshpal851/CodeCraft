const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Challenge = require('../models/Challenge');
const Achievement = require('../models/Achievement');
const DailyMission = require('../models/DailyMission');
const Quest = require('../models/Quest');
const DailyBattle = require('../models/DailyBattle');
const DailyChallenge = require('../models/DailyChallenge');

dotenv.config();

// Starter templates for C, C#, Java, Python (Strictly No JavaScript)
const starterTemplates = {
  // Mission 1: Wake the Terminal (Output)
  wakeTerminal: {
    python: `# Mission 1: Print the activation message
# Task: Output "SYSTEM ACTIVE" to initialize the terminal

def solve():
    # Write your solution here
    pass

if __name__ == '__main__':
    solve()
`,
    java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        // Mission 1: Print "SYSTEM ACTIVE"
        
    }
}
`,
    c: `#include <stdio.h>

int main() {
    // Mission 1: Print "SYSTEM ACTIVE"
    
    return 0;
}
`,
    csharp: `using System;

class Program {
    static void Main() {
        // Mission 1: Print "SYSTEM ACTIVE"
        
    }
}
`,
  },

  // Mission 2: Store the Signal (Variables & Output)
  storeSignal: {
    python: `import sys

def solve():
    signal_code = sys.stdin.read().strip()
    # Mission 2: Output "SIGNAL: " followed by the signal_code
    pass

if __name__ == '__main__':
    solve()
`,
    java: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNext()) {
            String signal = sc.next();
            // Output "SIGNAL: " + signal
            
        }
    }
}
`,
    c: `#include <stdio.h>

int main() {
    char signal[100];
    if (scanf("%s", signal) == 1) {
        // Output "SIGNAL: " followed by signal
        
    }
    return 0;
}
`,
    csharp: `using System;

class Program {
    static void Main() {
        string signal = Console.ReadLine();
        if (signal != null) {
            // Output "SIGNAL: " + signal
            
        }
    }
}
`,
  },

  // Mission 3: Calculate Energy (Input + Arithmetic)
  calcEnergy: {
    python: `import sys

def solve():
    data = sys.stdin.read().split()
    if len(data) >= 2:
        a = int(data[0])
        b = int(data[1])
        # Mission 3: Output the combined sum of energy a and b
        pass

if __name__ == '__main__':
    solve()
`,
    java: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextInt()) {
            int a = sc.nextInt();
            int b = sc.nextInt();
            // Output the sum of a and b
            
        }
    }
}
`,
    c: `#include <stdio.h>

int main() {
    int a, b;
    if (scanf("%d %d", &a, &b) == 2) {
        // Output the sum of a and b
        
    }
    return 0;
}
`,
    csharp: `using System;

class Program {
    static void Main() {
        string input = Console.ReadLine();
        if (input != null) {
            string[] parts = input.Trim().Split();
            int a = int.Parse(parts[0]);
            int b = int.Parse(parts[1]);
            // Output sum of a and b
            
        }
    }
}
`,
  },

  // Mission 4: Check the Gate (Conditions)
  checkGate: {
    python: `import sys

def solve():
    data = sys.stdin.read().split()
    if data:
        energy = int(data[0])
        # Mission 4: If energy >= 50 print "SAFE", else print "DANGER"
        pass

if __name__ == '__main__':
    solve()
`,
    java: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextInt()) {
            int energy = sc.nextInt();
            // If energy >= 50 print "SAFE", else "DANGER"
            
        }
    }
}
`,
    c: `#include <stdio.h>

int main() {
    int energy;
    if (scanf("%d", &energy) == 1) {
        // If energy >= 50 print "SAFE", else "DANGER"
        
    }
    return 0;
}
`,
    csharp: `using System;

class Program {
    static void Main() {
        string line = Console.ReadLine();
        if (line != null) {
            int energy = int.Parse(line.Trim());
            // If energy >= 50 print "SAFE", else "DANGER"
            
        }
    }
}
`,
  },

  // Mission 5: Count the Pulses (Loops)
  countPulses: {
    python: `import sys

def solve():
    data = sys.stdin.read().split()
    if data:
        n = int(data[0])
        # Mission 5: Print numbers from 1 to n separated by space
        pass

if __name__ == '__main__':
    solve()
`,
    java: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextInt()) {
            int n = sc.nextInt();
            // Print numbers from 1 to n separated by space
            
        }
    }
}
`,
    c: `#include <stdio.h>

int main() {
    int n;
    if (scanf("%d", &n) == 1) {
        // Print numbers 1 to n separated by space
        
    }
    return 0;
}
`,
    csharp: `using System;

class Program {
    static void Main() {
        string line = Console.ReadLine();
        if (line != null) {
            int n = int.Parse(line.Trim());
            // Print 1 to n separated by space
            
        }
    }
}
`,
  },

  // Mission 6: Power Sequence (Loops + Accumulation)
  powerSequence: {
    python: `import sys

def solve():
    data = sys.stdin.read().split()
    if data:
        n = int(data[0])
        pulses = [int(x) for x in data[1:n+1]]
        # Mission 6: Calculate and print total sum of pulses
        pass

if __name__ == '__main__':
    solve()
`,
    java: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextInt()) {
            int n = sc.nextInt();
            int sum = 0;
            for (int i = 0; i < n; i++) {
                sum += sc.nextInt();
            }
            // Print sum
            
        }
    }
}
`,
    c: `#include <stdio.h>

int main() {
    int n;
    if (scanf("%d", &n) == 1) {
        int sum = 0, val;
        for (int i = 0; i < n; i++) {
            scanf("%d", &val);
            sum += val;
        }
        // Print sum
        
    }
    return 0;
}
`,
    csharp: `using System;

class Program {
    static void Main() {
        string input = Console.ReadLine();
        if (input != null) {
            string[] parts = input.Trim().Split();
            int n = int.Parse(parts[0]);
            int sum = 0;
            for (int i = 1; i <= n; i++) {
                sum += int.Parse(parts[i]);
            }
            // Print sum
            
        }
    }
}
`,
  },

  // Mission 7: Create the Scanner (Functions / Max)
  createScanner: {
    python: `import sys

def get_stronger_signal(a, b):
    # Mission 7: Return the maximum of a and b
    pass

def solve():
    data = sys.stdin.read().split()
    if len(data) >= 2:
        a = int(data[0])
        b = int(data[1])
        print(get_stronger_signal(a, b))

if __name__ == '__main__':
    solve()
`,
    java: `import java.util.Scanner;

public class Main {
    public static int getStrongerSignal(int a, int b) {
        // Return greater value
        return Math.max(a, b);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextInt()) {
            int a = sc.nextInt();
            int b = sc.nextInt();
            System.out.println(getStrongerSignal(a, b));
        }
    }
}
`,
    c: `#include <stdio.h>

int get_stronger_signal(int a, int b) {
    return a > b ? a : b;
}

int main() {
    int a, b;
    if (scanf("%d %d", &a, &b) == 2) {
        printf("%d\n", get_stronger_signal(a, b));
    }
    return 0;
}
`,
    csharp: `using System;

class Program {
    static int GetStrongerSignal(int a, int b) {
        return Math.Max(a, b);
    }

    static void Main() {
        string input = Console.ReadLine();
        if (input != null) {
            string[] parts = input.Trim().Split();
            int a = int.Parse(parts[0]);
            int b = int.Parse(parts[1]);
            Console.WriteLine(GetStrongerSignal(a, b));
        }
    }
}
`,
  },

  // Mission 8: First Data Pack (Arrays / Max Traversal)
  firstDataPack: {
    python: `import sys

def solve():
    data = sys.stdin.read().split()
    if data:
        n = int(data[0])
        signals = [int(x) for x in data[1:n+1]]
        # Mission 8: Find and print maximum signal value in array
        pass

if __name__ == '__main__':
    solve()
`,
    java: `import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextInt()) {
            int n = sc.nextInt();
            int[] signals = new int[n];
            for (int i = 0; i < n; i++) signals[i] = sc.nextInt();
            // Find and print max signal
            
        }
    }
}
`,
    c: `#include <stdio.h>

int main() {
    int n;
    if (scanf("%d", &n) == 1) {
        int signals[1005];
        for (int i = 0; i < n; i++) scanf("%d", &signals[i]);
        // Find and print max signal
        
    }
    return 0;
}
`,
    csharp: `using System;

class Program {
    static void Main() {
        string input = Console.ReadLine();
        if (input != null) {
            string[] parts = input.Trim().Split();
            int n = int.Parse(parts[0]);
            int[] signals = new int[n];
            for (int i = 0; i < n; i++) {
                signals[i] = int.Parse(parts[i + 1]);
            }
            // Find and print max signal
            
        }
    }
}
`,
  },
};

const level1MissionsData = [
  {
    problemId: 'CC-101',
    title: 'Wake the Terminal',
    slug: 'wake-the-terminal',
    zone: 'foundations',
    concept: 'output',
    difficulty: 'Tutorial',
    order: 1,
    story: 'You arrive at the perimeter of the abandoned sector. The terminal is dark and unresponsive.',
    mission: 'Initialize the main terminal interface by printing "SYSTEM ACTIVE" to the console.',
    description: 'Output the exact text "SYSTEM ACTIVE" without quotes.',
    inputFormat: 'No input provided.',
    outputFormat: 'Print "SYSTEM ACTIVE" on a single line.',
    constraints: 'Standard string output.',
    supportedLanguages: ['python', 'java', 'c', 'csharp'],
    examples: [{ input: '', output: 'SYSTEM ACTIVE', explanation: 'Direct terminal wake sequence.' }],
    testCases: [
      { input: '', output: 'SYSTEM ACTIVE', isHidden: false },
      { input: '\n', output: 'SYSTEM ACTIVE', isHidden: true },
    ],
    hints: [
      { level: 1, text: 'Use your language\'s standard output function (e.g. print in Python, printf in C, System.out.println in Java).', xpCost: 0 },
      { level: 2, text: 'Make sure your string matches "SYSTEM ACTIVE" with exact capitalization.', xpCost: 2 },
    ],
    starterCode: starterTemplates.wakeTerminal,
    xpReward: 15,
    coinReward: 20,
  },
  {
    problemId: 'CC-102',
    title: 'Store the Signal',
    slug: 'store-the-signal',
    zone: 'foundations',
    concept: 'variables',
    difficulty: 'Tutorial',
    order: 2,
    story: 'The terminal boots up and receives an initial alphanumeric carrier frequency.',
    mission: 'Read the single string token from standard input and print "SIGNAL: <token>".',
    description: 'Store the incoming signal token in a variable and print it formatted as "SIGNAL: <value>".',
    inputFormat: 'A single string token.',
    outputFormat: 'Print "SIGNAL: <token>" where <token> is the input value.',
    constraints: 'Token length <= 100 characters.',
    supportedLanguages: ['python', 'java', 'c', 'csharp'],
    examples: [{ input: 'ALPHA', output: 'SIGNAL: ALPHA', explanation: 'Captured carrier ALPHA.' }],
    testCases: [
      { input: 'ALPHA', output: 'SIGNAL: ALPHA', isHidden: false },
      { input: 'OMEGA_99', output: 'SIGNAL: OMEGA_99', isHidden: false },
      { input: 'BEACON_X', output: 'SIGNAL: BEACON_X', isHidden: true },
    ],
    hints: [
      { level: 1, text: 'Read the input string into a variable first.', xpCost: 0 },
      { level: 2, text: 'Format your output string with "SIGNAL: " followed by the variable value.', xpCost: 2 },
    ],
    starterCode: starterTemplates.storeSignal,
    xpReward: 15,
    coinReward: 20,
  },
  {
    problemId: 'CC-103',
    title: 'Calculate Energy',
    slug: 'calculate-energy',
    zone: 'foundations',
    concept: 'arithmetic',
    difficulty: 'Beginner',
    order: 3,
    story: 'Two auxiliary battery cells are detected nearby. They must be combined to charge the scanner relay.',
    mission: 'Read two integers representing cell A and cell B energy levels, and output their sum.',
    description: 'Given two integers a and b, compute and output their combined sum (a + b).',
    inputFormat: 'Two space-separated integers a and b.',
    outputFormat: 'Print the integer sum of a and b.',
    constraints: '-10^6 <= a, b <= 10^6',
    supportedLanguages: ['python', 'java', 'c', 'csharp'],
    examples: [{ input: '10 25', output: '35', explanation: '10 + 25 = 35 total energy units.' }],
    testCases: [
      { input: '10 25', output: '35', isHidden: false },
      { input: '50 50', output: '100', isHidden: false },
      { input: '0 42', output: '42', isHidden: true },
      { input: '999 1', output: '1000', isHidden: true },
    ],
    hints: [
      { level: 1, text: 'Convert the input values into integers before performing arithmetic.', xpCost: 0 },
      { level: 2, text: 'Use the + addition operator.', xpCost: 2 },
    ],
    starterCode: starterTemplates.calcEnergy,
    xpReward: 20,
    coinReward: 25,
  },
  {
    problemId: 'CC-104',
    title: 'Check the Gate',
    slug: 'check-the-gate',
    zone: 'foundations',
    concept: 'conditions',
    difficulty: 'Beginner',
    order: 4,
    story: 'A heavy blast gate is pressurized with volatile plasma. If the pressure level is at least 50, it is SAFE to open.',
    mission: 'Read an integer energy value x. If x >= 50 print "SAFE", otherwise print "DANGER".',
    description: 'Evaluate condition: if x >= 50 output "SAFE", else output "DANGER".',
    inputFormat: 'A single integer x.',
    outputFormat: 'Print "SAFE" or "DANGER" (without quotes).',
    constraints: '0 <= x <= 1000',
    supportedLanguages: ['python', 'java', 'c', 'csharp'],
    examples: [
      { input: '75', output: 'SAFE', explanation: '75 is >= 50, safe to bypass.' },
      { input: '30', output: 'DANGER', explanation: '30 is < 50, dangerous pressure.' },
    ],
    testCases: [
      { input: '75', output: 'SAFE', isHidden: false },
      { input: '30', output: 'DANGER', isHidden: false },
      { input: '50', output: 'SAFE', isHidden: false },
      { input: '49', output: 'DANGER', isHidden: true },
    ],
    hints: [
      { level: 1, text: 'Use an if / else statement checking x >= 50.', xpCost: 0 },
      { level: 2, text: 'Pay attention to boundary condition when x == 50, which is SAFE.', xpCost: 2 },
    ],
    starterCode: starterTemplates.checkGate,
    xpReward: 25,
    coinReward: 25,
  },
  {
    problemId: 'CC-105',
    title: 'Count the Pulses',
    slug: 'count-the-pulses',
    zone: 'foundations',
    concept: 'loops',
    difficulty: 'Beginner',
    order: 5,
    story: 'The sector antenna needs calibration across N sequential frequencies from 1 to N.',
    mission: 'Read an integer n. Print numbers from 1 up to n separated by single spaces.',
    description: 'Using a loop, generate and output the sequence of numbers from 1 to n inclusive, space-separated.',
    inputFormat: 'A single integer n.',
    outputFormat: 'Print numbers 1 to n separated by space on a single line.',
    constraints: '1 <= n <= 100',
    supportedLanguages: ['python', 'java', 'c', 'csharp'],
    examples: [{ input: '5', output: '1 2 3 4 5', explanation: 'Sequence of 5 pulses.' }],
    testCases: [
      { input: '5', output: '1 2 3 4 5', isHidden: false },
      { input: '3', output: '1 2 3', isHidden: false },
      { input: '1', output: '1', isHidden: false },
      { input: '8', output: '1 2 3 4 5 6 7 8', isHidden: true },
    ],
    hints: [
      { level: 1, text: 'Use a for loop running from 1 up to n.', xpCost: 0 },
      { level: 2, text: 'Join or print the numbers with spaces between them.', xpCost: 2 },
    ],
    starterCode: starterTemplates.countPulses,
    xpReward: 25,
    coinReward: 30,
  },
  {
    problemId: 'CC-106',
    title: 'Power Sequence',
    slug: 'power-sequence',
    zone: 'foundations',
    concept: 'accumulation',
    difficulty: 'Beginner',
    order: 6,
    story: 'Multiple energy pulses are streaming through the conduit. Sum them all to stabilize the power grid.',
    mission: 'Read n followed by n integer values. Calculate and output the accumulated sum of all values.',
    description: 'Given n and a sequence of n integers, compute their total sum.',
    inputFormat: 'First integer n, followed by n space-separated integers.',
    outputFormat: 'Print the single integer sum.',
    constraints: '1 <= n <= 1000, -1000 <= val <= 1000',
    supportedLanguages: ['python', 'java', 'c', 'csharp'],
    examples: [{ input: '4 10 20 30 40', output: '100', explanation: '10 + 20 + 30 + 40 = 100 total energy.' }],
    testCases: [
      { input: '4 10 20 30 40', output: '100', isHidden: false },
      { input: '3 5 5 5', output: '15', isHidden: false },
      { input: '1 42', output: '42', isHidden: true },
      { input: '5 -10 20 -5 15 5', output: '25', isHidden: true },
    ],
    hints: [
      { level: 1, text: 'Initialize a sum variable to 0, then iterate through the numbers adding each to sum.', xpCost: 0 },
    ],
    starterCode: starterTemplates.powerSequence,
    xpReward: 30,
    coinReward: 30,
  },
  {
    problemId: 'CC-107',
    title: 'Create the Scanner',
    slug: 'create-the-scanner',
    zone: 'foundations',
    concept: 'functions',
    difficulty: 'Intermediate',
    order: 7,
    story: 'Construct a reusable signal comparator module to pick the stronger of two energy readings.',
    mission: 'Given two integers a and b, determine and return the larger value (maximum).',
    description: 'Write a function or logic to return the maximum of two numbers a and b.',
    inputFormat: 'Two space-separated integers a and b.',
    outputFormat: 'Print the maximum value.',
    constraints: '-10^5 <= a, b <= 10^5',
    supportedLanguages: ['python', 'java', 'c', 'csharp'],
    examples: [{ input: '42 99', output: '99', explanation: '99 is greater than 42.' }],
    testCases: [
      { input: '42 99', output: '99', isHidden: false },
      { input: '100 50', output: '100', isHidden: false },
      { input: '-10 -5', output: '-5', isHidden: true },
      { input: '7 7', output: '7', isHidden: true },
    ],
    hints: [
      { level: 1, text: 'Compare a and b using a > b condition or Math.max / max().', xpCost: 0 },
    ],
    starterCode: starterTemplates.createScanner,
    xpReward: 35,
    coinReward: 35,
  },
  {
    problemId: 'CC-108',
    title: 'First Data Pack',
    slug: 'first-data-pack',
    zone: 'foundations',
    concept: 'arrays',
    difficulty: 'Intermediate',
    order: 8,
    isBoss: true,
    story: 'The central power core telemetry package is locked! Find the peak energy surge in the array to crack the final lock.',
    mission: 'Read n followed by n integers representing the telemetry pack. Find and print the maximum value in the array.',
    description: 'Given an array of n integers, find and print the maximum element.',
    inputFormat: 'First integer n, followed by n space-separated integers.',
    outputFormat: 'Print the maximum integer value in the array.',
    constraints: '1 <= n <= 1000, -10^6 <= array[i] <= 10^6',
    supportedLanguages: ['python', 'java', 'c', 'csharp'],
    examples: [{ input: '5 12 85 43 99 21', output: '99', explanation: '99 is the peak energy reading.' }],
    testCases: [
      { input: '5 12 85 43 99 21', output: '99', isHidden: false },
      { input: '3 5 10 2', output: '10', isHidden: false },
      { input: '4 -10 -20 -5 -50', output: '-5', isHidden: false },
      { input: '6 100 200 50 400 300 250', output: '400', isHidden: true },
    ],
    hints: [
      { level: 1, text: 'Initialize max_val with the first element of the array, then loop through the rest updating max_val when a greater element is found.', xpCost: 0 },
    ],
    starterCode: starterTemplates.firstDataPack,
    xpReward: 50,
    coinReward: 50,
    bossMetadata: {
      bossName: 'The Power Core Guardian',
      bossTitle: 'Ancient Security Matrix',
      maxHp: 100,
      avatar: '💎',
      lore: 'The guardian core requires pure algorithmic mastery to stabilize and release.',
    },
  },
];

const achievementsData = [
  {
    code: 'first_code',
    name: 'First Run',
    description: 'Wake the terminal and output your first line of code.',
    requirement: 'Solve 1 mission',
    requirementType: 'challenges_count',
    requirementValue: 1,
    icon: '⚡',
    badgeColor: '#06B6D4',
    xpReward: 25,
    coinReward: 25,
  },
  {
    code: 'logic_builder',
    name: 'Logic Builder',
    description: 'Master conditions and branching decisions.',
    requirement: 'Solve 4 missions',
    requirementType: 'challenges_count',
    requirementValue: 4,
    icon: '🧩',
    badgeColor: '#8B5CF6',
    xpReward: 50,
    coinReward: 50,
  },
  {
    code: 'power_reclaimer',
    name: 'Power Reclaimer',
    description: 'Conquer Level 1: The Lost Power Core.',
    requirement: 'Solve all 8 Level 1 missions',
    requirementType: 'challenges_count',
    requirementValue: 8,
    icon: '💎',
    badgeColor: '#F59E0B',
    xpReward: 100,
    coinReward: 100,
  },
  {
    code: 'streak_master',
    name: 'Streak Master',
    description: 'Maintain a 3-day coding momentum streak.',
    requirement: 'Reach a 3-day streak',
    requirementType: 'streak_days',
    requirementValue: 3,
    icon: '🔥',
    badgeColor: '#EF4444',
    xpReward: 50,
    coinReward: 50,
  },
];

async function seedDatabase() {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/codecraft';
    console.log(`[Seed] Connecting to MongoDB at ${mongoUri}...`);
    await mongoose.connect(mongoUri);

    console.log('[Seed] Resetting database collections...');
    await Challenge.deleteMany({});
    await Quest.deleteMany({});
    await Achievement.deleteMany({});
    await DailyMission.deleteMany({});
    await DailyBattle.deleteMany({});
    await DailyChallenge.deleteMany({});

    console.log('[Seed] Inserting Achievements...');
    await Achievement.insertMany(achievementsData);

    console.log('[Seed] Inserting 8 Foundational Missions for Level 1: The Lost Power Core (C, C#, Java, Python)...');
    const insertedChallenges = await Challenge.insertMany(level1MissionsData);

    console.log('[Seed] Creating Level 1 Campaign: The Lost Power Core...');
    const challengeIds = insertedChallenges.map((c) => c._id);
    await Quest.create({
      title: 'The Lost Power Core',
      slug: 'the-lost-power-core',
      story: 'An ancient power failure has darkened the CodeCraft sector. Travel through the 8 sequential checkpoints from terminal initialization to peak array surge to recover the Power Core.',
      description: 'The foundational 8-stage coding expedition covering Output, Variables, Input/Arithmetic, Conditions, Loops, Accumulation, Functions, and Arrays.',
      requiredLevel: 1,
      challengeIds,
      xpReward: 250,
      coinReward: 250,
      badgeReward: "Initiate's Crest",
      order: 1,
    });

    console.log('[Seed] Setting up Daily Battle & Default Demo Accounts...');
    await DailyBattle.create({
      title: 'The Signal Race',
      challengeId: insertedChallenges[4]._id, // Count pulses loop challenge
      date: new Date().toISOString().split('T')[0],
      durationMinutes: 30,
      xpReward: 50,
      coinReward: 50,
      bonusXpReward: 25,
      active: true,
      story: 'A fast-moving rogue frequency must be parsed within 30 minutes to synchronize sector radars.',
      mission: 'Generate the pulse count sequence within the 30-minute time window.',
    });

    // Create / update demo accounts
    await User.deleteMany({ email: { $in: ['student@codecraft.dev', 'admin@codecraft.dev'] } });
    
    await User.create({
      name: 'Alex Developer',
      email: 'student@codecraft.dev',
      password: 'Student@123',
      role: 'student',
      preferredLanguage: 'Python',
      xp: 0,
      coins: 50,
      level: 1,
      title: 'Code Initiate',
      streak: 1,
    });

    await User.create({
      name: 'CodeCraft Admin',
      email: 'admin@codecraft.dev',
      password: 'Admin@123',
      role: 'admin',
      preferredLanguage: 'Python',
      xp: 500,
      coins: 350,
      level: 4,
      title: 'Algorithm Knight',
      streak: 5,
    });

    console.log('----------------------------------------------------');
    console.log('✅ Level 1 Coding Adventure Database seeded successfully!');
    console.log('🎮 8 Foundational Missions Ready in C, C#, Java, and Python');
    console.log('👤 Student Demo: student@codecraft.dev / Student@123');
    console.log('----------------------------------------------------');

    process.exit(0);
  } catch (err) {
    console.error('[Seed Error]:', err);
    process.exit(1);
  }
}

seedDatabase();
