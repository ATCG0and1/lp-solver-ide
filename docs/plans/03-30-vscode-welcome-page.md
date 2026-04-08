# VS Code Style Welcome Page Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 彻底重构当前带有浓重“落地页(Hero)”感觉的伪欢迎页，严格复刻 Visual Studio Code 的专业双栏（左操作/右帮助）非对称排版。同时剥离里面残留的旧时代动态主题逻辑。

**Architecture:** 
- **Layout**: 采用 CSS Grid 或 Flex 划分经典的左 (60%) 右 (40%) 列双视图。
- **Styling**: 全面弃用 `.welcome-shell` 这类自定义 CSS。底层直接挂载 `bg-app-bg text-neutral-300`。
- **Clickables**: 运用极客无边框文字按钮风格，图标前置，辅以微弱透明度的 `:hover` 以及经典的蓝色链接着色。

**Tech Stack:** React 19, Tailwind v4, Lucide React

---

### Task 1: 抹除旧逻辑与容器清理 

**Files:**
- Modify: `src/features/welcome/WelcomePage.tsx`

**Step 1: 删除旧态钩子**
删除此文件对 `useSettingsStore` 的调用，彻底拿掉 `themeId` 和 `setThemeId`（因为我们在基础版已经确立了暗黑纪元主题锁死策略）。

**Step 2: 重构主框架**
移除 `<div className="welcome-shell">`。替换为全 Tailwind 强控容器：
```tsx
<div className="flex flex-col h-full w-full bg-app-bg overflow-y-auto p-12 lg:p-20">
  <div className="max-w-5xl mx-auto w-full">
     {/* 内容区 */}
  </div>
</div>
```

**Step 3: Commit**
```bash
git add src/features/welcome/WelcomePage.tsx
git commit -m "refactor: dismantle legacy hero welcome shell and theme bindings"
```

---

### Task 2: 构建“ Visual Studio Code ”级双栏骨架与左半区域

**Files:**
- Modify: `src/features/welcome/WelcomePage.tsx`
- Modify: `src/features/welcome/welcomeContent.ts`

**Step 1: 创建头部横幅**
在主内容区顶部写入极简的超大号标题与副屏文本：
```tsx
<h1 className="text-4xl font-light text-neutral-100 tracking-tight mb-2">LP Solver IDE</h1>
<p className="text-sm text-neutral-500 mb-12">下一代线性规划与运筹学仿真套件</p>
```

**Step 2: 注入左右双列网格**
```tsx
<div className="grid grid-cols-1 md:grid-cols-2 gap-16">
  {/* 左侧 Start / Recent */}
  {/* 右侧 Walkthroughs */}
</div>
```

**Step 3: 完成 Start / Recent 模块**
在左列实现：
- 使用 `lucide-react`（如 `FilePlus`, `FolderOpen`）+ 对应的操作名。
- Hover 态必须极为温和：`hover:bg-hover-bg rounded text-accent cursor-pointer py-1.5 px-2 -ml-2 transition-colors`。

**Step 4: Commit**
```bash
git add src/features/welcome/WelcomePage.tsx src/features/welcome/welcomeContent.ts
git commit -m "feat(ui): implement left start column mirroring vs code aesthetics"
```

---

### Task 3: 补全右半区域学习路径面板 (Walkthrough Column)

**Files:**
- Modify: `src/features/welcome/WelcomePage.tsx`

**Step 1: 右侧区块骨架**
在右侧网格中，复刻 VS Code 的 Walkthrough 入口感：
- 添加 "学习与入门" 小标题（`text-sm font-semibold text-neutral-200 mb-4`）。
- 构建数个高质感指导卡片（例如“了解单纯形法的全历程”、“从一份复杂混合整数规划开始”等），使用 `border border-panel-border bg-panel-bg/30 hover:bg-panel-bg p-4 rounded-lg` 作为卡片。

**Step 2: 响应式断点测试**
Run: `npm run dev` 
检查屏幕缩小时，网格是否自动回退成了单列，排版有无坍塌。

**Step 3: Commit**
```bash
git add src/features/welcome/WelcomePage.tsx
git commit -m "feat(ui): finish right hand walkthrough panel and responsivity"
```