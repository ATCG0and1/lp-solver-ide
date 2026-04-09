export interface ArchitectureFocusArea {
  id: 'shell' | 'editor' | 'state' | 'pipeline' | 'desktop';
  title: string;
  description: string;
  points: string[];
  fileHints: string[];
}

export interface ArchitectureFlowStep {
  id: 'entry' | 'edit' | 'compile' | 'solve' | 'present';
  title: string;
  description: string;
}

export interface ArchitecturePanelCard {
  id:
    | 'welcome'
    | 'architecture'
    | 'syntax'
    | 'editor'
    | 'result'
    | 'problems'
    | 'output'
    | 'tableau';
  title: string;
  description: string;
  responsibility: string;
}

export const architectureFocusAreas: ArchitectureFocusArea[] = [
  {
    id: 'shell',
    title: '前端壳层',
    description:
      'React + Vite 负责界面装配，AppShell 把菜单栏、中心区、结果区和底部工作台组织成一个桌面式工作流。',
    points: [
      '欢迎页、技术架构页、语法速查与编辑器共享同一中心标签位。',
      'Tailwind CSS v4 负责排版与布局，主题颜色统一从 theme token 注入。',
      '浏览器预览和 Tauri 桌面壳共用同一套前端界面。',
    ],
    fileHints: ['src/app/AppShell.tsx', 'src/features/editor/EditorPane.tsx'],
  },
  {
    id: 'editor',
    title: '编辑器层',
    description:
      'MonacoEditorSurface 提供模型编辑体验，RealtimeDiagnosticsBridge 把实时编译结果回写到状态层，形成边写边诊断。',
    points: [
      '编辑器主体按需懒加载，欢迎页阶段不会抢占启动成本。',
      '中心标签区承担欢迎、文档和模型编辑三类内容切换。',
      '运行按钮、打开文件按钮都在编辑器上方的工作带中。',
    ],
    fileHints: ['src/features/editor/MonacoEditorSurface.tsx', 'src/features/editor/RealtimeDiagnosticsBridge.tsx'],
  },
  {
    id: 'state',
    title: '状态管理',
    description:
      '项目用 Zustand 拆出工作区、布局、运行态和用户设置四个主要 store，界面之间通过共享状态同步。',
    points: [
      'workspaceStore 管文档内容、当前标签与当前文件名。',
      'layoutStore 决定结果面板、底部面板以及当前激活的工作台页签。',
      'runStore 汇总编译诊断、求解结果、日志和单纯形迭代状态。',
    ],
    fileHints: ['src/stores/workspaceStore.ts', 'src/stores/runStore.ts', 'src/stores/settingsStore.ts'],
  },
  {
    id: 'pipeline',
    title: '求解链路',
    description:
      '运行入口 runCurrentModel 先编译 LINGO-LP 源码，再调用内置单纯形求解器，最后把结果推送到结果区与底部面板。',
    points: [
      'compileCurrentLingoSource 负责词法、语法、语义与内部模型生成。',
      'solveLp 在前端 TypeScript 域层执行，不依赖 Rust 后端求解。',
      '结果会同时驱动 Problems、Output、ResultPane 和 Tableau 工作台。',
    ],
    fileHints: ['src/features/run/runCurrentModel.ts', 'src/domain/lingo/currentLingoSource.ts', 'src/domain/solver/simplexSolver.ts'],
  },
  {
    id: 'desktop',
    title: 'Tauri / Rust / 前端关系',
    description:
      '当前 Rust 侧主要承担桌面宿主与原生插件注册；文件选择、文本读写和持久化 recent files 通过 Tauri 插件接入，核心编译和求解仍在前端执行。',
    points: [
      'src-tauri/src/lib.rs 注册 fs、dialog、store 和 persisted scope 插件。',
      'fileManager.ts 根据运行环境在浏览器降级能力与 Tauri 原生能力之间切换。',
      '这让本地预览、课程演示和桌面打包保持一致的行为路径。',
    ],
    fileHints: ['src/features/files/fileManager.ts', 'src-tauri/src/lib.rs'],
  },
];

export const architectureFlowSteps: ArchitectureFlowStep[] = [
  {
    id: 'entry',
    title: '进入工作台',
    description: '欢迎页、菜单命令和最近文件入口会把用户带到对应标签，并预热编辑器运行时。',
  },
  {
    id: 'edit',
    title: '编辑与实时诊断',
    description: 'Monaco 编辑器保存源码，实时编译桥把词法、语法、语义问题同步到 runStore。',
  },
  {
    id: 'compile',
    title: '编译模型',
    description: '点击运行后，runCurrentModel 调用 compileCurrentLingoSource 生成内部 LP 模型。',
  },
  {
    id: 'solve',
    title: '执行求解',
    description: 'solveLp 在前端完成标准 LP 的单纯形求解，并产出日志、表和结果摘要。',
  },
  {
    id: 'present',
    title: '结果回流界面',
    description: '结果面板展示数值摘要，底部问题/输出/单纯形表三个面板分别承担定位、追踪与教学查看。',
  },
];

export const architecturePanelCards: ArchitecturePanelCard[] = [
  {
    id: 'welcome',
    title: '欢迎页',
    description: '第一次进入时的启动台。',
    responsibility: '提供新建、打开、示例注入、最近文件、主题切换和文档入口。',
  },
  {
    id: 'architecture',
    title: '技术架构页',
    description: '解释项目当前的真实实现结构。',
    responsibility: '面向课程读者说明壳层、编辑器、状态管理、求解链路与桌面集成之间的关系。',
  },
  {
    id: 'syntax',
    title: '语法速查',
    description: '描述当前支持的 LINGO-LP 子集。',
    responsibility: '给出可用语法、暂不支持项、示例模板和对应数学表达。',
  },
  {
    id: 'editor',
    title: '编辑器',
    description: '模型编写与运行控制中心。',
    responsibility: '负责源码编辑、实时诊断、打开文件和触发求解。',
  },
  {
    id: 'result',
    title: '结果面板',
    description: '右侧求解摘要区域。',
    responsibility: '展示目标值、变量解、敏感信息摘要并支持导出文本报告。',
  },
  {
    id: 'problems',
    title: '问题面板',
    description: '底部定位入口。',
    responsibility: '汇总词法、语法、语义和运行期问题，支持点击回到对应位置。',
  },
  {
    id: 'output',
    title: '输出面板',
    description: '底部执行日志窗口。',
    responsibility: '按时间顺序记录编译与求解过程，便于课堂演示和排查。',
  },
  {
    id: 'tableau',
    title: '单纯形工作台',
    description: '底部教学查看区域。',
    responsibility: '联动迭代历史、步骤说明和单纯形表，观察主元与比值变化。',
  },
];
