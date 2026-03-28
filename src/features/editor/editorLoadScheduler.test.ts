import { describe, expect, it, vi } from 'vitest';
import { scheduleEditorLoad } from './editorLoadScheduler';

describe('editorLoadScheduler', () => {
  it('prefers requestIdleCallback when the browser supports it', () => {
    const callback = vi.fn();
    const cancelIdleCallback = vi.fn();
    const requestIdleCallback = vi.fn(() => 42);
    const clearTimeout = vi.fn();
    const setTimeout = vi.fn(() => 7);

    const cancel = scheduleEditorLoad(callback, {
      requestIdleCallback,
      cancelIdleCallback,
      setTimeout,
      clearTimeout,
    });

    expect(requestIdleCallback).toHaveBeenCalledOnce();
    expect(requestIdleCallback).toHaveBeenCalledWith(expect.any(Function), {
      timeout: 120,
    });
    expect(setTimeout).toHaveBeenCalledOnce();
    expect(setTimeout).toHaveBeenCalledWith(expect.any(Function), 64);
    expect(cancelIdleCallback).not.toHaveBeenCalled();

    cancel();

    expect(cancelIdleCallback).toHaveBeenCalledWith(42);
    expect(clearTimeout).toHaveBeenCalledWith(7);
  });

  it('falls back to setTimeout when requestIdleCallback is unavailable', () => {
    const callback = vi.fn();
    const clearTimeout = vi.fn();
    const setTimeout = vi.fn(() => 7);

    const cancel = scheduleEditorLoad(callback, {
      setTimeout,
      clearTimeout,
    });

    expect(setTimeout).toHaveBeenCalledOnce();
    expect(setTimeout).toHaveBeenCalledWith(expect.any(Function), 64);

    cancel();

    expect(clearTimeout).toHaveBeenCalledWith(7);
  });

  it('keeps a timeout fallback even when requestIdleCallback never fires', () => {
    const callback = vi.fn();
    const clearTimeout = vi.fn();
    const cancelIdleCallback = vi.fn();
    const requestIdleCallback = vi.fn(() => 11);
    const setTimeout = vi.fn((handler: TimerHandler) => {
      (handler as () => void)();
      return 23;
    });

    scheduleEditorLoad(callback, {
      requestIdleCallback,
      cancelIdleCallback,
      setTimeout,
      clearTimeout,
    });

    expect(requestIdleCallback).toHaveBeenCalledOnce();
    expect(setTimeout).toHaveBeenCalledOnce();
    expect(callback).toHaveBeenCalledOnce();
  });
});
