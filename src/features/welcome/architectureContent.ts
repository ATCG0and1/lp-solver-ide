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
    description: 'React + Vite 负责界面装配，AppShell 组织菜单、中心区、结果区和底部工作台。',
    points: [
      '欢迎页、架构页、语法页与编辑器共用中心标签区。',
      'Tailwind CSS v4 和主题 token 统一视觉层。',
      '浏览器预览与桌面壳共用同一套前端界面。',
    ],
  },
  {
    id: 'editor',
    title: '编辑器层',
    description: 'Monaco 承担源码编辑，实时诊断把问题直接回写到界面。',
    points: [
      '编辑器主体按需加载，欢迎页阶段不会抢占启动成本。',
      '运行、打开和保存都围绕编辑器工作带展开。',
      '实时诊断会同步到 Problems 面板。',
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
    description: '运行入口先编译 LINGO-LP，再调用当前接入的内置单纯形求解器。',
    points: [
      'compileCurrentLingoSource 生成内部 LP 模型。',
      'solveLp 在前端 TypeScript 域层执行。',
      '当前运行链路没有接通 HiGHS。',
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
    responsibility: '给出可用语法、暂不支持项、模板和标准形式。',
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
    responsibility: '展示目标值、变量解和求解信息，并支持导出文本报告。',
  },
  {
    id: 'problems',
    title: '问题面板',
    description: '底部问题定位。',
    responsibility: '汇总词法、语法、语义和运行期问题，支持点击回到对应位置。',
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
    responsibility: '联动迭代历史、步骤说明和单纯形表。',
  },
];
