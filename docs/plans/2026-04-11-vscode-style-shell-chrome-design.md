# VS Code-Style Shell Chrome Design (Final)

**Goal:** 在不改求解核心、欢迎页内容与现有主题体系的前提下，新增一套更像 VS Code 的全局壳层：顶部右侧主题选择器、最左侧 Activity Bar、以及左侧 Primary Sidebar。

**Non-goals:**

- 不改求解器/解析器/诊断链/文件 IO
- 不改欢迎页、语法页、架构页的主体文案与结构
- 不改现有主题 id、存储键与颜色体系
- 不引入多窗口或侧栏拖拽配置

**Final Decisions:**

- Activity Bar、Primary Sidebar、Theme Selector 在所有中心视图下可见（欢迎/语法/架构/编辑器）。
- Activity Bar 仅驱动壳层切换，不承载业务功能。
- Primary Sidebar 固定包含 `EXPLORER` 与 `STRUCTURE` 两个可折叠区块。
- 主题选择器放置在编辑器标签栏右侧，保留 Run，移除 FolderOpen 图标。

---

## 全局壳层布局

### 顶层框架

- 顶部：`MenuBar`（34px）保持不变。
- 中部：`workbench-row` 三列布局。
- 底部：`StatusBar`（24px）保持不变。

### workbench-row 三列

1. **Activity Bar**：固定 48px 宽，紧贴窗口最左侧。
2. **Primary Sidebar**：固定 260px 宽，背景与编辑区一致，只用 1px 低对比度竖线分隔。
3. **Main Workbench**：保持现有 `workspace-shell` 结构，继续承载欢迎页/语法页/架构页/编辑器。

> 这三列只改变壳层，不改变中心内容结构与逻辑。

---

## 顶部右侧主题选择器（Top Right Controls）

**位置**：放在编辑器标签栏右侧，与 Run 按钮同一行。将 FolderOpen 图标移除，主题选择器放在 Run 左侧。

**外观**：

- 文本与 `.editor-tab-title` 同字号/颜色
- 显示 `Palette: {ThemeLabel} ▾`
- hover 只出现轻微背景变化，不加突兀边框或阴影

**交互**：

- 使用 `APP_THEMES` 提供选项
- 通过 `setThemeId` 切换主题
- 保持和 `settingsStore.themeId` 同步

---

## Activity Bar

**图标与语义（仅三个）**：

- Explorer：`Folder`
- Structure：`ListTree`
- Search：`Search`

**行为**：

- 点击切换壳层模式，不影响中心视图内容
- 选中态显示左侧 2px 强调条
- hover 仅加轻微背景色

**排版**：

- 垂直排列，顶部对齐
- 按钮尺寸 48x48
- 图标 18px 左右，线框风格

---

## Primary Sidebar

**布局**：

- 宽度 260px
- 背景色使用 `--editor-bg`
- 与主编辑区之间用 `1px` 竖线分隔（`--panel-border`）
- 标题使用小型大写风格，与现有无衬线体系一致

**两个固定区块**：

### EXPLORER（文件树）

- 顶部显示当前文件
- 显示最近文件（来自 `useWorkspaceStore.recentFiles`）
- 显示内置样例列表（来自 `sampleDocuments`）
- 以轻量树形列表表现，不引入真实多文件工程

### STRUCTURE（模型结构大纲）

- 如果中心视图是 `editor`：
  - 从 `editorContent` 里用轻量正则提取 `MODEL / SETS / DATA / END` 等结构段落
  - 显示为简洁的结构列表
- 如果中心视图是 `welcome / architecture / syntax`：
  - 使用固定的页面大纲列表（来自 `welcomeContent`、`architectureContent`，以及语法页的静态标题列表）
  - 只作为导航提示，不引入新交互

**折叠行为**：

- 每个区块都有可折叠 header（`aria-expanded`）
- 默认展开，两块状态独立

---

## 状态与数据流

- `AppShell` 内部维护 `activityMode = 'explorer' | 'structure' | 'search'`（本地状态，不持久化）。
- `PrimarySidebar` 接收 `activityMode` 与 `centerView`。
- 主题切换继续使用 `settingsStore.themeId` → `ThemeProvider` → `themeEngine`。
- 不新增全局 store，不引入新路由。

---

## 样式约束

- 仅使用 CSS 变量，不在 TSX 中硬编码颜色
- 字体、间距继承现有系统，不引入新字体栈
- Theme Selector 视觉贴近标签页文本，不做胶囊或按钮化
- Activity Bar 与 Sidebar 不制造新层级阴影

---

## 验收标准

- 顶部右侧主题选择器在所有中心视图下可见
- Activity Bar 贴左边缘贯穿上下
- Primary Sidebar 与主编辑区间仅有 1px 低对比分隔线
- 欢迎/语法/架构/编辑器仍能正常切换
- FolderOpen 图标消失，Run 按钮仍可用
- UI 观感更接近桌面版 VS Code，且不侵入现有业务逻辑