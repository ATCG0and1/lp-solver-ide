import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useRunStore } from '../../stores/runStore';
import {
  buildEditorCompileSnapshot,
  collectRealtimeProblems,
  scheduleRealtimeDiagnosticsFlush,
} from './useRealtimeDiagnostics';

describe('useRealtimeDiagnostics helpers', () => {
  beforeEach(() => {
    useRunStore.setState({
      solveStatus: 'IDLE',
      result: null,
      currentStep: 0,
      problems: [],
      editorProblems: [],
      runtimeProblems: [],
      editorCompileSnapshot: null,
      runLogs: [],
    });
  });

  it('collects parser and semantic issues without invoking the solver', () => {
    const problems = collectRealtimeProblems(`
MODEL:
MAX = @SUM(PRODUCTS(I): PROFIT(I) * X(I));
END
`);

    expect(problems.map((problem) => problem.message)).toEqual(
      expect.arrayContaining(['未声明集合 "PRODUCTS"。']),
    );
    expect(useRunStore.getState().solveStatus).toBe('IDLE');
  });

  it('pushes realtime diagnostics into the problems list for panel rendering', () => {
    const problems = collectRealtimeProblems(`
MODEL:
MAX = @SUM(PRODUCTS(I): PROFIT(I) * X(I));
END
`);

    useRunStore.getState().setEditorProblems(problems);

    expect(useRunStore.getState().problems).toEqual(problems);
    expect(useRunStore.getState().runtimeProblems).toEqual([]);
  });

  it('surfaces a clear problem for unsupported non-LINGO source', () => {
    const problems = collectRealtimeProblems(`
set Products = [A, B]
maximize objective:
  sum(p in Products) profit[p] * x[p]
`);

    expect(problems.map((problem) => problem.message)).toEqual(
      expect.arrayContaining([
        '当前主工作台仅支持 LINGO-LP 子集，请使用 "MODEL: ... END" 语法。',
      ]),
    );
  });

  it('builds a reusable compile snapshot for unsupported non-LINGO source', () => {
    const snapshot = buildEditorCompileSnapshot(`
set Products = [A, B]
maximize objective:
  sum(p in Products) profit[p] * x[p]
`);

    expect(snapshot).toMatchObject({
      mode: 'LINGO',
      variableCount: null,
      constraintCount: null,
      problemCount: 1,
    });
  });

  it('reuses lightweight LINGO analysis for editor statistics', () => {
    const snapshot = buildEditorCompileSnapshot(`MODEL:
SETS:
  PRODUCTS /A, B/: PROFIT, X;
ENDSETS
DATA:
  PROFIT = 60 40;
  CAP = 10;
ENDDATA
MAX = @SUM(PRODUCTS(I): PROFIT(I) * X(I));
@SUM(PRODUCTS(I): X(I)) <= CAP;
@FOR(PRODUCTS(I): X(I) >= 0);
END`);

    expect(snapshot).toMatchObject({
      mode: 'LINGO',
      variableCount: 2,
      constraintCount: 1,
      problemCount: 0,
    });
  });

  it('stores the latest compile snapshot alongside editor problems', () => {
    const snapshot = buildEditorCompileSnapshot(`
set Products = [A, B]
maximize objective:
  sum(p in Products) profit[p] * x[p]
`);

    useRunStore.getState().setEditorCompileSnapshot(snapshot);

    expect(useRunStore.getState().editorCompileSnapshot).toMatchObject({
      mode: 'LINGO',
      problemCount: 1,
    });
  });

  it('surfaces a clear realtime problem for legacy LP DSL syntax', () => {
    const problems = collectRealtimeProblems(`
max: 60x1 + 40x2
st:
c1: x1 + x2 <= 6
`);

    expect(problems.map((problem) => problem.message)).toEqual(
      expect.arrayContaining([
        '当前主工作台仅支持 LINGO-LP 子集，请使用 "MODEL: ... END" 语法。',
      ]),
    );
  });

  it('schedules realtime diagnostics after debounce and idle time', () => {
    const callback = vi.fn();
    const timeoutHandlers: Array<() => void> = [];
    const idleHandlers: Array<() => void> = [];

    const host = {
      requestIdleCallback: vi.fn((handler: IdleRequestCallback) => {
        idleHandlers.push(() =>
          handler({
            didTimeout: false,
            timeRemaining: () => 50,
          } as IdleDeadline),
        );
        return 7;
      }),
      cancelIdleCallback: vi.fn(),
      setTimeout: vi.fn((handler: TimerHandler) => {
        timeoutHandlers.push(handler as () => void);
        return 3;
      }),
      clearTimeout: vi.fn(),
    };

    const cancel = scheduleRealtimeDiagnosticsFlush(callback, host);

    expect(callback).not.toHaveBeenCalled();
    expect(host.requestIdleCallback).not.toHaveBeenCalled();

    timeoutHandlers[0]?.();

    expect(host.requestIdleCallback).toHaveBeenCalledOnce();
    expect(callback).not.toHaveBeenCalled();

    idleHandlers[0]?.();

    expect(callback).toHaveBeenCalledOnce();

    cancel();

    expect(host.clearTimeout).toHaveBeenCalledWith(3);
  });
});
