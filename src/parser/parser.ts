import { CstParser } from "chevrotain";
import {
  allTokens, TYPE, PRESS, MOVE, EXPECT, EXTRACT, WAIT, SET, INC, DEC, ADD,
  ABORT, LOG, PAUSE, GLOBAL, IF, ELSE, ENDIF, WHILE, ENDWHILE, REPEAT,
  ENDREPEAT, DEF, ENDDEF, CALL, RETURN, LABEL, GOTO, ON, TEXT, AT, ROW, COL,
  LINE, CURSOR, KEYBOARD, UNLOCKED, ERRORLOCKED, FIELD, CONTAINS, MESSAGEWAITING,
  NOT, AND, OR, LENGTH, FROM, ERROR, TIMEOUT, INPUTFIELD, NEXT, PREVIOUS, UP, DOWN, LEFT,
  RIGHT, DELAY, JITTER, EXPECT_TIMEOUT, ISSET, THEN, ENTER, PAGEUP, PAGEDOWN, ATTN, SYSREQ,
  HELP, CLEAR_KEY, PRINT, FKEY, TAB, BACKTAB, BACKSPACE, DELETE_KEY, INSERT,
  HOME, END, ESC, FIELDPLUS, FIELDMINUS, FIELDEXIT, DUP, ERASEINPUT, ERASEFIELD,
  ERASEEOF, KEY_CHAR, OP_LE, OP_GE, OP_EQ, OP_NE, OP_LT, OP_GT, STRING,
  NUMBER, VARIABLE, IDENTIFIER, LPAREN, RPAREN, COMMA, COMMENT
} from "./tokens";

class ScriptParser extends CstParser {
  constructor() {
    super(allTokens);
    this.performSelfAnalysis();
  }

  public start = this.RULE("start", () => {
    this.MANY(() => this.SUBRULE(this.line));
  });

  public line = this.RULE("line", () => {
    this.OR([
      { ALT: () => {
        this.SUBRULE(this.statement);
        this.OPTION(() => this.CONSUME(COMMENT));
      }},
      { ALT: () => this.CONSUME2(COMMENT) }
    ]);
  });

  public statement = this.RULE("statement", () => {
    this.OR([
      { ALT: () => this.SUBRULE(this.typeStmt) },
      { ALT: () => this.SUBRULE(this.pressStmt) },
      { ALT: () => this.SUBRULE(this.moveStmt) },
      { ALT: () => this.SUBRULE(this.expectStmt) },
      { ALT: () => this.SUBRULE(this.extractStmt) },
      { ALT: () => this.SUBRULE(this.waitStmt) },
      { ALT: () => this.SUBRULE(this.setStmt) },
      { ALT: () => this.SUBRULE(this.incStmt) },
      { ALT: () => this.SUBRULE(this.decStmt) },
      { ALT: () => this.SUBRULE(this.addStmt) },
      { ALT: () => this.SUBRULE(this.globalStmt) },
      { ALT: () => this.SUBRULE(this.ifStmt) },
      { ALT: () => this.SUBRULE(this.whileStmt) },
      { ALT: () => this.SUBRULE(this.repeatStmt) },
      { ALT: () => this.SUBRULE(this.defStmt) },
      { ALT: () => this.SUBRULE(this.callStmt) },
      { ALT: () => this.SUBRULE(this.labelStmt) },
      { ALT: () => this.SUBRULE(this.gotoStmt) },
      { ALT: () => this.SUBRULE(this.onStmt) },
      { ALT: () => this.SUBRULE(this.abortStmt) },
      { ALT: () => this.SUBRULE(this.logStmt) },
      { ALT: () => this.CONSUME(PAUSE) },
      { ALT: () => this.CONSUME(RETURN) },
      { ALT: () => this.CONSUME(ELSE) },
      { ALT: () => this.CONSUME(ENDIF) },
      { ALT: () => this.CONSUME(ENDWHILE) },
      { ALT: () => this.CONSUME(ENDREPEAT) },
      { ALT: () => this.CONSUME(ENDDEF) },
      // Bare AID keys (standalone on a line)
      { ALT: () => this.SUBRULE(this.aidKey) },
      // Bare function call: name(args)
      { ALT: () => this.SUBRULE(this.bareCallStmt) }
    ]);
  });

