# 终极 UI/UX 重组计划 (Linear / Zed 级美学架构)

这份计划摒弃所有泛泛而谈的描述，针对每个目标组件，提供精确到 `className`、动画曲线(Stiffness/Damping)、色值 Token 和重构意图的完整执行路线。这份指南将严格作为下一步纯前端执行的军规。

## 🎯 核心原则
1. **彻底消除僵硬的 CSS `.active` 和阴影**，全面接管为 `framer-motion` 的物理弹簧 (`type: 'spring'`) 和 `layoutId` 动态共享层引擎。
2. **剔除多余的色块包裹**，使用 `backdrop-blur` 和极其微弱的 `ring-white/10` 勾勒边界，回归全玻璃态与深色沉浸感。
3. **状态指示完全原子化**，采用带光晕效果的发光小圆点（呼吸灯）代替刺眼的带色大背景。

---

## 🛠️ 任务 1: 顶配编辑器标签页 (EditorPane) 与 纯净悬浮舱
**目标功能**：把原有带底边的传统大块标签栏，化作在半透明栏中滑动的“药丸 (Pill)”式悬浮标签，辅以 Framer 物理滑动光斑。
**目标文件**: `src/features/editor/EditorPane.tsx`, `src/styles/base.css`

**具体的代码规范与参数**：
1. **清理历史包袱 (base.css)**：
   - 全局搜索 `.editor-tab`, `.editor-tab-strip` 等 CSS 块，全部删除或弃用，转为 Tailwind 内联控制。
2. **重画 Tabs 容器骨架**：
   - 移除父级 `border-bottom`，替换为：`<div className="flex flex-row items-center gap-2 px-3 py-2 bg-transparent overflow-x-auto no-scrollbar">`。
3. **标签组件 `<TabPill />` 设计与动画注入**：
   - 将原先的 div 修改为 `<motion.button type="button" onClick={...} className="relative group px-3 py-1.5 text-sm font-medium transition-colors flex items-center gap-2 ...">`。
   - **非活跃状态**：只渲染文字本身，赋予 `text-neutral-500 hover:text-neutral-300`。
   - **活跃状态 (Magic Glide)**：
     文字高亮为 `text-accent`。不再使用静态背景色。
     **引入绝对定位背景**：
     ```tsx
     {isActive && (
       <motion.div
         layoutId="active-editor-tab"
         className="absolute inset-0 bg-accent/15 rounded-md -z-10 shadow-sm"
         initial={false}
         transition={{ type: "spring", stiffness: 500, damping: 35 }}
       />
     )}
     ```
4. **悬浮关闭按钮与防误触缩放**：
   - 在标签文本右侧渲染 `<X size={14} className="..." />`。
   - 赋予类：`opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:text-red-400`。

---

## 🛠️ 任务 2: Linear 风格右侧数据大屏 (Result Pane)
**目标功能**：废除所有强行的“带色卡片底板”，通过极其克制的极细线、小字号全大写英文字母和数字优先规则，打造类似 Linear、Datadog 的顶尖数据大屏质感。
**目标文件**: `src/features/results/ResultSummary.tsx`, `src/features/results/VariableTable.tsx`
**底层文件**: `src/styles/base.css` (清理旧表格 table/td 样式)

**具体的代码规范与参数**：
1. **状态徽章 (Status Badge 呼吸灯) (ResultSummary.tsx)**：
   - 抛除原始 `.status-pill` 的块状包裹和深色底图。
   - 写为纯净指示灯：
     ```tsx
     // 若 result.status === 'OPTIMAL'
     <div className="flex items-center gap-2.5 px-1 py-0.5">
       <span className="w-2.5 h-2.5 rounded-full bg-green-500 shadow-[0_0_12px_rgba(34,197,94,0.7)] animate-pulse" />
       <span className="text-[13px] font-semibold tracking-widest text-green-400 uppercase">Optimal</span>
     </div>
     // 对应其他状态使用黄/红小珠
     ```
2. **极简 Metrics 数字卡片**：
   - 外层无边框，去掉 `.summary-card` 的背景：`<div className="flex flex-col mb-6 gap-1.5 px-2">`。
   - 标题元素 (Label)：`<h3 className="uppercase tracking-[0.15em] text-[10px] text-neutral-500 font-bold mb-1">Total Objective</h3>`
   - 数值元素 (Value)：`<div className="text-4xl font-mono tabular-nums text-neutral-100 tracking-tighter"> ... </div>`，使其成为视觉焦点。
3. **长列表格脱胎换骨 (Variable & Constraint Tables)**：
   - **表头 (thead)**：无侧边垂直打断，仅保留底部单横线 `<tr className="border-b border-white/[0.08]"><th className="text-[10px] font-bold text-neutral-500 uppercase tracking-widest pb-3 px-2 text-left">...</th></tr>`。
   - **数据行 (tbody tr)**：消除传统斑马纹，替换成轻薄 Hover 背景。`<tr className="border-b border-white/[0.04] last:border-0 hover:bg-white/[0.02] transition-colors group">`。
   - **数值对齐与反馈 (td)**：单元格类必须挂载 `tabular-nums text-right font-mono text-neutral-400 group-hover:text-accent transition-colors duration-300 py-3 px-2`。

