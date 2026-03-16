import * as vscode from "vscode";
import { DocumentSymbols } from "./scanner";

interface BlockEntry {
  type: "IF" | "WHILE" | "REPEAT" | "DEF";
  line: number;
  hasElse?: boolean;
}

export function lintDocument(document: vscode.TextDocument, symbols: DocumentSymbols): vscode.Diagnostic[] {
  const diagnostics: vscode.Diagnostic[] = [];
  const blockStack: BlockEntry[] = [];
  const labelNames = new Map<string, number>();
  const funcNames = new Map<string, number>();
  let prevWasTerminator = false;

  // Index labels and functions for duplicate checking
  for (const l of symbols.labels) {
    if (labelNames.has(l.name)) {
      diagnostics.push(makeDiag(l.line, `Duplicate label '${l.name}' (first defined on line ${labelNames.get(l.name)! + 1})`, vscode.DiagnosticSeverity.Error));
    } else {
      labelNames.set(l.name, l.line);
    }
  }

  for (const f of symbols.functions) {
    if (funcNames.has(f.name)) {
      diagnostics.push(makeDiag(f.line, `Duplicate function '${f.name}' (first defined on line ${funcNames.get(f.name)! + 1})`, vscode.DiagnosticSeverity.Error));
    } else {
      funcNames.set(f.name, f.line);
    }
  }

  for (let i = 0; i < document.lineCount; i++) {
    const line = document.lineAt(i).text;
    const trimmed = line.replace(/#.*$/, "").trim();
    if (!trimmed) continue;

    const upper = trimmed.toUpperCase();
    const firstWord = upper.split(/\s+/)[0];

    // Unreachable code warning
    if (prevWasTerminator) {
      const isBlockBoundary = ["LABEL", "ELSE", "ENDIF", "ENDWHILE", "ENDREPEAT", "ENDDEF"].includes(firstWord);
      if (!isBlockBoundary) {
        diagnostics.push(makeDiag(i, "Unreachable code after ABORT or GOTO", vscode.DiagnosticSeverity.Warning));
      }
      prevWasTerminator = false;
    }

    // Block matching
    if (firstWord === "IF") {
      blockStack.push({ type: "IF", line: i });
    } else if (firstWord === "WHILE") {
      blockStack.push({ type: "WHILE", line: i });
    } else if (firstWord === "REPEAT") {
      blockStack.push({ type: "REPEAT", line: i });
    } else if (firstWord === "DEF") {
      if (blockStack.length > 0) {
        diagnostics.push(makeDiag(i, "DEF cannot be nested inside another block", vscode.DiagnosticSeverity.Error));
      }
      blockStack.push({ type: "DEF", line: i });
    } else if (firstWord === "ELSE") {
      const top = blockStack.length > 0 ? blockStack[blockStack.length - 1] : null;
      if (!top || top.type !== "IF") {
        diagnostics.push(makeDiag(i, "ELSE without matching IF", vscode.DiagnosticSeverity.Error));
      } else if (top.hasElse) {
        diagnostics.push(makeDiag(i, "Duplicate ELSE in same IF block", vscode.DiagnosticSeverity.Error));
      } else {
        top.hasElse = true;
      }
    } else if (firstWord === "ENDIF") {
      const top = blockStack.length > 0 ? blockStack[blockStack.length - 1] : null;
      if (!top || top.type !== "IF") {
        diagnostics.push(makeDiag(i, `ENDIF without matching IF${top ? ` (inside ${top.type} from line ${top.line + 1})` : ""}`, vscode.DiagnosticSeverity.Error));
      } else {
        blockStack.pop();
      }
    } else if (firstWord === "ENDWHILE") {
      const top = blockStack.length > 0 ? blockStack[blockStack.length - 1] : null;
      if (!top || top.type !== "WHILE") {
        diagnostics.push(makeDiag(i, `ENDWHILE without matching WHILE${top ? ` (inside ${top.type} from line ${top.line + 1})` : ""}`, vscode.DiagnosticSeverity.Error));
      } else {
        blockStack.pop();
      }
    } else if (firstWord === "ENDREPEAT") {
      const top = blockStack.length > 0 ? blockStack[blockStack.length - 1] : null;
      if (!top || top.type !== "REPEAT") {
        diagnostics.push(makeDiag(i, `ENDREPEAT without matching REPEAT${top ? ` (inside ${top.type} from line ${top.line + 1})` : ""}`, vscode.DiagnosticSeverity.Error));
      } else {
        blockStack.pop();
      }
    } else if (firstWord === "ENDDEF") {
      const top = blockStack.length > 0 ? blockStack[blockStack.length - 1] : null;
      if (!top || top.type !== "DEF") {
        diagnostics.push(makeDiag(i, `ENDDEF without matching DEF${top ? ` (inside ${top.type} from line ${top.line + 1})` : ""}`, vscode.DiagnosticSeverity.Error));
      } else {
        blockStack.pop();
      }
    }

    // GOTO target check
    const gotoMatch = trimmed.match(/^GOTO\s+([A-Za-z_]\w*)/i);
    if (gotoMatch) {
      if (!labelNames.has(gotoMatch[1])) {
        diagnostics.push(makeDiag(i, `Undefined label '${gotoMatch[1]}'`, vscode.DiagnosticSeverity.Error));
      }
      prevWasTerminator = true;
      continue;
    }

    // ON TIMEOUT/ERROR GOTO target check
    const onMatch = trimmed.match(/^ON\s+(?:TIMEOUT|ERROR)\s+GOTO\s+([A-Za-z_]\w*)/i);
    if (onMatch) {
      if (!labelNames.has(onMatch[1])) {
        diagnostics.push(makeDiag(i, `Undefined label '${onMatch[1]}'`, vscode.DiagnosticSeverity.Error));
      }
    }

    // ABORT is a terminator
    if (firstWord === "ABORT") {
      prevWasTerminator = true;
      continue;
    }

    prevWasTerminator = false;
  }

  // Unclosed blocks
  for (const block of blockStack) {
    diagnostics.push(makeDiag(block.line, `Unclosed ${block.type} (missing END${block.type === "IF" ? "IF" : block.type})`, vscode.DiagnosticSeverity.Error));
  }

  // Function call checks (both CALL name() and bare name())
  for (const call of symbols.calls) {
    const funcDef = symbols.functions.find(f => f.name === call.name);
    if (!funcDef) {
      diagnostics.push(makeDiag(call.line, `Undefined function '${call.name}'`, vscode.DiagnosticSeverity.Error));
    } else if (call.argCount !== funcDef.paramCount) {
      diagnostics.push(makeDiag(call.line, `Function '${call.name}' expects ${funcDef.paramCount} argument(s) but got ${call.argCount}`, vscode.DiagnosticSeverity.Error));
    }
  }

  // Unused variables warning
  const definedVars = new Map<string, number>();
  for (const d of symbols.definitions) {
    if (!definedVars.has(d.name)) {
      definedVars.set(d.name, d.line);
    }
  }
  const referencedVars = new Set(symbols.references.map(r => r.name));
  for (const [name, line] of definedVars) {
    if (!referencedVars.has(name)) {
      diagnostics.push(makeDiag(line, `Variable '${name}' is defined but never used`, vscode.DiagnosticSeverity.Warning));
    }
  }

  return diagnostics;
}

function makeDiag(line: number, message: string, severity: vscode.DiagnosticSeverity): vscode.Diagnostic {
  return new vscode.Diagnostic(
    new vscode.Range(line, 0, line, Number.MAX_SAFE_INTEGER),
    message,
    severity,
  );
}
