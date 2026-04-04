import type { NativeSolveModel, SolverCompatibility } from '../model/nativeModel';
import type { InternalLPModel } from '../model/types';
import { buildNativeModelFromInternalModel } from '../model/nativeModel';
import type { Program } from './ast';
import { instantiateToInternalModel } from './instantiateToInternalModel';
import type { SymbolTable } from './symbolTable';

export function instantiateToNativeModel(
  program: Program,
  symbolTable: SymbolTable,
  internalModel?: InternalLPModel,
): NativeSolveModel {
  const baseModel = internalModel ?? instantiateToInternalModel(program, symbolTable);
  return buildNativeModelFromInternalModel(baseModel, symbolTable.variableDomains);
}

export function computeSolverCompatibility(nativeModel: NativeSolveModel): SolverCompatibility {
  const builtinSimplex = nativeModel.variables.every(
    (variable) =>
      variable.kind === 'continuous' && variable.lowerBound === '0' && variable.upperBound === null,
  );

  return {
    builtinSimplex,
    highs: true,
    reason: builtinSimplex
      ? undefined
      : '当前模型包含整数变量或非常规边界；内置单纯形仅支持标准连续 LP。',
  };
}
