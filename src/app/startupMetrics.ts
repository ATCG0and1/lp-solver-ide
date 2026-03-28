export type StartupMetricName =
  | 'boot-shell'
  | 'app-shell'
  | 'editor-requested'
  | 'editor-ready';

type StartupMetrics = Partial<Record<StartupMetricName, number>>;

const STARTUP_METRICS_KEY = '__LP_STARTUP_METRICS__';

type StartupMetricsHost = typeof globalThis & {
  __LP_STARTUP_METRICS__?: StartupMetrics;
};

function getHost(): StartupMetricsHost {
  return globalThis as StartupMetricsHost;
}

export function markStartupMetric(
  name: StartupMetricName,
  at: number = globalThis.performance?.now?.() ?? Date.now(),
) {
  const host = getHost();
  const metrics = (host[STARTUP_METRICS_KEY] ??= {});

  if (typeof metrics[name] === 'number') {
    return metrics;
  }

  metrics[name] = at;
  return metrics;
}

export function getStartupMetricsSnapshot(): StartupMetrics {
  return { ...(getHost()[STARTUP_METRICS_KEY] ?? {}) };
}

export function resetStartupMetricsForTest() {
  delete getHost()[STARTUP_METRICS_KEY];
}
