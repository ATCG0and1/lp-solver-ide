import { beforeEach, describe, expect, it } from 'vitest';
import type { ParseIssue, SolverResult } from '../domain/model/types';
import { useRunStore } from './runStore';

function createParseIssue(message: string, line = 2): ParseIssue {
  return {
    line,
    column: 1,
    endLine: line,
    endColumn: 4,
    severity: 'error',
    source: 'semantic',
    message,
  };
}

function createParseErrorResult(issue: ParseIssue): SolverResult {
  return {
    status: 'PARSE_ERROR',
    history: [],
    logs: [`第 ${issue.line} 行，第 ${issue.column} 列：${issue.message}`],
    parseErrors: [issue],
  };
}

describe('runStore', () => {
  beforeEach(() => {
    useRunStore.setState({
      solveStatus: 'IDLE',
      result: null,
      currentStep: 0,
      editorProblems: [],
      editorCompileSnapshot: null,
      runtimeProblems: [],
      problems: [],
      selectedProblemKey: null,
      problemNavigationRequest: null,
      runLogs: [],
    });
  });

  it('clears stale runtime parse errors after the editor fixes the source', () => {
    const initialIssue = createParseIssue('未声明集合 "PRODUCTS"。');

    useRunStore.getState().setResult(createParseErrorResult(initialIssue));

    expect(useRunStore.getState()).toMatchObject({
      solveStatus: 'PARSE_ERROR',
      runtimeProblems: [initialIssue],
      problems: [initialIssue],
    });

    useRunStore.getState().setEditorProblems([]);

    expect(useRunStore.getState()).toMatchObject({
      solveStatus: 'IDLE',
      result: null,
      runtimeProblems: [],
      problems: [],
      runLogs: [],
    });
  });

  it('returns to idle after editor diagnostics clear a previously mirrored parse error', () => {
    const initialIssue = createParseIssue('未声明集合 "PRODUCTS"。');

    useRunStore.getState().setResult(createParseErrorResult(initialIssue));
    useRunStore.getState().setEditorProblems([initialIssue]);

    expect(useRunStore.getState()).toMatchObject({
      solveStatus: 'PARSE_ERROR',
      result: null,
      runtimeProblems: [],
      problems: [initialIssue],
    });

    useRunStore.getState().setEditorProblems([]);

    expect(useRunStore.getState()).toMatchObject({
      solveStatus: 'IDLE',
      result: null,
      runtimeProblems: [],
      problems: [],
      runLogs: [],
    });
  });
});