  // TYPE "string"
  public typeStmt = this.RULE("typeStmt", () => {
    this.CONSUME(TYPE);
    this.CONSUME(STRING);
  });

  // PRESS key
  public pressStmt = this.RULE("pressStmt", () => {
    this.CONSUME(PRESS);
    this.SUBRULE(this.anyKey);
  });

  // Any key (AID, local, or character)
  public anyKey = this.RULE("anyKey", () => {
    this.OR([
      { ALT: () => this.SUBRULE(this.aidKey) },
      { ALT: () => this.SUBRULE(this.localKey) },
      { ALT: () => this.CONSUME(KEY_CHAR) }
    ]);
  });

  public aidKey = this.RULE("aidKey", () => {
    this.OR([
      { ALT: () => this.CONSUME(ENTER) },
      { ALT: () => this.CONSUME(FKEY) },
      { ALT: () => this.CONSUME(PAGEUP) },
      { ALT: () => this.CONSUME(PAGEDOWN) },
      { ALT: () => this.CONSUME(ATTN) },
      { ALT: () => this.CONSUME(SYSREQ) },
      { ALT: () => this.CONSUME(HELP) },
      { ALT: () => this.CONSUME(CLEAR_KEY) },
      { ALT: () => this.CONSUME(PRINT) }
    ]);
  });

  public localKey = this.RULE("localKey", () => {
    this.OR([
      { ALT: () => this.CONSUME(TAB) },
      { ALT: () => this.CONSUME(BACKTAB) },
      { ALT: () => this.CONSUME(BACKSPACE) },
      { ALT: () => this.CONSUME(DELETE_KEY) },
      { ALT: () => this.CONSUME(INSERT) },
      { ALT: () => this.CONSUME(HOME) },
      { ALT: () => this.CONSUME(END) },
      { ALT: () => this.CONSUME(ESC) },
      { ALT: () => this.CONSUME(FIELDPLUS) },
      { ALT: () => this.CONSUME(FIELDMINUS) },
      { ALT: () => this.CONSUME(FIELDEXIT) },
      { ALT: () => this.CONSUME(DUP) },
      { ALT: () => this.CONSUME(ERASEINPUT) },
      { ALT: () => this.CONSUME(ERASEFIELD) },
      { ALT: () => this.CONSUME(ERASEEOF) }
    ]);
  });

  // MOVE CURSOR ...
  public moveStmt = this.RULE("moveStmt", () => {
    this.CONSUME(MOVE);
    this.CONSUME(CURSOR);
    this.OR([
      { ALT: () => {
        this.CONSUME(AT);
        this.OR2([
          { ALT: () => {
            this.CONSUME(LPAREN);
            this.CONSUME(NUMBER);
            this.CONSUME(COMMA);
            this.CONSUME2(NUMBER);
            this.CONSUME(RPAREN);
          }},
          { ALT: () => {
            this.OPTION(() => this.OR3([
              { ALT: () => this.CONSUME(NEXT) },
              { ALT: () => this.CONSUME(PREVIOUS) }
            ]));
            this.CONSUME(INPUTFIELD);
            this.OPTION2(() => this.CONSUME3(NUMBER));
          }}
        ]);
      }},
      { ALT: () => {
        this.OR4([
          { ALT: () => this.CONSUME(UP) },
          { ALT: () => this.CONSUME(DOWN) },
          { ALT: () => this.CONSUME(LEFT) },
          { ALT: () => this.CONSUME(RIGHT) }
        ]);
        this.OPTION3(() => this.CONSUME4(NUMBER));
      }}
    ]);
  });

  // EXPECT ...
  public expectStmt = this.RULE("expectStmt", () => {
    this.CONSUME(EXPECT);
    this.OPTION(() => this.CONSUME(NOT));
    this.OR([
      { ALT: () => {
        this.CONSUME(TEXT);
        this.CONSUME(STRING);
        this.OPTION2(() => {
          this.CONSUME(AT);
          this.OR2([
            { ALT: () => {
              this.CONSUME(ROW);
              this.CONSUME(NUMBER);
            }},
            { ALT: () => {
              this.CONSUME2(NUMBER);
              this.CONSUME3(NUMBER);
            }}
          ]);
        });
      }},
      { ALT: () => {
        this.CONSUME(CURSOR);
        this.CONSUME2(AT);
        this.OR3([
          { ALT: () => {
            this.CONSUME2(ROW);
            this.CONSUME4(NUMBER);
          }},
          { ALT: () => {
            this.CONSUME5(NUMBER);
            this.CONSUME6(NUMBER);
          }}
        ]);
      }},
      { ALT: () => {
        this.CONSUME(KEYBOARD);
        this.OR4([
          { ALT: () => this.CONSUME(UNLOCKED) },
          { ALT: () => this.CONSUME(ERRORLOCKED) }
        ]);
      }},
      { ALT: () => {
        this.CONSUME(FIELD);
        this.CONSUME3(AT);
        this.CONSUME7(NUMBER);
        this.CONSUME8(NUMBER);
        this.CONSUME(CONTAINS);
        this.CONSUME2(STRING);
      }},
      { ALT: () => this.CONSUME(MESSAGEWAITING) }
    ]);
  });

