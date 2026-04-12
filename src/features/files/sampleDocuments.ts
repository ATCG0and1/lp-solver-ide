export interface SampleDocument {
  id: string;
  title: string;
  fileName: string;
  content: string;
}

export const sampleDocuments: SampleDocument[] = [
  {
    id: 'production-plan',
    title: '生产计划',
    fileName: 'production-plan.lpi',
    content: `MODEL:
MAX = 60 * X1 + 40 * X2;

X1 + X2 <= 6;
2 * X1 + X2 <= 9;
2 * X1 + 3 * X2 <= 16;

X1 >= 0;
X2 >= 0;
END`,
  },
  {
    id: 'mix-problem',
    title: '配比问题',
    fileName: 'mix-problem.lpi',
    content: `MODEL:
MIN = 4 * X1 + 6 * X2;

3 * X1 + 2 * X2 >= 12;
X1 + 4 * X2 >= 8;

X1 >= 0;
X2 >= 0;
END`,
  },
  {
    id: 'infeasible-demo',
    title: '不可行示例',
    fileName: 'infeasible-demo.lpi',
    content: `MODEL:
MAX = X1;

X1 <= 1;
X1 >= 3;

X1 >= 0;
END`,
  },
  {
    id: 'transport-problem',
    title: '运输问题',
    fileName: 'transport-problem.lpi',
    content: `MODEL:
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
END`,
  },
  {
    id: 'assignment-problem',
    title: '指派问题',
    fileName: 'assignment-problem.lpi',
    content: `MODEL:
SETS:
  WORKERS /A, B/;
  TASKS /1, 2/;
  ASSIGN(WORKERS, TASKS): COST, X;
ENDSETS

DATA:
  COST = 9 2 6 4;
ENDDATA

MIN = @SUM(ASSIGN(I, J): COST(I, J) * X(I, J));
@FOR(WORKERS(I): @SUM(TASKS(J): X(I, J)) = 1);
@FOR(TASKS(J): @SUM(WORKERS(I): X(I, J)) = 1);
@FOR(ASSIGN(I, J): X(I, J) >= 0);
END`,
  },
];

export function loadSampleDocument(sampleId = sampleDocuments[0]?.id) {
  return sampleDocuments.find((sample) => sample.id === sampleId) ?? sampleDocuments[0];
}
