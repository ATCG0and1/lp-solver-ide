import { DEFAULT_MODEL_TEMPLATE } from '../../stores/workspaceStore';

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

export const TRANSPORT_EXAMPLE_TEMPLATE = `MODEL:
SETS:
  WH /A, B/: SUPPLY;
  ST /1, 2/: DEMAND;
  ROUTES(WH, ST): COST, X;
ENDSETS

DATA:
  SUPPLY = 30 20;
  DEMAND = 10 40;
  COST = 2 3 4 1;
ENDDATA

MIN = @SUM(ROUTES(I, J): COST(I, J) * X(I, J));
@FOR(WH(I): @SUM(ST(J): X(I, J)) <= SUPPLY(I));
@FOR(ST(J): @SUM(WH(I): X(I, J)) >= DEMAND(J));
@FOR(ROUTES(I, J): X(I, J) >= 0);
END`;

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
  {
    title: '2D 运输 / 指派',
    description: '用 product-set 建模运输与连续指派，不需要手工展开变量。',
    code: TRANSPORT_EXAMPLE_TEMPLATE,
  },
];

export const supportedSyntax = [
  'MODEL: ... END',
  'SETS: ... ENDSETS',
  'DATA: ... ENDDATA',
  'MAX = ...; / MIN = ...;',
  '@SUM(SET(I): expr)',
  '@FOR(SET(I): constraint);',
  '@SUM(ROUTES(I, J): expr) / @FOR(ROUTES(I, J): constraint);',
  '一维 primitive set、2D product set、属性数组、线性表达式、<= >= =',
];

export const unsupportedSyntax = [
  '@BIN / @GIN / @FREE / @BND',
  '非线性函数与乘积项',
  'CALC / INIT / 数据库接口 / Excel 接口',
  '更高维 product-set 与完整 LINGO 高阶语法',
];
