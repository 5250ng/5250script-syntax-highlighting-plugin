import { createToken, Lexer } from "chevrotain";

// Commands
export const TYPE = createToken({ name: "TYPE", pattern: /TYPE/ });
export const PRESS = createToken({ name: "PRESS", pattern: /PRESS/ });
export const MOVE = createToken({ name: "MOVE", pattern: /MOVE/ });
export const EXPECT = createToken({ name: "EXPECT", pattern: /EXPECT/ });
export const EXTRACT = createToken({ name: "EXTRACT", pattern: /EXTRACT/ });
export const WAIT = createToken({ name: "WAIT", pattern: /WAIT/ });
export const SET = createToken({ name: "SET", pattern: /SET/ });
export const INC = createToken({ name: "INC", pattern: /INC/ });
export const DEC = createToken({ name: "DEC", pattern: /DEC/ });
export const ADD = createToken({ name: "ADD", pattern: /ADD/ });
export const ABORT = createToken({ name: "ABORT", pattern: /ABORT/ });
export const LOG = createToken({ name: "LOG", pattern: /LOG/ });
export const PAUSE = createToken({ name: "PAUSE", pattern: /PAUSE/ });
export const GLOBAL = createToken({ name: "GLOBAL", pattern: /GLOBAL/ });
export const INPUT = createToken({ name: "INPUT", pattern: /INPUT/ });

// Control flow
export const IF = createToken({ name: "IF", pattern: /IF/ });
export const ELSE = createToken({ name: "ELSE", pattern: /ELSE/ });
export const ENDIF = createToken({ name: "ENDIF", pattern: /ENDIF/ });
export const WHILE = createToken({ name: "WHILE", pattern: /WHILE/ });
export const ENDWHILE = createToken({ name: "ENDWHILE", pattern: /ENDWHILE/ });
export const REPEAT = createToken({ name: "REPEAT", pattern: /REPEAT/ });
export const ENDREPEAT = createToken({ name: "ENDREPEAT", pattern: /ENDREPEAT/ });
export const DEF = createToken({ name: "DEF", pattern: /DEF/ });
export const ENDDEF = createToken({ name: "ENDDEF", pattern: /ENDDEF/ });
export const CALL = createToken({ name: "CALL", pattern: /CALL/ });
export const RETURN = createToken({ name: "RETURN", pattern: /RETURN/ });
export const LABEL = createToken({ name: "LABEL", pattern: /LABEL/ });
export const GOTO = createToken({ name: "GOTO", pattern: /GOTO/ });
export const ON = createToken({ name: "ON", pattern: /ON/ });

// Sub-keywords
export const TEXT = createToken({ name: "TEXT", pattern: /TEXT/ });
export const AT = createToken({ name: "AT", pattern: /AT/ });
export const ROW = createToken({ name: "ROW", pattern: /ROW/ });
export const COL = createToken({ name: "COL", pattern: /COL/ });
export const LINE = createToken({ name: "LINE", pattern: /LINE/ });
export const CURSOR = createToken({ name: "CURSOR", pattern: /CURSOR/ });
export const KEYBOARD = createToken({ name: "KEYBOARD", pattern: /KEYBOARD/ });
export const UNLOCKED = createToken({ name: "UNLOCKED", pattern: /UNLOCKED/ });
export const ERRORLOCKED = createToken({ name: "ERRORLOCKED", pattern: /ERRORLOCKED/ });
export const FIELD = createToken({ name: "FIELD", pattern: /FIELD/ });
export const CONTAINS = createToken({ name: "CONTAINS", pattern: /CONTAINS/ });
export const MESSAGEWAITING = createToken({ name: "MESSAGEWAITING", pattern: /MESSAGEWAITING/ });
export const NOT = createToken({ name: "NOT", pattern: /NOT/ });
export const AND = createToken({ name: "AND", pattern: /AND/ });
export const OR = createToken({ name: "OR", pattern: /OR/ });
export const LENGTH = createToken({ name: "LENGTH", pattern: /LENGTH/ });
export const FROM = createToken({ name: "FROM", pattern: /FROM/ });
export const ERROR = createToken({ name: "ERROR", pattern: /ERROR/ });
export const TIMEOUT = createToken({ name: "TIMEOUT", pattern: /TIMEOUT/ });
export const INPUTFIELD = createToken({ name: "INPUTFIELD", pattern: /INPUTFIELD/ });
export const NEXT = createToken({ name: "NEXT", pattern: /NEXT/ });
export const PREVIOUS = createToken({ name: "PREVIOUS", pattern: /PREVIOUS/ });
export const UP = createToken({ name: "UP", pattern: /UP/ });
export const DOWN = createToken({ name: "DOWN", pattern: /DOWN/ });
export const LEFT = createToken({ name: "LEFT", pattern: /LEFT/ });
export const RIGHT = createToken({ name: "RIGHT", pattern: /RIGHT/ });
export const DELAY = createToken({ name: "DELAY", pattern: /DELAY/ });
export const JITTER = createToken({ name: "JITTER", pattern: /JITTER/ });
export const EXPECT_TIMEOUT = createToken({ name: "EXPECT_TIMEOUT", pattern: /EXPECT_TIMEOUT/ });
export const THEN = createToken({ name: "THEN", pattern: /THEN/ });
export const ISSET = createToken({ name: "ISSET", pattern: /ISSET/ });

