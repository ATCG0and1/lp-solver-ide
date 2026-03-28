type MetricGlyphKind =
  | 'model'
  | 'objective'
  | 'variables'
  | 'constraints'
  | 'time'
  | 'iterations'
  | 'method'
  | 'tableau'
  | 'matrix'
  | 'memory';

interface MetricGlyphProps {
  kind: MetricGlyphKind;
}

export function MetricGlyph({ kind }: MetricGlyphProps) {
  const commonProps = {
    className: 'metric-glyph',
    fill: 'none',
    stroke: 'currentColor',
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    strokeWidth: 1.7,
    viewBox: '0 0 16 16',
  };

  switch (kind) {
    case 'model':
      return (
        <svg {...commonProps}>
          <path d="M3 2.75h7.5l2.5 2.5v8H3z" />
          <path d="M10.5 2.75v2.5H13" />
          <path d="M5.25 7h5.5M5.25 9.5h5.5M5.25 12h3.5" />
        </svg>
      );
    case 'objective':
      return (
        <svg {...commonProps}>
          <circle cx="8" cy="8" r="5.5" />
          <circle cx="8" cy="8" r="1.5" />
          <path d="M8 2.5v2M8 11.5v2M2.5 8h2M11.5 8h2" />
        </svg>
      );
    case 'variables':
      return (
        <svg {...commonProps}>
          <path d="M3 4.5h4l2 3 2-3h2" />
          <path d="M4 11.5l2-3m6 3-2-3" />
        </svg>
      );
    case 'constraints':
      return (
        <svg {...commonProps}>
          <path d="M4 4.5h8M4 8h8M4 11.5h8" />
          <path d="M2.5 4.5h.01M2.5 8h.01M2.5 11.5h.01" />
        </svg>
      );
    case 'time':
      return (
        <svg {...commonProps}>
          <circle cx="8" cy="8" r="5.5" />
          <path d="M8 5.25V8l2 1.75" />
          <path d="M8 2.5v1.25" />
        </svg>
      );
    case 'iterations':
      return (
        <svg {...commonProps}>
          <path d="M4 5.25a4 4 0 0 1 6.75-1.9L12.5 5" />
          <path d="M12 10.75A4 4 0 0 1 5.25 12.6L3.5 11" />
          <path d="M12.5 5H9.75M3.5 11h2.75" />
        </svg>
      );
    case 'method':
      return (
        <svg {...commonProps}>
          <path d="M3 4.5h10M3 8h10M3 11.5h10" />
          <path d="M5.25 3v10M10.75 3v10" />
        </svg>
      );
    case 'tableau':
      return (
        <svg {...commonProps}>
          <rect height="9" rx="1" width="10" x="3" y="3.5" />
          <path d="M3 6.5h10M6.5 3.5v9M9.5 3.5v9" />
        </svg>
      );
    case 'matrix':
      return (
        <svg {...commonProps}>
          <path d="M5 3H3v10h2M11 3h2v10h-2" />
          <path d="M6.5 5.25h3M6.5 8h3M6.5 10.75h3" />
        </svg>
      );
    case 'memory':
      return (
        <svg {...commonProps}>
          <rect height="7" rx="1" width="8" x="4" y="4.5" />
          <path d="M6 4.5V3M8 4.5V3M10 4.5V3M6 11.5V13M8 11.5V13M10 11.5V13M4 7h-1.5M4 9h-1.5M12 7h1.5M12 9h1.5" />
        </svg>
      );
    default:
      return null;
  }
}
