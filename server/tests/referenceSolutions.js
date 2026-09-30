/**
 * Reference Model Solutions for CodeCraft Verification & Testing
 * (Strictly internal — NEVER exposed via API or Database models)
 */

module.exports = {
  // Quest 1: Battery Saver Mode
  batterySaverMode: {
    python: `import sys
def solve():
    raw = sys.stdin.read().strip()
    if not raw: return
    b = int(raw)
    if b < 20: print("Ultra Low Power")
    elif b <= 80: print("Normal")
    else: print("Full Juice")
if __name__ == '__main__': solve()`,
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
}`,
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
}`,
    javascript: `const fs = require('fs');
function solve() {
    const raw = fs.readFileSync(0, 'utf-8').trim();
    if (!raw) return;
    const b = parseInt(raw, 10);
    if (b < 20) console.log('Ultra Low Power');
    else if (b <= 80) console.log('Normal');
    else console.log('Full Juice');
}
solve();`,
  },

  // Quest 2: Byte Unit Converter
  byteUnitConverter: {
    python: `import sys
def solve():
    raw = sys.stdin.read().strip()
    if not raw: return
    b = int(raw)
    print(f"{b // 1048576} {b % 1048576}")
if __name__ == '__main__': solve()`,
    cpp: `#include <iostream>
using namespace std;
int main() {
    long long b;
    if (cin >> b) {
        cout << (b / 1048576LL) << " " << (b % 1048576LL) << endl;
    }
    return 0;
}`,
    java: `import java.util.Scanner;
public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextLong()) {
            long b = sc.nextLong();
            System.out.println((b / 1048576L) + " " + (b % 1048576L));
        }
    }
}`,
    javascript: `const fs = require('fs');
function solve() {
    const raw = fs.readFileSync(0, 'utf-8').trim();
    if (!raw) return;
    const b = BigInt(raw);
    console.log(\`\${(b / 1048576n).toString()} \${(b % 1048576n).toString()}\`);
}
solve();`,
  },

  // Quest 3: Discord Cooldown
  discordCooldown: {
    python: `import sys
def solve():
    tokens = sys.stdin.read().split()
    if len(tokens) >= 2:
        t = int(tokens[0])
        k = int(tokens[1])
        print((t // k) + 1)
if __name__ == '__main__': solve()`,
    cpp: `#include <iostream>
using namespace std;
int main() {
    long long t, k;
    if (cin >> t >> k) {
        cout << (t / k) + 1 << endl;
    }
    return 0;
}`,
    java: `import java.util.Scanner;
public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextLong()) {
            long t = sc.nextLong();
            long k = sc.nextLong();
            System.out.println((t / k) + 1);
        }
    }
}`,
    javascript: `const fs = require('fs');
function solve() {
    const tokens = fs.readFileSync(0, 'utf-8').trim().split(/\\s+/);
    if (tokens.length >= 2) {
        const t = parseInt(tokens[0], 10);
        const k = parseInt(tokens[1], 10);
        console.log(Math.floor(t / k) + 1);
    }
}
solve();`,
  },

  // Quest 4: ASCII Matrix Frame
  asciiMatrixFrame: {
    python: `import sys
def solve():
    tokens = sys.stdin.read().split()
    if len(tokens) >= 2:
        r, c = int(tokens[0]), int(tokens[1])
        for i in range(r):
            if i == 0 or i == r - 1:
                print("*" * c)
            else:
                print("*" + " " * (c - 2) + "*")
if __name__ == '__main__': solve()`,
    cpp: `#include <iostream>
#include <string>
using namespace std;
int main() {
    int r, c;
    if (cin >> r >> c) {
        for (int i = 0; i < r; i++) {
            if (i == 0 || i == r - 1) cout << string(c, '*') << endl;
            else cout << "*" << string(c - 2, ' ') << "*" << endl;
        }
    }
    return 0;
}`,
    java: `import java.util.Scanner;
public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextInt()) {
            int r = sc.nextInt();
            int c = sc.nextInt();
            for (int i = 0; i < r; i++) {
                if (i == 0 || i == r - 1) {
                    for (int j = 0; j < c; j++) System.out.print("*");
                    System.out.println();
                } else {
                    System.out.print("*");
                    for (int j = 0; j < c - 2; j++) System.out.print(" ");
                    System.out.println("*");
                }
            }
        }
    }
}`,
    javascript: `const fs = require('fs');
function solve() {
    const tokens = fs.readFileSync(0, 'utf-8').trim().split(/\\s+/);
    if (tokens.length >= 2) {
        const r = parseInt(tokens[0], 10);
        const c = parseInt(tokens[1], 10);
        for (let i = 0; i < r; i++) {
            if (i === 0 || i === r - 1) console.log('*'.repeat(c));
            else console.log('*' + ' '.repeat(c - 2) + '*');
        }
    }
}
solve();`,
  },

  // Quest 5: The Ghost Ping Detector
  ghostPingDetector: {
    python: `import sys
def solve():
    message = sys.stdin.read().strip()
    if "@everyone" in message or "@here" in message:
        print("GHOST PING DETECTED")
    else:
        print("CLEAR")
if __name__ == '__main__': solve()`,
    cpp: `#include <iostream>
#include <string>
using namespace std;
int main() {
    string msg;
    getline(cin, msg);
    if (msg.find("@everyone") != string::npos || msg.find("@here") != string::npos) {
        cout << "GHOST PING DETECTED" << endl;
    } else {
        cout << "CLEAR" << endl;
    }
    return 0;
}`,
    java: `import java.util.Scanner;
public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextLine()) {
            String msg = sc.nextLine();
            if (msg.contains("@everyone") || msg.contains("@here")) {
                System.out.println("GHOST PING DETECTED");
            } else {
                System.out.println("CLEAR");
            }
        }
    }
}`,
    javascript: `const fs = require('fs');
function solve() {
    const input = fs.readFileSync(0, 'utf-8').trim();
    if (input.includes('@everyone') || input.includes('@here')) {
        console.log('GHOST PING DETECTED');
    } else {
        console.log('CLEAR');
    }
}
solve();`,
  },

  // Quest 6: Spotify Aux Rotation
  spotifyAuxRotation: {
    python: `import sys
def solve():
    tokens = sys.stdin.read().split()
    if not tokens: return
    n = int(tokens[0])
    s = int(tokens[1])
    names = tokens[2:n+2]
    print(names[s % n])
if __name__ == '__main__': solve()`,
    cpp: `#include <iostream>
#include <vector>
#include <string>
using namespace std;
int main() {
    int n;
    long long s;
    if (cin >> n >> s) {
        vector<string> names(n);
        for (int i = 0; i < n; i++) cin >> names[i];
        cout << names[s % n] << endl;
    }
    return 0;
}`,
    java: `import java.util.Scanner;
public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextInt()) {
            int n = sc.nextInt();
            long s = sc.nextLong();
            String[] names = new String[n];
            for (int i = 0; i < n; i++) names[i] = sc.next();
            System.out.println(names[(int)(s % n)]);
        }
    }
}`,
    javascript: `const fs = require('fs');
function solve() {
    const tokens = fs.readFileSync(0, 'utf-8').trim().split(/\\s+/);
    if (!tokens || tokens.length < 2) return;
    const n = parseInt(tokens[0], 10);
    const s = parseInt(tokens[1], 10);
    const names = tokens.slice(2, n + 2);
    console.log(names[s % n]);
}
solve();`,
  },

  // Quest 7: Inventory State Machine
  inventoryStateMachine: {
    python: `import sys
class Inventory:
    def __init__(self):
        self.items = {}
    def add(self, item, qty):
        self.items[item] = self.items.get(item, 0) + qty
    def drop(self, item, qty):
        self.items[item] = max(0, self.items.get(item, 0) - qty)
    def check(self, item):
        return self.items.get(item, 0)
def solve():
    lines = sys.stdin.read().strip().splitlines()
    if not lines: return
    q = int(lines[0].strip())
    inv = Inventory()
    for i in range(1, q + 1):
        if i >= len(lines): break
        parts = lines[i].strip().split()
        if not parts: continue
        op = parts[0]
        if op == "ADD": inv.add(parts[1], int(parts[2]))
        elif op == "DROP": inv.drop(parts[1], int(parts[2]))
        elif op == "CHECK": print(inv.check(parts[1]))
if __name__ == '__main__': solve()`,
    cpp: `#include <iostream>
#include <string>
#include <unordered_map>
using namespace std;
class Inventory {
private:
    unordered_map<string, int> items;
public:
    void add(const string& item, int qty) { items[item] += qty; }
    void drop(const string& item, int qty) { items[item] = max(0, items[item] - qty); }
    int check(const string& item) { return items.count(item) ? items[item] : 0; }
};
int main() {
    int q;
    if (cin >> q) {
        Inventory inv;
        while (q--) {
            string op, item; cin >> op >> item;
            if (op == "ADD") { int qty; cin >> qty; inv.add(item, qty); }
            else if (op == "DROP") { int qty; cin >> qty; inv.drop(item, qty); }
            else if (op == "CHECK") { cout << inv.check(item) << endl; }
        }
    }
    return 0;
}`,
    java: `import java.util.*;
class Inventory {
    private Map<String, Integer> items = new HashMap<>();
    public void add(String item, int qty) { items.put(item, items.getOrDefault(item, 0) + qty); }
    public void drop(String item, int qty) { items.put(item, Math.max(0, items.getOrDefault(item, 0) - qty)); }
    public int check(String item) { return items.getOrDefault(item, 0); }
}
public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextInt()) {
            int q = sc.nextInt();
            Inventory inv = new Inventory();
            while (q-- > 0) {
                String op = sc.next();
                String item = sc.next();
                if (op.equals("ADD")) { inv.add(item, sc.nextInt()); }
                else if (op.equals("DROP")) { inv.drop(item, sc.nextInt()); }
                else if (op.equals("CHECK")) { System.out.println(inv.check(item)); }
            }
        }
    }
}`,
    javascript: `const fs = require('fs');
class Inventory {
    constructor() { this.items = new Map(); }
    add(item, qty) { this.items.set(item, (this.items.get(item) || 0) + qty); }
    drop(item, qty) { this.items.set(item, Math.max(0, (this.items.get(item) || 0) - qty)); }
    check(item) { return this.items.get(item) || 0; }
}
function solve() {
    const lines = fs.readFileSync(0, 'utf-8').trim().split('\\n');
    if (!lines || lines.length === 0) return;
    const q = parseInt(lines[0].trim(), 10);
    const inv = new Inventory();
    for (let i = 1; i <= q && i < lines.length; i++) {
        const parts = lines[i].trim().split(/\\s+/);
        if (!parts || parts.length === 0) continue;
        const op = parts[0];
        if (op === 'ADD') inv.add(parts[1], parseInt(parts[2], 10));
        else if (op === 'DROP') inv.drop(parts[1], parseInt(parts[2], 10));
        else if (op === 'CHECK') console.log(inv.check(parts[1]));
    }
}
solve();`,
  },

  // Quest 8: The Unsend Disaster
  unsendDisaster: {
    python: `import sys
def solve():
    s = sys.stdin.read().strip()
    stack = []
    for ch in s:
        if ch == '#':
            if stack: stack.pop()
        else: stack.append(ch)
    res = "".join(stack)
    print(res if res else "EMPTY")
if __name__ == '__main__': solve()`,
    cpp: `#include <iostream>
#include <string>
using namespace std;
int main() {
    string s;
    if (cin >> s) {
        string stack = "";
        for (char ch : s) {
            if (ch == '#') {
                if (!stack.empty()) stack.pop_back();
            } else {
                stack.push_back(ch);
            }
        }
        cout << (stack.empty() ? "EMPTY" : stack) << endl;
    }
    return 0;
}`,
    java: `import java.util.Scanner;
public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNext()) {
            String s = sc.next();
            StringBuilder sb = new StringBuilder();
            for (char ch : s.toCharArray()) {
                if (ch == '#') {
                    if (sb.length() > 0) sb.deleteCharAt(sb.length() - 1);
                } else {
                    sb.append(ch);
                }
            }
            System.out.println(sb.length() == 0 ? "EMPTY" : sb.toString());
        }
    }
}`,
    javascript: `const fs = require('fs');
function solve() {
    const s = fs.readFileSync(0, 'utf-8').trim();
    const stack = [];
    for (let i = 0; i < s.length; i++) {
        if (s[i] === '#') {
            if (stack.length > 0) stack.pop();
        } else {
            stack.push(s[i]);
        }
    }
    const res = stack.join('');
    console.log(res.length === 0 ? 'EMPTY' : res);
}
solve();`,
  },

  // Quest 9: Splitwise Bailout
  splitwiseBailout: {
    python: `import sys
def solve():
    tokens = sys.stdin.read().split()
    if not tokens: return
    n = int(tokens[0])
    target = int(tokens[1])
    nums = [int(x) for x in tokens[2:n+2]]
    seen = {}
    for i, num in enumerate(nums):
        diff = target - num
        if diff in seen:
            print(f"{seen[diff]} {i}")
            return
        seen[num] = i
if __name__ == '__main__': solve()`,
    cpp: `#include <iostream>
#include <vector>
#include <unordered_map>
using namespace std;
int main() {
    int n;
    long long target;
    if (cin >> n >> target) {
        vector<long long> nums(n);
        for (int i = 0; i < n; i++) cin >> nums[i];
        unordered_map<long long, int> seen;
        for (int i = 0; i < n; i++) {
            long long diff = target - nums[i];
            if (seen.count(diff)) {
                cout << seen[diff] << " " << i << endl;
                return 0;
            }
            seen[nums[i]] = i;
        }
    }
    return 0;
}`,
    java: `import java.util.*;
public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextInt()) {
            int n = sc.nextInt();
            long target = sc.nextLong();
            Map<Long, Integer> seen = new HashMap<>();
            for (int i = 0; i < n; i++) {
                long num = sc.nextLong();
                long diff = target - num;
                if (seen.containsKey(diff)) {
                    System.out.println(seen.get(diff) + " " + i);
                    return;
                }
                seen.put(num, i);
            }
        }
    }
}`,
    javascript: `const fs = require('fs');
function solve() {
    const tokens = fs.readFileSync(0, 'utf-8').trim().split(/\\s+/);
    if (!tokens || tokens.length < 2) return;
    const n = parseInt(tokens[0], 10);
    const target = parseInt(tokens[1], 10);
    const nums = tokens.slice(2, n + 2).map(Number);
    const seen = new Map();
    for (let i = 0; i < nums.length; i++) {
        const diff = target - nums[i];
        if (seen.has(diff)) {
            console.log(\`\${seen.get(diff)} \${i}\`);
            return;
        }
        seen.set(nums[i], i);
    }
}
solve();`,
  },

  // Quest 10: Dopamine Doomscroll Window
  dopamineDoomscroll: {
    python: `import sys
def solve():
    s = sys.stdin.read().strip()
    if not s:
        print(0)
        return
    char_map = {}
    left = 0
    max_len = 0
    for right, ch in enumerate(s):
        if ch in char_map and char_map[ch] >= left:
            left = char_map[ch] + 1
        char_map[ch] = right
        max_len = max(max_len, right - left + 1)
    print(max_len)
if __name__ == '__main__': solve()`,
    cpp: `#include <iostream>
#include <string>
#include <vector>
#include <algorithm>
using namespace std;
int main() {
    string s;
    if (cin >> s) {
        vector<int> lastIndex(256, -1);
        int left = 0, maxLen = 0;
        for (int right = 0; right < s.length(); right++) {
            unsigned char ch = s[right];
            if (lastIndex[ch] >= left) left = lastIndex[ch] + 1;
            lastIndex[ch] = right;
            maxLen = max(maxLen, right - left + 1);
        }
        cout << maxLen << endl;
    } else {
        cout << 0 << endl;
    }
    return 0;
}`,
    java: `import java.util.*;
public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNext()) {
            String s = sc.next();
            Map<Character, Integer> map = new HashMap<>();
            int left = 0, maxLen = 0;
            for (int right = 0; right < s.length(); right++) {
                char ch = s.charAt(right);
                if (map.containsKey(ch) && map.get(ch) >= left) {
                    left = map.get(ch) + 1;
                }
                map.put(ch, right);
                maxLen = Math.max(maxLen, right - left + 1);
            }
            System.out.println(maxLen);
        } else {
            System.out.println(0);
        }
    }
}`,
    javascript: `const fs = require('fs');
function solve() {
    const s = fs.readFileSync(0, 'utf-8').trim();
    if (!s) { console.log(0); return; }
    const map = new Map();
    let left = 0, maxLen = 0;
    for (let right = 0; right < s.length; right++) {
        const ch = s[right];
        if (map.has(ch) && map.get(ch) >= left) left = map.get(ch) + 1;
        map.set(ch, right);
        maxLen = Math.max(maxLen, right - left + 1);
    }
    console.log(maxLen);
}
solve();`,
  },

  // Quest 11: TikTok Viral Surge
  viralSurge: {
    python: `import sys
def solve():
    tokens = sys.stdin.read().split()
    if not tokens: return
    n = int(tokens[0])
    nums = [int(x) for x in tokens[1:n+1]]
    max_so_far = nums[0]
    curr_max = nums[0]
    for i in range(1, n):
        curr_max = max(nums[i], curr_max + nums[i])
        max_so_far = max(max_so_far, curr_max)
    print(max_so_far)
if __name__ == '__main__': solve()`,
    cpp: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
int main() {
    int n;
    if (cin >> n) {
        vector<long long> nums(n);
        for (int i = 0; i < n; i++) cin >> nums[i];
        long long maxSoFar = nums[0], currMax = nums[0];
        for (int i = 1; i < n; i++) {
            currMax = max(nums[i], currMax + nums[i]);
            maxSoFar = max(maxSoFar, currMax);
        }
        cout << maxSoFar << endl;
    }
    return 0;
}`,
    java: `import java.util.Scanner;
public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextInt()) {
            int n = sc.nextInt();
            long[] nums = new long[n];
            for (int i = 0; i < n; i++) nums[i] = sc.nextLong();
            long maxSoFar = nums[0], currMax = nums[0];
            for (int i = 1; i < n; i++) {
                currMax = Math.max(nums[i], currMax + nums[i]);
                maxSoFar = Math.max(maxSoFar, currMax);
            }
            System.out.println(maxSoFar);
        }
    }
}`,
    javascript: `const fs = require('fs');