// AID keys
export const ENTER = createToken({ name: "ENTER", pattern: /ENTER/ });
export const PAGEUP = createToken({ name: "PAGEUP", pattern: /PAGEUP/ });
export const PAGEDOWN = createToken({ name: "PAGEDOWN", pattern: /PAGEDOWN/ });
export const ATTN = createToken({ name: "ATTN", pattern: /ATTN/ });
export const SYSREQ = createToken({ name: "SYSREQ", pattern: /SYSREQ/ });
export const HELP = createToken({ name: "HELP", pattern: /HELP/ });
export const CLEAR_KEY = createToken({ name: "CLEAR_KEY", pattern: /CLEAR/ });
export const PRINT = createToken({ name: "PRINT", pattern: /PRINT/ });
export const FKEY = createToken({ name: "FKEY", pattern: /F(?:1[0-9]|2[0-4]|[1-9])/ });

// Local keys
export const TAB = createToken({ name: "TAB", pattern: /TAB/ });
export const BACKTAB = createToken({ name: "BACKTAB", pattern: /BACKTAB/ });
export const BACKSPACE = createToken({ name: "BACKSPACE", pattern: /BACKSPACE/ });
export const DELETE_KEY = createToken({ name: "DELETE_KEY", pattern: /DELETE/ });
export const INSERT = createToken({ name: "INSERT", pattern: /INSERT/ });
export const HOME = createToken({ name: "HOME", pattern: /HOME/ });
export const END = createToken({ name: "END", pattern: /END/ });
export const ESC = createToken({ name: "ESC", pattern: /ESC/ });
export const FIELDPLUS = createToken({ name: "FIELDPLUS", pattern: /FIELDPLUS/ });
export const FIELDMINUS = createToken({ name: "FIELDMINUS", pattern: /FIELDMINUS/ });
export const FIELDEXIT = createToken({ name: "FIELDEXIT", pattern: /FIELDEXIT/ });
export const DUP = createToken({ name: "DUP", pattern: /DUP/ });
export const ERASEINPUT = createToken({ name: "ERASEINPUT", pattern: /ERASEINPUT/ });
export const ERASEFIELD = createToken({ name: "ERASEFIELD", pattern: /ERASEFIELD/ });
export const ERASEEOF = createToken({ name: "ERASEEOF", pattern: /ERASEEOF/ });

// Character keys
export const KEY_CHAR = createToken({
  name: "KEY_CHAR",
  pattern: /KEY_(?:[A-Z]|[0-9]|SPACE|PERIOD|COMMA|SEMICOLON|COLON|SLASH|BACKSLASH|MINUS|PLUS|EQUAL|UNDERSCORE|QUOTE|DOUBLEQUOTE|EXCLAIM|QUESTION|AT|HASH|DOLLAR|PERCENT|CARET|AMPERSAND|ASTERISK|PIPE|TILDE|BACKQUOTE|PAREN_LEFT|PAREN_RIGHT|BRACKET_LEFT|BRACKET_RIGHT|BRACE_LEFT|BRACE_RIGHT|LESS|GREATER)/
});

