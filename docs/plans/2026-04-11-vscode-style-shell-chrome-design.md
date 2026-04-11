# VS Code-Style Shell Chrome Design (Revised)

**Goal:** 把左侧改成真正的 VS Code 风格 Explorer：树形文件结构、可折叠侧边栏、可用的点击行为；移除 Structure 区域；主题切换按钮放在右上角并做成 VS Code 风格的胶囊下拉。

**Non-goals:**

- 不改求解器、解析器、诊断链、文件 IO
- 不改欢迎页、语法页、架构页的主体内容
- 不引入多窗口或复杂工程管理

**Final Decisions:**

- Activity Bar 只保留 **Explorer** 与 **Search**（移除 Structure）。
- Primary Sidebar 只展示 **Explorer**，不再展示 Structure。
- 侧边栏支持**折叠**：点击当前激活的 Activity Bar 图标时切换折叠状态。
- Explorer 必须是 VS Code 风格树形结构（文件夹/文件可折叠）。
- 主题切换按钮放在**右上角**（编辑器标签栏右侧区域），按钮样式与 VS Code 类似：左侧 palette 图标 + 主题名 + 下拉箭头，**不再显示 “Palette:” 前缀**。

---

## 布局与行为

### 左侧壳层

- **Activity Bar**：48px，图标按钮仅 Explorer 与 Search。
- **Primary Sidebar**：默认 260px；折叠时宽度为 0，不占布局。
- 折叠逻辑：
  - 点击当前激活图标 → 切换折叠
  - 点击未激活图标 → 切换模式并自动展开

### Explorer 文件树

- 使用树形结构展示：
  - **Workspace Root**（虚拟根）
  - **Recent**（最近打开，来自 recentFiles）
  - **Samples**（内置样例）
  - **Current File**（当前文件）
- 文件节点点击行为：
  - Recent：调用 `openModel(path)`
  - Samples：调用 `loadSample(sampleId)`
  - Current File：仅高亮，无额外动作
- 树节点支持折叠/展开。

### Search 模式

- Activity Bar 切到 Search 时，Primary Sidebar 显示轻量搜索面板（输入框 + 占位结果区）。
- 暂不实现真正搜索，只提供 UI 和交互反馈，避免“按钮无效”。

### 主题切换按钮

- 放在编辑器标签栏右上角，与 Run 同排，**位于 Run 右侧**。
- 显示主题名称，无 `Palette:` 前缀。
- 视觉：胶囊、微妙背景、线框图标、轻微 hover。
- 交互：使用现有 `APP_THEMES` 与 `setThemeId`。

---

## 验收标准

- Explorer 是树形结构，支持折叠，点击文件能触发打开/载入样例。
- 侧边栏可折叠（点击当前 Activity 图标）。
- Activity Bar 仅 Explorer 与 Search。
- Structure 完全移除。
- 主题切换按钮在右上角，样式与图示一致。
- “按钮无效”问题消失（按钮有可见交互结果）。