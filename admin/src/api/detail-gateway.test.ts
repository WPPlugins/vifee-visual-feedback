import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createReply } from './detail-gateway';

beforeEach(() => {
  window.wp.apiFetch = vi.fn().mockResolvedValue({ data: { uuid: 'r1' }, meta: {}, error: null });
});

describe('createReply', () => {
  it('posts the reply with an idempotency key', async () => {
    await createReply('f1', 'Fixed, please check.');

    const call = (window.wp.apiFetch as ReturnType<typeof vi.fn>).mock.calls[0][0];
    expect(call.path).toBe('/vifee/v1/feedback/f1/replies');
    expect(call.method).toBe('POST');
    expect(call.data).toEqual({ content: 'Fixed, please check.' });
    expect(call.headers['Idempotency-Key']).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('throws the server error', async () => {
    (window.wp.apiFetch as ReturnType<typeof vi.fn>).mockResolvedValue({ data: null, meta: {}, error: { code: 'rate_limited', message: 'Slow down' } });

    await expect(createReply('f1', 'x')).rejects.toThrow('Slow down');
  });
});
