import type { Diagnostic, InternalLPModel } from '../model/types';
import { instantiateToInternalModel } from './instantiateToInternalModel';
import { lex } from './lexer';
import { parseTokens } from './parser';
import { analyzeProgram } from './semantic';

export interface CompileLingoModelSuccess {
  ok: true;
  mode: 'lingo';
  model: InternalLPModel;
  diagnostics: Diagnostic[];
}

export interface CompileLingoModelFailure {
  ok: false;
  mode: 'lingo';
  diagnostics: Diagnostic[];
}

export type CompileLingoModelResult = CompileLingoModelSuccess | CompileLingoModelFailure;

export function compileLingoModel(source: string): CompileLingoModelResult {
  const lexResult = lex(source);
  if (lexResult.diagnostics.length > 0) {
    return {
      ok: false,
      mode: 'lingo',
      diagnostics: lexResult.diagnostics,
    };
  }

  const parseResult = parseTokens(lexResult.tokens);
  if (parseResult.diagnostics.length > 0 || !parseResult.program) {
    return {
      ok: false,
      mode: 'lingo',
      diagnostics: parseResult.diagnostics,
    };
  }

  const semanticResult = analyzeProgram(parseResult.program);
  if (semanticResult.diagnostics.length > 0) {
    return {
      ok: false,
      mode: 'lingo',
      diagnostics: semanticResult.diagnostics,
    };
  }

  try {
    return {
      ok: true,
      mode: 'lingo',
      model: instantiateToInternalModel(parseResult.program, semanticResult.symbolTable),
      diagnostics: [],
    };
  } catch (error) {
    return {
      ok: false,
      mode: 'lingo',
      diagnostics: [
        {
          message: error instanceof Error ? error.message : 'LINGO-LP 实例化失败。',
          startLine: 1,
          startColumn: 1,
          endLine: 1,
          endColumn: 1,
          severity: 'error',
          source: 'runtime',
        },
      ],
    };
  }
}
