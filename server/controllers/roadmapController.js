const Roadmap = require('../models/Roadmap');
const Question = require('../models/Question');
const User = require('../models/User');

const DEFAULT_STAGES = [
  {
    stageId: 'fundamentals',
    name: 'Python Beginner Roadmap — Level 1: Code Rookie',
    description: 'Master core building blocks: Python basics, variables, input/output, conditions, loops, and lists.',
    order: 1,
    isDSA: false,
    topics: [
      {
        topicId: 'intro-python',
        name: 'Introduction to Python',
        description: 'Understand how Python runs, write your first statements, and output to the terminal.',
        learningObjectives: [
          'Understand Python as an interpreted, beginner-friendly language',
          'Learn the role of print() for displaying output to stdout',
          'Execute your first clean Python script without boilerplate',
        ],
        conceptExplanation: 'Python is an interpreted, high-level programming language designed for code readability. In Python, you do not need complex class declarations, headers, or main methods to output text. The built-in print() function writes whatever you pass to standard output, automatically appending a newline at the end.',
        syntaxSnippets: {
          python: '# Displaying text in Python\nprint("Hello, CodeCraft!")\nprint(42)',
          java: '// Displaying text in Java\nSystem.out.println("Hello, CodeCraft!");',
          cpp: '// Displaying text in C++\ncout << "Hello, CodeCraft!" << endl;',
          c: '// Displaying text in C\nprintf("Hello, CodeCraft!\\n");',
        },
        exampleCode: '# Printing messages and numbers\nprint("Hello, CodeCraft!")\nprint("Level: Rookie")',
        exampleOutput: 'Hello, CodeCraft!\nLevel: Rookie',
        quickCheck: {
          question: 'Which built-in function in Python outputs text to the console?',
          options: ['console.log()', 'print()', 'System.out.println()', 'printf()'],
          correctAnswer: 1,
          explanation: 'In Python, print() is the built-in function to display text or values to standard output.',
          xpReward: 10,
        },
        tryItYourself: {
          title: 'Your First Print Statement',
          instructions: 'Write a Python statement to print the phrase "Python is awesome!" to the console.',
          starterCode: '# Print "Python is awesome!" below:\n',
          expectedOutput: 'Python is awesome!',
          xpReward: 20,
        },
        challenge: {
          title: 'Display Welcome Banner',
          description: "Write a program that prints exactly two lines:\nLine 1: Welcome to Python\nLine 2: Let's code",
          hints: [
            { level: 1, text: 'You can call the print() function twice, once for each line.' },
            { level: 2, text: 'Remember to enclose strings in quotation marks without spelling errors.' },
            { level: 3, text: 'Make sure punctuation and capitalization match the requirement exactly.' },
          ],
          starterCode: "# Write code to print the two required lines:\n",
          expectedOutput: "Welcome to Python\nLet's code",
          xpReward: 100,
        },
        order: 1,
        prerequisites: [],
      },
      {
        topicId: 'variables-datatypes',
        name: 'Variables & Data Types',
        description: 'Declare variables, store data, and understand dynamic typing in Python.',
        learningObjectives: [
          'Understand variables as labeled containers in memory',
          'Learn integer (int), float, string (str), and boolean (bool) types',
          'Work with dynamic type inference without explicit type keywords',
        ],
        conceptExplanation: 'Variables act as labeled containers for storing data values. In Python, variables are created the moment you first assign a value to them using the assignment operator (=). Python dynamically infers the data type based on the value assigned.',
        syntaxSnippets: {
          python: '# Python Variable Declaration\nhero = "Coder"\nlevel = 1\nxp = 100.5\nis_ready = True',
          java: 'String hero = "Coder";\nint level = 1;\ndouble xp = 100.5;\nboolean isReady = true;',
          cpp: 'string hero = "Coder";\nint level = 1;\ndouble xp = 100.5;\nbool isReady = true;',
          c: 'char hero[] = "Coder";\nint level = 1;\nfloat xp = 100.5f;\nint isReady = 1;',
        },
        exampleCode: 'player = "Alex"\nxp = 250\nprint(player, "has", xp, "XP")',
        exampleOutput: 'Alex has 250 XP',
        quickCheck: {
          question: 'What is the data type of the value 3.14 in Python?',
          options: ['int', 'float', 'str', 'double'],
          correctAnswer: 1,
          explanation: 'In Python, numbers with decimal points are dynamically typed as float.',
          xpReward: 10,
        },
        tryItYourself: {
          title: 'Store and Display Variables',
          instructions: 'Create a variable named "score" with the integer value 100 and a variable named "player" with the string value "Rookie". Print player and score separated by a space.',
          starterCode: '# Declare player and score, then print them:\n',
          expectedOutput: 'Rookie 100',
          xpReward: 20,
        },
        challenge: {
          title: 'Player Stat Card',
          description: 'Assign the variable username to "CodeHero" and level to 5. Print a single line formatted as: "Player: CodeHero | Level: 5"',
          hints: [
            { level: 1, text: 'Use formatted strings (f-strings) like f"Player: {username} | Level: {level}" or string concatenation.' },
            { level: 2, text: 'Ensure the spaces around the pipe symbol (|) and colons match exactly.' },
            { level: 3, text: 'Double check that level is 5 and username is CodeHero.' },
          ],
          starterCode: '# Create variables and print formatted stat card:\n',
          expectedOutput: 'Player: CodeHero | Level: 5',
          xpReward: 100,
        },
        order: 2,
        prerequisites: ['intro-python'],
      },
      {
        topicId: 'input-output',
        name: 'Input & Output',
        description: 'Accept user input with input(), parse types, and format outputs cleanly.',
        learningObjectives: [
          'Capture user input as strings using input()',
          'Convert string inputs to int or float using typecasting',
          'Use f-strings for clear, readable output formatting',
        ],
        conceptExplanation: 'Interactive applications receive data from users and output results. The input() function halts execution to read a line from standard input, always returning a string (str). To perform mathematical operations on numeric input, explicitly convert it using int() or float(). Format your output cleanly using Python f-strings.',
        syntaxSnippets: {
          python: '# Reading and casting input\nuser_name = "Dev"\nage_str = "21"\nage = int(age_str)\nprint(f"User: {user_name}, Age: {age}")',
          java: 'Scanner scanner = new Scanner(System.in);\nString name = scanner.nextLine();\nint age = Integer.parseInt(scanner.nextLine());',
          cpp: 'string name;\nint age;\ncin >> name >> age;',
          c: 'char name[100]; int age;\nscanf("%s %d", name, &age);',
        },
        exampleCode: 'raw_num = "42"\nconverted = int(raw_num)\nprint("Double:", converted * 2)',
        exampleOutput: 'Double: 84',
        quickCheck: {
          question: 'What data type does the input() function always return in Python?',
          options: ['An integer (int)', 'A string (str)', 'A boolean (bool)', 'None'],
          correctAnswer: 1,
          explanation: 'The input() function always captures input as a string (str). You must cast it to int or float if numbers are needed.',
          xpReward: 10,
        },
        tryItYourself: {
          title: 'Typecasting Practice',
          instructions: 'Convert the string "50" to an integer, multiply it by 3, and print the result.',
          starterCode: '# Convert "50" to integer, multiply by 3, and print:\n',
          expectedOutput: '150',
          xpReward: 20,
        },
        challenge: {
          title: 'Calculate Total Cost',
          description: 'Set price = 25 and quantity = 4. Calculate total = price * quantity, and print: "Total: $100"',
          hints: [
            { level: 1, text: 'Multiply price by quantity using the * operator.' },
            { level: 2, text: 'Use an f-string to combine the dollar sign and the calculated total.' },
            { level: 3, text: 'Make sure there is no space between the $ and the number 100.' },
          ],
          starterCode: '# Calculate total cost and print:\n',
          expectedOutput: 'Total: $100',
          xpReward: 100,
        },
        order: 3,
        prerequisites: ['variables-datatypes'],
      },
      {
        topicId: 'conditions',
        name: 'Conditions',
        description: 'Branch execution paths using if, elif, and else logic.',
        learningObjectives: [
          'Evaluate boolean conditions with comparison operators (==, !=, <, >, <=, >=)',
          'Structure multi-way decision trees using if, elif, and else',
          'Understand indentation as Python\'s code block delimiter',
        ],
        conceptExplanation: 'Conditional statements allow programs to make decisions and execute different blocks of code depending on whether conditions are true or false. Unlike languages that use curly braces {}, Python uses 4-space indentation to define conditional blocks. The elif keyword tests additional conditions if the preceding if is false.',
        syntaxSnippets: {
          python: 'if score >= 90:\n    print("Grade: A")\nelif score >= 75:\n    print("Grade: B")\nelse:\n    print("Grade: C")',
          java: 'if (score >= 90) {\n    System.out.println("Grade: A");\n} else if (score >= 75) {\n    System.out.println("Grade: B");\n} else {\n    System.out.println("Grade: C");\n}',
          cpp: 'if (score >= 90) cout << "Grade: A" << endl;\nelse if (score >= 75) cout << "Grade: B" << endl;\nelse cout << "Grade: C" << endl;',
          c: 'if (score >= 90) printf("Grade: A\\n");\nelse if (score >= 75) printf("Grade: B\\n");\nelse printf("Grade: C\\n");',
        },
        exampleCode: 'speed = 75\nif speed > 65:\n    print("Over speed limit")\nelse:\n    print("Within limit")',
        exampleOutput: 'Over speed limit',
        quickCheck: {
          question: 'Which keyword in Python is used for "else if" conditional checks?',
          options: ['elseif', 'else if', 'elif', 'case'],
          correctAnswer: 2,
          explanation: 'Python uses the keyword "elif" (a contraction of else-if) to test secondary conditions.',
          xpReward: 10,
        },
        tryItYourself: {
          title: 'Even or Odd Decision',
          instructions: 'Assign n = 14. Write an if-else check: if n % 2 == 0 print "Even", otherwise print "Odd".',
          starterCode: 'n = 14\n# Write your if-else statement below:\n',
          expectedOutput: 'Even',
          xpReward: 20,
        },
        challenge: {
          title: 'Access Gatekeeper',
          description: 'Assign role = "admin" and active = True. If role is "admin" and active is True, print "Access Granted". Otherwise print "Access Denied".',
          hints: [
            { level: 1, text: 'Use the "and" operator to combine two boolean conditions.' },
            { level: 2, text: 'Ensure proper 4-space indentation for the code inside the if and else blocks.' },
            { level: 3, text: 'Output strings must match "Access Granted" or "Access Denied" exactly.' },
          ],
          starterCode: '# Define role and active, then verify access:\n',
          expectedOutput: 'Access Granted',
          xpReward: 100,
        },
        order: 4,
        prerequisites: ['input-output'],
      },
      {
        topicId: 'loops',
        name: 'Loops',
        description: 'Iterate over ranges and sequences using for and while loops.',
        learningObjectives: [
          'Repeat actions with known bounds using for and range()',
          'Execute conditional iteration with while loops',
          'Control loops with break and continue statements',
        ],
        conceptExplanation: 'Loops execute a block of code repeatedly. Python\'s for loop iterates over items of any sequence or range of numbers generated by range(start, stop, step). Remember that range(1, 5) generates values 1, 2, 3, 4 (the stop boundary is exclusive). A while loop continues running as long as its test condition remains True.',
        syntaxSnippets: {
          python: '# Loop from 1 to 4\nfor i in range(1, 5):\n    print(i)\n\n# While loop\ncount = 3\nwhile count > 0:\n    print(count)\n    count -= 1',
          java: 'for (int i = 1; i < 5; i++) System.out.println(i);\nint count = 3;\nwhile (count > 0) { System.out.println(count--); }',
          cpp: 'for (int i = 1; i < 5; i++) cout << i << endl;\nint count = 3;\nwhile (count > 0) { cout << count-- << endl; }',
          c: 'for (int i = 1; i < 5; i++) printf("%d\\n", i);\nint count = 3;\nwhile (count > 0) { printf("%d\\n", count--); }',
        },
        exampleCode: 'total = 0\nfor x in range(1, 4):\n    total += x\nprint("Total:", total)',
        exampleOutput: 'Total: 6',
        quickCheck: {
          question: 'What numbers does range(1, 5) generate?',
          options: ['1, 2, 3, 4, 5', '1, 2, 3, 4', '0, 1, 2, 3, 4', '2, 3, 4, 5'],
          correctAnswer: 1,
          explanation: 'The stop boundary in range(start, stop) is exclusive, so range(1, 5) yields 1, 2, 3, and 4.',
          xpReward: 10,
        },
        tryItYourself: {
          title: 'Print a Sequence',
          instructions: 'Use a for loop with range(1, 4) to print each number on its own line.',
          starterCode: '# Write a for loop to print numbers 1, 2, and 3:\n',
          expectedOutput: '1\n2\n3',
          xpReward: 20,
        },
        challenge: {
          title: 'Countdown Timer',
          description: 'Using a loop, print numbers 3, 2, 1 (each on its own line), and then print "Go!" at the end.',
          hints: [
            { level: 1, text: 'You can use range(3, 0, -1) to count down in reverse, or count with a while loop.' },
            { level: 2, text: 'Print "Go!" outside and after the loop completes.' },
            { level: 3, text: 'Ensure each number and "Go!" appear on their own lines.' },
          ],
          starterCode: '# Write your countdown loop below:\n',
          expectedOutput: '3\n2\n1\nGo!',
          xpReward: 100,
        },
        order: 5,
        prerequisites: ['conditions'],
      },
      {
        topicId: 'lists',
        name: 'Lists',
        description: 'Store, index, append, and slice mutable ordered collections.',
        learningObjectives: [
          'Create and index lists with zero-based indexing',
          'Modify lists with .append(), .pop(), and item assignment',
          'Calculate collection size using the len() function',
        ],
        conceptExplanation: 'A list in Python is an ordered, mutable sequence of items enclosed in square brackets []. Lists can contain items of different types. Elements are zero-indexed, meaning the first element is at index 0. You can add new elements using the .append() method and query the total number of items using len(my_list).',
        syntaxSnippets: {
          python: 'languages = ["Python", "Java", "C++"]\nlanguages.append("C")\nprint("First:", languages[0])\nprint("Count:", len(languages))',
          java: 'ArrayList<String> languages = new ArrayList<>();\nlanguages.add("Python");\nlanguages.add("Java");',
          cpp: 'vector<string> languages = {"Python", "Java", "C++"};\nlanguages.push_back("C");',
          c: '// Fixed array in C\nchar* languages[] = {"Python", "Java", "C++", "C"};',
        },
        exampleCode: 'nums = [10, 20, 30]\nnums.append(40)\nprint("Size:", len(nums))\nprint("First:", nums[0])',
        exampleOutput: 'Size: 4\nFirst: 10',
        quickCheck: {
          question: 'How do you add an element to the end of a list in Python?',
          options: ['.push(item)', '.append(item)', '.add(item)', '.insertEnd(item)'],
          correctAnswer: 1,
          explanation: 'In Python, the list method .append(item) adds an item to the end of the list.',
          xpReward: 10,
        },
        tryItYourself: {
          title: 'List Append and Length',
          instructions: 'Create a list items = ["a", "b"]. Append "c" to it, and print len(items).',
          starterCode: '# Create list, append "c", and print its length:\n',
          expectedOutput: '3',
          xpReward: 20,
        },
        challenge: {
          title: 'List Accumulator',
          description: 'Assign numbers = [5, 10, 15]. Calculate the sum of all elements in the list and print: "Sum: 30"',
          hints: [
            { level: 1, text: 'You can use Python\'s built-in sum() function or iterate with a for loop.' },
            { level: 2, text: 'Format the output string as "Sum: <value>".' },
            { level: 3, text: 'Ensure the spacing after the colon matches exactly.' },
          ],
          starterCode: '# Compute sum of numbers and print:\n',
          expectedOutput: 'Sum: 30',
          xpReward: 100,
        },
        order: 6,
        prerequisites: ['loops'],
      },
    ],
  },
  {
    stageId: 'control-flow',
    name: 'Control Flow',
    description: 'Direct program execution with decision-making branches and loops.',
    order: 2,
    isDSA: false,
    topics: [
      {
        topicId: 'conditionals',
        name: 'Conditional Statements',
        description: 'Branch logic conditionally using if, else-if, and else.',
        learningObjectives: [
          'Boolean decision branching',
          'Multi-way if/else if/else structures',
          'Guard clauses and edge case handling',
        ],
        conceptExplanation: 'Conditionals evaluate boolean conditions to branch program execution along different paths.',
        syntaxSnippets: {
          python: 'if score >= 90:\n    grade = "A"\nelif score >= 80:\n    grade = "B"\nelse:\n    grade = "C"',
          java: 'if (score >= 90) {\n    grade = "A";\n} else if (score >= 80) {\n    grade = "B";\n} else {\n    grade = "C";\n}',
          cpp: 'if (score >= 90) {\n    grade = "A";\n} else if (score >= 80) {\n    grade = "B";\n} else {\n    grade = "C";\n}',
          c: 'if (score >= 90) {\n    grade = \'A\';\n} else if (score >= 80) {\n    grade = \'B\';\n} else {\n    grade = \'C\';\n}',
        },
        order: 1,
        prerequisites: ['lists'],
      },
      {
        topicId: 'loops-advanced',
        name: 'Loops & Iteration',
        description: 'Repeat actions efficiently using for loops and while loops.',
        learningObjectives: [
          'Iterate with known count (for loop)',
          'Iterate with condition (while loop)',
          'Loop controls: break and continue',
        ],
        conceptExplanation: 'Loops execute a code block repeatedly until a termination condition is satisfied.',
        syntaxSnippets: {
          python: 'for i in range(n):\n    print(i)\n\nwhile count > 0:\n    count -= 1',
          java: 'for (int i = 0; i < n; i++) {\n    System.out.println(i);\n}\nwhile (count > 0) {\n    count--;\n}',
          cpp: 'for (int i = 0; i < n; i++) {\n    cout << i << endl;\n}\nwhile (count > 0) {\n    count--;\n}',
          c: 'for (int i = 0; i < n; i++) {\n    printf("%d\\n", i);\n}\nwhile (count > 0) {\n    count--;\n}',
        },
        order: 2,
        prerequisites: ['conditionals'],
      },
    ],
  },
  {
    stageId: 'functions',
    name: 'Functions & Modular Programming',
    description: 'Decompose complex problems into reusable, isolated sub-routines.',
    order: 3,
    isDSA: false,
    topics: [
      {
        topicId: 'functions-basics',
        name: 'Functions & Parameters',
        description: 'Define functions, pass arguments, and return values.',
        learningObjectives: [
          'Function declaration and return types',
          'Pass-by-value vs pass-by-reference concepts',
          'Pure functions and avoiding unintended side-effects',
        ],
        conceptExplanation: 'A function packages logic into a callable unit with defined inputs and output contract.',
        syntaxSnippets: {
          python: 'def calculate_area(length: int, width: int) -> int:\n    return length * width',
          java: 'public static int calculateArea(int length, int width) {\n    return length * width;\n}',
          cpp: 'int calculateArea(int length, int width) {\n    return length * width;\n}',
          c: 'int calculate_area(int length, int width) {\n    return length * width;\n}',
        },
        order: 1,
        prerequisites: ['loops-advanced'],
      },
    ],
  },
  {
    stageId: 'arrays-strings',
    name: 'Arrays & Strings',
    description: 'Work with contiguous memory buffers, sequential data, and text processing.',
    order: 4,
    isDSA: false,
    topics: [
      {
        topicId: 'arrays',
        name: 'Arrays & Indexing',
        description: 'Manipulate linear sequences with zero-indexed random access.',
        learningObjectives: [
          'Array creation, indexing, and bounds checking',
          'Linear traversal and accumulator patterns',
          'Two-pointer inspection techniques',
        ],
        conceptExplanation: 'Arrays store homogenous items in contiguous memory locations, permitting O(1) random access by index.',
        syntaxSnippets: {
          python: 'nums = [1, 2, 3, 4]\nfirst = nums[0]\nnums.append(5)',
          java: 'int[] nums = {1, 2, 3, 4};\nint first = nums[0];',
          cpp: 'vector<int> nums = {1, 2, 3, 4};\nint first = nums[0];',
          c: 'int nums[] = {1, 2, 3, 4};\nint first = nums[0];',
        },
        order: 1,
        prerequisites: ['functions-basics'],
      },
      {
        topicId: 'strings',
        name: 'String Manipulation',
        description: 'Inspect, split, transform, and search textual strings.',
        learningObjectives: [
          'String representation and immutability considerations',
          'Character traversal and frequency counting',
          'Reversal, substring, and palindrome checks',
        ],
        conceptExplanation: 'Strings represent sequences of characters. In C, strings are null-terminated character arrays; in Python/Java, they are immutable objects.',
        syntaxSnippets: {
          python: 's = "codecraft"\nis_palindrome = (s == s[::-1])',
          java: 'String s = "codecraft";\nchar first = s.charAt(0);',
          cpp: 'string s = "codecraft";\nchar first = s[0];',
          c: 'char s[] = "codecraft";\nint len = strlen(s);',
        },
        order: 2,
        prerequisites: ['arrays'],
      },
    ],
  },
  {
    stageId: 'oop',
    name: 'Object-Oriented Programming',
    description: 'Model real-world domains through encapsulation, classes, and inheritance.',
    order: 5,
    isDSA: false,
    topics: [
      {
        topicId: 'classes-objects',
        name: 'Classes & Objects',
        description: 'Construct classes with state variables and member methods.',
        learningObjectives: [
          'Class definitions and instantiation',
          'Constructors, initialization, and this/self binding',
          'Encapsulation with public/private access modifiers',
        ],
        conceptExplanation: 'Object-oriented programming bundles data attributes and corresponding behaviors into cohesive objects.',
        syntaxSnippets: {
          python: 'class BankAccount:\n    def __init__(self, balance: int):\n        self.balance = balance\n    def deposit(self, amt: int):\n        self.balance += amt',
          java: 'public class BankAccount {\n    private int balance;\n    public BankAccount(int b) { this.balance = b; }\n    public void deposit(int amt) { this.balance += amt; }\n}',
          cpp: 'class BankAccount {\nprivate:\n    int balance;\npublic:\n    BankAccount(int b) : balance(b) {}\n    void deposit(int amt) { balance += amt; }\n};',
          c: 'typedef struct {\n    int balance;\n} BankAccount;\nvoid deposit(BankAccount* acc, int amt) { acc->balance += amt; }',
        },
        order: 1,
        prerequisites: ['strings'],
      },
    ],
  },
  {
    stageId: 'intermediate',
    name: 'Intermediate Problem Solving',
    description: 'Recursive divide-and-conquer, sorting fundamentals, and algorithmic invariants.',
    order: 6,
    isDSA: false,
    topics: [
      {
        topicId: 'recursion',
        name: 'Recursion Fundamentals',
        description: 'Solve problems through self-referential sub-problems and base cases.',
        learningObjectives: [
          'Identify base cases and recurrence relations',
          'Visualize call stacks and call frames',
          'Avoid stack overflow through bounded depth',
        ],
        conceptExplanation: 'Recursion solves a problem by having a function call itself with a smaller input until reaching a base condition.',
        syntaxSnippets: {
          python: 'def factorial(n: int) -> int:\n    return 1 if n <= 1 else n * factorial(n - 1)',
          java: 'public static int factorial(int n) {\n    return (n <= 1) ? 1 : n * factorial(n - 1);\n}',
          cpp: 'int factorial(int n) {\n    return (n <= 1) ? 1 : n * factorial(n - 1);\n}',
          c: 'int factorial(int n) {\n    return (n <= 1) ? 1 : n * factorial(n - 1);\n}',
        },
        order: 1,
        prerequisites: ['classes-objects'],
      },
      {
        topicId: 'sorting-basics',
        name: 'Sorting & Searching',
        description: 'Master binary search and basic comparison sorting.',
        learningObjectives: [
          'Binary search on sorted arrays in O(log N)',
          'Bubble sort, selection sort, insertion sort mechanics',
          'Time & space complexity trade-offs',
        ],
        conceptExplanation: 'Binary search repeatedly halves the search space to find target values in logarithmic time.',
        syntaxSnippets: {
          python: 'def binary_search(arr, target):\n    low, high = 0, len(arr) - 1\n    while low <= high:\n        mid = (low + high) // 2\n        if arr[mid] == target: return mid\n        elif arr[mid] < target: low = mid + 1\n        else: high = mid - 1\n    return -1',
          java: 'public static int binarySearch(int[] arr, int target) {\n    int low = 0, high = arr.length - 1;\n    while (low <= high) {\n        int mid = low + (high - low) / 2;\n        if (arr[mid] == target) return mid;\n        if (arr[mid] < target) low = mid + 1;\n        else high = mid - 1;\n    }\n    return -1;\n}',
          cpp: 'int binarySearch(const vector<int>& arr, int target) {\n    int low = 0, high = arr.size() - 1;\n    while (low <= high) {\n        int mid = low + (high - low) / 2;\n        if (arr[mid] == target) return mid;\n        if (arr[mid] < target) low = mid + 1;\n        else high = mid - 1;\n    }\n    return -1;\n}',
          c: 'int binary_search(int arr[], int n, int target) {\n    int low = 0, high = n - 1;\n    while (low <= high) {\n        int mid = low + (high - low) / 2;\n        if (arr[mid] == target) return mid;\n        if (arr[mid] < target) low = mid + 1;\n        else high = mid - 1;\n    }\n    return -1;\n}',
        },
        order: 2,
        prerequisites: ['recursion'],
      },
    ],
  },
  {
    stageId: 'data-structures',
    name: 'Data Structures',
    description: 'Master linear and non-linear memory organizations for high-performance computing.',
    order: 7,
    isDSA: true,
    unlockCriteria: 'Complete at least 5 Fundamentals questions or achieve 70% progress',
    topics: [
      {
        topicId: 'linked-lists',
        name: 'Linked Lists',
        description: 'Singly and doubly linked nodes with pointer/reference manipulations.',
        learningObjectives: ['Pointer chaining', 'O(1) insertion at head', 'Cycle detection (Floyd algorithm)'],
        conceptExplanation: 'Linked lists chain independent node structs via pointers, eliminating contiguous array reallocations.',
        syntaxSnippets: {
          python: 'class ListNode:\n    def __init__(self, val=0, next=None):\n        self.val = val\n        self.next = next',
          java: 'class ListNode {\n    int val;\n    ListNode next;\n    ListNode(int x) { val = x; }\n}',
          cpp: 'struct ListNode {\n    int val;\n    ListNode* next;\n    ListNode(int x) : val(x), next(nullptr) {}\n};',
          c: 'typedef struct ListNode {\n    int val;\n    struct ListNode* next;\n} ListNode;',
        },
        order: 1,
        prerequisites: ['sorting-basics'],
      },
      {
        topicId: 'stacks-queues',
        name: 'Stacks & Queues',
        description: 'LIFO (Last In First Out) and FIFO (First In First Out) sequential buffers.',
        learningObjectives: ['Balanced parenthesis validation', 'Monotonic stack patterns', 'Queue FIFO processing'],
        conceptExplanation: 'Stacks enforce strict LIFO push/pop order; Queues enforce FIFO enqueue/dequeue order.',
        syntaxSnippets: {
          python: 'stack = []\nstack.append(1) # push\ntop = stack.pop() # pop',
          java: 'Deque<Integer> stack = new ArrayDeque<>();\nstack.push(1);\nint top = stack.pop();',
          cpp: 'stack<int> s;\ns.push(1);\nint top = s.top(); s.pop();',
          c: '// Stack implemented with array and top pointer\nint stack[1000], top = -1;\nvoid push(int x) { stack[++top] = x; }\nint pop() { return stack[top--]; }',
        },
        order: 2,
        prerequisites: ['linked-lists'],
      },
      {
        topicId: 'trees-bst',
        name: 'Binary Trees & BST',
        description: 'Hierarchical node graphs, in-order/pre-order/post-order traversals, and search trees.',
        learningObjectives: ['Binary tree traversals', 'BST search, insertion, and validation', 'Lowest Common Ancestor'],
        conceptExplanation: 'A binary tree organizes data hierarchically, where each node has at most two children. BST guarantees left < root < right.',
        syntaxSnippets: {
          python: 'class TreeNode:\n    def __init__(self, val=0, left=None, right=None):\n        self.val = val\n        self.left = left\n        self.right = right',
          java: 'class TreeNode {\n    int val;\n    TreeNode left, right;\n    TreeNode(int x) { val = x; }\n}',
          cpp: 'struct TreeNode {\n    int val;\n    TreeNode *left, *right;\n    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}\n};',
          c: 'typedef struct TreeNode {\n    int val;\n    struct TreeNode *left, *right;\n} TreeNode;',
        },
        order: 3,
        prerequisites: ['stacks-queues'],
      },
    ],
  },
  {
    stageId: 'algorithms',
    name: 'Algorithms',
    description: 'Algorithmic problem solving: greedy heuristics, graph traversals, and dynamic programming.',
    order: 8,
    isDSA: true,
    unlockCriteria: 'Complete Data Structures foundations',
    topics: [
      {
        topicId: 'graph-algorithms',
        name: 'Graph Traversal (BFS & DFS)',
        description: 'Traverse general networks with Breadth-First and Depth-First search.',
        learningObjectives: ['Adjacency list representations', 'Breadth-First Search for shortest unweighted paths', 'Depth-First Search for cycle detection and connectivity'],
        conceptExplanation: 'Graphs represent relationships between entities (vertices) via edges. BFS explores layer-by-layer; DFS explores deep into paths before backtracking.',
        syntaxSnippets: {
          python: 'from collections import deque\ndef bfs(graph, start):\n    visited = {start}\n    q = deque([start])\n    while q:\n        curr = q.popleft()\n        for neighbor in graph[curr]:\n            if neighbor not in visited:\n                visited.add(neighbor)\n                q.append(neighbor)',
          java: 'Queue<Integer> queue = new LinkedList<>();\nSet<Integer> visited = new HashSet<>();',
          cpp: 'queue<int> q;\nunordered_set<int> visited;',
          c: '// BFS using fixed-size queue and visited array\nint q[1000], front = 0, rear = 0;\nint visited[1000] = {0};',
        },
        order: 1,
        prerequisites: ['trees-bst'],
      },
      {
        topicId: 'dynamic-programming',
        name: 'Dynamic Programming',
        description: 'Optimize recursive computations by memoizing overlapping subproblems.',
        learningObjectives: ['Identify optimal substructure & overlapping subproblems', 'Top-down memoization vs bottom-up tabulation', '1D and 2D DP state transitions'],
        conceptExplanation: 'Dynamic programming breaks complex optimization problems into overlapping subproblems, solving each subproblem once and caching results.',
        syntaxSnippets: {
          python: 'def fib(n, memo={}):\n    if n in memo: return memo[n]\n    if n <= 1: return n\n    memo[n] = fib(n-1, memo) + fib(n-2, memo)\n    return memo[n]',
          java: 'int[] dp = new int[n + 1];\ndp[0] = 0; dp[1] = 1;\nfor (int i = 2; i <= n; i++) dp[i] = dp[i-1] + dp[i-2];',
          cpp: 'vector<int> dp(n + 1, 0);\ndp[1] = 1;\nfor (int i = 2; i <= n; ++i) dp[i] = dp[i-1] + dp[i-2];',
          c: 'int dp[1000];\ndp[0] = 0; dp[1] = 1;\nfor (int i = 2; i <= n; i++) dp[i] = dp[i-1] + dp[i-2];',
        },
        order: 2,
        prerequisites: ['graph-algorithms'],
      },
    ],
  },
];

