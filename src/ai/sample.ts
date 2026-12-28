// Sample data for building and testing without the Backend (REACT_APP_AI_SAMPLE_DATA=true only).
// Returns the agreement's exact shapes. Put "[sample:<code>]" in a message to get that error back,
// e.g. "[sample:ai_limit_reached]". Conversations are kept in this browser so a reload keeps them.
import { toApiError } from '../utils/apiFetch';
import type { AiApi } from './client';
import type {
  AiErrorCode, AiNotice, AiSource, ChatResponse, ConversationDetail, ConversationMessage, UsageResponse,
} from './types';

const STORE = 'ai-sample-store';
const RESETS_AT = '2027-02-01T05:00:00Z';

interface Store {
  conversations: ConversationDetail[];
  requests: Record<string, ChatResponse>;
  used: number;
  n: number;
}

const empty = (): Store => ({ conversations: [], requests: {}, used: 4120, n: 0 });

const load = (): Store => {
  try {
    const s = JSON.parse(window.localStorage.getItem(STORE) || 'null');
    if (s && Array.isArray(s.conversations)) return { ...empty(), ...s };
  } catch {}
  return empty();
};
const save = (s: Store) => {
  try { window.localStorage.setItem(STORE, JSON.stringify(s)); } catch {}
};

/** Error bodies exactly as the agreement describes them. */
export const SAMPLE_ERRORS: Record<AiErrorCode, { status: number; body: Record<string, unknown> }> = {
  ai_not_included: { status: 403, body: { detail: 'Your plan does not include the AI assistant.', code: 'ai_not_included' } },
  ai_no_access: { status: 403, body: { detail: 'You do not have access to this workspace.', code: 'ai_no_access' } },
  ai_paused: { status: 403, body: { detail: 'The assistant is paused for this account.', code: 'ai_paused' } },
  ai_request_in_progress: { status: 409, body: { detail: 'This message is still being answered.', code: 'ai_request_in_progress' } },
  ai_guardrail_blocked: {
    status: 422,
    body: { detail: 'This message asks for something the assistant cannot help with.', code: 'ai_guardrail_blocked', rule: 'off_topic' },
  },
  ai_limit_reached: {
    status: 429,
    body: { detail: 'You have used all your AI messages for this month.', code: 'ai_limit_reached', resets_at: RESETS_AT },
  },
  ai_slow_down: { status: 429, body: { detail: 'Too many messages in a short time.', code: 'ai_slow_down', retry_after: 20 } },
  ai_unavailable: { status: 503, body: { detail: 'The assistant did not respond.', code: 'ai_unavailable' } },
};

// No artificial wait under the test runner.
const delay = (ms: number) => new Promise(r => setTimeout(r, process.env.NODE_ENV === 'test' ? 0 : ms));

const answers: { match: RegExp; reply: string; sources: AiSource[] }[] = [
  {
    match: /ifta|fuel tax|quarter/i,
    reply:
      'For IFTA, keep these records for each trip, for at least four years:\n\n- Distance driven in each state and province\n- Fuel bought, with receipts showing date, seller, gallons or litres, and price\n- The vehicle unit number\n\nFile quarterly with your base jurisdiction, even in a quarter with no travel.',
    sources: [{ title: 'IFTA Articles of Agreement, record keeping (sample)', url: 'https://www.iftach.org/' }],
  },
  {
    match: /border|customs|aci|ace|emanifest|cross/i,
    reply:
      'To cross into the US, send an ACE eManifest at least one hour before you reach the border (FAST carriers: 30 minutes). Going into Canada, send an ACI eManifest at least one hour ahead. The driver needs a valid passport or FAST card, and the load needs its customs paperwork from the broker.',
    sources: [{ title: 'CBP ACE eManifest for trucks (sample)', url: 'https://www.cbp.gov/' }],
  },
  {
    match: /rate|per mile|price|quote|lane/i,
    reply:
      'To check a rate, start from your cost per mile (fuel, driver pay, truck and trailer, insurance, overhead), then add your margin. On a 500-mile lane at a $2.10 cost per mile, a 15% margin needs about $1,208 for the trip, before fuel surcharge and accessorials.',
    sources: [],
  },
];

const titleFrom = (text: string) => (text.length > 48 ? `${text.slice(0, 45).trim()}…` : text);

export const sampleApi: AiApi = {
  async brand() {
    await delay(50);
    return { name: 'AI assistant', logo_slate: null, logo_light: null };
  },

  async chat(body) {
    await delay(500);
    const forced = body.message.match(/\[sample:([a-z_]+)\]/);
    if (forced && forced[1] in SAMPLE_ERRORS) {
      const e = SAMPLE_ERRORS[forced[1] as AiErrorCode];
      throw toApiError(e.status, e.body);
    }
    const s = load();
    // Same request_id → the first answer, counted once.
    if (s.requests[body.request_id]) return s.requests[body.request_id];

    const notices: AiNotice[] = [];
    let text = body.message;
    if (/\b\d{3}[ -]?\d{3}[ -]?\d{3}\b/.test(text)) {
      text = text.replace(/\b\d{3}[ -]?\d{3}[ -]?\d{3}\b/g, '[hidden]');
      notices.push({ rule: 'private_info', message: 'A number that looks like a SIN was hidden before sending.' });
    }

    const now = new Date().toISOString();
    let conv = body.conversation_id ? s.conversations.find(c => c.id === body.conversation_id) : undefined;
    if (!conv) {
      conv = { id: `c_${++s.n}`, title: titleFrom(text), updated_at: now, messages: [] };
      s.conversations.unshift(conv);
    }
    const hit = answers.find(a => a.match.test(text));
    const reply = hit
      ? hit.reply
      : 'This is a sample answer. With sample data on, the assistant answers IFTA, border and rate questions from a short script.';
    const user: ConversationMessage = { id: `m_${++s.n}`, role: 'user', text, created_at: now };
    const answer: ConversationMessage = {
      id: `m_${++s.n}`, role: 'assistant', text: reply, sources: hit?.sources || [], notices, created_at: now,
    };
    conv.messages.push(user, answer);
    conv.updated_at = now;
    s.conversations = [conv, ...s.conversations.filter(c => c.id !== conv!.id)];
    s.used += 1;

    const res: ChatResponse = {
      conversation_id: conv.id,
      message_id: answer.id,
      reply,
      sources: answer.sources || [],
      actions: [],
      notices,
      usage: { messages_used: s.used, messages_limit: 5000, resets_at: RESETS_AT },
    };
    s.requests[body.request_id] = res;
    save(s);
    return res;
  },

  async usage(): Promise<UsageResponse> {
    await delay(50);
    const s = load();
    const limit = 5000;
    return {
      plan_name: 'Sample plan',
      state: s.used >= limit ? 'limit_reached' : s.used >= limit * 0.8 ? 'near_limit' : 'ok',
      messages_used: s.used,
      messages_limit: limit,
      documents_used: 96,
      documents_limit: 300,
      resets_at: RESETS_AT,
      can_manage_plan: true,
    };
  },

  async conversations() {
    await delay(50);
    return { conversations: load().conversations.map(({ id, title, updated_at }) => ({ id, title, updated_at })) };
  },

  async conversation(id) {
    await delay(50);
    const c = load().conversations.find(x => x.id === id);
    if (!c) throw toApiError(404, { detail: 'Conversation not found.' });
    return c;
  },

  async deleteConversation(id) {
    await delay(50);
    const s = load();
    s.conversations = s.conversations.filter(c => c.id !== id);
    save(s);
  },

  async feedback() {
    await delay(50);
  },
};
