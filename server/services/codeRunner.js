const LANGUAGE_MAP = {
  python: 71,
  java: 62,
  cpp: 54,
  'c++': 54,
  c: 50,
  csharp: 51,
  'c#': 51,
  cs: 51,
  javascript: 63,
  js: 63,
};

const ID_TO_LANGUAGE = {
  71: 'python',
  62: 'java',
  54: 'cpp',
  50: 'c',
  51: 'csharp',
  63: 'javascript',
  93: 'javascript',
};

function getLanguageId(language) {
  if (typeof language === 'number') return language;
  return LANGUAGE_MAP[String(language || 'python').toLowerCase().trim()] || 71;
}

function normalizeLanguage(language) {
  return ID_TO_LANGUAGE[getLanguageId(language)] || 'python';
}

function sanitizeErrorPaths(error) {
  if (!error || typeof error !== 'string') return '';
  return error
    .replace(/(?:[A-Za-z]:\\[^:\n]+[\\\/]|\/(?:[^:\n/]+[\\\/])+)*(?:codecraft_[^:\n/\\\s]+|Solution|Main|CodeCraftDriver)\.(?:java|cpp|c|cs|py):([0-9]+):?/gi, 'Line $1:')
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

function javaParser(type, name) {
  if (/^(int|Integer)$/.test(type)) return `int ${name} = Integer.parseInt(tokens[index++]);`;
  if (/^(long|Long)$/.test(type)) return `long ${name} = Long.parseLong(tokens[index++]);`;
  if (/^(double|Double)$/.test(type)) return `double ${name} = Double.parseDouble(tokens[index++]);`;
  if (/^(boolean|Boolean)$/.test(type)) return `boolean ${name} = Boolean.parseBoolean(tokens[index++]);`;
  return `String ${name} = tokens[index++];`;
}

function csharpParser(type, name) {
  if (/^(int|int32)$/i.test(type)) return `int ${name} = int.Parse(tokens[index++]);`;
  if (/^(long|int64)$/i.test(type)) return `long ${name} = long.Parse(tokens[index++]);`;
  if (/^(double)$/i.test(type)) return `double ${name} = double.Parse(tokens[index++]);`;
  if (/^(bool|boolean)$/i.test(type)) return `bool ${name} = bool.Parse(tokens[index++]);`;
  return `string ${name} = tokens[index++];`;
}

function sanitizeAndWrapCode(sourceCode, language, testCases = []) {
  const normLang = normalizeLanguage(language);
  const raw = String(sourceCode || '').trim();
  if (!raw) return { wrappedCode: '', entryClass: 'Solution', isWrapped: false, language: normLang, mode: 'empty' };

  if (normLang === 'javascript') {
    return { wrappedCode: raw, entryClass: 'js_main', isWrapped: false, language: normLang, mode: 'freeform' };
  }

  // C# (.NET / Mono)
  if (normLang === 'csharp') {
    const hasMain = /(?:public\s+)?(?:static\s+)?(?:void|int)\s+Main\s*\(/.test(raw);
    const standardUsings = 'using System;\nusing System.Collections.Generic;\nusing System.Linq;\n';
    if (hasMain) {
      const wrapped = raw.includes('using System;') ? raw : `${standardUsings}${raw}`;
      return { wrappedCode: wrapped, entryClass: 'Program', isWrapped: false, language: normLang, mode: 'freeform' };
    }
    const body = new RegExp('class\\s+[A-Za-z_$][\\w$]*').test(raw) ? raw : `public class Solution {\n${raw}\n}`;
    const className = body.match(/class\s+([A-Za-z_$][\w$]*)/)?.[1] || 'Solution';
    const method = body.match(/(?:public|private|protected)?\s*(?:static\s+)?([\w<>\[\]]+)\s+([\w$]+)\s*\(([^)]*)\)/);
    const returnType = method?.[1] || 'int';
    const methodName = method?.[2] || 'Solve';
    const params = parseParameters(method?.[3] != null && method[3].trim() ? method[3] : '');
    const parsers = params.map((param) => csharpParser(param.type, param.name)).join('\n        ');
    const args = params.map((param) => param.name).join(', ');
    const invocation = `new ${className}().${methodName}(${args})`;
    const output = returnType === 'void' ? `${invocation};` : `Console.WriteLine(${invocation});`;
    const driver = `\npublic class CodeCraftDriver {\n    public static void Main(string[] args) {\n        string input = Console.In.ReadToEnd().Trim();\n        if (string.IsNullOrWhiteSpace(input)) return;\n        string[] tokens = input.Split(new char[] { ' ', '\\n', '\\r', '\\t' }, StringSplitOptions.RemoveEmptyEntries);\n        int index = 0;\n        ${parsers}\n        ${output}\n    }\n}\n`;
    return { wrappedCode: `${standardUsings}${body}${driver}`, entryClass: 'CodeCraftDriver', isWrapped: true, language: normLang, mode: 'function' };
  }

  // Java
  if (normLang === 'java') {
    const sanitized = raw.replace(/public\s+class\s+/g, 'class ');
    if (/(?:public\s+)?static\s+void\s+main\s*\(/.test(sanitized)) {
      const entryClass = sanitized.match(/class\s+([A-Za-z_$][\w$]*)/)?.[1] || 'Solution';
      return { wrappedCode: `import java.util.*;\nimport java.io.*;\n${sanitized}`, entryClass, isWrapped: false, language: normLang, mode: 'freeform' };
    }
    const body = new RegExp('class\\s+[A-Za-z_$][\\w$]*').test(sanitized) ? sanitized : `class Solution {\n${sanitized}\n}`;
    const className = body.match(/class\s+([A-Za-z_$][\w$]*)/)?.[1] || 'Solution';
    const method = body.match(/(?:public|private|protected)?\s*(?:static\s+)?([\w<>\[\]]+)\s+([\w$]+)\s*\(([^)]*)\)/);
    const returnType = method?.[1] || 'int';
    const methodName = method?.[2] || 'solve';
    const params = parseParameters(method?.[3] != null && method[3].trim() ? method[3] : '');
    const parsers = params.map((param) => javaParser(param.type, param.name)).join('\n        ');
    const args = params.map((param) => param.name).join(', ');
    const invocation = `new ${className}().${methodName}(${args})`;
    const output = returnType === 'void' ? `${invocation};` : `System.out.println(${invocation});`;
    const driver = `\nclass CodeCraftDriver {\n    public static void main(String[] args) {\n        Scanner scanner = new Scanner(System.in);\n        if (!scanner.hasNext()) return;\n        String[] tokens = scanner.nextLine().trim().split("\\\\s+");\n        int index = 0;\n        ${parsers}\n        ${output}\n    }\n}\n`;
    return { wrappedCode: `import java.util.*;\nimport java.io.*;\n${body}${driver}`, entryClass: 'CodeCraftDriver', isWrapped: true, language: normLang, mode: 'function' };
  }

  // Python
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
    const harness = `\nif __name__ == '__main__':\n    import sys\n    tokens = sys.stdin.read().strip().split()\n${conversions}\n    result = ${functionName}(${args})\n    if result is not None:\n        print(result)\n`;
    return { wrappedCode: `${raw}\n${harness}`, entryClass: 'python_main', isWrapped: true, language: normLang, mode: 'function' };
  }

  // C++ and C
  const isCpp = normLang === 'cpp';
  const includes = isCpp ? '#include <iostream>\n#include <string>\n#include <vector>\nusing namespace std;\n' : '#include <stdio.h>\n#include <string.h>\n#include <stdbool.h>\n';
  const prefix = isCpp ? (raw.includes('#include') && raw.includes('using namespace std;') ? '' : includes) : (raw.includes('#include <stdio.h>') ? '' : includes);
  const functionMatch = raw.match(/(?:const\s+)?(?:char\s*\*|string|int|long\s+long|long|double|float|bool)\s+([\w]+)\s*\(([^)]*)\)/);
  if (new RegExp('(?:int|void)\\s+main\\s*\\(').test(raw)) return { wrappedCode: `${prefix}${raw}`, entryClass: 'main', isWrapped: false, language: normLang, mode: 'freeform' };
  const functionName = functionMatch?.[1] || 'solve';
  const params = parseParameters(functionMatch?.[2] != null && functionMatch[2].trim() ? functionMatch[2] : '');
  const firstType = params[0]?.type || 'int';
  const stringInput = /char|string/.test(firstType);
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
};
