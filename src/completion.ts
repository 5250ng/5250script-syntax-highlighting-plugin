import * as vscode from "vscode";
import { scanDocument } from "./scanner";

const AID_KEYS = [
  "ENTER", "F1", "F2", "F3", "F4", "F5", "F6", "F7", "F8", "F9",
  "F10", "F11", "F12", "F13", "F14", "F15", "F16", "F17", "F18", "F19",
  "F20", "F21", "F22", "F23", "F24",
  "PAGEUP", "PAGEDOWN", "ATTN", "SYSREQ", "HELP", "CLEAR", "PRINT",
];

const LOCAL_KEYS = [
  "TAB", "BACKTAB", "BACKSPACE", "DELETE", "INSERT", "HOME", "END", "ESC",
  "FIELDPLUS", "FIELDMINUS", "FIELDEXIT", "DUP", "ERASEINPUT", "ERASEFIELD", "ERASEEOF",
];

const KEY_CHARS = [
  "KEY_A", "KEY_B", "KEY_C", "KEY_D", "KEY_E", "KEY_F", "KEY_G", "KEY_H",
  "KEY_I", "KEY_J", "KEY_K", "KEY_L", "KEY_M", "KEY_N", "KEY_O", "KEY_P",
  "KEY_Q", "KEY_R", "KEY_S", "KEY_T", "KEY_U", "KEY_V", "KEY_W", "KEY_X",
  "KEY_Y", "KEY_Z", "KEY_0", "KEY_1", "KEY_2", "KEY_3", "KEY_4", "KEY_5",
  "KEY_6", "KEY_7", "KEY_8", "KEY_9",
  "KEY_SPACE", "KEY_PERIOD", "KEY_COMMA", "KEY_SEMICOLON", "KEY_COLON",
  "KEY_SLASH", "KEY_BACKSLASH", "KEY_MINUS", "KEY_PLUS", "KEY_EQUAL",
  "KEY_UNDERSCORE", "KEY_QUOTE", "KEY_DOUBLEQUOTE", "KEY_EXCLAIM",
  "KEY_QUESTION", "KEY_AT", "KEY_HASH", "KEY_DOLLAR", "KEY_PERCENT",
  "KEY_CARET", "KEY_AMPERSAND", "KEY_ASTERISK", "KEY_PIPE", "KEY_TILDE",
  "KEY_BACKQUOTE", "KEY_PAREN_LEFT", "KEY_PAREN_RIGHT",
  "KEY_BRACKET_LEFT", "KEY_BRACKET_RIGHT", "KEY_BRACE_LEFT", "KEY_BRACE_RIGHT",
  "KEY_LESS", "KEY_GREATER",
];

const ALL_KEYS = [...AID_KEYS, ...LOCAL_KEYS, ...KEY_CHARS];

const TOP_LEVEL_COMMANDS = [
  "TYPE", "PRESS", "MOVE", "EXPECT", "EXTRACT", "WAIT", "SET", "INC", "DEC",
  "ADD", "ABORT", "LOG", "PAUSE", "GLOBAL", "INPUT", "IF", "ELSE", "ENDIF", "WHILE",
  "ENDWHILE", "REPEAT", "ENDREPEAT", "DEF", "ENDDEF", "CALL", "RETURN",
  "LABEL", "GOTO", "ON",
];

const BUILTIN_VARS = [
  "$SCREEN_ROWS", "$SCREEN_COLS", "$CURSOR_ROW", "$CURSOR_COL",
  "$REPEAT_INDEX", "$FIELD_COUNT",
];

function makeItems(names: string[], kind: vscode.CompletionItemKind): vscode.CompletionItem[] {
  return names.map(n => new vscode.CompletionItem(n, kind));
}

function tokenizeLine(lineText: string): string[] {
  const tokens: string[] = [];
  const re = /"(?:[^"\\]|\\.)*"|(\S+)/g;
  let m;
  while ((m = re.exec(lineText)) !== null) {
    tokens.push(m[0]);
  }
  return tokens;
}

