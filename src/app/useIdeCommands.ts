import { useRecentFilesStore } from '../features/files/recentFilesStore';
import { loadSampleDocument } from '../features/files/sampleDocuments';
import { COMPLETE_EXAMPLE_TEMPLATE } from '../features/welcome/welcomeContent';
import { useLayoutStore } from '../stores/layoutStore';
import { useRunStore } from '../stores/runStore';
import { useSettingsStore } from '../stores/settingsStore';
import { DEFAULT_MODEL_TEMPLATE, useWorkspaceStore } from '../stores/workspaceStore';

export function useIdeCommands() {
  const createNewModel = () => {
    useWorkspaceStore.getState().replaceDocument({
      content: DEFAULT_MODEL_TEMPLATE,
      fileName: '未命名.lpi',
      filePath: null,
    });
    useLayoutStore.getState().showBottomPanel('problems');
  };

  const openModel = async (path?: string) => {
    try {
      const { openFile } = await import('../features/files/fileManager');
      const document = await openFile(path);
      if (!document) {
        return null;
      }

      useWorkspaceStore.getState().replaceDocument({
        content: document.content,
        fileName: document.name,
        filePath: document.path,
      });
      useLayoutStore.getState().showBottomPanel('problems');
      await useRecentFilesStore.getState().hydrateRecentFiles();
      return document;
    } catch (error) {
      console.error('打开模型失败。', error);
      return null;
    }
  };

  const saveModel = async (saveAs = false) => {
    try {
      const { saveFile, saveFileAs } = await import('../features/files/fileManager');
      const { editorContent, currentFilePath } = useWorkspaceStore.getState();
      const savedFile = saveAs
        ? await saveFileAs(editorContent, currentFilePath)
        : await saveFile(editorContent, currentFilePath);

      if (!savedFile) {
        return null;
      }

      useWorkspaceStore.getState().replaceDocument({
        content: editorContent,
        fileName: savedFile.name,
        filePath: savedFile.path,
      });
      await useRecentFilesStore.getState().hydrateRecentFiles();
      return savedFile;
    } catch (error) {
      console.error(saveAs ? '另存模型失败。' : '保存模型失败。', error);
      return null;
    }
  };

  const loadSample = (sampleId?: string) => {
    const sample = loadSampleDocument(sampleId);
    useWorkspaceStore.getState().replaceDocument({
      content: sample.content,
      fileName: sample.fileName,
      filePath: null,
    });
    useLayoutStore.getState().showBottomPanel('problems');
    return sample;
  };

  const runModel = async () => {
    const { editorContent, ensureCenterTab } = useWorkspaceStore.getState();
    const { showBottomPanel, showResultPane } = useLayoutStore.getState();
    const runStore = useRunStore.getState();
    const { runCurrentModel } = await import('../features/run/runCurrentModel');

    ensureCenterTab('editor');
    showBottomPanel('output');
    runStore.startRun();

    const nextResult = await runCurrentModel(editorContent);
    runStore.setResult(nextResult);

    if (nextResult.status === 'PARSE_ERROR') {
      showBottomPanel('problems');
    } else if (nextResult.status === 'SOLVER_ERROR') {
      showBottomPanel('output');
    } else if (nextResult.status === 'OPTIMAL') {
      showResultPane();
      showBottomPanel('tableau');
    } else {
      showResultPane();
      showBottomPanel('output');
    }

    return nextResult;
  };

  const insertCompleteExample = () => {
    useWorkspaceStore.getState().replaceDocument({
      content: COMPLETE_EXAMPLE_TEMPLATE,
      fileName: 'production-plan.lpi',
      filePath: null,
    });
    useLayoutStore.getState().showBottomPanel('problems');
  };

  const showWelcomePage = () => {
    useWorkspaceStore.getState().setCenterView('welcome');
  };

  const showArchitectureOverview = () => {
    useWorkspaceStore.getState().setCenterView('architecture');
  };

  const showSyntaxReference = () => {
    useWorkspaceStore.getState().setCenterView('syntax');
  };

  const showEditorView = () => {
    useWorkspaceStore.getState().ensureCenterTab('editor');
  };

  const exportReport = async () => {
    const { result } = useRunStore.getState();
    if (!result) {
      return null;
    }

    try {
      const [{ buildTextReport }, { exportTextReport }] = await Promise.all([
        import('../features/results/buildTextReport'),
        import('../features/files/fileManager'),
      ]);
      const { currentFileName } = useWorkspaceStore.getState();
      const { displayMode } = useSettingsStore.getState();
      const reportContent = buildTextReport(result, displayMode);
      const safeModelName = (result.modelName ?? currentFileName)
        .replace(/[^\w\-一-龥]+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');

      return exportTextReport(reportContent, `${safeModelName || 'lp-solver'}-report.txt`);
    } catch (error) {
      console.error('导出报告失败。', error);
      return null;
    }
  };

  return {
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
  };
}
