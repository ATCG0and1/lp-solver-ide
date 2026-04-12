export interface ArchitectureFocusArea {
  id: 'shell' | 'editor' | 'state' | 'pipeline' | 'desktop';
  title: string;
  description: string;
  points: string[];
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
    description: 'React + Vite 负责工作台装配，不改桌面壳层时也能持续补强编译与求解体验。',
    points: [
      '欢迎页、语法速查、编辑器和结果区保持同一套工作台骨架。',
      '右侧结果区在原结构内插入 LINGO 风格分析报告，不重排壳层。',
      '浏览器预览与桌面宿主共享同一套前端流程。',
    ],
  },
  {
    id: 'editor',
    title: '编辑器层',
    description: 'Monaco 承担源码编辑，同文件智能能力围绕当前 LINGO-LP 子集展开。',
    points: [
      '词法 / 语法 / 语义诊断直接联动 Problems 面板。',
      'hover / definition / references / completion 共享轻量符号分析链。',
      '2D product-set 符号和迭代器走同一条编辑器智能路径。',
    ],
  },
  {
    id: 'state',
    title: '状态管理',
    description: 'Zustand 统一管理工作区、布局、运行结果和用户设置。',
    points: [
      'workspaceStore 管文档内容、中心标签和文件名。',
      'layoutStore 管右侧结果区和底部工作台。',
      'runStore 汇总诊断、结果、日志和迭代历史。',
    ],
  },
  {
    id: 'pipeline',
    title: '求解链路',
    description: '运行入口先编译 LINGO-LP，再 lower 到 InternalLPModel，继续走内置两阶段单纯形。',
    points: [
      'compileCurrentLingoSource 负责词法 / 语法 / 语义诊断与 2D product-set lower。',
      '2D product-set 运输/指派建模。',
      '内置两阶段单纯形保留教学型 tableau history 与步骤回放。',
      '最优 / 不可行 / 无界统一输出 LINGO 风格结果分析报告。',
    ],
  },
  {
    id: 'desktop',
    title: 'Tauri / Rust 宿主',
    description: 'Rust 侧当前负责桌面宿主和原生插件注册，不负责核心求解。',
    points: [
      'Tauri 提供文件、对话框、store 等宿主能力。',
      'fileManager 会在浏览器模式与桌面模式之间切换能力。',
      '因此本地预览和桌面打包能保持一致的界面流程。',
    ],
  },
];

export const architecturePanelCards: ArchitecturePanelCard[] = [
  {
    id: 'welcome',
    title: '欢迎页',
    description: '启动入口。',
    responsibility: '提供新建、打开、示例注入、最近文件、主题切换和文档入口。',
  },
  {
    id: 'architecture',
    title: '技术架构页',
    description: '项目结构总览。',
    responsibility: '展示壳层、编辑器、状态管理、求解链路和桌面宿主的关系。',
  },
  {
    id: 'syntax',
    title: '语法速查',
    description: '当前支持语法。',
    responsibility: '给出当前可用语法、2D transportation / assignment product-set 模板和边界说明。',
  },
  {
    id: 'editor',
    title: '编辑器',
    description: '模型编辑中心。',
    responsibility: '负责源码编辑、实时诊断、打开文件和触发求解。',
  },
  {
    id: 'result',
    title: '结果面板',
    description: '右侧结果摘要。',
    responsibility: '展示目标值、变量解、LINGO 风格分析报告与文本导出。',
  },
  {
    id: 'problems',
    title: '问题面板',
    description: '底部问题定位。',
    responsibility: '汇总词法、语法、语义和运行期问题，并支持点击回到对应位置。',
  },
  {
    id: 'output',
    title: '输出面板',
    description: '底部运行日志。',
    responsibility: '按时间顺序记录编译与求解过程。',
  },
  {
    id: 'tableau',
    title: '单纯形工作台',
    description: '底部迭代视图。',
    responsibility: '联动迭代历史、步骤说明和教学型单纯形过程回放。',
  },
];
