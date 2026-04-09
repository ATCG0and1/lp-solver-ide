import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { WorkbenchIcon, getWorkbenchIcon } from './WorkbenchIcon';

describe('WorkbenchIcon', () => {
  it('renders semantic icon sizes through the local registry', () => {
    const markup = renderToStaticMarkup(<WorkbenchIcon name="runModel" size="sm" />);

    expect(markup).toContain('workbench-icon');
    expect(markup).toContain('workbench-icon-sm');
    expect(getWorkbenchIcon('diagnostics')).toBeTruthy();
    expect(getWorkbenchIcon('terminalOutput')).toBeTruthy();
  });
});
