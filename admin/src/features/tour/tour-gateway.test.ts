import { beforeEach, describe, expect, it, vi } from 'vitest';
import { completeTour, fetchTourProgress, resetTourProgress } from './tour-gateway';

beforeEach(() => {
  window.wp.apiFetch = vi.fn();
});

function mockEnvelope(completed: boolean): void {
  (window.wp.apiFetch as ReturnType<typeof vi.fn>).mockResolvedValue({
    data: { completed },
    meta: {},
    error: null,
  });
}

describe('tour-gateway', () => {
  it('fetches progress', async () => {
    mockEnvelope(false);
    const result = await fetchTourProgress();
    expect(result).toEqual({ completed: false });
    expect(window.wp.apiFetch).toHaveBeenCalledWith({ path: '/vifee/v1/admin/tour' });
  });

  it('marks the tour completed', async () => {
    mockEnvelope(true);
    const result = await completeTour();
    expect(window.wp.apiFetch).toHaveBeenCalledWith({
      path: '/vifee/v1/admin/tour',
      method: 'PATCH',
      data: { completed: true },
    });
    expect(result).toEqual({ completed: true });
  });

  it('resets progress', async () => {
    mockEnvelope(false);
    const result = await resetTourProgress();
    expect(window.wp.apiFetch).toHaveBeenCalledWith({
      path: '/vifee/v1/admin/tour',
      method: 'PATCH',
      data: { reset: true },
    });
    expect(result).toEqual({ completed: false });
  });
});
