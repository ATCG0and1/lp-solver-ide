import type { Diagnostic } from '../model/types';
import { compileLingoModel, type CompileLingoModelResult } from './compileLingoModel';

export const LINGO_SOURCE_PATTERN =
  /(^\s*MODEL\s*:)|(^\s*SETS\s*:)|(^\s*DATA\s*:)|(^\s*MAX\s*=)|(^\s*MIN\s*=)|(^\s*@SUM)|(^\s*@FOR)|(^\s*@BIN)|(^\s*@GIN)|(^\s*@FREE)|(^\s*@BND)|(^\s*@EXCEL)|(^\s*@SQLITE)/im;

export function looksLikeCurrentLingoSource(source: string) {
  return LINGO_SOURCE_PATTERN.test(source);
}

export function compileCurrentLingoSource(source: string): CompileLingoModelResult {
  if (source.trim().length === 0) {
    return {
      ok: false,
      mode: 'lingo',
      diagnostics: [buildCurrentLingoDiagnostic(source, 'empty')],
    };
  }

  if (!looksLikeCurrentLingoSource(source)) {
    return {
      ok: false,
      mode: 'lingo',
      diagnostics: [buildCurrentLingoDiagnostic(source, 'unsupported')],
    };
  }

  return compileLingoModel(source);
}

export function buildCurrentLingoDiagnostic(
  source: string,
  reason: 'empty' | 'unsupported' = 'unsupported',
): Diagnostic {
  const location = findFirstMeaningfulLocation(source);

  return {
    message:
      reason === 'empty'
        ? '请输入 LINGO-LP 模型内容。'
        : '当前主工作台仅支持 LINGO-LP 子集，请使用 "MODEL: ... END" 语法。',
    startLine: location.line,
    startColumn: location.column,
    endLine: location.line,
    endColumn: location.column + 1,
    severity: 'error',
    source: 'parser',
  };
}

function findFirstMeaningfulLocation(source: string) {
  const lines = source.split(/\r?\n/);

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index] ?? '';
    const column = line.search(/\S/);

    if (column >= 0) {
      return {
        line: index + 1,
        column: column + 1,
      };
    }
  }

  return {
    line: 1,
    column: 1,
  };
}
