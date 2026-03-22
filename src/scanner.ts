import * as vscode from "vscode";

export interface LabelInfo {
  name: string;
  line: number;
}

export interface FunctionInfo {
  name: string;
  paramCount: number;
  paramNames: string[];
  line: number;
}

export interface VariableInfo {
  name: string;
  line: number;
}

export interface CallInfo {
  name: string;
  argCount: number;
  line: number;
}

export interface DocumentSymbols {
  labels: LabelInfo[];
  functions: FunctionInfo[];
  calls: CallInfo[];
  definitions: VariableInfo[];
  references: VariableInfo[];
}

export function scanDocument(document: vscode.TextDocument): DocumentSymbols {
  const labels: LabelInfo[] = [];
  const functions: FunctionInfo[] = [];
  const calls: CallInfo[] = [];
  const definitions: VariableInfo[] = [];
  const references: VariableInfo[] = [];

  for (let i = 0; i < document.lineCount; i++) {
    const line = document.lineAt(i).text;
    const trimmed = line.replace(/#.*$/, "").trim();
    if (!trimmed) continue;

    const upper = trimmed.toUpperCase();

    // LABEL <name>
    const labelMatch = trimmed.match(/^LABEL\s+([A-Za-z_]\w*)/i);
    if (labelMatch) {
      labels.push({ name: labelMatch[1], line: i });
      continue;
    }

    // DEF <name>($p1, $p2, ...)
    const defMatch = trimmed.match(/^DEF\s+([A-Za-z_]\w*)\s*\(([^)]*)\)/i);
    if (defMatch) {
      const name = defMatch[1];
      const paramsStr = defMatch[2].trim();
      const paramNames: string[] = [];
      if (paramsStr) {
        for (const p of paramsStr.split(",")) {
          const param = p.trim();
          if (param.startsWith("$")) {
            paramNames.push(param);
            definitions.push({ name: param, line: i });
          }
        }
      }
      functions.push({ name, paramCount: paramNames.length, paramNames, line: i });
      continue;
    }

    // SET $var ...
    const setMatch = trimmed.match(/^SET\s+(\$[A-Za-z_]\w*)/i);
    if (setMatch) {
      definitions.push({ name: setMatch[1], line: i });
    }

    // EXTRACT $var ...
    const extractMatch = trimmed.match(/^EXTRACT\s+(\$[A-Za-z_]\w*)/i);
    if (extractMatch) {
      definitions.push({ name: extractMatch[1], line: i });
    }

    // CALL name(args) or bare name(args)
    const callMatch = trimmed.match(/^(?:CALL\s+)?([A-Za-z_]\w*)\s*\(([^)]*)\)/i);
    if (callMatch && !/^(IF|WHILE|DEF|SET|EXTRACT|EXPECT|MOVE|TYPE|PRESS|WAIT|INC|DEC|ADD|ABORT|LOG|PAUSE|GLOBAL|INPUT|LABEL|GOTO|ON|REPEAT|RETURN|ELSE|ENDIF|ENDWHILE|ENDREPEAT|ENDDEF)$/i.test(callMatch[1])) {
      const argStr = callMatch[2].trim();
      let argCount = 0;
      if (argStr) {
        argCount = 1;
        let inStr = false;
        let esc = false;
        for (const ch of argStr) {
          if (esc) { esc = false; continue; }
          if (ch === "\\") { esc = true; continue; }
          if (ch === '"') { inStr = !inStr; continue; }
          if (ch === "," && !inStr) argCount++;
        }
      }
      calls.push({ name: callMatch[1], argCount, line: i });
    }

    // Collect all $VAR references on this line
    const varPattern = /\$[A-Za-z_]\w*/g;
    let match;
    while ((match = varPattern.exec(trimmed)) !== null) {
      // Skip if this is the definition target of SET/EXTRACT
      if ((upper.startsWith("SET ") || upper.startsWith("EXTRACT ")) && match.index === trimmed.indexOf(match[0])) {
        // Check if this is the first variable on a SET/EXTRACT line (the definition)
        const beforeVar = trimmed.substring(0, match.index).trim();
        if (/^(SET|EXTRACT)$/i.test(beforeVar)) {
          continue;
        }
      }
      references.push({ name: match[0], line: i });
    }
  }

  return { labels, functions, calls, definitions, references };
}