/**
 * @desc    Get roadmap for specific language with sequential unlocking status
 * @route   GET /api/roadmap/:language?
 * @access  Public (Enhanced if authenticated)
 */
/**
 * @desc    Get landing screen overview of the four primary language roadmaps
 * @route   GET /api/roadmap/overview
 * @access  Public (Enhanced if authenticated)
 */
exports.getRoadmapOverview = async (req, res, next) => {
  try {
    const progressionService = require('../services/progressionService');
    const primaryLanguages = [
      {
        language: 'Python',
        title: 'Python Developer Track',
        tagline: 'Clean syntax, dynamic typing, modular functions, OOP, and algorithms.',
        icon: 'python',
        badgeColor: 'emerald',
      },
      {
        language: 'Java',
        title: 'Java Developer Track',
        tagline: 'Strong typing, JVM architecture, OOP hierarchies, Collections, and DSA.',
        icon: 'java',
        badgeColor: 'orange',
      },
      {
        language: 'C',
        title: 'C Systems Programming Track',
        tagline: 'Memory management, pointers, structs, standard I/O, and low-level algorithms.',
        icon: 'c',
        badgeColor: 'sky',
      },
      {
        language: 'C++',
        title: 'C++ Developer Track',
        tagline: 'High performance, pointers, references, memory safety, STL, and algorithms.',
        icon: 'cpp',
        badgeColor: 'blue',
      },
    ];

    let user = null;
    let progressionState = null;
    if (req.user) {
      user = await User.findById(req.user.id || req.user._id);
      if (user) {
        progressionState = await progressionService.getFullProgressionState(user);
      }
    }

    const cards = [];

    for (const item of primaryLanguages) {
      const roadmapDoc = await Roadmap.findOne({ language: item.language });
      const stages = roadmapDoc?.stages || [];
      const coreStages = stages.filter((s) => !s.isDSA);
      const dsaStages = stages.filter((s) => s.isDSA);
      const totalCoreTopics = coreStages.reduce((sum, s) => sum + (s.topics?.length || 0), 0);
      const totalAllTopics = stages.reduce((sum, s) => sum + (s.topics?.length || 0), 0);

      const langProg = user?.languageProgress?.get(item.language);
      const completedTopics = langProg?.completedTopics?.length || 0;
      const percentage = totalCoreTopics > 0
        ? Math.min(100, Math.round((completedTopics / totalCoreTopics) * 100))
        : 0;

      const isRoadmapCompleted = Boolean(langProg?.roadmapCompleted) || (totalCoreTopics > 0 && completedTopics >= totalCoreTopics);

      let actionText = 'Start Roadmap';
      if (percentage === 100) {
        actionText = 'Review Roadmap';
      } else if (completedTopics > 0) {
        actionText = 'Continue Learning';
      }

      const canAccessDSA = Boolean(user?.dsaUnlocked && isRoadmapCompleted);
      let dsaLockReason = null;
      if (!canAccessDSA) {
        if (!user?.dsaUnlocked && !isRoadmapCompleted) {
          dsaLockReason = `Complete ${progressionState?.remainingCount || 'qualifying'} questions AND finish ${item.language} roadmap.`;
        } else if (!user?.dsaUnlocked) {
          dsaLockReason = `Complete ${progressionState?.remainingCount || 'qualifying'} more ${progressionState?.requiredDifficulty || 'Easy'} questions to unlock DSA.`;
        } else {
          dsaLockReason = `Complete all core stages of ${item.language} roadmap to unlock dedicated DSA.`;
        }
      }

      cards.push({
        language: item.language,
        title: item.title,
        tagline: item.tagline,
        icon: item.icon,
        badgeColor: item.badgeColor,
        stageCount: coreStages.length,
        totalStages: stages.length,
        dsaStagesCount: dsaStages.length,
        totalTopics: totalCoreTopics,
        totalAllTopics,
        completedTopics,
        percentage,
        actionText,
        isRoadmapCompleted,
        canAccessDSA,
        dsaLockReason,
      });
    }

    res.status(200).json({
      success: true,
      languages: cards,
      progression: progressionState,
    });
  } catch (error) {
    next(error);
  }
};