function solve() {
    const tokens = fs.readFileSync(0, 'utf-8').trim().split(/\\s+/);
    if (!tokens || tokens.length < 2) return;
    const n = parseInt(tokens[0], 10);
    const nums = tokens.slice(1, n + 1).map(Number);
    let maxSoFar = nums[0], currMax = nums[0];
    for (let i = 1; i < n; i++) {
        currMax = Math.max(nums[i], currMax + nums[i]);
        maxSoFar = Math.max(maxSoFar, currMax);
    }
    console.log(maxSoFar);
}
solve();`,
  },

  // Quest 12: Daily Gas Fee Optimizer
  dailyGasFeeOptimizer: {
    python: `import sys
def solve():
    tokens = sys.stdin.read().split()
    if not tokens: return
    n = int(tokens[0])
    k = int(tokens[1])
    fees = [int(x) for x in tokens[2:n+2]]
    dp = [[float('inf')] * (k + 1) for _ in range(n + 1)]
    for i in range(n + 1): dp[i][0] = 0
    for i in range(1, n + 1):
        for j in range(1, k + 1):
            res = dp[i-1][j]
            prev = dp[i-2][j-1] if i >= 2 else (0 if j == 1 else float('inf'))
            if prev != float('inf'): res = min(res, prev + fees[i-1])
            dp[i][j] = res
    print(dp[n][k])
