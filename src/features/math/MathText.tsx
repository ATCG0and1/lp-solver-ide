import katex from 'katex';
import type { ReactNode } from 'react';

export interface MathSegment {
  type: 'text' | 'math';
  value: string;
  displayMode?: boolean;
}

export function parseMathText(value: string) {
  const segments: MathSegment[] = [];
  const pattern = /(\$\$[\s\S]+?\$\$|\$[^$\n]+\$)/g;
  let cursor = 0;

  for (const match of value.matchAll(pattern)) {
    const token = match[0];
    const start = match.index ?? 0;

    if (start > cursor) {
      segments.push({ type: 'text', value: value.slice(cursor, start) });
    }

    if (token.startsWith('$$')) {
      segments.push({
        type: 'math',
        value: token.slice(2, -2).trim(),
        displayMode: true,
      });
    } else {
      segments.push({
        type: 'math',
        value: token.slice(1, -1).trim(),
        displayMode: false,
      });
    }

    cursor = start + token.length;
  }

  if (cursor < value.length) {
    segments.push({ type: 'text', value: value.slice(cursor) });
  }

  return segments;
}

export function renderMathFormula(formula: string, displayMode = false) {
  return katex.renderToString(formula, {
    displayMode,
    output: 'htmlAndMathml',
    strict: 'ignore',
    throwOnError: false,
    trust: false,
  });
}

export function MathText({
  as: Tag = 'span',
  className,
  value,
}: {
  as?: 'span' | 'p' | 'div';
  className?: string;
  value: string;
}) {
  const segments = parseMathText(value);

  return (
    <Tag className={className}>
      {segments.map((segment, index) => {
        if (segment.type === 'text') {
          return <span key={`text-${index}`}>{segment.value}</span>;
        }

        return (
          <span
            // KaTeX generates the needed math markup for trusted copy authored in-repo.
            dangerouslySetInnerHTML={{
              __html: renderMathFormula(segment.value, segment.displayMode),
            }}
            key={`math-${index}`}
          />
        );
      })}
    </Tag>
  );
}

export function MathFormula({
  className,
  displayMode = false,
  formula,
  fallback,
}: {
  className?: string;
  displayMode?: boolean;
  formula: string;
  fallback?: ReactNode;
}) {
  if (!formula.trim()) {
    return fallback ? <>{fallback}</> : null;
  }

  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: renderMathFormula(formula, displayMode) }}
    />
  );
}