exports.getRoadmap = async (req, res, next) => {
  try {
    const rawLang = req.params.language || req.query.language || 'Python';
    const cleanRawLang = String(rawLang).toLowerCase() === 'c#' || String(rawLang).toLowerCase() === 'csharp' ? 'C' : rawLang;
    const validLanguages = ['Python', 'Java', 'C', 'C++'];
    const selectedLang = validLanguages.find(
      (l) => l.toLowerCase() === String(cleanRawLang).toLowerCase()
    ) || 'Python';

    let roadmapDoc = await Roadmap.findOne({ language: selectedLang });
    const stages = (roadmapDoc && roadmapDoc.stages?.length > 0) ? roadmapDoc.stages : DEFAULT_STAGES;

    const allQuestions = await Question.find({});

    let completedQuestionIds = new Set();
    let completedTopicsSet = new Set();
    let userPoints = 0;
    let dsaUnlocked = false;
    let user = null;
    let progressionState = null;

    if (req.user) {
      user = await User.findById(req.user.id || req.user._id);
      if (user) {
        const progressionService = require('../services/progressionService');
        progressionState = await progressionService.getFullProgressionState(user);
        dsaUnlocked = Boolean(user.dsaUnlocked);

        userPoints = user.totalPoints || 0;
        (user.completedQuests || []).forEach((id) => completedQuestionIds.add(id.toString()));

        if (user.languageProgress && user.languageProgress.get(selectedLang)) {
          const langData = user.languageProgress.get(selectedLang);
          (langData.completedQuestions || []).forEach((id) => completedQuestionIds.add(id.toString()));
          (langData.completedTopics || []).forEach((t) => completedTopicsSet.add(t));
        }

        // Check if roadmap is completed and record it
        await progressionService.checkAndRecordRoadmapCompletion(user, selectedLang);
        await user.save();
      }
    }

    // Core stages (non-DSA)
    const coreStages = stages.filter((s) => !s.isDSA);
    const totalCoreTopics = coreStages.reduce((sum, s) => sum + (s.topics?.length || 0), 0);
    const completedCoreCount = coreStages.reduce((sum, s) => {
      return sum + (s.topics || []).filter((t) => completedTopicsSet.has(t.topicId)).length;
    }, 0);
    const isRoadmapCompleted = totalCoreTopics > 0 && completedCoreCount >= totalCoreTopics;

    // Both conditions required to access dedicated language DSA:
    // 1. Global DSA requirement fulfilled (user.dsaUnlocked)
    // 2. This language's core roadmap completed (isRoadmapCompleted)
    const canAccessLanguageDSA = Boolean(dsaUnlocked && isRoadmapCompleted);

    let foundCurrent = false;
    let totalTopics = 0;
    let completedTopicsCount = 0;

    const evaluatedStages = stages.map((stage, stageIdx) => {
      // Stage lock logic:
      // If DSA stage: must have BOTH dsaUnlocked AND isRoadmapCompleted
      // If core stage: sequential unlocking based on previous topic/stage
      const isDSAStage = Boolean(stage.isDSA);
      const isStageLocked = isDSAStage ? !canAccessLanguageDSA : false;

      let dsaLockReason = null;
      if (isDSAStage && !canAccessLanguageDSA) {
        if (!dsaUnlocked && !isRoadmapCompleted) {
          dsaLockReason = `Solve ${progressionState?.remainingCount || 'qualifying'} more ${progressionState?.requiredDifficulty || 'Easy'} questions AND complete the ${selectedLang} roadmap.`;
        } else if (!dsaUnlocked) {
          dsaLockReason = `Solve ${progressionState?.remainingCount || 'qualifying'} more ${progressionState?.requiredDifficulty || 'Easy'} questions to unlock DSA.`;
        } else {
          dsaLockReason = `Complete all core stages of ${selectedLang} roadmap to unlock ${selectedLang} DSA practice.`;
        }
      }

      const topicsWithStatus = stage.topics.map((topic, topicIdx) => {
        if (!isDSAStage) totalTopics++;

        const topicQuestions = allQuestions.filter(
          (q) =>
            q.topic?.toLowerCase().replace(/[^a-z0-9]/g, '') === topic.name?.toLowerCase().replace(/[^a-z0-9]/g, '') ||
            q.topic?.toLowerCase().includes(topic.name.toLowerCase().split(' ')[0]) ||
            topic.name?.toLowerCase().includes(q.topic?.toLowerCase() || '')
        );

        const totalQ = topicQuestions.length;
        const solvedQ = topicQuestions.filter((q) => completedQuestionIds.has(q._id.toString())).length;

        const isTopicCompleted = completedTopicsSet.has(topic.topicId) || (totalQ > 0 && solvedQ >= totalQ);

        let status = 'locked';

        if (isStageLocked) {
          status = 'locked';
        } else if (isTopicCompleted) {
          status = 'completed';
          if (!isDSAStage) completedTopicsCount++;
        } else if (!foundCurrent) {
          let prereqMet = false;
          if (stageIdx === 0 && topicIdx === 0) {
            prereqMet = true;
          } else if (topicIdx > 0) {
            const prevTopic = stage.topics[topicIdx - 1];
            prereqMet = completedTopicsSet.has(prevTopic.topicId);
          } else if (stageIdx > 0) {
            const prevStage = stages[stageIdx - 1];
            if (prevStage.isDSA) {
              prereqMet = canAccessLanguageDSA;
            } else {
              const lastTopicPrevStage = prevStage.topics[prevStage.topics.length - 1];
              prereqMet = completedTopicsSet.has(lastTopicPrevStage.topicId);
            }
          }

          if (prereqMet) {
            status = 'current';
            foundCurrent = true;
          } else {
            status = 'locked';
          }
        } else {
          status = 'locked';
        }

        return {
          ...(topic.toObject ? topic.toObject() : topic),
          totalQuestions: totalQ,
          solvedQuestions: solvedQ,
          status,
        };
      });

      return {
        ...(stage.toObject ? stage.toObject() : stage),
        isLocked: isStageLocked,
        dsaLockReason,
        topics: topicsWithStatus,
      };
    });

    const overallPercentage = totalTopics > 0 ? Math.round((completedTopicsCount / totalTopics) * 100) : 0;

    res.status(200).json({
      success: true,
      language: selectedLang,
      dsaUnlocked,
      canAccessLanguageDSA,
      isRoadmapCompleted,
      progressPercentage: overallPercentage,
      totalTopics,
      completedTopicsCount,
      stages: evaluatedStages,
      progression: progressionState,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get topic details with concept guide, quick check, try-it, challenge, and practice questions
 * @route   GET /api/roadmap/topic/:topicId
 * @access  Public (Enhanced if authenticated)
 */
exports.getTopicDetails = async (req, res, next) => {
  try {
    const { topicId } = req.params;
    const rawLang = req.query.language || 'Python';
    const language = rawLang.charAt(0).toUpperCase() + rawLang.slice(1).toLowerCase();
    const selectedLang = ['Python', 'Java', 'C++', 'C'].includes(language) ? language : 'Python';

    let allStages = DEFAULT_STAGES;
    const roadmapDoc = await Roadmap.findOne({ language: selectedLang });
    if (roadmapDoc && roadmapDoc.stages?.length > 0) {
      allStages = roadmapDoc.stages;
    }

    let flatTopics = [];
    allStages.forEach((s) => {
      s.topics.forEach((t) => {
        flatTopics.push({
          ...(t.toObject ? t.toObject() : t),
          stageName: s.name,
          stageId: s.stageId,
        });
      });
    });

    const topicIdx = flatTopics.findIndex(
      (t) =>
        t.topicId?.toLowerCase() === topicId?.toLowerCase() ||
        t.name?.toLowerCase().replace(/[^a-z0-9]/g, '') === topicId?.toLowerCase().replace(/[^a-z0-9]/g, '')
    );

    let foundTopic = topicIdx !== -1 ? flatTopics[topicIdx] : null;
    let parentStage = null;
    if (foundTopic) {
      parentStage = allStages.find((s) => s.topics.some((t) => t.topicId === foundTopic.topicId));
    }

    if (!foundTopic) {
      foundTopic = {
        topicId,
        name: topicId.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
        description: `Master fundamental and algorithmic concepts for ${topicId}.`,
        learningObjectives: ['Understand core syntax', 'Solve beginner to advanced problems', 'Write optimal code'],
        conceptExplanation: `Detailed programming concepts and techniques for ${topicId}.`,
        syntaxSnippets: {
          python: `# Practice ${topicId} in Python`,
          java: `// Practice ${topicId} in Java`,
          cpp: `// Practice ${topicId} in C++`,
          c: `// Practice ${topicId} in C`,
        },
      };
      parentStage = { name: 'Programming Practice', isDSA: false };
    }

    const nextTopic = (topicIdx !== -1 && topicIdx < flatTopics.length - 1) ? flatTopics[topicIdx + 1] : null;
    const prevTopic = (topicIdx > 0) ? flatTopics[topicIdx - 1] : null;

    let isUnlocked = topicIdx <= 0;
    let isQuickCheckCompleted = false;
    let isTryItCompleted = false;
    let isChallengeCompleted = false;

    if (req.user) {
      const user = await User.findById(req.user.id || req.user._id);
      if (user) {
        isQuickCheckCompleted = (user.completedQuickChecks || []).includes(foundTopic.topicId);
        isTryItCompleted = (user.completedTryIt || []).includes(foundTopic.topicId);
        const langData = user.languageProgress?.get(selectedLang);
        const completedTopics = langData?.completedTopics || [];
        isChallengeCompleted = completedTopics.includes(foundTopic.topicId);

        if (topicIdx > 0 && prevTopic) {
          isUnlocked = completedTopics.includes(prevTopic.topicId);
        } else {
          isUnlocked = true;
        }
      }
    }

    const searchRegex = new RegExp(foundTopic.name.split(' ')[0], 'i');
    const questions = await Question.find({
      $or: [{ topic: { $regex: searchRegex } }, { stage: parentStage?.name }],
    }).sort({ order: 1 });

    let completedIds = new Set();
    if (req.user) {
      const user = await User.findById(req.user.id || req.user._id);
      if (user) {
        (user.completedQuests || []).forEach((id) => completedIds.add(id.toString()));
      }
    }

    const sanitizeTestCases = (tcs = []) =>
      tcs.map((tc) => ({
        _id: tc._id,
        input: tc.isHidden ? '[Hidden]' : tc.input,
        expectedOutput: tc.isHidden ? '[Hidden]' : tc.expectedOutput,
        isHidden: Boolean(tc.isHidden),
        explanation: tc.explanation || '',
      }));

    const grouped = { Easy: [], Medium: [], Hard: [] };
    questions.forEach((q) => {
      const item = q.toObject();
      item.isSolved = completedIds.has(q._id.toString());
      if (item.testCases) {
        item.testCases = sanitizeTestCases(item.testCases);
      }
      if (grouped[q.difficulty]) grouped[q.difficulty].push(item);
      else grouped.Easy.push(item);
    });

    // Sanitize topic to avoid leaking quickCheck solution before completion
    const sanitizedTopic = JSON.parse(JSON.stringify(foundTopic));
    if (!isQuickCheckCompleted && sanitizedTopic.quickCheck) {
      delete sanitizedTopic.quickCheck.correctAnswer;
      delete sanitizedTopic.quickCheck.explanation;
    }

    res.status(200).json({
      success: true,
      topic: sanitizedTopic,
      stage: parentStage,
      isUnlocked,
      isQuickCheckCompleted,
      isTryItCompleted,
      isChallengeCompleted,
      isCompleted: isChallengeCompleted,
      nextTopicId: nextTopic ? nextTopic.topicId : null,
      prevTopicId: prevTopic ? prevTopic.topicId : null,
      groupedQuestions: grouped,
      totalQuestions: questions.length,
      solvedCount: questions.filter((q) => completedIds.has(q._id.toString())).length,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Submit quick check answer (+10 XP)
 * @route   POST /api/roadmap/topic/:topicId/quick-check
 * @access  Private
 */
exports.submitQuickCheck = async (req, res, next) => {
  try {
    const { topicId } = req.params;
    const { answer } = req.body;

    let targetTopic = null;
    for (const stage of DEFAULT_STAGES) {
      for (const t of stage.topics) {
        if (t.topicId.toLowerCase() === topicId.toLowerCase()) {
          targetTopic = t;
          break;
        }
      }
      if (targetTopic) break;
    }

    if (!targetTopic || !targetTopic.quickCheck) {
      return res.status(404).json({ success: false, message: 'Topic quick check not found' });
    }

    const isCorrect = Number(answer) === targetTopic.quickCheck.correctAnswer;
    if (!isCorrect) {
      return res.status(200).json({
        success: false,
        isCorrect: false,
        message: 'Not quite. Check the concept explanation and try again!',
      });
    }

    let xpAwarded = 0;
    let user = null;
    if (req.user) {
      user = await User.findById(req.user.id || req.user._id);
      if (user) {
        if (!user.completedQuickChecks) user.completedQuickChecks = [];
        if (!user.completedQuickChecks.includes(targetTopic.topicId)) {
          user.completedQuickChecks.push(targetTopic.topicId);
          xpAwarded = targetTopic.quickCheck.xpReward || 10;
          user.xp = (user.xp || 0) + xpAwarded;
          user.totalPoints = (user.totalPoints || 0) + xpAwarded;
          user.updateLevelFromXp();
          await user.save();
        }
      }
    }

    return res.status(200).json({
      success: true,
      isCorrect: true,
      xpAwarded,
      currentXp: user ? user.xp : 0,
      level: user ? user.level : 1,
      levelTitle: user ? user.getLevelTitle() : 'Code Rookie',
      explanation: targetTopic.quickCheck.explanation,
      message: xpAwarded > 0 ? `🎉 Correct! +${xpAwarded} XP earned` : '🎉 Correct! (XP previously earned)',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Submit interactive Try It Yourself exercise (+20 XP)
 * @route   POST /api/roadmap/topic/:topicId/try-it
 * @access  Private
 */
exports.submitTryIt = async (req, res, next) => {
  try {
    const { topicId } = req.params;
    const { code, language = 'python' } = req.body;

    if (!code || !code.trim()) {
      return res.status(400).json({ success: false, message: 'Source code is required' });
    }

    let targetTopic = null;
    for (const stage of DEFAULT_STAGES) {
      for (const t of stage.topics) {
        if (t.topicId.toLowerCase() === topicId.toLowerCase()) {
          targetTopic = t;
          break;
        }
      }
      if (targetTopic) break;
    }

    if (!targetTopic || !targetTopic.tryItYourself) {
      return res.status(404).json({ success: false, message: 'Try It exercise not found' });
    }

    const { runSingleTestCase } = require('../services/judge0Service');
    const expected = targetTopic.tryItYourself.expectedOutput;
    const runResult = await runSingleTestCase(code, language, '', expected);

    if (!runResult.passed) {
      return res.status(200).json({
        success: false,
        passed: false,
        output: runResult.actualOutput,
        rawOutput: runResult.rawActualOutput,
        error: runResult.error,
        expectedOutput: expected,
        message: 'Output did not match expected output.',
      });
    }

    let xpAwarded = 0;
    let user = null;
    if (req.user) {
      user = await User.findById(req.user.id || req.user._id);
      if (user) {
        if (!user.completedTryIt) user.completedTryIt = [];
        if (!user.completedTryIt.includes(targetTopic.topicId)) {
          user.completedTryIt.push(targetTopic.topicId);
          xpAwarded = targetTopic.tryItYourself.xpReward || 20;
          user.xp = (user.xp || 0) + xpAwarded;
          user.totalPoints = (user.totalPoints || 0) + xpAwarded;
          user.updateLevelFromXp();
          await user.save();
        }
      }
    }

    return res.status(200).json({
      success: true,
      passed: true,
      output: runResult.actualOutput,
      xpAwarded,
      currentXp: user ? user.xp : 0,
      level: user ? user.level : 1,
      levelTitle: user ? user.getLevelTitle() : 'Code Rookie',
      message: xpAwarded > 0 ? `🚀 Exercise Complete! +${xpAwarded} XP earned` : '🚀 Exercise Complete! (XP previously earned)',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Submit topic challenge (+100 XP & unlocks next topic)
 * @route   POST /api/roadmap/topic/:topicId/challenge
 * @access  Private
 */
exports.submitTopicChallenge = async (req, res, next) => {
  try {
    const { topicId } = req.params;
    const { code, language = 'python' } = req.body;
    const rawLang = req.body.selectedLang || 'Python';
    const selectedLang = ['Python', 'Java', 'C++', 'C'].includes(rawLang) ? rawLang : 'Python';

    if (!code || !code.trim()) {
      return res.status(400).json({ success: false, message: 'Source code is required' });
    }

    let targetTopic = null;
    let targetStage = null;
    for (const stage of DEFAULT_STAGES) {
      for (const t of stage.topics) {
        if (t.topicId.toLowerCase() === topicId.toLowerCase()) {
          targetTopic = t;
          targetStage = stage;
          break;
        }
      }
      if (targetTopic) break;
    }

    if (!targetTopic || !targetTopic.challenge) {
      return res.status(404).json({ success: false, message: 'Topic challenge not found' });
    }

    const { runSingleTestCase } = require('../services/judge0Service');
    const expected = targetTopic.challenge.expectedOutput;
    const runResult = await runSingleTestCase(code, language, '', expected);

    if (!runResult.passed) {
      return res.status(200).json({
        success: false,
        passed: false,
        output: runResult.actualOutput,
        rawOutput: runResult.rawActualOutput,
        error: runResult.error,
        expectedOutput: expected,
        message: 'Challenge test failed. Review hints and refine your solution!',
      });
    }

    let xpAwarded = 0;
    let nextTopicId = null;
    let user = null;

    const topicIdx = targetStage.topics.findIndex((t) => t.topicId === targetTopic.topicId);
    if (topicIdx >= 0 && topicIdx < targetStage.topics.length - 1) {
      nextTopicId = targetStage.topics[topicIdx + 1].topicId;
    }

    if (req.user) {
      user = await User.findById(req.user.id || req.user._id);
      if (user) {
        if (!user.languageProgress.get(selectedLang)) {
          user.languageProgress.set(selectedLang, {
            completedTopics: [],
            completedQuestions: [],
            currentTopic: nextTopicId || 'Completed',
            totalPoints: 0,
            completionPercentage: 0,
          });
        }
        const langData = user.languageProgress.get(selectedLang);
        if (!langData.completedTopics.includes(targetTopic.topicId)) {
          langData.completedTopics.push(targetTopic.topicId);
          langData.currentTopic = nextTopicId || 'Completed';
          xpAwarded = targetTopic.challenge.xpReward || 100;
          user.xp = (user.xp || 0) + xpAwarded;
          user.totalPoints = (user.totalPoints || 0) + xpAwarded;
          user.questionsSolved = (user.questionsSolved || 0) + 1;
          user.recordActivity();
          user.updateLevelFromXp();
          user.markModified('languageProgress');
          await user.save();
        }
      }
    }

    return res.status(200).json({
      success: true,
      passed: true,
      output: runResult.actualOutput,
      xpAwarded,
      currentXp: user ? user.xp : 0,
      level: user ? user.level : 1,
      levelTitle: user ? user.getLevelTitle() : 'Code Rookie',
      nextTopicId,
      isCompleted: true,
      message: xpAwarded > 0 ? `🏆 TOPIC CONQUERED! +${xpAwarded} XP earned! Next topic unlocked.` : '🏆 TOPIC CONQUERED! (XP previously earned)',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Mark topic complete and unlock next
 * @route   POST /api/roadmap/topic/:topicId/complete
 * @access  Private
 */
exports.completeTopic = async (req, res, next) => {
  try {
    const { topicId } = req.params;
    const rawLang = req.body.language || 'Python';
    const cleanRawLang = String(rawLang).toLowerCase() === 'c#' || String(rawLang).toLowerCase() === 'csharp' ? 'C' : rawLang;
    const validLanguages = ['Python', 'Java', 'C', 'C++'];
    const selectedLang = validLanguages.find(
      (l) => l.toLowerCase() === String(cleanRawLang).toLowerCase()
    ) || 'Python';

    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const user = await User.findById(req.user.id || req.user._id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    let langProg = user.languageProgress.get(selectedLang);
    if (!langProg) {
      user.languageProgress.set(selectedLang, {
        completedTopics: [],
        completedQuestions: [],
        currentTopic: topicId,
        totalPoints: 0,
        completionPercentage: 0,
        roadmapCompleted: false,
      });
      langProg = user.languageProgress.get(selectedLang);
    }

    let xpAwarded = 0;
    if (!langProg.completedTopics.includes(topicId)) {
      langProg.completedTopics.push(topicId);
      xpAwarded = 100;
      user.xp = (user.xp || 0) + xpAwarded;
      user.totalPoints = (user.totalPoints || 0) + xpAwarded;
      user.recordActivity();
      user.updateLevelFromXp();
    }

    // Check if roadmap is now completed and update progression
    const progressionService = require('../services/progressionService');
    const compResult = await progressionService.checkAndRecordRoadmapCompletion(user, selectedLang);

    user.markModified('languageProgress');
    await user.save();

    res.status(200).json({
      success: true,
      completedTopics: langProg.completedTopics,
      roadmapCompleted: compResult.completed,
      xpAwarded,
      currentXp: user.xp,
      level: user.level,
      levelTitle: user.getLevelTitle(),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getRoadmapOverview: exports.getRoadmapOverview,
  getRoadmap: exports.getRoadmap,
  getTopicDetails: exports.getTopicDetails,
  submitQuickCheck: exports.submitQuickCheck,
  submitTryIt: exports.submitTryIt,
  submitTopicChallenge: exports.submitTopicChallenge,
  completeTopic: exports.completeTopic,
  DEFAULT_STAGES,
};
