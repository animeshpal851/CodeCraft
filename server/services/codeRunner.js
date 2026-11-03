/**
 * CodeCraft Centralized Multi-Language Code Normalizer, Wrapper & Sanitizer Engine
 * Strictly 3 Supported User Languages:
 * 1. Python (71)
 * 2. C (50)
 * 3. C++ (54)
 */

const LANGUAGE_MAP = {
  python: 71,
  python3: 71,
  py: 71,

  c: 50,

  cpp: 54,
  'c++': 54,
};

const ID_TO_LANGUAGE = {
  71: 'python',
  92: 'python',
  50: 'c',
  54: 'cpp',
  52: 'cpp',
  105: 'cpp',
};

function getLanguageId(language) {
  if (typeof language === 'number') return language;
  const key = String(language || 'python').toLowerCase().trim();
  return LANGUAGE_MAP[key] || 71;
}

function normalizeLanguage(language) {
  if (typeof language === 'number') {
    return ID_TO_LANGUAGE[language] || 'unsupported';
  }
  const key = String(language || 'python').toLowerCase().trim();
  if (key === 'c') return 'c';
  if (key === 'cpp' || key === 'c++') return 'cpp';
  if (key === 'python' || key === 'python3' || key === 'py') return 'python';
  if (key === 'java' || key === 'javascript' || key === 'js' || key === 'node' || key === 'csharp' || key === 'c#' || key === 'cs') return key;
  return 'python';
}

function sanitizeErrorPaths(error) {
  if (!error || typeof error !== 'string') return '';
  return error
    .replace(/(?:[A-Za-z]:\\[^:\n]+[\\\/]|\/(?:[^:\n/]+[\\\/])+)*(?:codecraft_[^:\n/\\\s]+|Solution|Main|CodeCraftDriver)\.(?:java|cpp|c|cs|py|js):([0-9]+):?/gi, 'Line $1:')
    .replace(/File "[^"\n]+", line ([0-9]+)/gi, 'Line $1')
    .replace(/(?:[A-Za-z]:\\[^\s:\n]+\\AppData\\Local\\Temp\\[^\s:\n]+|\/tmp\/[^\s:\n]+)/gi, '[compiler]')
    .trim();
}

function parseParameters(rawParams) {
  return rawParams.split(',').map((param) => param.trim()).filter(Boolean).map((param) => {
    const normalized = param.replace(/\.\.\./g, '').trim();
    if (normalized.includes(':')) {
      const [name, type = 'str'] = normalized.split(':').map((part) => part.trim());
      return { type, name };
    }
    const parts = normalized.split(/\s+/);
    return { type: parts.slice(0, -1).join(' ') || 'int', name: parts[parts.length - 1] || 'arg' };
  });
}

/**
 * Identify the class in Java code that contains the main method
 */
