import { ScriptLexer } from "./tokens";
import { parserInstance } from "./parser";
import { CstNode, ILexingError, IRecognitionException } from "chevrotain";

export interface ParseResult {
  cst: CstNode | null;
  lexErrors: ILexingError[];
  parseErrors: IRecognitionException[];
}

export function parseScript(input: string): ParseResult {
  const lexResult = ScriptLexer.tokenize(input);
  parserInstance.input = lexResult.tokens;

  const cst = parserInstance.start();

  return {
    cst: parserInstance.errors.length > 0 ? null : cst,
    lexErrors: lexResult.errors,
    parseErrors: parserInstance.errors,
  };
}
