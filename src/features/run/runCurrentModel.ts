import { compileCurrentLingoSource } from '../../domain/lingo/currentLingoSource';
import type { Diagnostic, ParseIssue, SolveInfo, SolverResult } from '../../domain/model/types';
import { solveLp } from '../../domain/solver/simplexSolver';
import { TauriInvokeUnavailableError } from '../../infrastructure/tauri/invokeTauri';
import { solveWithHighs } from './solveWithHighs';

export async function runCurrentModel(source: string): Promise<SolverResult> {
  const compileStart = getNow();
  const heapBefore = getHeapBytes();

  try {
    const compileResult = compileCurrentLingoSource(source);
    const compileEnd = getNow();
    const compileTimeMs = compileEnd - compileStart;

    if (!compileResult.ok) {
      const solveInfo = buildFallbackSolveInfo({
        compileTimeMs,
        totalTimeMs: compileTimeMs,
      });

      return {
        status: 'PARSE_ERROR',
        history: [],
        logs: [
          `编译失败，耗时 ${formatDurationMs(compileTimeMs)}。`,
          ...compileResult.diagnostics.map(formatDiagnostic),
        ],
        parseErrors: compileResult.diagnostics.map(toParseIssue),
        solveInfo,
      };
    }

    if (!compileResult.compatibility.builtinSimplex) {
      const solveStart = getNow();

      try {
        const result = await solveWithHighs(compileResult.nativeModel);
        const solveEnd = getNow();
        const solveTimeMs = solveEnd - solveStart;
        const totalTimeMs = solveEnd - compileStart;
        const heapAfter = getHeapBytes();
        const solveInfo: SolveInfo = {
          ...(result.solveInfo ?? buildFallbackSolveInfo({ solverName: 'HiGHS', methodName: 'Native LP/MIP solve' })),
          compileTimeMs,
          solveTimeMs,
          totalTimeMs,
          heapDeltaBytes:
            typeof heapBefore === 'number' && typeof heapAfter === 'number'
              ? Math.max(0, heapAfter - heapBefore)
              : undefined,
        };

        return {
          ...result,
          solveInfo,
          logs: [
            'LINGO-LP 编译完成。',
            `求解器：${solveInfo.methodName}。`,
            `统计：${solveInfo.constraintCount} 个约束，${solveInfo.decisionVariableCount} 个决策变量，${solveInfo.matrixNonZeroCount} 个非零系数。`,
            `耗时：编译 ${formatDurationMs(compileTimeMs)}，求解 ${formatDurationMs(solveTimeMs)}，总计 ${formatDurationMs(totalTimeMs)}。`,
            ...result.logs,
          ],
        };
      } catch (error) {
        if (error instanceof TauriInvokeUnavailableError) {
          const totalTimeMs = getNow() - compileStart;
          const solveInfo = buildFallbackSolveInfo({
            solverName: 'HiGHS',
            methodName: 'Native LP/MIP solve',
            compileTimeMs,
            totalTimeMs,
            decisionVariableCount: compileResult.nativeModel.variables.length,
            constraintCount: compileResult.nativeModel.constraints.length,
          });

          return {
            status: 'SOLVER_ERROR',
            history: [],
            logs: ['LINGO-LP 编译完成。', '该模型需要 HiGHS 原生求解器；请在桌面版 Tauri 环境中运行。'],
            solveInfo,
          };
        }

        throw error;
      }
    }

    const model = compileResult.model;
    if (!model) {
      const solveInfo = buildFallbackSolveInfo({
        compileTimeMs,
        totalTimeMs: compileTimeMs,
        decisionVariableCount: compileResult.nativeModel.variables.length,
        constraintCount: compileResult.nativeModel.constraints.length,
      });

      return {
        status: 'SOLVER_ERROR',
        history: [],
        logs: ['LINGO-LP 编译完成。', compileResult.compatibility.reason ?? '当前模型需要原生求解器。'],
        solveInfo,
      };
    }

    const solveStart = getNow();
    const result = solveLp(model);
    const solveEnd = getNow();
    const solveTimeMs = solveEnd - solveStart;
    const totalTimeMs = solveEnd - compileStart;
    const heapAfter = getHeapBytes();
    const solveInfo: SolveInfo = {
      ...(result.solveInfo ?? buildFallbackSolveInfo()),
      compileTimeMs,
      solveTimeMs,
      totalTimeMs,
      heapDeltaBytes:
        typeof heapBefore === 'number' && typeof heapAfter === 'number'
          ? Math.max(0, heapAfter - heapBefore)
          : undefined,
    };

    return {
      ...result,
      solveInfo,
      logs: [
        'LINGO-LP 编译完成。',
        `求解器：${solveInfo.methodName}。`,
        `统计：${solveInfo.constraintCount} 个约束，${solveInfo.decisionVariableCount} 个决策变量，${solveInfo.matrixNonZeroCount} 个非零系数。`,
        `耗时：编译 ${formatDurationMs(compileTimeMs)}，求解 ${formatDurationMs(solveTimeMs)}，总计 ${formatDurationMs(totalTimeMs)}。`,
        ...result.logs,
      ],
    };
  } catch (error) {
    const totalTimeMs = getNow() - compileStart;
    const solveInfo = buildFallbackSolveInfo({
      totalTimeMs,
      heapDeltaBytes: (() => {
        const heapAfter = getHeapBytes();
        return typeof heapBefore === 'number' && typeof heapAfter === 'number'
          ? Math.max(0, heapAfter - heapBefore)
          : undefined;
      })(),
    });

    return {
      status: 'SOLVER_ERROR',
      history: [],
      logs: [
        `执行失败，耗时 ${formatDurationMs(totalTimeMs)}。`,
        error instanceof Error
          ? `求解失败：${error.message}`
          : '求解失败：发生未知错误。',
      ],
      solveInfo,
    };
  }
}

function getNow() {
  return globalThis.performance?.now?.() ?? Date.now();
}

function getHeapBytes() {
  const host = globalThis.performance as Performance & {
    memory?: {
      usedJSHeapSize?: number;
    };
  };

  return host.memory?.usedJSHeapSize;
}

function buildFallbackSolveInfo(overrides: Partial<SolveInfo> = {}): SolveInfo {
  return {
    solverName: '内置单纯形求解器',
    methodName: 'LINGO-LP 编译诊断',
    usedPhaseOne: false,
    phaseCount: 0,
    iterationCount: 0,
    tableauCount: 0,
    decisionVariableCount: 0,
    constraintCount: 0,
    expandedVariableCount: 0,
    slackOrSurplusCount: 0,
    artificialVariableCount: 0,
    matrixNonZeroCount: 0,
    basisCount: 0,
    tableauRowCount: 0,
    tableauColumnCount: 0,
    ...overrides,
  };
}

function formatDurationMs(durationMs: number | undefined) {
  if (typeof durationMs !== 'number' || Number.isNaN(durationMs)) {
    return '--';
  }

  if (durationMs >= 1000) {
    return `${(durationMs / 1000).toFixed(durationMs >= 10_000 ? 1 : 2).replace(/\.?0+$/, '')} s`;
  }

  return `${durationMs.toFixed(durationMs >= 100 ? 0 : 1).replace(/\.0$/, '')} ms`;
}

function formatDiagnostic(diagnostic: Diagnostic) {
  return `第 ${diagnostic.startLine} 行，第 ${diagnostic.startColumn} 列：${diagnostic.message}`;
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
