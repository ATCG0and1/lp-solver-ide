# VS Code Style Welcome Page Design

## Background
当前应用首页（WelcomePage）带有浓厚的落地页（Hero Header）气息并且挂载了深色/浅色主题的全局切换钩子。在全面切入深色工作流环境并且定调专业级运筹学工具之后，需要向 VS Code 的标准“双栏操作与引导”界面靠拢，给用户（特别是大二初学者）专业但轻量的入口。

## Rationale
- 弃用旧自定义类 `.welcome-shell`，完全走 Tailwind 纯净网格流。
- 向左对齐业务核心：快速切入项目与习题。
- 向右提供“极客级”但接地气的解释入口。

## Design Specification

### 1. 结构与网格 (Layout Configuration)
采用全屏的 `bg-app-bg text-neutral-300` 底层色块，并在中间采用具有最大宽度（如 `max-w-5xl`）的等比左右双栏 `grid`。

### 2. 左侧组件：Start & Recent (操作区)
紧贴经典软件工程习惯。采用扁平化、无Border、低Hover背光的字串式按钮。
- **新建运筹学模型** (Create New Model)
- **载入题目案例...** (Open Saved Models)
- **最近作业列表** (Recents Placeholder - 比如 mix-problem.lpi)

### 3. 右侧组件：Walkthroughs (引导与教程)
采用 **极简文档链接流 (Option C)** 风格。
- **标题**: 帮助与文档 (Walkthroughs)
- **条目1**: IDE 核心功能集锦（告知学生如何使用左侧代码区、右侧结果区与底部单纯形表）
- **条目2**: LINGO 语法速查册（面向新手的 @SUM, @FOR 等关键字规则指南）
- **条目3**: 集合与外部数据（简单告知如何通过 DATA 块挂载现实数据）

## State & Side Effects
移除原文件内关于 `useSettingsStore` 和主题变更逻辑（因已被全局剥离统管），从而净化 `WelcomePage.tsx` 的副作用。

---

## 附加设计：单纯形表 (TableauView) 体验重构

### Rationale
当前底部的 `TableauView.tsx` 存在两大痛点需要修复以贴合专业学生的需求：
1. **时序落后**：每一步表格展示的都是执行选主元操作**之后**的形态，此时该单元格已经变成 `1`。合理的预期是展示**前瞻态**（即将被旋转的那个原始系数）。
2. **表头漂移与样式刺眼**：当前的 `$C_j$` 直接使用巨型 `colspan=3` 盖住基变量属性区，导致视觉失调。且目前的粗网格线容易产生视觉疲劳。

### Design Specification

1. **时序逻辑修定 (Pre-Calculated Pivot Detection)**
   - 在查看 `snapshot[N]` 时，通过读取 `snapshot[N+1]` 的 `pivotRow` 和 `enteringVar`（入基变量的列）来在当前 $N$ 步的表格中标定即将被旋转的交叉点（主元）。

2. **教材级表头解耦**
   - 彻底梳理原书标准的表头结构，摒弃错误的 colspan。
   - `Row 1`: 留空左侧基变量和常数项（用粗分界线隔开），把目标函数系数 $c$ 一个个顶在对应的系统变量 $x$ 上方。
   - `Row 2`: 依次为 $C_B$、$X_B$、$b$、各个 $x_j$ 变量、$\theta$（检验数比值列）。 

3. **Notion风格结构化账表视觉**
   - 保留全网格布局，但应用 `border-panel-border` 进行极弱化的线框描边。
   - **十字瞄准特效**：将选中的主元渲染为明显的主色调（如 `bg-accent/20 ring-1`），并将它的整行和整列打上 5% 的微环境光（十字拖尾），给予学生最直观的换基几何感。

---

## 附加设计 2：代码编辑器与标签页 (EditorPane) 现代化

### Rationale
目前的 `.editor-tab` 展现出典型的老旧盒子边框，死气沉沉且挤占视线，没能和新版暗黑风格融为一体。我们需要给它装上“呼吸感”。

### Design Specification
- 全面采用 **Linear / Zed 悬浮“药丸”(Pill) 风格**。
- **标签栏重组**:
  - 干掉底部的横贯线。
  - 活动标签：采用短小精悍的药丸形包裹 (`px-3 py-1.5 rounded-md bg-accent/15 text-accent font-medium`)。
  - 非活动标签：去除背景色，淡化文字 (`text-neutral-500 hover:text-neutral-300 hover:bg-hover-bg`)。
  - 关闭按钮：悬浮于特定 Tab 时方显现，极简过渡。
- **编辑容器装甲**:
  - 为整个代码输入区域的外部容器套上一个细微的发光源或内阴影 (`ring-1 ring-panel-border/40 rounded-xl`)，实现真正悬空编辑的错觉。

---

## 附加设计 3：结果与数据展示区 (ResultPane) SaaS 化重组

### Rationale
原有的结果面板采用高饱和大色块和传统加粗表格，既抢占代码区视觉，又显得陈腐。将其拔高至 Linear 级的 Dashboard 审美，不改变业务底层仅重做呈现。

### Design Specification
- 全面过渡为 **极简仪表盘风 (Data Dashboard)**，去除一切冗余修饰。
- **发光微点指示器 (Glowing Dot Status)**: 
  - 干掉笨重的颜色块背景。
  - 将“最优/求解中/不可行”变成纯粹的 `text-sm font-medium` 加上一颗纯色的小圆核（例如 `w-2 h-2 rounded-full bg-green-500`并附带同色系微弱的 boxShadow 光晕 ）。
- **极简数据卡 (Metric Cards)**: 
  - `bg-transparent` 打底，外圈仅保留最克制的 `ring-1 ring-panel-border/30` 轮廓线或干脆彻底无边框。
  - 放大数据值（`text-3xl font-light text-neutral-100`），将“变量数：21”变成“21”为主，“变量数”变为微缩标头。
- **去网格化数据长表**: 
  - 所有变量表、约束状态表，斩首所有垂直边框。
  - 表头引入顶级排版法则：`uppercase tracking-widest text-[10px] text-neutral-500 font-bold`。
  - 选中/悬浮行提供极淡的整行背光。
