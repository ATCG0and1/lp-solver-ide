# 现代 UI 高级质感重构设计文档 (Tailwind CSS)

## 1. 目标 (Goal)
将当前基于基础 CSS 的平庸发烧友式界面，重构分级为类似 Linear、Vercel 等世界级 SaaS 前端的【专业高级质感】。引入具有强烈层次感、呼吸感和细微材质互动的极简暗夜美学。

## 2. 核心视觉基调 (The Vibe)
- **配色系统与层级 (Elevation & Materials)**:
  - 最底层的全局底板 `#0A0A0A`（深邃无光，最大程度减少视觉干扰）。
  - 各个独立的面板区 `#111111` 或 `#141414`，使用非常细腻的纯白透光边框 `rgba(255, 255, 255, 0.08)` 勾勒轮廓。
  - 活动状态或突出状态的按钮与标签，采用内阴影发光 (`shadow-inner` / `glow`) 或顶部 `cyan-500` 高亮极细线条。
- **排版系统 (Typography & Spacing)**:
  - 取消粗放的大字号和臃肿间距。
  - 使用更精巧的小字符 (`text-xs`, `text-sm`) 配合更宽的字母间距 (`tracking-widest`) 来作为 UI 的静态文字说明区域。数字相关一律采用等宽字体。
- **微交互与动效 (Micro-interactions)**:
  - `:hover` 赋予按钮或项目缓慢（`duration-200` 或 `300`）但低不透明度（`bg-white/5` 到 `bg-white/10`）的加亮反馈。
  - 面板切换提供即时视觉确认但不引发界面闪烁。

## 3. 技术栈 (Tech Stack)
由于本项目基础已由 Vite + React（19）+ TypeScript 搭建，引入且唯一使用 **Tailwind CSS 4**。因为 V4 更加轻量简单，能极大解决原子样式的注入。结合 `clsx` 支持组件级别的可复用样式组合，最终抛弃硬编码的 `base.css` 大多数颜色变量。

## 4. 各区域改造预期 (Component Transformations)
1. **AppShell 窗口与窗体**：替换为 `min-h-screen bg-[#0A0A0A] text-neutral-300 font-sans antialiased overflow-hidden`。
2. **MenuBar (顶部)**：极薄一层透明黑，下边缘线极细。图标微缩。
3. **Sidebar (左侧)**：深灰色，当前选中的菜单通过暗背景和发光点衬托。
4. **EditorPane (中央)**：保留 Monaco 原生，背景彻底全黑，标签页 (Tabs) 进行细化毛玻璃化或者极简平铺交互。
5. **StatusBar (底部)**：极窄底栏单元，字体重塑。
