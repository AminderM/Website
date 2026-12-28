// The only place the website makes AI requests. Everything goes to our Backend (never to an AI
// provider). With REACT_APP_AI_SAMPLE_DATA=true it answers from local sample data instead, in the
// agreement's exact shapes; the sample module is only bundled when that setting is on.
import { apiFetch, ApiError } from '../utils/apiFetch';
import type {
  BrandResponse, ChatRequest, ChatResponse, ConversationDetail, ConversationList, FeedbackBody, UsageResponse,
} from './types';

/** Set at build time. Off unless exactly "true". */
export const AI_SAMPLE_DATA = process.env.REACT_APP_AI_SAMPLE_DATA === 'true';

/** The AI features are shown only when REACT_APP_AI_ENABLED is exactly "true" (off for the live site). */
export const AI_ENABLED = process.env.REACT_APP_AI_ENABLED === 'true';

export interface AiApi {
  brand(): Promise<BrandResponse>;
  chat(body: ChatRequest): Promise<ChatResponse>;
  usage(): Promise<UsageResponse>;
  conversations(): Promise<ConversationList>;
  conversation(id: string): Promise<ConversationDetail>;
  deleteConversation(id: string): Promise<void>;
  feedback(messageId: string, body: FeedbackBody): Promise<void>;
}

const live: AiApi = {
  brand: () => apiFetch<BrandResponse>('/ai/brand'),
  chat: body => apiFetch<ChatResponse>('/ai/chat', { method: 'POST', body: JSON.stringify(body) }),
  usage: () => apiFetch<UsageResponse>('/ai/usage'),
  conversations: () => apiFetch<ConversationList>('/ai/conversations'),
  conversation: id => apiFetch<ConversationDetail>(`/ai/conversations/${encodeURIComponent(id)}`),
  deleteConversation: async id => {
    await apiFetch<unknown>(`/ai/conversations/${encodeURIComponent(id)}`, { method: 'DELETE' });
  },
  feedback: async (messageId, body) => {
    await apiFetch<unknown>(`/ai/messages/${encodeURIComponent(messageId)}/feedback`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
  },
};

let samplePromise: Promise<AiApi> | null = null;
const sample = (): Promise<AiApi> => {
  // Constant-folded at build time: with the setting off, this branch and the sample module are dropped.
  if (process.env.REACT_APP_AI_SAMPLE_DATA === 'true') {
    if (!samplePromise) samplePromise = import('./sample').then(m => m.sampleApi);
    return samplePromise;
  }
  return Promise.reject(new Error('Sample data is off'));
};

const api = (): Promise<AiApi> => (AI_SAMPLE_DATA ? sample() : Promise.resolve(live));

export const ai: AiApi = {
  brand: () => api().then(a => a.brand()),
  chat: body => api().then(a => a.chat(body)),
  usage: () => api().then(a => a.usage()),
  conversations: () => api().then(a => a.conversations()),
  conversation: id => api().then(a => a.conversation(id)),
  deleteConversation: id => api().then(a => a.deleteConversation(id)),
  feedback: (id, body) => api().then(a => a.feedback(id, body)),
};

/** A new id for each message (reused when the same message is sent again). */
export const newRequestId = (): string => {
  const c: Crypto | undefined = typeof crypto !== 'undefined' ? crypto : undefined;
  if (c && typeof c.randomUUID === 'function') return c.randomUUID();
  const b = new Uint8Array(16);
  if (c?.getRandomValues) c.getRandomValues(b);
  else for (let i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256);
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
};

export { ApiError };
