import { useEffect } from 'react';
import {
  buildCurrentLingoDiagnostic,
  looksLikeCurrentLingoSource,
} from '../../domain/lingo/currentLingoSource';
import type { Diagnostic, EditorCompileSnapshot, ParseIssue } from '../../domain/model/types';
import { useRunStore } from '../../stores/runStore';
import { scheduleNonCriticalTask, type EditorLoadSchedulerHost } from './editorLoadScheduler';
import { analyzeLpSource } from './lpSymbolAnalysis';

const REALTIME_DIAGNOSTIC_DELAY_MS = 250;

export function collectRealtimeProblems(source: string): ParseIssue[] {
  return buildEditorCompileSnapshot(source).problems;
}

export function buildEditorCompileSnapshot(source: string): EditorCompileSnapshot {
  if (source.trim().length === 0) {
    return {
      source,
      mode: 'LINGO',
      variableCount: null,
      constraintCount: null,
      problemCount: 0,
      problems: [],
    };
  }

  if (looksLikeCurrentLingoSource(source)) {
    const analysis = analyzeLpSource(source);
    const problems = analysis.diagnostics.map(toParseIssue);

    return {
      source,
      mode: 'LINGO',
      variableCount: problems.length === 0 ? analysis.variableCount : null,
      constraintCount: problems.length === 0 ? analysis.constraintCount : null,
      problemCount: problems.length,
      problems,
    };
  }

  const problems = [toParseIssue(buildCurrentLingoDiagnostic(source))];

  return {
    source,
    mode: 'LINGO',
    variableCount: null,
    constraintCount: null,
    problemCount: problems.length,
    problems,
  };
}

export function useRealtimeDiagnostics(source: string) {
  const setEditorDiagnostics = useRunStore((state) => state.setEditorDiagnostics);

  useEffect(() => {
    const cancelDiagnosticsPass = scheduleRealtimeDiagnosticsFlush(() => {
      const snapshot = buildEditorCompileSnapshot(source);
      setEditorDiagnostics(snapshot);
    });

    return () => {
      cancelDiagnosticsPass();
    };
  }, [setEditorDiagnostics, source]);
}

export function scheduleRealtimeDiagnosticsFlush(
  callback: () => void,
  host: EditorLoadSchedulerHost = window,
) {
  let cancelIdleTask: (() => void) | null = null;

  const timeoutId = host.setTimeout(() => {
    cancelIdleTask = scheduleNonCriticalTask(callback, host);
  }, REALTIME_DIAGNOSTIC_DELAY_MS);

  return () => {
    host.clearTimeout(timeoutId);
    cancelIdleTask?.();
  };
}

function toParseIssue(diagnostic: Diagnostic): ParseIssue {
  return {
    line: diagnostic.startLine,
    column: diagnostic.startColumn,
    endLine: diagnostic.endLine,
    endColumn: diagnostic.endColumn,
    severity: diagnostic.severity,
    source: diagnostic.source,
    message: diagnostic.message,
  };
}
