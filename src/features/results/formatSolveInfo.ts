import type { SolveInfo } from '../../domain/model/types';

export function formatDurationMs(durationMs: number | undefined) {
  if (typeof durationMs !== 'number' || Number.isNaN(durationMs)) {
    return '--';
  }

  if (durationMs >= 1000) {
    return `${(durationMs / 1000).toFixed(durationMs >= 10_000 ? 1 : 2).replace(/\.?0+$/, '')} s`;
  }

  return `${durationMs.toFixed(durationMs >= 100 ? 0 : 1).replace(/\.0$/, '')} ms`;
}

export function formatBytes(bytes: number | undefined) {
  if (typeof bytes !== 'number' || Number.isNaN(bytes)) {
    return '--';
  }

  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(2).replace(/\.?0+$/, '')} MB`;
  }

  if (bytes >= 1024) {
    return `${(bytes / 1024).toFixed(1).replace(/\.?0+$/, '')} KB`;
  }

  return `${Math.round(bytes)} B`;
}

export function formatTableauSize(info: SolveInfo | undefined) {
  if (!info || info.tableauRowCount <= 0 || info.tableauColumnCount <= 0) {
    return '--';
  }

  return `${info.tableauRowCount} x ${info.tableauColumnCount}`;
}
