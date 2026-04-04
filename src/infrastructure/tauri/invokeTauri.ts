type InvokeArgs = Record<string, unknown> | undefined;
type InvokeMock = <T>(command: string, args?: InvokeArgs) => Promise<T>;

let invokeMock: InvokeMock | null = null;
let tauriAvailabilityOverride: boolean | null = null;

export class TauriInvokeUnavailableError extends Error {
  constructor() {
    super('Tauri runtime is unavailable.');
    this.name = 'TauriInvokeUnavailableError';
  }
}

export async function invokeTauri<T>(command: string, args?: InvokeArgs): Promise<T> {
  if (invokeMock) {
    return invokeMock<T>(command, args);
  }

  if (!(await isTauriEnvironment())) {
    throw new TauriInvokeUnavailableError();
  }

  const { invoke } = await import('@tauri-apps/api/core');
  return invoke<T>(command, args);
}

export function setInvokeMock(mock: InvokeMock | null) {
  invokeMock = mock;
}

export function setTauriAvailabilityOverride(value: boolean | null) {
  tauriAvailabilityOverride = value;
}

export function resetInvokeTauriTestState() {
  invokeMock = null;
  tauriAvailabilityOverride = null;
}

async function isTauriEnvironment() {
  if (typeof tauriAvailabilityOverride === 'boolean') {
    return tauriAvailabilityOverride;
  }

  if (typeof window === 'undefined') {
    return false;
  }

  const runtimeWindow = window as typeof window & {
    __TAURI__?: unknown;
    __TAURI_INTERNALS__?: unknown;
  };

  if (!runtimeWindow.__TAURI__ && !runtimeWindow.__TAURI_INTERNALS__) {
    return false;
  }

  return import('@tauri-apps/api/core')
    .then(({ isTauri }) => isTauri())
    .catch(() => false);
}