  // EXTRACT $var ...
  public extractStmt = this.RULE("extractStmt", () => {
    this.CONSUME(EXTRACT);
    this.CONSUME(VARIABLE);
    this.OR([
      { ALT: () => {
        this.CONSUME(FROM);
        this.CONSUME(NUMBER);
        this.CONSUME2(NUMBER);
        this.CONSUME(LENGTH);
        this.CONSUME3(NUMBER);
      }},
      { ALT: () => {
        this.CONSUME(FIELD);
        this.CONSUME(AT);
        this.CONSUME4(NUMBER);
        this.CONSUME5(NUMBER);
      }},
      { ALT: () => {
        this.CONSUME(CURSOR);
        this.OR2([
          { ALT: () => this.CONSUME(ROW) },
          { ALT: () => this.CONSUME(COL) }
        ]);
      }},
      { ALT: () => {
        this.CONSUME(LINE);
        this.CONSUME6(NUMBER);
      }}
    ]);
  });

  // WAIT milliseconds
  public waitStmt = this.RULE("waitStmt", () => {
    this.CONSUME(WAIT);
    this.CONSUME(NUMBER);
  });

  // SET $var value
  public setStmt = this.RULE("setStmt", () => {
    this.CONSUME(SET);
    this.CONSUME(VARIABLE);
    this.OR([
      { ALT: () => this.CONSUME(STRING) },
      { ALT: () => this.CONSUME(NUMBER) }
    ]);
  });

  // INC $var
  public incStmt = this.RULE("incStmt", () => {
    this.CONSUME(INC);
    this.CONSUME(VARIABLE);
  });

  // DEC $var
  public decStmt = this.RULE("decStmt", () => {
    this.CONSUME(DEC);
    this.CONSUME(VARIABLE);
  });

  // ADD $var value
  public addStmt = this.RULE("addStmt", () => {
    this.CONSUME(ADD);
    this.CONSUME(VARIABLE);
    this.CONSUME(NUMBER);
  });

  // GLOBAL setting value
  public globalStmt = this.RULE("globalStmt", () => {
    this.CONSUME(GLOBAL);
    this.OR([
      { ALT: () => {
        this.CONSUME(EXPECT_TIMEOUT);
        this.CONSUME(NUMBER);
      }},
      { ALT: () => {
        this.CONSUME(DELAY);
        this.CONSUME2(NUMBER);
      }},
      { ALT: () => {
        this.CONSUME(JITTER);
        this.CONSUME3(NUMBER);
        this.CONSUME4(NUMBER);
      }}
    ]);
  });

  // IF condition [THEN]
  public ifStmt = this.RULE("ifStmt", () => {
    this.CONSUME(IF);
    this.SUBRULE(this.condition);
    this.OPTION(() => this.CONSUME(THEN));
  });

  // WHILE condition
  public whileStmt = this.RULE("whileStmt", () => {
    this.CONSUME(WHILE);
    this.SUBRULE(this.condition);
  });

  // REPEAT count
  public repeatStmt = this.RULE("repeatStmt", () => {
    this.CONSUME(REPEAT);
    this.CONSUME(NUMBER);
  });

  // DEF name(params)
  public defStmt = this.RULE("defStmt", () => {
    this.CONSUME(DEF);
    this.CONSUME(IDENTIFIER);
    this.CONSUME(LPAREN);
    this.OPTION(() => {
      this.CONSUME(VARIABLE);
      this.MANY(() => {
        this.CONSUME(COMMA);
        this.CONSUME2(VARIABLE);
      });
    });
    this.CONSUME(RPAREN);
  });

