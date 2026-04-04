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
        <button className="menu-trigger" type="button">
          {label}
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="start" className="menu-content" sideOffset={2}>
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
    showArchitectureOverview,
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
    <header className="menu-bar">
      <div className="menu-list">
        <Menu label="文件(F)">
          <DropdownMenu.Item className="menu-item" onSelect={() => createNewModel()}>
            新建模型
          </DropdownMenu.Item>
          <DropdownMenu.Item className="menu-item" onSelect={() => void openModel()}>
            打开模型...
          </DropdownMenu.Item>
          <DropdownMenu.Item className="menu-item" onSelect={() => void saveModel(false)}>
            保存
          </DropdownMenu.Item>
          <DropdownMenu.Item className="menu-item" onSelect={() => void saveModel(true)}>
            另存为...
          </DropdownMenu.Item>
          <DropdownMenu.Separator className="menu-separator" />
          <DropdownMenu.Label className="menu-label">内置样例</DropdownMenu.Label>
          {sampleDocuments.map((sample) => (
            <DropdownMenu.Item
              className="menu-item"
              key={sample.id}
              onSelect={() => loadSample(sample.id)}
            >
              打开样例 · {sample.title}
            </DropdownMenu.Item>
          ))}
        </Menu>

        <Menu label="编辑(E)">
          <DropdownMenu.Item className="menu-item" onSelect={() => createNewModel()}>
            插入基础模板
          </DropdownMenu.Item>
          <DropdownMenu.Item className="menu-item" onSelect={() => insertCompleteExample()}>
            插入完整示例
          </DropdownMenu.Item>
        </Menu>

        <Menu label="查看(V)">
          <DropdownMenu.Item className="menu-item" onSelect={() => showEditorView()}>
            打开当前模型标签
          </DropdownMenu.Item>
          <DropdownMenu.Item className="menu-item" onSelect={() => toggleResultPane()}>
            {isResultPaneVisible ? '隐藏结果面板' : '显示结果面板'}
          </DropdownMenu.Item>
          <DropdownMenu.Item className="menu-item" onSelect={() => toggleBottomPane()}>
            {isBottomPaneVisible ? '隐藏底部面板' : '显示底部面板'}
          </DropdownMenu.Item>
          <DropdownMenu.Separator className="menu-separator" />
          <DropdownMenu.Item className="menu-item" onSelect={() => showBottomPanel('problems')}>
            打开问题面板
          </DropdownMenu.Item>
          <DropdownMenu.Item className="menu-item" onSelect={() => showBottomPanel('output')}>
            打开输出面板
          </DropdownMenu.Item>
          <DropdownMenu.Item className="menu-item" onSelect={() => showBottomPanel('tableau')}>
            打开单纯形表
          </DropdownMenu.Item>
          <DropdownMenu.Separator className="menu-separator" />
          <DropdownMenu.Item
            className="menu-item"
            onSelect={() => setDisplayMode(displayMode === 'fraction' ? 'decimal' : 'fraction')}
          >
            切换为{displayMode === 'fraction' ? '小数' : '分数'}显示
          </DropdownMenu.Item>
          <DropdownMenu.Separator className="menu-separator" />
          <DropdownMenu.Label className="menu-label">主题</DropdownMenu.Label>
          <DropdownMenu.RadioGroup
            onValueChange={(value) => {
              if (isAppThemeId(value)) {
                setThemeId(value);
              }
            }}
            value={themeId}
          >
            {APP_THEMES.map((theme) => (
              <DropdownMenu.RadioItem
                className="menu-item menu-radio-item"
                key={theme.id}
                value={theme.id}
              >
                {theme.label}
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>
        </Menu>

        <Menu label="求解(R)">
          <DropdownMenu.Item className="menu-item" onSelect={() => void runModel()}>
            运行当前模型
          </DropdownMenu.Item>
          <DropdownMenu.Item className="menu-item" onSelect={() => showBottomPanel('tableau')}>
            查看单纯形表
          </DropdownMenu.Item>
          <DropdownMenu.Item className="menu-item" onSelect={() => void exportReport()}>
            导出文本报告
          </DropdownMenu.Item>
        </Menu>

        <Menu label="帮助(H)">
          <DropdownMenu.Item className="menu-item" onSelect={() => showWelcomePage()}>
            欢迎页
          </DropdownMenu.Item>
          <DropdownMenu.Item className="menu-item" onSelect={() => showArchitectureOverview()}>
            技术栈与架构
          </DropdownMenu.Item>
          <DropdownMenu.Item className="menu-item" onSelect={() => showSyntaxReference()}>
            语法参考
          </DropdownMenu.Item>
          <DropdownMenu.Item className="menu-item" onSelect={() => setDisplayMode('fraction')}>
            切到分数显示
          </DropdownMenu.Item>
        </Menu>
      </div>
      <div className="menu-window-title">线性规划工作台</div>
    </header>
  );
}
