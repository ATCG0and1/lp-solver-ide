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

export interface OverviewMetric {
  label: string;
  value: string;
  description: string;
}

export interface ArchitectureSection {
  eyebrow: string;
  title: string;
  description: string;
  bullets: string[];
}

export interface PipelineStep {
  title: string;
  detail: string;
}

export interface EngineTrack {
  title: string;
  badge: string;
  description: string;
  bullets: string[];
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

export const DOMAIN_DIRECTIVE_TEMPLATE = `MODEL:
SETS:
  PRODUCTS /A, B, C/: PROFIT, HOURS, BUILD, OPEN;
ENDSETS

DATA:
  PROFIT = 36 28 18;
  HOURS = 4 3 2;
  CAP = 10;
ENDDATA

MAX = @SUM(PRODUCTS(I): PROFIT(I) * BUILD(I));

@SUM(PRODUCTS(I): HOURS(I) * BUILD(I)) <= CAP;
@FOR(PRODUCTS(I): @GIN(BUILD(I)));
@FOR(PRODUCTS(I): @BIN(OPEN(I)));
@FREE(SURPLUS);
@BND(-2, SURPLUS, 6);
END`;

export const welcomeActionCards: WelcomeActionCard[] = [
  {
    title: '编译前端',
    description: 'LINGO-LP 前端负责词法、语法、语义分析，并把课程模型 lower 成统一的求解契约。',
  },
  {
    title: '双引擎路线',
    description: '纯连续 LP 保留内置单纯形教学路径；带域/边界的模型迁移到 HiGHS 原生求解通道。',
  },
  {
    title: '结果解释',
    description: '右侧结果区负责变量值、影子价格、检验数与日志；底部工作台专注教学型单纯形表。',
  },
];

export const architectureMetrics: OverviewMetric[] = [
  {
    label: 'Workbench',
    value: 'React 19 · TypeScript · Vite',
    description: '负责工作台壳层、分区布局、主题系统与高频交互响应。',
  },
  {
    label: 'Editor',
    value: 'Monaco · Zustand · Radix UI',
    description: '提供 IDE 风格编辑、状态流、菜单系统与语义化面板交互。',
  },
  {
    label: 'Native',
    value: 'Tauri 2 · Rust · HiGHS',
    description: '承接桌面宿主、原生命令桥与 LP / IP / MIP 求解迁移目标。',
  },
  {
    label: 'Quality',
    value: 'Vitest · Playwright · fraction.js',
    description: '前者锁定 UI/编译行为，后者验证桌面流程与教学型精确分数输出。',
  },
];

export const architectureSections: ArchitectureSection[] = [
  {
    eyebrow: '01 · Workbench shell',
    title: 'UI / 工作台层',
    description: '欢迎页、中心标签、右侧结果区、底部教学区共用同一套主题变量与布局骨架。',
    bullets: [
      '欢迎页承担入口、样例注入、语法手册与架构说明，不把用户直接丢进空白编辑器。',
      'Monaco 编辑器、结果面板、底部教学面板按需装载，优先保证首屏稳定和可读性。',
      '主题同时驱动 DOM、语义色与编辑器视觉，不再维护割裂的双皮肤系统。',
    ],
  },
  {
    eyebrow: '02 · Language tooling',
    title: '语言服务层',
    description: '语言层聚焦课程作业最常见的 LINGO-LP 子集，并给出实时反馈。',
    bullets: [
      'Monaco 侧具备语法高亮、补全、Hover、转到定义、引用高亮和 Problems 联动。',
      '支持 MODEL / SETS / DATA / @SUM / @FOR 以及 Phase 1 的 @BIN / @GIN / @FREE / @BND。',
      '刻意不扩展到完整 LINGO、NLP、QCP 或 Excel/数据库接口，保证语义边界可验证。',
    ],
  },
  {
    eyebrow: '03 · Compile pipeline',
    title: '编译与模型实例化层',
    description: 'TypeScript 编译前端把文本模型拆解成可诊断、可 lower、可选择求解后端的统一表示。',
    bullets: [
      '词法、语法、语义分析在前端完成，先把错误拦在 Problems 面板而不是交给求解器报黑盒日志。',
      '同一份程序会实例化成 native solve model；只有 plain continuous LP 才继续产生 legacy InternalLPModel。',
      '这使“语法前端”和“求解后端”正式解耦，为原生 HiGHS 通道和教学型单纯形通道共存打基础。',
    ],
  },
  {
    eyebrow: '04 · Solve routing',
    title: '求解路由层',
    description: '项目并不追求“一把锤子打所有问题”，而是按教学目标和模型形态分流。',
    bullets: [
      '内置单纯形保留在 plain continuous LP 上，继续提供单纯形表、历史步骤和课堂可讲解的 tableau 视图。',
      'HiGHS 原生通道面向 LP / IP / MIP、变量域与边界指令，是课程级桌面求解的扩展方向。',
      '浏览器模式需要明确区分“可教学演示”和“需桌面原生能力”的边界，避免隐藏式降级。',
    ],
  },
  {
    eyebrow: '05 · Result mapping',
    title: '结果解释与报告层',
    description: '求解输出不会直接裸露底层格式，而是映射回课程视角可读的结果模型。',
    bullets: [
      '统一呈现目标值、变量值、约束状态、影子价格、检验数和求解日志。',
      '教学型单纯形表只服务内置引擎；原生求解会保留结果与日志，但不伪造 pivot 历史。',
      '文本报告和结果摘要共享同一套结果契约，确保 UI 与导出文档对齐。',
    ],
  },
];

export const architecturePipeline: PipelineStep[] = [
  { title: 'LINGO 源码', detail: '课程模型从编辑器进入前端，不先依赖外部文件工程。' },
  { title: 'Lexer / Parser', detail: '拆出 token、AST 与语法错误位置，为 Problems 面板提供定位坐标。' },
  { title: 'Semantic analysis', detail: '检查集合、参数、变量、指令以及边界冲突，提前拦截不合法模型。' },
  { title: 'Model instantiation', detail: '统一生成 native solve model；必要时额外生成 legacy simplex model。' },
  { title: 'Engine routing', detail: '按 plain LP / domain directives / desktop capability 选择内置单纯形或 HiGHS。' },
  { title: 'Result mapping', detail: '将求解结果回写为结果面板、日志、报告与教学型解释所需的数据结构。' },
];

export const architectureEngineTracks: EngineTrack[] = [
  {
    title: '内置单纯形引擎',
    badge: '已承担教学路径',
    description: '为了课程讲解保留 TypeScript + fraction.js 的 tableau 路径，强调过程可见而不是吞吐极限。',
    bullets: [
      '适用 plain continuous LP。',
      '支持单纯形表、基变量切换、历史步骤与精确分数显示。',
      '是“为什么这一步换基”的教学视角，而不是统一处理全部模型类型。',
    ],
  },
  {
    title: 'HiGHS 原生求解层',
    badge: 'Phase 1 迁移目标',
    description: 'Tauri + Rust + HiGHS 负责把整数、二进制、自由变量和显式上下界带回桌面版主路径。',
    bullets: [
      '覆盖 LP / IP / MIP。',
      '承接 @BIN / @GIN / @FREE / @BND 对变量域的表达。',
      '强调原生桌面求解、统一结果映射与后续可扩展性，不强行复刻 HiGHS 内部 pivot 历史。',
    ],
  },
];

export const architectureBoundaries = {
  inScope: [
    'LINGO-LP 课程子集、集合/数据、线性目标与线性约束。',
    '变量域与边界指令：@BIN / @GIN / @FREE / @BND。',
    '双引擎设计：内置单纯形教学路径 + HiGHS 原生求解迁移路径。',
  ],
  outOfScope: [
    '完整 LINGO 生态、INIT / SUBMODEL / @IF。',
    'NLP / QCP / 非线性乘积项。',
    'Excel / DB / 多维派生集合 / 全量敏感性范围分析。',
  ],
};

export const syntaxBlocks: SyntaxBlock[] = [
  {
    title: '最小连续 LP',
    description: '用于 plain continuous LP 的最小课程模型，仍然是教学型单纯形表的主路径。',
    code: DEFAULT_MODEL_TEMPLATE,
  },
  {
    title: '集合与数据驱动模型',
    description: '用 SETS / DATA 组织参数，再通过 @SUM / @FOR 展开约束和目标函数。',
    code: COMPLETE_EXAMPLE_TEMPLATE,
  },
  {
    title: '变量域与显式边界',
    description: 'Phase 1 纳入 @BIN / @GIN / @FREE / @BND，语法前端会把它们 lower 成统一的变量域契约。',
    code: DOMAIN_DIRECTIVE_TEMPLATE,
  },
];

export const supportedSyntax = [
  'MODEL: ... END',
  'SETS: ... ENDSETS',
  'DATA: ... ENDDATA',
  'MAX = ...; / MIN = ...;',
  '@SUM(SET(I): expr)',
  '@FOR(SET(I): constraint);',
  '@BIN(VAR); / @GIN(VAR); / @FREE(VAR); / @BND(lb, VAR, ub);',
  '一维 primitive set、属性数组、线性表达式、<= / >= / =',
];

export const solverRoutingNotes = [
  'plain continuous LP：保留内置单纯形与教学型 tableau。',
  'LP / IP / MIP + domain directives：进入 HiGHS 原生求解迁移路径。',
  '浏览器模式只能可靠承接教学型连续 LP；需要原生求解时必须显式说明桌面边界。',
];

export const unsupportedSyntax = [
  'NLP / QCP / 非线性函数与乘积项',
  'CALC / INIT / SUBMODEL / @IF',
  'Excel / 数据库接口 / 外部文件联动',
  '高维派生集合与完整 LINGO 高阶语法',
];