export class ScriptCompletionProvider implements vscode.CompletionItemProvider {
  provideCompletionItems(
    document: vscode.TextDocument,
    position: vscode.Position,
  ): vscode.CompletionItem[] | undefined {
    const lineText = document.lineAt(position.line).text.substring(0, position.character);
    const trimmed = lineText.trim();

    // If typing a variable ($)
    if (trimmed.includes("$")) {
      const lastDollar = lineText.lastIndexOf("$", position.character);
      if (lastDollar >= 0 && lastDollar <= position.character) {
        const symbols = scanDocument(document);
        const userVars = new Set<string>();
        for (const d of symbols.definitions) {
          userVars.add(d.name);
        }
        const allVars = [...userVars, ...BUILTIN_VARS];
        return makeItems(allVars, vscode.CompletionItemKind.Variable);
      }
    }

    const tokens = tokenizeLine(trimmed);

    if (tokens.length === 0) {
      // Empty line: suggest commands + bare AID keys
      return [
        ...makeItems(TOP_LEVEL_COMMANDS, vscode.CompletionItemKind.Keyword),
        ...makeItems(AID_KEYS, vscode.CompletionItemKind.Constant),
      ];
    }

    const cmd = tokens[0].toUpperCase();

    // PRESS <key>
    if (cmd === "PRESS" && tokens.length <= 1) {
      return makeItems(ALL_KEYS, vscode.CompletionItemKind.Constant);
    }

    // MOVE ...
    if (cmd === "MOVE") {
      if (tokens.length === 1) {
        return makeItems(["CURSOR"], vscode.CompletionItemKind.Keyword);
      }
      if (tokens.length === 2 && tokens[1].toUpperCase() === "CURSOR") {
        return makeItems(["AT", "UP", "DOWN", "LEFT", "RIGHT"], vscode.CompletionItemKind.Keyword);
      }
      if (tokens.length === 3 && tokens[2].toUpperCase() === "AT") {
        return makeItems(["NEXT", "PREVIOUS", "INPUTFIELD"], vscode.CompletionItemKind.Keyword);
      }
      if (tokens.length === 4 && (tokens[2].toUpperCase() === "AT") &&
          (tokens[3].toUpperCase() === "NEXT" || tokens[3].toUpperCase() === "PREVIOUS")) {
        return makeItems(["INPUTFIELD"], vscode.CompletionItemKind.Keyword);
      }
    }

    // EXPECT ...
    if (cmd === "EXPECT") {
      const afterExpect = tokens.slice(1).map(t => t.toUpperCase());
      const hasNot = afterExpect[0] === "NOT";
      const subTokens = hasNot ? afterExpect.slice(1) : afterExpect;

      if (subTokens.length === 0) {
        const items = makeItems(["TEXT", "CURSOR", "KEYBOARD", "FIELD", "MESSAGEWAITING"], vscode.CompletionItemKind.Keyword);
        if (!hasNot) {
          items.push(...makeItems(["NOT"], vscode.CompletionItemKind.Keyword));
        }
        return items;
      }
      if (subTokens[0] === "KEYBOARD" && subTokens.length === 1) {
        return makeItems(["UNLOCKED", "ERRORLOCKED"], vscode.CompletionItemKind.Keyword);
      }
    }

    // EXTRACT $var ...
    if (cmd === "EXTRACT") {
      if (tokens.length === 2) {
        return makeItems(["FROM", "FIELD", "CURSOR", "LINE"], vscode.CompletionItemKind.Keyword);
      }
      if (tokens.length === 3 && tokens[2].toUpperCase() === "CURSOR") {
        return makeItems(["ROW", "COL"], vscode.CompletionItemKind.Keyword);
      }
    }

    // GLOBAL ...
    if (cmd === "GLOBAL" && tokens.length === 1) {
      return makeItems(["EXPECT_TIMEOUT", "DELAY", "JITTER"], vscode.CompletionItemKind.Keyword);
    }

    // ON ...
    if (cmd === "ON") {
      if (tokens.length === 1) {
        return makeItems(["TIMEOUT", "ERROR"], vscode.CompletionItemKind.Keyword);
      }
      if (tokens.length === 2) {
        return makeItems(["GOTO"], vscode.CompletionItemKind.Keyword);
      }
      if (tokens.length === 3 && tokens[2].toUpperCase() === "GOTO") {
        return getLabelCompletions(document);
      }
    }

    // GOTO <label>
    if (cmd === "GOTO" && tokens.length === 1) {
      return getLabelCompletions(document);
    }

    // CALL <function>
    if (cmd === "CALL" && tokens.length === 1) {
      return getFunctionCompletions(document);
    }

    // IF / WHILE condition completions
    if (cmd === "IF" || cmd === "WHILE") {
      const afterCmd = tokens.slice(1).map(t => t.toUpperCase());
      if (afterCmd.length === 0) {
        return makeItems(["NOT", "ISSET"], vscode.CompletionItemKind.Keyword);
      }
      const last = afterCmd[afterCmd.length - 1];
      // After a comparison value, suggest logical operators
      if (last.startsWith("\"") || last.startsWith("$") || /^-?\d+$/.test(last)) {
        const items = makeItems(["AND", "OR"], vscode.CompletionItemKind.Keyword);
        if (cmd === "IF") {
          items.push(...makeItems(["THEN"], vscode.CompletionItemKind.Keyword));
        }
        return items;
      }
      // After AND/OR, suggest condition starters
      if (last === "AND" || last === "OR") {
        return makeItems(["NOT", "ISSET"], vscode.CompletionItemKind.Keyword);
      }
      // After NOT, suggest ISSET or nothing (user types variable)
      if (last === "NOT") {
        return makeItems(["ISSET"], vscode.CompletionItemKind.Keyword);
      }
    }

    // Single token on line — could be start of a command
    if (tokens.length === 1) {
      // Filter commands that start with current text
      const partial = cmd;
      const matching = [...TOP_LEVEL_COMMANDS, ...AID_KEYS].filter(c => c.startsWith(partial) && c !== partial);
      if (matching.length > 0) {
        return makeItems(matching, vscode.CompletionItemKind.Keyword);
      }
    }

    return undefined;
  }
}

function getLabelCompletions(document: vscode.TextDocument): vscode.CompletionItem[] {
  const symbols = scanDocument(document);
  return symbols.labels.map(l => {
    const item = new vscode.CompletionItem(l.name, vscode.CompletionItemKind.Reference);
    item.detail = `Label (line ${l.line + 1})`;
    return item;
  });
}

function getFunctionCompletions(document: vscode.TextDocument): vscode.CompletionItem[] {
  const symbols = scanDocument(document);
  return symbols.functions.map(f => {
    const item = new vscode.CompletionItem(f.name, vscode.CompletionItemKind.Function);
    item.detail = `Function (${f.paramCount} params)`;
    if (f.paramCount > 0) {
      const params = f.paramNames.map((_, i) => `\${${i + 1}}`).join(", ");
      item.insertText = new vscode.SnippetString(`${f.name}(${params})`);
    } else {
      item.insertText = new vscode.SnippetString(`${f.name}()`);
    }
    return item;
  });
}
