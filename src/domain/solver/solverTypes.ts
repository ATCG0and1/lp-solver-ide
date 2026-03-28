import Fraction from 'fraction.js';
import type { InternalLPModel } from '../model/types';

export interface NormalizedLpModel {
  model: InternalLPModel;
  originalVariableCount: number;
  objectiveMultiplier: 1 | -1;
  objectiveCoefficients: Fraction[];
  columnLabels: string[];
  constraintRows: Fraction[][];
  structuralRows: Fraction[][];
  basisCols: number[];
  artificialCols: number[];
  rowMultipliers: Array<1 | -1>;
}
