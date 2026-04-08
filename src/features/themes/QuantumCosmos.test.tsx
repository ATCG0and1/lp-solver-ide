import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { QuantumCosmos } from './QuantumCosmos';

describe('QuantumCosmos', () => {
  it('can be rendered in a server context without window access', () => {
    const render = () => renderToStaticMarkup(<QuantumCosmos />);

    expect(render).not.toThrow();
  });

  it.each(['idle', 'solving', 'success'] as const)(
    'exposes active visual state marker for %s',
    (state) => {
      const markup = renderToStaticMarkup(
        <QuantumCosmos {...({ activeState: state } as any)} />,
      );

      expect(markup).toContain(`data-cosmos-state="${state}"`);
    },
  );
});
