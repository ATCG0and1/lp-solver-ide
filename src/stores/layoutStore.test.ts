import { beforeEach, describe, expect, it } from 'vitest';
import { useLayoutStore } from './layoutStore';

describe('layoutStore', () => {
  beforeEach(() => {
    useLayoutStore.setState({
      isResultPaneVisible: true,
      isBottomPaneVisible: true,
      bottomPanelTab: 'problems',
    });
  });

  it('keeps the result pane and bottom pane visible by default', () => {
    expect(useLayoutStore.getState()).toMatchObject({
      isResultPaneVisible: true,
      isBottomPaneVisible: true,
      bottomPanelTab: 'problems',
    });
  });

  it('toggles the result pane visibility', () => {
    useLayoutStore.getState().toggleResultPane();
    expect(useLayoutStore.getState().isResultPaneVisible).toBe(false);

    useLayoutStore.getState().toggleResultPane();
    expect(useLayoutStore.getState().isResultPaneVisible).toBe(true);
  });

  it('shows the bottom pane and activates the requested tab', () => {
    useLayoutStore.setState({ isBottomPaneVisible: false, bottomPanelTab: 'problems' });

    useLayoutStore.getState().showBottomPanel('tableau');

    expect(useLayoutStore.getState()).toMatchObject({
      isBottomPaneVisible: true,
      bottomPanelTab: 'tableau',
    });
  });
});
