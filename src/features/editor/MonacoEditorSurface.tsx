import Editor, { type BeforeMount, type Monaco, type OnMount } from '@monaco-editor/react';
import { useEffect, useRef } from 'react';
import type { editor as MonacoEditor } from 'monaco-editor';
import { markStartupMetric } from '../../app/startupMetrics';
import { getMonacoThemeName, getThemeDefinition } from '../../app/themeCatalog';
import { useLayoutStore } from '../../stores/layoutStore';
import { getProblemKey, useRunStore } from '../../stores/runStore';
import { useSettingsStore } from '../../stores/settingsStore';
import { useWorkspaceStore } from '../../stores/workspaceStore';
import { findDefinitionAtPosition } from './lpDefinition';
import { LP_LANGUAGE_ID } from './lpLanguage';
import { configureMonaco, setupMonaco, syncMonacoTheme } from './monacoSetup';

configureMonaco();

export function MonacoEditorSurface() {
  const editorRef = useRef<MonacoEditor.IStandaloneCodeEditor | null>(null);
  const monacoRef = useRef<Monaco | null>(null);
  const initialContentRef = useRef(useWorkspaceStore.getState().editorContent);
  const documentRevision = useWorkspaceStore((state) => state.documentRevision);
  const setEditorContent = useWorkspaceStore((state) => state.setEditorContent);
  const themeId = useSettingsStore((state) => state.themeId);
  const themeDefinition = getThemeDefinition(themeId);
  const problems = useRunStore((state) => state.problems);
  const problemsRef = useRef(problems);
  const problemNavigationRequest = useRunStore((state) => state.problemNavigationRequest);
  const setSelectedProblemKey = useRunStore((state) => state.setSelectedProblemKey);
  const setBottomPanelTab = useLayoutStore((state) => state.setBottomPanelTab);

  const handleBeforeMount: BeforeMount = (monaco) => {
    monacoRef.current = monaco;
    setupMonaco(monaco);
    syncMonacoTheme(monaco, themeDefinition);
  };

  const handleMount: OnMount = (editor) => {
    editorRef.current = editor;
    const monaco = monacoRef.current;
    markStartupMetric('editor-ready');

    const runGotoDefinition = (instance: MonacoEditor.ICodeEditor) => {
      const model = instance.getModel();
      const position = instance.getPosition();
      if (!model || !position) {
        return null;
      }

      const definition = findDefinitionAtPosition(
        model.getValue(),
        position.lineNumber,
        position.column,
      );
      if (!definition) {
        return null;
      }

      instance.revealPositionInCenter({
        lineNumber: definition.line,
        column: definition.column,
      });
      instance.setPosition({
        lineNumber: definition.line,
        column: definition.column,
      });
      instance.focus();
      return definition;
    };

    if (monaco) {
      editor.addAction({
        id: 'lp.gotoDefinition',
        label: '转到定义',
        keybindings: [monaco.KeyCode.F12],
        contextMenuGroupId: 'navigation',
        contextMenuOrder: 1,
        run: (instance) => {
          runGotoDefinition(instance);
        },
      });
    }

    (
      window as typeof window & {
        __LP_EDITOR__?: MonacoEditor.IStandaloneCodeEditor;
        __LP_EDITOR_THEME__?: string;
        __LP_EDITOR_GOTO_DEFINITION__?: (
          lineNumber?: number,
          column?: number,
        ) => ReturnType<typeof runGotoDefinition>;
      }
    ).__LP_EDITOR__ = editor;
    (
      window as typeof window & {
        __LP_EDITOR__?: MonacoEditor.IStandaloneCodeEditor;
        __LP_EDITOR_THEME__?: string;
        __LP_EDITOR_GOTO_DEFINITION__?: (
          lineNumber?: number,
          column?: number,
        ) => ReturnType<typeof runGotoDefinition>;
      }
    ).__LP_EDITOR_THEME__ = getMonacoThemeName(themeId);
    (
      window as typeof window & {
        __LP_EDITOR__?: MonacoEditor.IStandaloneCodeEditor;
        __LP_EDITOR_GOTO_DEFINITION__?: (
          lineNumber?: number,
          column?: number,
        ) => ReturnType<typeof runGotoDefinition>;
      }
    ).__LP_EDITOR_GOTO_DEFINITION__ = (lineNumber, column) => {
      if (typeof lineNumber === 'number' && typeof column === 'number') {
        editor.setPosition({ lineNumber, column });
      }
      return runGotoDefinition(editor);
    };
  };

  useEffect(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    const model = editor?.getModel();

    if (!editor || !monaco || !model) {
      return;
    }

    monaco.editor.setModelMarkers(
      model,
      LP_LANGUAGE_ID,
      problems.map((marker) => ({
        startLineNumber: marker.line,
        endLineNumber: marker.endLine ?? marker.line,
        startColumn: marker.column ?? 1,
        endColumn: marker.endColumn ?? (marker.column ?? 1) + 1,
        message: marker.message,
        severity:
          marker.severity === 'warning'
            ? monaco.MarkerSeverity.Warning
            : monaco.MarkerSeverity.Error,
      })),
    );
  }, [problems]);

  useEffect(() => {
    problemsRef.current = problems;
  }, [problems]);

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) {
      return;
    }

    const disposable = editor.onDidChangeCursorPosition(({ position }) => {
      const problem = findProblemAtPosition(
        problemsRef.current,
        position.lineNumber,
        position.column,
      );
      if (!problem) {
        setSelectedProblemKey(null);
        return;
      }

      setSelectedProblemKey(getProblemKey(problem));
      setBottomPanelTab('problems');
    });

    return () => {
      disposable.dispose();
    };
  }, [setBottomPanelTab, setSelectedProblemKey]);

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor || !problemNavigationRequest) {
      return;
    }

    editor.revealPositionInCenter({
      lineNumber: problemNavigationRequest.line,
      column: problemNavigationRequest.column,
    });
    editor.setPosition({
      lineNumber: problemNavigationRequest.line,
      column: problemNavigationRequest.column,
    });
    editor.focus();
  }, [problemNavigationRequest]);

  useEffect(() => {
    const editor = editorRef.current;
    const model = editor?.getModel();
    if (!editor || !model) {
      return;
    }

    const nextContent = useWorkspaceStore.getState().editorContent;
    if (model.getValue() === nextContent) {
      return;
    }

    model.setValue(nextContent);
    editor.setScrollTop(0);
    editor.setScrollLeft(0);
  }, [documentRevision]);

  useEffect(() => {
    const editor = editorRef.current;
    const monaco = monacoRef.current;
    if (editor) {
      editor.updateOptions({
        fontFamily: themeDefinition.tokens.monoFont,
      });
    }

    if (monaco) {
      syncMonacoTheme(monaco, themeDefinition);
    }

    (
      window as typeof window & {
        __LP_EDITOR_THEME__?: string;
      }
    ).__LP_EDITOR_THEME__ = getMonacoThemeName(themeId);
  }, [themeDefinition, themeId]);

  useEffect(() => {
    return () => {
      const runtimeWindow = window as typeof window & {
        __LP_EDITOR__?: MonacoEditor.IStandaloneCodeEditor;
        __LP_EDITOR_THEME__?: string;
        __LP_EDITOR_GOTO_DEFINITION__?: (
          lineNumber?: number,
          column?: number,
        ) => { line: number; column: number } | null;
      };

      delete runtimeWindow.__LP_EDITOR__;
      delete runtimeWindow.__LP_EDITOR_THEME__;
      delete runtimeWindow.__LP_EDITOR_GOTO_DEFINITION__;
    };
  }, []);

  return (
    <Editor
      beforeMount={handleBeforeMount}
      defaultValue={initialContentRef.current}
      defaultLanguage={LP_LANGUAGE_ID}
      onMount={handleMount}
      onChange={(value) => setEditorContent(value ?? '')}
      options={{
        automaticLayout: true,
        fontFamily: themeDefinition.tokens.monoFont,
        fontLigatures: true,
        fontSize: 13,
        lineHeight: 20,
        lineNumbersMinChars: 2,
        glyphMargin: false,
        minimap: { enabled: false },
        overviewRulerBorder: false,
        overviewRulerLanes: 0,
        renderLineHighlight: 'none',
        renderLineHighlightOnlyWhenFocus: true,
        roundedSelection: false,
        cursorBlinking: 'solid',
        cursorSmoothCaretAnimation: 'off',
        cursorStyle: 'line',
        cursorWidth: 2,
        smoothScrolling: false,
        scrollBeyondLastLine: false,
        stickyScroll: { enabled: false },
        lineDecorationsWidth: 12,
        padding: { top: 10, bottom: 10 },
        scrollbar: {
          vertical: 'visible',
          horizontal: 'visible',
          useShadows: false,
          verticalScrollbarSize: 10,
          horizontalScrollbarSize: 10,
          alwaysConsumeMouseWheel: true,
        },
        wordWrap: 'off',
      }}
      theme={getMonacoThemeName(themeId)}
      wrapperProps={{ 'aria-label': '线性规划模型编辑器' }}
    />
  );
}

function findProblemAtPosition(
  problems: Array<{
    line: number;
    column?: number;
    endLine?: number;
    endColumn?: number;
    message: string;
  }>,
  lineNumber: number,
  column: number,
) {
  return (
    problems.find((problem) => {
      const startLine = problem.line;
      const endLine = problem.endLine ?? problem.line;

      if (lineNumber < startLine || lineNumber > endLine) {
        return false;
      }

      const startColumn = problem.column ?? 1;
      const endColumn = problem.endColumn ?? startColumn + 1;

      if (startLine === endLine) {
        return column >= startColumn && column <= endColumn;
      }

      if (lineNumber === startLine) {
        return column >= startColumn;
      }

      if (lineNumber === endLine) {
        return column <= endColumn;
      }

      return true;
    }) ??
    problems.find((problem) => problem.line === lineNumber) ??
    null
  );
}
