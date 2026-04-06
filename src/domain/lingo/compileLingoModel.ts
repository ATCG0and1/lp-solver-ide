import type { ExternalDataRequest } from '../model/externalData';
import type { NativeSolveModel, SolverCompatibility } from '../model/nativeModel';
import type { Diagnostic, InternalLPModel } from '../model/types';
import { instantiateToInternalModel } from './instantiateToInternalModel';
import { computeSolverCompatibility, instantiateToNativeModel } from './instantiateToNativeModel';
import { lex } from './lexer';
import { parseTokens } from './parser';
import { analyzeProgram } from './semantic';

export interface CompileLingoModelSuccess {
  ok: true;
  mode: 'lingo';
  model?: InternalLPModel;
  nativeModel: NativeSolveModel;
  compatibility: SolverCompatibility;
  unresolvedExternalDataRequests: ExternalDataRequest[];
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
    const internalModel = instantiateToInternalModel(parseResult.program, semanticResult.symbolTable);
    const nativeModel = instantiateToNativeModel(
      parseResult.program,
      semanticResult.symbolTable,
      internalModel,
    );
    const compatibility = computeSolverCompatibility(nativeModel);

    return {
      ok: true,
      mode: 'lingo',
      model: compatibility.builtinSimplex ? internalModel : undefined,
      nativeModel,
      compatibility,
      unresolvedExternalDataRequests: semanticResult.symbolTable.externalDataRequests,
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