function findJavaMainClass(code) {
  if (!code) return 'Main';
  // Match class declarations and check which contains main
  const classMatches = [...code.matchAll(/(?:public\s+)?(?:final\s+)?class\s+([A-Za-z_$][\w$]*)/g)];
  if (classMatches.length === 0) return 'Main';
  if (classMatches.length === 1) return classMatches[0][1];

  // If multiple classes, find the class enclosing main
  const mainIndex = code.search(/(?:public\s+)?static\s+void\s+main\s*\(/);
  if (mainIndex === -1) return classMatches[0][1];

  // Pick the class whose declaration comes immediately before main
  let candidate = classMatches[0][1];
  for (const m of classMatches) {
    if (m.index < mainIndex) {
      candidate = m[1];
    }
  }
  return candidate;
}

function sanitizeAndWrapCode(sourceCode, language, testCases = []) {
  const normLang = normalizeLanguage(language);
  const raw = String(sourceCode || '').trim();
  if (!raw) return { wrappedCode: '', entryClass: 'Main', isWrapped: false, language: normLang, mode: 'empty' };

  // ---------------------------------------------------------------------------
  // 1. JAVASCRIPT (Node.js)
  // ---------------------------------------------------------------------------
  if (normLang === 'javascript') {
    // If user defined a function without invoking it, wrap with stdin runner
    const hasMainOrStdin = /process\.stdin|fs\.readFileSync|require\(['"]fs['"]\)/.test(raw);
    const hasFunction = /function\s+([A-Za-z_$][\w$]*)\s*\(([^)]*)\)|const\s+([A-Za-z_$][\w$]*)\s*=\s*(?:function|\([^)]*\)\s*=>)/.test(raw);

    if (hasMainOrStdin || !hasFunction) {
      return { wrappedCode: raw, entryClass: 'js_main', isWrapped: false, language: normLang, mode: 'freeform' };
    }

    const funcMatch = raw.match(/function\s+([A-Za-z_$][\w$]*)\s*\(([^)]*)\)/) ||
                      raw.match(/(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:function)?\s*\(([^)]*)\)/);
    const funcName = funcMatch?.[1] || 'solve';
    const rawParams = funcMatch?.[2] || '';
    const params = rawParams.split(',').map((p) => p.trim()).filter(Boolean);

    let argParsers = '';
    if (params.length === 1) {
      const p = params[0].toLowerCase();
      if (/arr|nums|list|items|elements/.test(p)) {
        argParsers = `    const ${params[0]} = tokens.map((x) => isNaN(x) ? x : Number(x));`;
      } else {
        argParsers = `    const ${params[0]} = tokens.length > 1 ? tokens.map((x) => isNaN(x) ? x : Number(x)) : (tokens.length === 1 ? (isNaN(tokens[0]) ? tokens[0] : Number(tokens[0])) : null);`;
      }
    } else {
      argParsers = params.map((p, idx) => `    const ${p} = tokens[${idx}] !== undefined ? (isNaN(tokens[${idx}]) ? tokens[${idx}] : Number(tokens[${idx}])) : null;`).join('\n');
    }

    const args = params.join(', ');
    const harness = `\n(function() {
    const fs = require('fs');
    const input = fs.readFileSync(0, 'utf-8').trim();
    if (!input && ${params.length} > 0) return;
    const tokens = input ? input.split(/\\s+/) : [];
${argParsers}
    const result = ${funcName}(${args});
    if (result !== undefined && result !== null) {
        if (typeof result === 'object') {
            console.log(Array.isArray(result) ? result.join(' ') : JSON.stringify(result));
        } else {
            console.log(result);
        }
    }
})();\n`;

    return { wrappedCode: `${raw}\n${harness}`, entryClass: 'js_main', isWrapped: true, language: normLang, mode: 'function' };
  }

  // ---------------------------------------------------------------------------
  // 2. JAVA
  // ---------------------------------------------------------------------------
  if (normLang === 'java') {
    // Strip package declarations so it compiles cleanly in temporary isolated directory
    let cleaned = raw.replace(/^\s*package\s+[^;]+;\s*/m, '');

    const hasMain = /(?:public\s+)?static\s+void\s+main\s*\(/.test(cleaned);

    if (hasMain) {
      // Find the class that actually contains main
      const mainClass = findJavaMainClass(cleaned);

      // In a Java source file named `${mainClass}.java`, ONLY `${mainClass}` can be public
      // Strip 'public' from all other classes to avoid "class X is public, should be declared in file X.java"
      let adjusted = cleaned.replace(/public\s+class\s+([A-Za-z_$][\w$]*)/g, (match, clsName) => {
        return clsName === mainClass ? `public class ${clsName}` : `class ${clsName}`;
      });

      // If mainClass was not declared public, ensure it is either public or package-private
      if (!new RegExp(`public\\s+class\\s+${mainClass}\\b`).test(adjusted)) {
        adjusted = adjusted.replace(new RegExp(`\\bclass\\s+${mainClass}\\b`), `public class ${mainClass}`);
      }

      // Ensure standard I/O and utility packages are imported if missing
      const standardImports = [];
      if (!adjusted.includes('java.util.')) standardImports.push('import java.util.*;');
      if (!adjusted.includes('java.io.')) standardImports.push('import java.io.*;');
      const importPrefix = standardImports.length > 0 ? `${standardImports.join('\n')}\n` : '';

      return {
        wrappedCode: `${importPrefix}${adjusted}`,
        entryClass: mainClass,
        isWrapped: false,
        language: normLang,
        mode: 'freeform',
      };
    }

    // Function-only snippet (e.g. class Solution { public int solve(...) })
    // Ensure classes are package-private so CodeCraftDriver can be public class CodeCraftDriver (or Main)
    const sanitized = cleaned.replace(/public\s+class\s+/g, 'class ');
    const body = new RegExp('class\\s+[A-Za-z_$][\\w$]*').test(sanitized) ? sanitized : `class Solution {\n${sanitized}\n}`;
    const className = body.match(/class\s+([A-Za-z_$][\w$]*)/)?.[1] || 'Solution';

    // Find the primary method inside the class
    const method = body.match(/(?:public|private|protected)?\s*(?:static\s+)?([\w<>\[\]]+)\s+([\w$]+)\s*\(([^)]*)\)/);
    const returnType = method?.[1] || 'int';
    const methodName = method?.[2] || 'solve';
    const params = parseParameters(method?.[3] != null && method[3].trim() ? method[3] : '');

    // Robust token parsing for arbitrary inputs (works seamlessly for multi-line inputs, numbers, strings, arrays)
    let parsers = '';
    const args = params.map((p) => p.name).join(', ');

    if (params.length === 1 && (params[0].type.includes('[]') || /arr|nums|list/i.test(params[0].name))) {
      // Single array parameter: parse all tokens into array
      parsers = `
        List<String> _rawTokens = new ArrayList<>();
        while (scanner.hasNext()) _rawTokens.add(scanner.next());
        int[] ${params[0].name} = new int[_rawTokens.size()];
        for (int _i = 0; _i < _rawTokens.size(); _i++) {
            try { ${params[0].name}[_i] = Integer.parseInt(_rawTokens.get(_i)); } catch (Exception e) {}
        }
      `;
    } else {
      parsers = params.map((param) => {
        if (/^(int|Integer)$/i.test(param.type)) {
          return `int ${param.name} = scanner.hasNextInt() ? scanner.nextInt() : 0;`;
        }
        if (/^(long|Long)$/i.test(param.type)) {
          return `long ${param.name} = scanner.hasNextLong() ? scanner.nextLong() : 0L;`;
        }
        if (/^(double|Double|float)$/i.test(param.type)) {
          return `double ${param.name} = scanner.hasNextDouble() ? scanner.nextDouble() : 0.0;`;
        }
        if (/^(boolean|Boolean)$/i.test(param.type)) {
          return `boolean ${param.name} = scanner.hasNextBoolean() ? scanner.nextBoolean() : false;`;
        }
        return `String ${param.name} = scanner.hasNext() ? scanner.next() : "";`;
      }).join('\n        ');
    }

    const isVoid = returnType === 'void';
    const isArrayReturn = returnType.includes('[]');
    const invocation = `new ${className}().${methodName}(${args})`;

    let outputStatement = '';
    if (isVoid) {
      outputStatement = `${invocation};`;
    } else if (isArrayReturn) {
      outputStatement = `
        Object _res = ${invocation};
        if (_res instanceof int[]) {
            int[] _arr = (int[]) _res;
            for (int _i = 0; _i < _arr.length; _i++) System.out.print((_i > 0 ? " " : "") + _arr[_i]);
            System.out.println();
        } else {
            System.out.println(_res);
        }
      `;
    } else {
      outputStatement = `System.out.println(${invocation});`;
    }

    const driver = `
public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        if (!scanner.hasNext()) return;
        ${parsers}
        ${outputStatement}
    }
}
`;
    return {
      wrappedCode: `import java.util.*;\nimport java.io.*;\n${body}\n${driver}`,
      entryClass: 'Main',
      isWrapped: true,
      language: normLang,
      mode: 'function',
    };
  }

  // ---------------------------------------------------------------------------
  // 3. PYTHON
  // ---------------------------------------------------------------------------
  if (normLang === 'python') {
    const hasDef = /def\s+([\w]+)\s*\(/.test(raw);
    if (!hasDef || (/if\s+__name__\s*==/.test(raw) && !/def\s+solve/.test(raw))) {
      return { wrappedCode: raw, entryClass: 'python_main', isWrapped: false, language: normLang, mode: 'freeform' };
    }

    const match = raw.match(/def\s+([\w]+)\s*\(([^)]*)\)/);
    const functionName = match?.[1] || 'solve';
    const params = parseParameters(match?.[2] != null && match[2].trim() ? match[2] : '');

    const hasClassSolution = /class\s+Solution\b/.test(raw);
    const invokePrefix = hasClassSolution ? `Solution().${functionName}` : functionName;

    const cleanParams = params.filter((p) => p.name !== 'self');
    const args = cleanParams.map((param) => param.name).join(', ');

    let conversions = '';
    if (cleanParams.length === 1) {
      const p = cleanParams[0];
      const isList = (p.type && (p.type.includes('list') || p.type.includes('[]'))) || /nums|marks|scores|arr|quantities|expenses|records|numbers|times|ids|nodes/i.test(p.name);
      const isStr = (p.type && p.type.includes('str')) || /s|str|data/i.test(p.name);

      if (isList) {
        conversions = `    ${p.name} = [int(x) if x.lstrip('-').isdigit() else x for x in tokens]`;
      } else if (isStr) {
        conversions = `    ${p.name} = ' '.join(tokens) if tokens else ''`;
      } else {
        conversions = `    if len(tokens) > 1:\n        ${p.name} = [int(x) if x.lstrip('-').isdigit() else x for x in tokens]\n    elif len(tokens) == 1:\n        ${p.name} = int(tokens[0]) if tokens[0].lstrip('-').isdigit() else tokens[0]\n    else:\n        ${p.name} = 0`;
      }
    } else {
      conversions = cleanParams.map((param, index) => {
        return `    ${param.name} = int(tokens[${index}]) if len(tokens) > ${index} and tokens[${index}].lstrip('-').isdigit() else (tokens[${index}] if len(tokens) > ${index} else None)`;
      }).join('\n');
    }

    const harness = `\nif __name__ == '__main__':
    import sys
    input_data = sys.stdin.read().strip()
    tokens = input_data.split() if input_data else []
${conversions}
    result = ${invokePrefix}(${args})
    if result is not None:
        if isinstance(result, list):
            print(' '.join(str(x) for x in result))
        elif isinstance(result, bool):
            print(str(result).lower())
        else:
            print(result)
`;
    return { wrappedCode: `${raw}\n${harness}`, entryClass: 'python_main', isWrapped: true, language: normLang, mode: 'function' };
  }

  // ---------------------------------------------------------------------------
  // 4. C++ (G++)
  // ---------------------------------------------------------------------------
  if (normLang === 'cpp') {
    const includes = `#include <iostream>
#include <string>
#include <vector>
#include <algorithm>
#include <sstream>
#include <cmath>
#include <map>
#include <set>
#include <unordered_map>
#include <unordered_set>
using namespace std;
`;

    const prefix = raw.includes('#include <iostream>') && raw.includes('using namespace std;') ? '' : includes;

    if (new RegExp('(?:int|void)\\s+main\\s*\\(').test(raw)) {
      return { wrappedCode: `${prefix}${raw}`, entryClass: 'main', isWrapped: false, language: normLang, mode: 'freeform' };
    }

    const functionMatch = raw.match(/((?:const\s+)?(?:string|vector\s*<[^>]+>|float|double|int|long\s+long|long|bool|void|char\s*\*))\s+([A-Za-z_]\w*)\s*\(([^)]*)\)/);
    const returnType = functionMatch?.[1]?.trim() || 'int';
    const functionName = functionMatch?.[2] || 'solve';
    const rawParams = functionMatch?.[3] != null ? functionMatch[3].trim() : '';
    const params = parseParameters(rawParams);

    const cppClassName = raw.match(/class\s+([A-Za-z_$][\w$]*)/)?.[1];
    const invocationPrefix = cppClassName ? `${cppClassName}().${functionName}` : functionName;

    let declarations = '';
    let readingCode = '';
    let callArgs = '';

    if (params.length === 1 && (params[0].type.includes('vector<int>') || /nums|marks|scores|arr|quantities|expenses|records|numbers|times|ids/i.test(params[0].name))) {
      declarations = `    vector<int> ${params[0].name};\n    int _val;`;
      readingCode = `    while (cin >> _val) { ${params[0].name}.push_back(_val); }`;
      callArgs = params[0].name;
    } else if (params.length === 1 && (params[0].type.includes('vector<string>') || /nodes|words|items/i.test(params[0].name))) {
      declarations = `    vector<string> ${params[0].name};\n    string _val;`;
      readingCode = `    while (cin >> _val) { ${params[0].name}.push_back(_val); }`;
      callArgs = params[0].name;
    } else if (params.length === 1 && (/string/.test(params[0].type) || params[0].name === 's')) {
      declarations = `    string ${params[0].name};`;
      readingCode = `    if (!(cin >> ${params[0].name})) { ${params[0].name} = ""; }`;
      callArgs = params[0].name;
    } else if (params.length > 0) {
      const decls = [];
      const reads = [];
      const args = [];

      for (const p of params) {
        if (/vector\s*<\s*int\s*>/.test(p.type)) {
          decls.push(`vector<int> ${p.name};`);
          reads.push(`int _v_${p.name}; while (cin >> _v_${p.name}) { ${p.name}.push_back(_v_${p.name}); }`);
        } else if (/string/.test(p.type)) {
          decls.push(`string ${p.name};`);
          reads.push(`cin >> ${p.name};`);
        } else if (/float|double/.test(p.type)) {
          decls.push(`double ${p.name} = 0;`);
          reads.push(`cin >> ${p.name};`);
        } else {
          decls.push(`int ${p.name} = 0;`);
          reads.push(`cin >> ${p.name};`);
        }
        args.push(p.name);
      }
      declarations = `    ` + decls.join('\n    ');
      readingCode = `    ` + reads.join('\n    ');
      callArgs = args.join(', ');
    }

    const invocation = `${invocationPrefix}(${callArgs})`;

    let outputCode = '';
    if (returnType === 'void') {
      outputCode = `    ${invocation};`;
    } else if (returnType.includes('vector')) {
      outputCode = `    auto _res = ${invocation};
    for (size_t _i = 0; _i < _res.size(); _i++) {
        cout << (_i > 0 ? " " : "") << _res[_i];
    }
    cout << "\\n";`;
    } else if (returnType === 'double' || returnType === 'float') {
      outputCode = `    auto _res = ${invocation};
    if (floor(_res) == _res) {
        cout << (long long)_res << ".0\\n";
    } else {
        cout << _res << "\\n";
    }`;
    } else if (returnType === 'bool') {
      outputCode = `    auto _res = ${invocation};
    cout << (_res ? "true" : "false") << "\\n";`;
    } else {
      outputCode = `    cout << ${invocation} << "\\n";`;
    }

    const driver = `
int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);
${declarations ? declarations + '\n' : ''}${readingCode ? readingCode + '\n' : ''}${outputCode}
    return 0;
}
`;
    return { wrappedCode: `${prefix}${raw}\n${driver}`, entryClass: 'main', isWrapped: true, language: normLang, mode: 'function' };
  }

  // ---------------------------------------------------------------------------
  // 5. C (GCC)
  // ---------------------------------------------------------------------------
  if (normLang === 'c') {
    const includes = `#include <stdio.h>
#include <string.h>
#include <stdlib.h>
#include <stdbool.h>
#include <math.h>
#include <ctype.h>
`;
    const prefix = raw.includes('#include <stdio.h>') ? '' : includes;

    if (new RegExp('(?:int|void)\\s+main\\s*\\(').test(raw)) {
      return { wrappedCode: `${prefix}${raw}`, entryClass: 'main', isWrapped: false, language: normLang, mode: 'freeform' };
    }

    const functionMatch = raw.match(/((?:const\s+)?(?:char\s*\*|char\s*\*\s*\*|float|double|int|long\s+long|long|bool|void))\s+([A-Za-z_]\w*)\s*\(([^)]*)\)/);
    const returnType = functionMatch?.[1]?.trim() || 'int';
    const functionName = functionMatch?.[2] || 'solve';
    const rawParams = functionMatch?.[3] != null ? functionMatch[3].trim() : '';
    const params = parseParameters(rawParams);

    let driverBody = '';

    // Case 1: Array of ints: int* nums, int n (or int arr[], int n)
    if (params.length === 2 && (/int\s*\*|int\s*\[\s*\]/.test(params[0].type) || /nums|marks|scores|arr|quantities|expenses|records|numbers|times|ids/i.test(params[0].name)) && /int/.test(params[1].type)) {
      const arrName = params[0].name;
      const lenName = params[1].name;
      let printStmt = '';
      if (returnType.includes('char')) {
        printStmt = `    const char* _res = ${functionName}(${arrName}, ${lenName});\n    if (_res) printf("%s\\n", _res);`;
      } else if (returnType === 'float' || returnType === 'double') {
        printStmt = `    double _res = ${functionName}(${arrName}, ${lenName});\n    if (floor(_res) == _res) printf("%.1f\\n", _res); else printf("%g\\n", _res);`;
      } else if (returnType === 'void') {
        printStmt = `    ${functionName}(${arrName}, ${lenName});`;
      } else {
        printStmt = `    printf("%d\\n", ${functionName}(${arrName}, ${lenName}));`;
      }

      driverBody = `    int ${arrName}[10000];
    int ${lenName} = 0;
    while (scanf("%d", &${arrName}[${lenName}]) == 1) {
        ${lenName}++;
        if (${lenName} >= 10000) break;
    }
${printStmt}`;
    }
    // Case 2: Array of strings: char** nodes, int n
    else if (params.length === 2 && (/char\s*\*\s*\*/.test(params[0].type) || /nodes|words/i.test(params[0].name)) && /int/.test(params[1].type)) {
      const arrName = params[0].name;
      const lenName = params[1].name;
      driverBody = `    char _buf[10000][256];
    char* ${arrName}[10000];
    int ${lenName} = 0;
    while (scanf("%255s", _buf[${lenName}]) == 1) {
        ${arrName}[${lenName}] = _buf[${lenName}];
        ${lenName}++;
        if (${lenName} >= 10000) break;
    }
    int _res = ${functionName}(${arrName}, ${lenName});
    printf("%d\\n", _res);`;
    }
    // Case 3: Single string: char* s (or const char* s)
    else if (params.length === 1 && (/char\s*\*/.test(params[0].type) || /data|s|str/i.test(params[0].name))) {
      const sName = params[0].name;
      let printStmt = '';
      if (returnType.includes('char')) {
        printStmt = `    const char* _res = ${functionName}(${sName});\n    if (_res) printf("%s\\n", _res);`;
      } else if (returnType === 'void') {
        printStmt = `    ${functionName}(${sName});`;
      } else {
        printStmt = `    printf("%d\\n", ${functionName}(${sName}));`;
      }

      driverBody = `    char ${sName}[10000];
    if (scanf("%9999s", ${sName}) == 1) {
    ${printStmt}
    }`;
    }
    // Case 4: General scalars (e.g. int price, int quantity)
    else {
      const decls = [];
      const reads = [];
      const args = [];

      for (const p of params) {
        if (/char\s*\*/.test(p.type)) {
          decls.push(`char ${p.name}[512];`);
          reads.push(`scanf("%511s", ${p.name});`);
        } else if (/float|double/.test(p.type)) {
          decls.push(`double ${p.name} = 0;`);
          reads.push(`scanf("%lf", &${p.name});`);
        } else {
          decls.push(`int ${p.name} = 0;`);
          reads.push(`scanf("%d", &${p.name});`);
        }
        args.push(p.name);
      }

      let printStmt = '';
      const callExpr = `${functionName}(${args.join(', ')})`;
      if (returnType.includes('char')) {
        printStmt = `const char* _res = ${callExpr};\n    if (_res) printf("%s\\n", _res);`;
      } else if (returnType === 'float' || returnType === 'double') {
        printStmt = `double _res = ${callExpr};\n    if (floor(_res) == _res) printf("%.1f\\n", _res); else printf("%g\\n", _res);`;
      } else if (returnType === 'void') {
        printStmt = `${callExpr};`;
      } else {
        printStmt = `printf("%d\\n", ${callExpr});`;
      }

      driverBody = `    ${decls.join('\n    ')}\n    ${reads.join('\n    ')}\n    ${printStmt}`;
    }

    const driver = `
int main() {
${driverBody}
    return 0;
}
`;
    return { wrappedCode: `${prefix}${raw}\n${driver}`, entryClass: 'main', isWrapped: true, language: normLang, mode: 'function' };
  }
}

module.exports = {
  LANGUAGE_MAP,
  ID_TO_LANGUAGE,
  getLanguageId,
  normalizeLanguage,
  sanitizeAndWrapCode,
  sanitizeErrorPaths,
  findJavaMainClass,
};
