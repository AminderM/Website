import { apiFetch, ApiError } from '../../utils/apiFetch';

const respond = (status: number, body: unknown, json = true) =>
  jest.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    headers: { get: () => (json ? 'application/json' : 'text/plain') },
    json: () => Promise.resolve(body),
    text: () => Promise.resolve(String(body)),
  });

afterEach(() => {
  (global as any).fetch = undefined;
});

test('errors keep detail as the message and keep code, rule, resets_at and retry_after', async () => {
  (global as any).fetch = respond(429, {
    detail: 'You have used all your AI messages for this month.',
    code: 'ai_limit_reached',
    resets_at: '2027-02-01T05:00:00Z',
  });
  const err = await apiFetch<any>('/ai/chat').catch((e: any) => e);
  expect(err).toBeInstanceOf(ApiError);
  expect(err).toBeInstanceOf(Error);
  expect(err.message).toBe('You have used all your AI messages for this month.');
  expect(err.status).toBe(429);
  expect(err.code).toBe('ai_limit_reached');
  expect(err.resets_at).toBe('2027-02-01T05:00:00Z');

  (global as any).fetch = respond(422, { detail: 'Blocked.', code: 'ai_guardrail_blocked', rule: 'private_info' });
  const g = await apiFetch<any>('/ai/chat').catch((e: any) => e);
  expect(g.rule).toBe('private_info');

  (global as any).fetch = respond(429, { detail: 'Slow down.', code: 'ai_slow_down', retry_after: 20 });
  const s = await apiFetch<any>('/ai/chat').catch((e: any) => e);
  expect(s.retry_after).toBe(20);
});

test('older error bodies still give a readable message', async () => {
  (global as any).fetch = respond(400, { error: 'Bad input' });
  expect((await apiFetch<any>('/x').catch((e: any) => e)).message).toBe('Bad input');
  (global as any).fetch = respond(422, { detail: [{ msg: 'field required' }] });
  expect((await apiFetch<any>('/x').catch((e: any) => e)).message).toBe('field required');
  (global as any).fetch = respond(500, 'Server exploded', false);
  expect((await apiFetch<any>('/x').catch((e: any) => e)).message).toBe('Server exploded');
});

test('successful responses are returned as JSON', async () => {
  (global as any).fetch = respond(200, { ok: true });
  await expect(apiFetch('/x')).resolves.toEqual({ ok: true });
});
