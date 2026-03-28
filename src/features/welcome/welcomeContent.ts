import { DEFAULT_MODEL_TEMPLATE } from '../../stores/workspaceStore';

export interface WelcomeActionCard {
  title: string;
  description: string;
}

export interface SyntaxBlock {
  title: string;
  description: string;
  code: string;
}

export const COMPLETE_EXAMPLE_TEMPLATE = `MODEL:
SETS:
  PRODUCTS /A, B/: PROFIT, LABOR, X;
ENDSETS

DATA:
  PROFIT = 60 40;
  LABOR = 1 2;
  LABOR_CAP = 6;
ENDDATA

MAX = @SUM(PRODUCTS(I): PROFIT(I) * X(I));

@SUM(PRODUCTS(I): LABOR(I) * X(I)) <= LABOR_CAP;
@FOR(PRODUCTS(I): X(I) >= 0);
END`;

export const welcomeActionCards: WelcomeActionCard[] = [
  {
    title: '标准 LP',
    description: '面向标准线性规划，支持目标函数、线性约束和非负约束。',
  },
  {
    title: '即时诊断',
    description: '编辑器会实时标记问题，并联动 Problems 面板定位出错位置。',
  },
  {
    title: '教学输出',
    description: '右侧结果区与底部单纯形表面板用于观察求解过程和关键指标。',
  },
];

export const syntaxBlocks: SyntaxBlock[] = [
  {
    title: '最小模型',
    description: '直接写目标函数、约束和变量下界，适合小规模标准 LP。',
    code: DEFAULT_MODEL_TEMPLATE,
  },
  {
    title: '集合与数据',
    description: '用 SETS / DATA 把集合、参数和变量组织起来，再用 @SUM / @FOR 展开。',
    code: COMPLETE_EXAMPLE_TEMPLATE,
  },
];

export const supportedSyntax = [
  'MODEL: ... END',
  'SETS: ... ENDSETS',
  'DATA: ... ENDDATA',
  'MAX = ...; / MIN = ...;',
  '@SUM(SET(I): expr)',
  '@FOR(SET(I): constraint);',
  '一维 primitive set、属性数组、线性表达式、<= >= =',
];

export const unsupportedSyntax = [
  '@BIN / @GIN / @FREE',
  '非线性函数与乘积项',
  'CALC / INIT / 数据库接口 / Excel 接口',
  '高维派生集合与完整 LINGO 高阶语法',
];
