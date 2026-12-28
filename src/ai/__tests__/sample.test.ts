import { sampleApi, SAMPLE_ERRORS } from '../sample';
import { AI_ERROR_CODES } from '../types';
import { ApiError } from '../../utils/apiFetch';
import { describeError, describeUsage } from '../messages';

beforeEach(() => window.localStorage.clear());

const ask = (message: string, request_id = `r-${Math.random()}`, conversation_id: string | null = null) =>
  sampleApi.chat({ request_id, conversation_id, product: 'website', context: null, message });

test('chat answers in the agreement shape and keeps the conversation', async () => {
  const r = await ask('What records do I need for IFTA?');
  expect(Object.keys(r).sort()).toEqual(['actions', 'conversation_id', 'message_id', 'notices', 'reply', 'sources', 'usage'].sort());
  expect(Array.isArray(r.sources) && r.sources.length).toBeTruthy();
  expect(r.actions).toEqual([]);
  expect(Object.keys(r.usage).sort()).toEqual(['messages_limit', 'messages_used', 'resets_at']);
  const list = await sampleApi.conversations();
  expect(list.conversations[0].id).toBe(r.conversation_id);
  const detail = await sampleApi.conversation(r.conversation_id);
  expect(detail.messages.map(m => m.role)).toEqual(['user', 'assistant']);
});

test('the same request_id returns the first answer and counts once', async () => {
  const a = await ask('Rate for a 500 mile lane?', 'same-id');
  const b = await ask('Rate for a 500 mile lane?', 'same-id');
  expect(b).toEqual(a);
  const detail = await sampleApi.conversation(a.conversation_id);
  expect(detail.messages).toHaveLength(2);
});

test('every error code in the agreement can be produced, with the agreed status and fields', async () => {
  expect(Object.keys(SAMPLE_ERRORS).sort()).toEqual([...AI_ERROR_CODES].sort());
  const statuses: Record<string, number> = {
    ai_not_included: 403, ai_no_access: 403, ai_paused: 403, ai_request_in_progress: 409,
    ai_guardrail_blocked: 422, ai_limit_reached: 429, ai_slow_down: 429, ai_unavailable: 503,
  };
  for (const code of AI_ERROR_CODES) {
    const err = await ask(`hello [sample:${code}]`).catch((e: any) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err.code).toBe(code);
    expect(err.status).toBe(statuses[code]);
    expect(typeof err.message).toBe('string');
  }
  expect((await ask('[sample:ai_guardrail_blocked]').catch((e: any) => e)).rule).toBeTruthy();
  expect((await ask('[sample:ai_limit_reached]').catch((e: any) => e)).resets_at).toBeTruthy();
  expect((await ask('[sample:ai_slow_down]').catch((e: any) => e)).retry_after).toBeGreaterThan(0);
});

test('usage matches the agreement shape; brand calls it "AI assistant" with no logo', async () => {
  const u = await sampleApi.usage();
  expect(Object.keys(u).sort()).toEqual(
    ['can_manage_plan', 'documents_limit', 'documents_used', 'messages_limit', 'messages_used', 'plan_name', 'resets_at', 'state'].sort(),
  );
  expect(u.state).toBe('near_limit');
  expect(await sampleApi.brand()).toEqual({ name: 'AI assistant', logo_slate: null, logo_light: null });
});

test('private numbers are hidden and reported as a notice', async () => {
  const r = await ask('My SIN is 123 456 789, what about IFTA?');
  expect(r.notices[0].rule).toBe('private_info');
  const d = await sampleApi.conversation(r.conversation_id);
  expect(d.messages[0].text).not.toMatch(/123 456 789/);
});

test('delete removes the conversation', async () => {
  const r = await ask('Border crossing rules?');
  await sampleApi.deleteConversation(r.conversation_id);
  expect((await sampleApi.conversations()).conversations).toHaveLength(0);
});

test('page wording for each state and code follows the table', () => {
  const err = (code: string, extra: Record<string, unknown> = {}) =>
    new ApiError('Backend says no.', { status: 400, code, ...extra } as any);
  const near = describeUsage({
    plan_name: 'x', state: 'near_limit', messages_used: 880, messages_limit: 1000, documents_used: 0, documents_limit: null,
    resets_at: '2027-02-01T17:00:00Z', can_manage_plan: true,
  });
  expect(near?.text).toBe('120 AI messages left until February 1');
  const lim = describeError(err('ai_limit_reached', { resets_at: '2027-02-01T17:00:00Z' }));
  expect(lim.next).toBe('upgrade');
  expect(lim.text).toMatch(/February 1/);
  expect(describeError(err('ai_not_included')).next).toBe('upgrade');
  expect(describeError(err('ai_paused')).text).toBe('The assistant is paused. Contact us.');
  expect(describeError(err('ai_guardrail_blocked')).text).toBe('Backend says no.');
  const un = describeError(err('ai_unavailable'));
  expect(un.text).toBe("No response. This message wasn't counted.");
  expect(un.next).toBe('retry');
});
