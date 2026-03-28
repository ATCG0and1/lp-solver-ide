import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import type { ReactNode } from 'react';
import { APP_THEMES, isAppThemeId } from './themeCatalog';
import { sampleDocuments } from '../features/files/sampleDocuments';
import { useLayoutStore } from '../stores/layoutStore';
import { useSettingsStore } from '../stores/settingsStore';
import { useIdeCommands } from './useIdeCommands';

function Menu({ label, children }: { label: string; children: ReactNode }) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button className="px-3 py-1 text-sm text-neutral-400 hover:bg-white/5 hover:text-neutral-200 transition-colors duration-200 rounded-sm outline-none cursor-default" type="button">
          {label}
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="start" className="bg-[#1C1C1C] border border-[#2C2C2C] rounded-md shadow-lg py-1 min-w-[200px] z-50 text-sm" sideOffset={2}>
          {children}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

export function MenuBar() {
  const {
    createNewModel,
    openModel,
    saveModel,
    loadSample,
    runModel,
    exportReport,
    insertCompleteExample,
    showWelcomePage,
    showSyntaxReference,
    showEditorView,
  } = useIdeCommands();
  const displayMode = useSettingsStore((state) => state.displayMode);
  const themeId = useSettingsStore((state) => state.themeId);
  const setDisplayMode = useSettingsStore((state) => state.setDisplayMode);
  const setThemeId = useSettingsStore((state) => state.setThemeId);
  const isResultPaneVisible = useLayoutStore((state) => state.isResultPaneVisible);
  const isBottomPaneVisible = useLayoutStore((state) => state.isBottomPaneVisible);
  const toggleResultPane = useLayoutStore((state) => state.toggleResultPane);
  const toggleBottomPane = useLayoutStore((state) => state.toggleBottomPanel);
  const showBottomPanel = useLayoutStore((state) => state.showBottomPanel);

  return (
    <header className="flex items-center justify-between px-2 h-10 bg-[#141414] border-b border-[#2C2C2C] select-none">
      <div className="flex items-center gap-1">
        <Menu label="文件(F)">
          <DropdownMenu.Item className="px-3 py-1.5 text-neutral-400 outline-none hover:bg-white/5 hover:text-neutral-200 transition-colors duration-200 cursor-pointer" onSelect={() => createNewModel()}>
            新建模型
          </DropdownMenu.Item>
          <DropdownMenu.Item className="px-3 py-1.5 text-neutral-400 outline-none hover:bg-white/5 hover:text-neutral-200 transition-colors duration-200 cursor-pointer" onSelect={() => void openModel()}>
            打开模型...
          </DropdownMenu.Item>
          <DropdownMenu.Item className="px-3 py-1.5 text-neutral-400 outline-none hover:bg-white/5 hover:text-neutral-200 transition-colors duration-200 cursor-pointer" onSelect={() => void saveModel(false)}>
            保存
          </DropdownMenu.Item>
          <DropdownMenu.Item className="px-3 py-1.5 text-neutral-400 outline-none hover:bg-white/5 hover:text-neutral-200 transition-colors duration-200 cursor-pointer" onSelect={() => void saveModel(true)}>
            另存为...
          </DropdownMenu.Item>
          <DropdownMenu.Separator className="h-[1px] bg-[#2C2C2C] my-1" />
          <DropdownMenu.Label className="px-3 py-1 text-xs text-neutral-500 font-medium">内置样例</DropdownMenu.Label>
          {sampleDocuments.map((sample) => (
            <DropdownMenu.Item
              className="px-3 py-1.5 text-neutral-400 outline-none hover:bg-white/5 hover:text-neutral-200 transition-colors duration-200 cursor-pointer"
              key={sample.id}
              onSelect={() => loadSample(sample.id)}
            >
              打开样例 · {sample.title}
            </DropdownMenu.Item>
          ))}
        </Menu>

        <Menu label="编辑(E)">
          <DropdownMenu.Item className="px-3 py-1.5 text-neutral-400 outline-none hover:bg-white/5 hover:text-neutral-200 transition-colors duration-200 cursor-pointer" onSelect={() => createNewModel()}>
            插入基础模板
          </DropdownMenu.Item>
          <DropdownMenu.Item className="px-3 py-1.5 text-neutral-400 outline-none hover:bg-white/5 hover:text-neutral-200 transition-colors duration-200 cursor-pointer" onSelect={() => insertCompleteExample()}>
            插入完整示例
          </DropdownMenu.Item>
        </Menu>

        <Menu label="查看(V)">
          <DropdownMenu.Item className="px-3 py-1.5 text-neutral-400 outline-none hover:bg-white/5 hover:text-neutral-200 transition-colors duration-200 cursor-pointer" onSelect={() => showEditorView()}>
            打开当前模型标签
          </DropdownMenu.Item>
          <DropdownMenu.Item className="px-3 py-1.5 text-neutral-400 outline-none hover:bg-white/5 hover:text-neutral-200 transition-colors duration-200 cursor-pointer" onSelect={() => toggleResultPane()}>
            {isResultPaneVisible ? '隐藏结果面板' : '显示结果面板'}
          </DropdownMenu.Item>
          <DropdownMenu.Item className="px-3 py-1.5 text-neutral-400 outline-none hover:bg-white/5 hover:text-neutral-200 transition-colors duration-200 cursor-pointer" onSelect={() => toggleBottomPane()}>
            {isBottomPaneVisible ? '隐藏底部面板' : '显示底部面板'}
          </DropdownMenu.Item>
          <DropdownMenu.Separator className="h-[1px] bg-[#2C2C2C] my-1" />
          <DropdownMenu.Item className="px-3 py-1.5 text-neutral-400 outline-none hover:bg-white/5 hover:text-neutral-200 transition-colors duration-200 cursor-pointer" onSelect={() => showBottomPanel('problems')}>
            打开问题面板
          </DropdownMenu.Item>
          <DropdownMenu.Item className="px-3 py-1.5 text-neutral-400 outline-none hover:bg-white/5 hover:text-neutral-200 transition-colors duration-200 cursor-pointer" onSelect={() => showBottomPanel('output')}>
            打开输出面板
          </DropdownMenu.Item>
          <DropdownMenu.Item className="px-3 py-1.5 text-neutral-400 outline-none hover:bg-white/5 hover:text-neutral-200 transition-colors duration-200 cursor-pointer" onSelect={() => showBottomPanel('tableau')}>
            打开单纯形表
          </DropdownMenu.Item>
          <DropdownMenu.Separator className="h-[1px] bg-[#2C2C2C] my-1" />
          <DropdownMenu.Item
            className="px-3 py-1.5 text-neutral-400 outline-none hover:bg-white/5 hover:text-neutral-200 transition-colors duration-200 cursor-pointer"
            onSelect={() => setDisplayMode(displayMode === 'fraction' ? 'decimal' : 'fraction')}
          >
            切换为{displayMode === 'fraction' ? '小数' : '分数'}显示
          </DropdownMenu.Item>
          <DropdownMenu.Separator className="h-[1px] bg-[#2C2C2C] my-1" />
          <DropdownMenu.Label className="px-3 py-1 text-xs text-neutral-500 font-medium">主题</DropdownMenu.Label>
          <DropdownMenu.RadioGroup
            onValueChange={(value) => {
              if (isAppThemeId(value)) {
                setThemeId(value);
              }
            }}
            value={themeId}
          >
            {APP_THEMES.map((theme) => (
              <DropdownMenu.RadioItem className="px-3 py-1.5 flex items-center justify-between text-neutral-400 outline-none hover:bg-white/5 hover:text-neutral-200 transition-colors duration-200 cursor-pointer" key={theme.id} value={theme.id}>
                <span>{theme.label}</span>
                {themeId === theme.id && <span className="w-2 h-2 rounded-full bg-indigo-500 ml-2"></span>}
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>
        </Menu>

        <Menu label="求解(R)">
          <DropdownMenu.Item className="px-3 py-1.5 text-neutral-400 outline-none hover:bg-white/5 hover:text-neutral-200 transition-colors duration-200 cursor-pointer" onSelect={() => void runModel()}>
            运行当前模型
          </DropdownMenu.Item>
          <DropdownMenu.Item className="px-3 py-1.5 text-neutral-400 outline-none hover:bg-white/5 hover:text-neutral-200 transition-colors duration-200 cursor-pointer" onSelect={() => showBottomPanel('tableau')}>
            查看单纯形表
          </DropdownMenu.Item>
          <DropdownMenu.Item className="px-3 py-1.5 text-neutral-400 outline-none hover:bg-white/5 hover:text-neutral-200 transition-colors duration-200 cursor-pointer" onSelect={() => void exportReport()}>
            导出文本报告
          </DropdownMenu.Item>
        </Menu>

        <Menu label="帮助(H)">
          <DropdownMenu.Item className="px-3 py-1.5 text-neutral-400 outline-none hover:bg-white/5 hover:text-neutral-200 transition-colors duration-200 cursor-pointer" onSelect={() => showWelcomePage()}>
            欢迎页
          </DropdownMenu.Item>
          <DropdownMenu.Item className="px-3 py-1.5 text-neutral-400 outline-none hover:bg-white/5 hover:text-neutral-200 transition-colors duration-200 cursor-pointer" onSelect={() => showSyntaxReference()}>
            语法速查
          </DropdownMenu.Item>
          <DropdownMenu.Item className="px-3 py-1.5 text-neutral-400 outline-none hover:bg-white/5 hover:text-neutral-200 transition-colors duration-200 cursor-pointer" onSelect={() => setDisplayMode('fraction')}>
            切到分数显示
          </DropdownMenu.Item>
        </Menu>
      </div>
      <div className="text-xs text-neutral-500 font-medium px-4">线性规划求解器</div>
    </header>
  );
}