---

## 🛠️ 任务 3: Notion 风纯享版单纯形表 (TableauView)
**目标功能**：极度强化的学术专业感。把所有厚重、死板的 CSS 粗线条全部切削至 0.05 级别的微透感，植入「十字准星(Crosshair)」光束互动与「计算图预判」聚焦机制。
**目标文件**: `src/features/history/TableauView.tsx`

**具体的代码规范与参数**：
1. **状态接入**：增加 `const [hoveredRow, setHoveredRow] = useState<number | null>(null);` 同理增加 `hoveredCol`。
2. **双列表头学术级对齐法**（绝不再用滥造的 `colSpan` 覆盖）：
   - 第一行 (`tr` 1)：只渲染变量代价 `c_j` 区间。其外一律给空 `<td>`。数值上方加深 `border-b border-white/20` 进行矩阵区隔。
   - 第二行 (`tr` 2)：基变量标头 ($C_B, X_B, b$) 与所有 $x_j$ 列精准一一对齐，底部辅以 `border-b border-white/10`。
3. **单元格 (Cell) 悬浮十字光束渲染**：
   - 针对非表头的普通 `<td>` 数据单元，绑定 `onMouseEnter={() => { setHoveredRow(rowIndex); setHoveredCol(colIndex); }}`。
   - 行/列背景逻辑合并：
     ```tsx
     const isCrosshair = rowIndex === hoveredRow || colIndex === hoveredCol;
     const isExactHover = rowIndex === hoveredRow && colIndex === hoveredCol;
     <td className={clsx(
       "px-3 py-2 border-r border-white-[0.03] font-mono text-[13px] tabular-nums text-right transition-colors duration-150",
       isExactHover ? "bg-accent/20 text-accent font-bold cursor-crosshair" : isCrosshair ? "bg-accent/[0.04] text-neutral-300" : "bg-transparent text-neutral-500"
     )}>...</td>
     ```
4. **前瞻主元 (Predictive Pivot) 框选提示**：
   - 用历史快照探测即将发生的列：`const nextPivotCol = nextSnapshot?.enteringVar`。
   - 如果某个格子正好等于计算到的新一轮 Pivot 点，它将在未悬浮时便叠加静态 CSS 边框发光点：`ring-1 ring-accent shadow-[inset_0_0_12px_rgba(var(--accent-rgb),_0.3)] bg-accent/10 z-10 relative`。

---

## 🛠️ 任务 4: 极客流底部组件槽 (Scrollbars & Problems Panel)
**目标文件**: `src/styles/base.css`, `src/features/panels/ProblemsPanel.tsx`, `src/app/StatusBar.tsx`

**具体的代码规范与参数**：
1. **macOS 浮空滚动条** (填入 `base.css` 并且强制重写宿主覆盖)：
   ```css
   ::-webkit-scrollbar { width: 10px; height: 10px; }
   ::-webkit-scrollbar-track { background: transparent; }
   ::-webkit-scrollbar-thumb {
     background-color: var(--scrollbar-thumb, rgba(160, 160, 160, 0.25));
     border-radius: 9999px;
     border: 3px solid transparent; 
     background-clip: content-box;
     transition: background-color 0.2s ease;
   }
   ::-webkit-scrollbar-thumb:hover { background-color: var(--scrollbar-hover, rgba(160, 160, 160, 0.6)); }
   ```
2. **Problems Panel (底板诊断栏)**：
   - 移除原先背景填色的红黄大底。改用类似 VS Code 的无背景列表。
   - 单体报错信息结构：
     `<div className="flex items-start gap-4 py-1.5 px-3 hover:bg-white/[0.03] rounded-md transition-colors group cursor-pointer">`
   - 灯泡图标挂载：
     `error`：`<div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)] filter group-hover:brightness-125" />`
   - 信息文本：`<span className="font-mono text-[13px] text-neutral-300 group-hover:text-red-300 transition-colors leading-relaxed">`
3. **状态栏 (StatusBar) 去边化**: 
   - StatusBar 放弃传统的 1px 顶边。改用 `<footer className="flex items-center justify-between px-4 h-7 bg-panel-bg text-[11px] font-medium tracking-wider text-neutral-500 uppercase overflow-hidden ring-1 ring-white/[0.02]">`。

---

## 📌 总审查红线：必须自我多次反问并校验
一旦我（Agent）声称完成了上述其中任何一项：
- [ ] 检查 1：是否有偷懒没有挂载 `framer-motion` 的 `layoutId`？(一旦有任何 Tabs 切换必须有动画滑轨)。
- [ ] 检查 2：有没有乱加 `border` 导致生硬的边界感？(现代风必须用细丝透明度色如 `border-white/[0.05]`)。
- [ ] 检查 3：数值对齐是否使用了完美的 `tabular-nums font-mono text-right` 规避数字跳动变形？
- [ ] 检查 4：在移除旧 CSS 后（如清理 `status-pill` 原始逻辑包），是否执行了 `tsc --noEmit` 或 `npm run build` 保障类型环境完全存活不崩溃。