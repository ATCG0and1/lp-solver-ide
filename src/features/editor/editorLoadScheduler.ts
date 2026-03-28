export interface EditorLoadSchedulerHost {
  requestIdleCallback?:
    | ((callback: IdleRequestCallback, options?: IdleRequestOptions) => number)
    | undefined;
  cancelIdleCallback?: ((handle: number) => void) | undefined;
  setTimeout: (handler: TimerHandler, timeout?: number) => number;
  clearTimeout: (handle?: number) => void;
}

interface EditorLoadSchedulerOptions {
  fallbackDelayMs?: number;
  idleTimeoutMs?: number;
}

export function scheduleEditorLoad(
  callback: () => void,
  host: EditorLoadSchedulerHost = window,
  options: EditorLoadSchedulerOptions = {},
) {
  const fallbackDelayMs = options.fallbackDelayMs ?? 64;
  const idleTimeoutMs = options.idleTimeoutMs ?? 120;
  let settled = false;
  let idleHandle: number | null = null;
  let timeoutHandle: number | null = null;

  const run = () => {
    if (settled) {
      return;
    }

    settled = true;

    if (idleHandle !== null) {
      host.cancelIdleCallback?.(idleHandle);
    }

    if (timeoutHandle !== null) {
      host.clearTimeout(timeoutHandle);
    }

    callback();
  };

  if (host.requestIdleCallback) {
    idleHandle = host.requestIdleCallback(run, {
      timeout: idleTimeoutMs,
    });
  }

  timeoutHandle = host.setTimeout(run, fallbackDelayMs);

  return () => {
    settled = true;

    if (idleHandle !== null) {
      host.cancelIdleCallback?.(idleHandle);
    }

    if (timeoutHandle !== null) {
      host.clearTimeout(timeoutHandle);
    }
  };
}

export function scheduleNonCriticalTask(
  callback: () => void,
  host: EditorLoadSchedulerHost = window,
) {
  return scheduleEditorLoad(callback, host, {
    fallbackDelayMs: 180,
    idleTimeoutMs: 650,
  });
}