// Operators
export const OP_LE = createToken({ name: "OP_LE", pattern: /<=/ });
export const OP_GE = createToken({ name: "OP_GE", pattern: />=/ });
export const OP_EQ = createToken({ name: "OP_EQ", pattern: /==/ });
export const OP_NE = createToken({ name: "OP_NE", pattern: /!=/ });
export const OP_LT = createToken({ name: "OP_LT", pattern: /</ });
export const OP_GT = createToken({ name: "OP_GT", pattern: />/ });

// Values
export const STRING = createToken({
  name: "STRING",
  pattern: /"([^"\\]|\\.)*"/
});
export const NUMBER = createToken({ name: "NUMBER", pattern: /-?[0-9]+/ });
export const VARIABLE = createToken({ name: "VARIABLE", pattern: /\$[A-Za-z_][A-Za-z0-9_]*/ });

// Identifier (for label names, function names)
export const IDENTIFIER = createToken({ name: "IDENTIFIER", pattern: /[A-Za-z_][A-Za-z0-9_]*/ });

// Symbols
export const LPAREN = createToken({ name: "LPAREN", pattern: /\(/ });
export const RPAREN = createToken({ name: "RPAREN", pattern: /\)/ });
export const COMMA = createToken({ name: "COMMA", pattern: /,/ });

// Comments
export const COMMENT = createToken({ name: "COMMENT", pattern: /#[^\n]*/ });

// Whitespace (ignored)
export const WS = createToken({ name: "WS", pattern: /\s+/, group: Lexer.SKIPPED });

// Order matters: longer patterns and keywords before shorter/generic ones
export const allTokens = [
  WS,
  COMMENT,
  // Multi-char operators before single-char
  OP_LE,
  OP_GE,
  OP_EQ,
  OP_NE,
  OP_LT,
  OP_GT,
  // Character keys before other keywords (KEY_* is specific)
  KEY_CHAR,
  // Longer keywords before shorter to avoid prefix matching
  EXPECT_TIMEOUT,
  MESSAGEWAITING,
  ERRORLOCKED,
  ERASEINPUT,
  ERASEFIELD,
  ERASEEOF,
  INPUTFIELD,
  ISSET,
  FIELDPLUS,
  FIELDMINUS,
  FIELDEXIT,
  ENDWHILE,
  ENDREPEAT,
  BACKSPACE,
  BACKTAB,
  PAGEDOWN,
  PAGEUP,
  PREVIOUS,
  KEYBOARD,
  UNLOCKED,
  CONTAINS,
  EXTRACT,
  ENDDEF,
  DELETE_KEY,
  INSERT,
  SYSREQ,
  CLEAR_KEY,
  CURSOR,
  GLOBAL,
  INPUT,
  EXPECT,
  REPEAT,
  RETURN,
  WHILE,
  ENDIF,
  ABORT,
  LABEL,
  ENTER,
  PRINT,
  PRESS,
  FIELD,
  RIGHT,
  PAUSE,
  DELAY,
  JITTER,
  ATTN,
  HELP,
  MOVE,
  WAIT,
  TYPE,
  CALL,
  GOTO,
  NEXT,
  HOME,
  LEFT,
  DOWN,
  LINE,
  FKEY,
  TEXT,
  FROM,
  ELSE,
  TIMEOUT,
  THEN,
  ERROR,
  ADD,
  SET,
  INC,
  DEC,
  LOG,
  DEF,
  NOT,
  AND,
  TAB,
  DUP,
  ESC,
  END,
  COL,
  ROW,
  AT,
  UP,
  IF,
  ON,
  OR,
  LENGTH,
  // Values
  STRING,
  NUMBER,
  VARIABLE,
  IDENTIFIER,
  // Symbols
  LPAREN,
  RPAREN,
  COMMA
];

export const ScriptLexer = new Lexer(allTokens);
