import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { startAutoRefresh } from './auto-refresh';

let visibility: DocumentVisibilityState = 'visible';

beforeEach(() => {
  vi.useFakeTimers();
  visibility = 'visible';
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => visibility });
});

afterEach(() => {
  vi.useRealTimers();
});

function becomes(state: DocumentVisibilityState): void {
  visibility = state;
  document.dispatchEvent(new Event('visibilitychange'));
}

describe('startAutoRefresh', () => {
  it('ticks every interval while the page is visible', () => {
    const tick = vi.fn();
    const stop = startAutoRefresh(tick, { intervalMs: 30000, isPaused: () => false });

    vi.advanceTimersByTime(90000);
    stop();

    expect(tick).toHaveBeenCalledTimes(3);
  });

  it('does not tick while the page is hidden and catches up when it is shown', () => {
    const tick = vi.fn();
    const stop = startAutoRefresh(tick, { intervalMs: 30000, isPaused: () => false });

    becomes('hidden');
    vi.advanceTimersByTime(90000);
    expect(tick).not.toHaveBeenCalled();

    becomes('visible');
    expect(tick).toHaveBeenCalledTimes(1);
    stop();
  });

  it('skips ticks while paused', () => {
    const tick = vi.fn();
    let paused = true;
    const stop = startAutoRefresh(tick, { intervalMs: 30000, isPaused: () => paused });

    vi.advanceTimersByTime(30000);
    paused = false;
    vi.advanceTimersByTime(30000);
    stop();

    expect(tick).toHaveBeenCalledTimes(1);
  });

  it('stops ticking and listening once stopped', () => {
    const tick = vi.fn();
    const stop = startAutoRefresh(tick, { intervalMs: 30000, isPaused: () => false });

    stop();
    vi.advanceTimersByTime(90000);
    becomes('hidden');
    becomes('visible');

    expect(tick).not.toHaveBeenCalled();
  });
});
