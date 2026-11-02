/**
 * CodeCraft Centralized Multi-Language Code Normalizer, Wrapper & Sanitizer Engine
 * Supported Languages (Exactly 5):
 * 1. Python (71)
 * 2. Java (62)
 * 3. C (50)
 * 4. C++ (54)
 * 5. JavaScript (63)
 */

const LANGUAGE_MAP = {
  python: 71,
  python3: 71,
  py: 71,

  java: 62,

  c: 50,

  cpp: 54,
  'c++': 54,

  javascript: 63,
  js: 63,
  node: 63,

  // Legacy fallback for historical DB records
  csharp: 51,
  'c#': 51,
  cs: 51,
};

const ID_TO_LANGUAGE = {
  71: 'python',
  92: 'python',
  62: 'java',
  91: 'java',
  50: 'c',
  54: 'cpp',
  52: 'cpp',
  105: 'cpp',
  63: 'javascript',
  93: 'javascript',

  // Legacy fallback
  51: 'csharp',
};

function getLanguageId(language) {
  if (typeof language === 'number') return language;
  const key = String(language || 'python').toLowerCase().trim();
  return LANGUAGE_MAP[key] || 71;
}

function normalizeLanguage(language) {
  if (typeof language === 'number') {
    return ID_TO_LANGUAGE[language] || 'python';
  }
  const key = String(language || 'python').toLowerCase().trim();
  if (key === 'c') return 'c';
  if (key === 'cpp' || key === 'c++') return 'cpp';
  if (key === 'java') return 'java';
  if (key === 'javascript' || key === 'js' || key === 'node') return 'javascript';
  if (key === 'python' || key === 'python3' || key === 'py') return 'python';
  if (key === 'csharp' || key === 'c#' || key === 'cs') return 'csharp';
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
    if (!hasDef || /if\s+__name__\s*==|sys\.stdin|input\s*\(/.test(raw)) {
      return { wrappedCode: raw, entryClass: 'python_main', isWrapped: false, language: normLang, mode: 'freeform' };
    }
    const match = raw.match(/def\s+([\w]+)\s*\(([^)]*)\)/);
    const functionName = match?.[1] || 'solve';
    const params = parseParameters(match?.[2] != null && match[2].trim() ? match[2] : '');
    const args = params.map((param) => param.name).join(', ');
    let conversions = '';
    if (params.length === 1) {
      const p = params[0];
      const isList = (p.type && (p.type.includes('list') || p.type.includes('[]'))) || /nums|arr|marks|scores|items|ids|elements/i.test(p.name);
      if (isList) {
        conversions = `    ${p.name} = [int(x) if x.lstrip('-').isdigit() else x for x in tokens]`;
      } else {
        conversions = `    if len(tokens) > 1:\n        ${p.name} = [int(x) if x.lstrip('-').isdigit() else x for x in tokens]\n    elif len(tokens) == 1:\n        ${p.name} = int(tokens[0]) if tokens[0].lstrip('-').isdigit() else tokens[0]\n    else:\n        ${p.name} = None`;
      }
    } else {
      conversions = params.map((param, index) => `    ${param.name} = int(tokens[${index}]) if len(tokens) > ${index} and tokens[${index}].lstrip('-').isdigit() else (tokens[${index}] if len(tokens) > ${index} else None)`).join('\n');
    }
    const harness = `\nif __name__ == '__main__':
    import sys
    tokens = sys.stdin.read().strip().split()
${conversions}
    result = ${functionName}(${args})
    if result is not None:
        if isinstance(result, list):
            print(' '.join(str(x) for x in result))
        else:
            print(result)
`;
    return { wrappedCode: `${raw}\n${harness}`, entryClass: 'python_main', isWrapped: true, language: normLang, mode: 'function' };
  }

  // ---------------------------------------------------------------------------
  // 4. C++ AND C
  // ---------------------------------------------------------------------------
  const isCpp = normLang === 'cpp';
  const includes = isCpp
    ? '#include <iostream>\n#include <string>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n'
    : '#include <stdio.h>\n#include <string.h>\n#include <stdlib.h>\n#include <stdbool.h>\n';

  const prefix = isCpp
    ? (raw.includes('#include') && raw.includes('using namespace std;') ? '' : includes)
    : (raw.includes('#include <stdio.h>') ? '' : includes);

  if (new RegExp('(?:int|void)\\s+main\\s*\\(').test(raw)) {
    return { wrappedCode: `${prefix}${raw}`, entryClass: 'main', isWrapped: false, language: normLang, mode: 'freeform' };
  }

  const functionMatch = raw.match(/(?:const\s+)?(?:char\s*\*|string|int|long\s+long|long|double|float|bool)\s+([\w]+)\s*\(([^)]*)\)/);
  const functionName = functionMatch?.[1] || 'solve';
  const params = parseParameters(functionMatch?.[2] != null && functionMatch[2].trim() ? functionMatch[2] : '');

  const declarations = params.map((param) => `${/char|string/.test(param.type) ? 'string' : param.type} ${param.name};`).join('\n    ');
  const reads = params.map((param) => `cin >> ${param.name};`).join('\n    ');
  const args = params.map((param) => param.name).join(', ');
  const cppClassName = isCpp && raw.match(/class\s+([A-Za-z_$][\w$]*)/)?.[1];
  const cppInvocation = cppClassName ? `${cppClassName}().${functionName}(${args})` : `${functionName}(${args})`;
  const cppOutput = /void/.test(functionMatch?.[0] || '') ? `${cppInvocation};` : `cout << ${cppInvocation} << endl;`;

  const cDeclarations = params.map((param) => /char|string/.test(param.type) ? `char ${param.name}[8192];` : `${param.type} ${param.name};`).join('\n    ');
  const cReads = params.map((param) => /char|string/.test(param.type)
    ? `fgets(${param.name}, sizeof(${param.name}), stdin); ${param.name}[strcspn(${param.name}, "\\n\\r")] = 0;`
    : `scanf("%d", &${param.name});`).join('\n    ');
  const cOutputArgs = params.map((param) => param.name).join(', ');
  const cInvocation = `${functionName}(${cOutputArgs})`;
  const cOutput = new RegExp('char\\s*\\*').test(functionMatch?.[0] || '') ? `printf("%s\\n", ${cInvocation});` : `printf("%d\\n", ${cInvocation});`;

  const driver = isCpp
    ? `\nint main() {\n    ${declarations}\n    ${reads}\n    ${cppOutput}\n    return 0;\n}\n`
    : `\nint main() {\n    ${cDeclarations}\n    ${cReads}\n    ${/void/.test(functionMatch?.[0] || '') ? `${cInvocation};` : cOutput}\n    return 0;\n}\n`;

  return { wrappedCode: `${prefix}${raw}${driver}`, entryClass: 'main', isWrapped: true, language: normLang, mode: 'function' };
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
