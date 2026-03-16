import * as vscode from "vscode";

const INDENT = "    ";

const BLOCK_OPENERS = new Set(["IF", "WHILE", "REPEAT", "DEF"]);
const BLOCK_CLOSERS = new Set(["ENDIF", "ENDWHILE", "ENDREPEAT", "ENDDEF"]);
const BLOCK_MID = new Set(["ELSE"]);

export function formatDocument(document: vscode.TextDocument): vscode.TextEdit[] {
  const edits: vscode.TextEdit[] = [];
  let indentLevel = 0;

  for (let i = 0; i < document.lineCount; i++) {
    const line = document.lineAt(i);
    const text = line.text;
    const stripped = text.replace(/\s+$/, "");
    const trimmed = stripped.replace(/^\s+/, "");

    // Empty or whitespace-only lines: just strip trailing spaces
    if (!trimmed) {
      if (text !== "") {
        edits.push(vscode.TextEdit.replace(line.range, ""));
      }
      continue;
    }

    const keyword = trimmed.replace(/#.*$/, "").trim().split(/\s+/)[0]?.toUpperCase() ?? "";

    // Closers and mid-block keywords reduce indent before the line
    if (BLOCK_CLOSERS.has(keyword) || BLOCK_MID.has(keyword)) {
      indentLevel = Math.max(0, indentLevel - 1);
    }

    const newText = INDENT.repeat(indentLevel) + trimmed;

    if (text !== newText) {
      edits.push(vscode.TextEdit.replace(line.range, newText));
    }

    // Openers and mid-block keywords increase indent after the line
    if (BLOCK_OPENERS.has(keyword) || BLOCK_MID.has(keyword)) {
      indentLevel++;
    }
  }

  return edits;
}