if __name__ == '__main__': solve()`,
    cpp: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
const long long INF = 1e18;
int main() {
    int n, k;
    if (cin >> n >> k) {
        vector<long long> fees(n);
        for (int i = 0; i < n; i++) cin >> fees[i];
        vector<vector<long long>> dp(n + 1, vector<long long>(k + 1, INF));
        for (int i = 0; i <= n; i++) dp[i][0] = 0;
        for (int i = 1; i <= n; i++) {
            for (int j = 1; j <= k; j++) {
                long long res = dp[i - 1][j];
                long long prev = (i >= 2) ? dp[i - 2][j - 1] : (j == 1 ? 0 : INF);
                if (prev != INF) res = min(res, prev + fees[i - 1]);
                dp[i][j] = res;
            }
        }
        cout << dp[n][k] << endl;
    }
    return 0;
}`,
    java: `import java.util.*;
public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextInt()) {
            int n = sc.nextInt();
            int k = sc.nextInt();
            long[] fees = new long[n];
            for (int i = 0; i < n; i++) fees[i] = sc.nextLong();
            long[][] dp = new long[n + 1][k + 1];
            for (int i = 0; i <= n; i++) {
                Arrays.fill(dp[i], Long.MAX_VALUE / 2);
                dp[i][0] = 0;
            }
            for (int i = 1; i <= n; i++) {
                for (int j = 1; j <= k; j++) {
                    long res = dp[i - 1][j];
                    long prev = (i >= 2) ? dp[i - 2][j - 1] : (j == 1 ? 0 : Long.MAX_VALUE / 2);
                    if (prev < Long.MAX_VALUE / 2) res = Math.min(res, prev + fees[i - 1]);
                    dp[i][j] = res;
                }
            }
            System.out.println(dp[n][k]);
        }
    }
}`,
    javascript: `const fs = require('fs');
function solve() {
    const tokens = fs.readFileSync(0, 'utf-8').trim().split(/\\s+/);
    if (!tokens || tokens.length < 2) return;
    const n = parseInt(tokens[0], 10);
    const k = parseInt(tokens[1], 10);
    const fees = tokens.slice(2, n + 2).map(Number);
    const dp = Array.from({ length: n + 1 }, () => Array(k + 1).fill(Infinity));
    for (let i = 0; i <= n; i++) dp[i][0] = 0;
    for (let i = 1; i <= n; i++) {
        for (let j = 1; j <= k; j++) {
            let res = dp[i - 1][j];
            let prev = (i >= 2) ? dp[i - 2][j - 1] : (j === 1 ? 0 : Infinity);
            if (prev !== Infinity) res = Math.min(res, prev + fees[i - 1]);
            dp[i][j] = res;
        }
    }
    console.log(dp[n][k]);
}
solve();`,
  },

  // Quest 13: Distributed Rate Limiter Window (Sliding Window Maximum)
  rateLimiterWindow: {
    python: `import sys
from collections import deque
def solve():
    tokens = sys.stdin.read().split()
    if not tokens: return
    n = int(tokens[0])
    k = int(tokens[1])
    nums = [int(x) for x in tokens[2:n+2]]
    dq = deque()
    res = []
    for i in range(n):
        while dq and dq[0] <= i - k: dq.popleft()
        while dq and nums[dq[-1]] <= nums[i]: dq.pop()
        dq.append(i)
        if i >= k - 1: res.append(str(nums[dq[0]]))
    print(" ".join(res))
if __name__ == '__main__': solve()`,
    cpp: `#include <iostream>
#include <vector>
#include <deque>
using namespace std;
int main() {
    int n, k;
    if (cin >> n >> k) {
        vector<int> nums(n);
        for (int i = 0; i < n; i++) cin >> nums[i];
        deque<int> dq;
        vector<int> res;
        for (int i = 0; i < n; i++) {
            while (!dq.empty() && dq.front() <= i - k) dq.pop_front();
            while (!dq.empty() && nums[dq.back()] <= nums[i]) dq.pop_back();
            dq.push_back(i);
            if (i >= k - 1) res.push_back(nums[dq.front()]);
        }
        for (int i = 0; i < res.size(); i++) {
            cout << res[i] << (i + 1 == res.size() ? "" : " ");
        }
        cout << endl;
    }
    return 0;
}`,
    java: `import java.util.*;
public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextInt()) {
            int n = sc.nextInt();
            int k = sc.nextInt();
            int[] nums = new int[n];
            for (int i = 0; i < n; i++) nums[i] = sc.nextInt();
            Deque<Integer> dq = new ArrayDeque<>();
            StringBuilder sb = new StringBuilder();
            boolean first = true;
            for (int i = 0; i < n; i++) {
                while (!dq.isEmpty() && dq.peekFirst() <= i - k) dq.pollFirst();
                while (!dq.isEmpty() && nums[dq.peekLast()] <= nums[i]) dq.pollLast();
                dq.offerLast(i);
                if (i >= k - 1) {
                    if (!first) sb.append(" ");
                    sb.append(nums[dq.peekFirst()]);
                    first = false;
                }
            }
            System.out.println(sb.toString());
        }
    }
}`,
    javascript: `const fs = require('fs');
function solve() {
    const tokens = fs.readFileSync(0, 'utf-8').trim().split(/\\s+/);
    if (!tokens || tokens.length < 2) return;
    const n = parseInt(tokens[0], 10);
    const k = parseInt(tokens[1], 10);
    const nums = tokens.slice(2, n + 2).map(Number);
    const deque = [];
    const res = [];
    for (let i = 0; i < n; i++) {
        while (deque.length > 0 && deque[0] <= i - k) deque.shift();
        while (deque.length > 0 && nums[deque[deque.length - 1]] <= nums[i]) deque.pop();
        deque.push(i);
        if (i >= k - 1) res.push(nums[deque[0]]);
    }
    console.log(res.join(' '));
}
solve();`,
  },

  // Quest 14: The Merge Conflict Trapper (Trapping Rain Water)
  mergeConflictTrapper: {
    python: `import sys
def solve():
    tokens = sys.stdin.read().split()
    if not tokens: return
    n = int(tokens[0])
    height = [int(x) for x in tokens[1:n+1]]
    left, right = 0, n - 1
    left_max, right_max = 0, 0
    trapped = 0
    while left < right:
        if height[left] < height[right]:
            if height[left] >= left_max: left_max = height[left]
            else: trapped += left_max - height[left]
            left += 1
        else:
            if height[right] >= right_max: right_max = height[right]
            else: trapped += right_max - height[right]
            right -= 1
    print(trapped)
if __name__ == '__main__': solve()`,
    cpp: `#include <iostream>
#include <vector>
#include <algorithm>
using namespace std;
int main() {
    int n;
    if (cin >> n) {
        vector<long long> height(n);
        for (int i = 0; i < n; i++) cin >> height[i];
        int left = 0, right = n - 1;
        long long leftMax = 0, rightMax = 0, trapped = 0;
        while (left < right) {
            if (height[left] < height[right]) {
                if (height[left] >= leftMax) leftMax = height[left];
                else trapped += leftMax - height[left];
                left++;
            } else {
                if (height[right] >= rightMax) rightMax = height[right];
                else trapped += rightMax - height[right];
                right--;
            }
        }
        cout << trapped << endl;
    }
    return 0;
}`,
    java: `import java.util.Scanner;
public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (sc.hasNextInt()) {
            int n = sc.nextInt();
            long[] height = new long[n];
            for (int i = 0; i < n; i++) height[i] = sc.nextLong();
            int left = 0, right = n - 1;
            long leftMax = 0, rightMax = 0, trapped = 0;
            while (left < right) {
                if (height[left] < height[right]) {
                    if (height[left] >= leftMax) leftMax = height[left];
                    else trapped += leftMax - height[left];
                    left++;
                } else {
                    if (height[right] >= rightMax) rightMax = height[right];
                    else trapped += rightMax - height[right];
                    right--;
                }
            }
            System.out.println(trapped);
        }
    }
}`,
    javascript: `const fs = require('fs');
function solve() {
    const tokens = fs.readFileSync(0, 'utf-8').trim().split(/\\s+/);
    if (!tokens || tokens.length < 2) return;
    const n = parseInt(tokens[0], 10);
    const height = tokens.slice(1, n + 1).map(Number);
    let left = 0, right = n - 1;
    let leftMax = 0, rightMax = 0, trapped = 0;
    while (left < right) {
        if (height[left] < height[right]) {
            if (height[left] >= leftMax) leftMax = height[left];
            else trapped += leftMax - height[left];
            left++;
        } else {
            if (height[right] >= rightMax) rightMax = height[right];
            else trapped += rightMax - height[right];
            right--;
        }
    }
    console.log(trapped);
}
solve();`,
  },
};