  // CALL name(args)
  public callStmt = this.RULE("callStmt", () => {
    this.CONSUME(CALL);
    this.CONSUME(IDENTIFIER);
    this.CONSUME(LPAREN);
    this.OPTION(() => {
      this.SUBRULE(this.valueExpr);
      this.MANY(() => {
        this.CONSUME(COMMA);
        this.SUBRULE2(this.valueExpr);
      });
    });
    this.CONSUME(RPAREN);
  });

  // Bare function call: name(args) without CALL keyword
  public bareCallStmt = this.RULE("bareCallStmt", () => {
    this.CONSUME(IDENTIFIER);
    this.CONSUME(LPAREN);
    this.OPTION(() => {
      this.SUBRULE(this.valueExpr);
      this.MANY(() => {
        this.CONSUME(COMMA);
        this.SUBRULE2(this.valueExpr);
      });
    });
    this.CONSUME(RPAREN);
  });

  // LABEL name
  public labelStmt = this.RULE("labelStmt", () => {
    this.CONSUME(LABEL);
    this.CONSUME(IDENTIFIER);
  });

  // GOTO name
  public gotoStmt = this.RULE("gotoStmt", () => {
    this.CONSUME(GOTO);
    this.CONSUME(IDENTIFIER);
  });

  // ON TIMEOUT|ERROR GOTO label
  public onStmt = this.RULE("onStmt", () => {
    this.CONSUME(ON);
    this.OR([
      { ALT: () => this.CONSUME(TIMEOUT) },
      { ALT: () => this.CONSUME(ERROR) }
    ]);
    this.CONSUME(GOTO);
    this.CONSUME(IDENTIFIER);
  });

  // ABORT ["message"]
  public abortStmt = this.RULE("abortStmt", () => {
    this.CONSUME(ABORT);
    this.OPTION(() => this.CONSUME(STRING));
  });

  // LOG "message"
  public logStmt = this.RULE("logStmt", () => {
    this.CONSUME(LOG);
    this.CONSUME(STRING);
  });

  // Condition: OR level (lowest precedence)
  public condition = this.RULE("condition", () => {
    this.SUBRULE(this.conditionAnd);
    this.MANY(() => {
      this.CONSUME(OR);
      this.SUBRULE2(this.conditionAnd);
    });
  });

  // AND level (higher precedence than OR)
  public conditionAnd = this.RULE("conditionAnd", () => {
    this.SUBRULE(this.conditionAtom);
    this.MANY(() => {
      this.CONSUME(AND);
      this.SUBRULE2(this.conditionAtom);
    });
  });

  // Atom: NOT prefix, ISSET(...), parenthesized group, or leaf comparison
  public conditionAtom = this.RULE("conditionAtom", () => {
    this.OPTION(() => this.CONSUME(NOT));
    this.OR([
      // ISSET($var)
      { ALT: () => {
        this.CONSUME(ISSET);
        this.CONSUME(LPAREN);
        this.CONSUME(VARIABLE);
        this.CONSUME(RPAREN);
      }},
      // Parenthesized group
      { ALT: () => {
        this.CONSUME2(LPAREN);
        this.SUBRULE(this.condition);
        this.CONSUME2(RPAREN);
      }},
      // Leaf comparison: expr op expr
      { ALT: () => {
        this.SUBRULE(this.valueExpr);
        this.SUBRULE(this.compOp);
        this.SUBRULE2(this.valueExpr);
      }}
    ]);
  });

  public compOp = this.RULE("compOp", () => {
    this.OR([
      { ALT: () => this.CONSUME(OP_EQ) },
      { ALT: () => this.CONSUME(OP_NE) },
      { ALT: () => this.CONSUME(OP_LT) },
      { ALT: () => this.CONSUME(OP_GT) },
      { ALT: () => this.CONSUME(OP_LE) },
      { ALT: () => this.CONSUME(OP_GE) },
      { ALT: () => this.CONSUME(CONTAINS) }
    ]);
  });

  public valueExpr = this.RULE("valueExpr", () => {
    this.OR([
      { ALT: () => this.CONSUME(STRING) },
      { ALT: () => this.CONSUME(NUMBER) },
      { ALT: () => this.CONSUME(VARIABLE) }
    ]);
  });
}

export const parserInstance = new ScriptParser();
