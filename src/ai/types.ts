// Shapes from the shared AI API agreement. Do not change them here; the Backend owns them.

export type AiErrorCode =
  | 'ai_not_included'
  | 'ai_no_access'
  | 'ai_paused'
  | 'ai_request_in_progress'
  | 'ai_guardrail_blocked'
  | 'ai_limit_reached'
  | 'ai_slow_down'
  | 'ai_unavailable';

export const AI_ERROR_CODES: AiErrorCode[] = [
  'ai_not_included',
  'ai_no_access',
  'ai_paused',
  'ai_request_in_progress',
  'ai_guardrail_blocked',
  'ai_limit_reached',
  'ai_slow_down',
  'ai_unavailable',
];

export interface AiSource {
  title: string;
  url?: string | null;
}

export interface AiNotice {
  rule: string;
  message: string;
}

export interface AiUsageSnapshot {
  messages_used: number;
  messages_limit: number | null;
  resets_at: string;
}

export interface ChatRequest {
  request_id: string;
  conversation_id: string | null;
  product: 'website';
  context: null;
  message: string;
}

export interface ChatResponse {
  conversation_id: string;
  message_id: string;
  reply: string;
  sources: AiSource[];
  actions: unknown[];
  notices: AiNotice[];
  usage: AiUsageSnapshot;
}

export type UsageState = 'ok' | 'near_limit' | 'limit_reached' | 'paused' | 'not_included';

export interface UsageResponse {
  plan_name: string;
  state: UsageState;
  messages_used: number;
  messages_limit: number | null;
  documents_used: number;
  documents_limit: number | null;
  resets_at: string;
  can_manage_plan: boolean;
}

/* The agreement names these endpoints but not their bodies. These are the smallest shapes the page
   needs; they are listed under "API differences" for the Backend to confirm. */

/** GET /api/ai/brand. Logos are image data (data: URLs). */
export interface BrandResponse {
  name: string;
  logo_slate: string | null;
  logo_light: string | null;
}

export interface ConversationSummary {
  id: string;
  title: string;
  updated_at: string;
}

/** GET /api/ai/conversations */
export interface ConversationList {
  conversations: ConversationSummary[];
}

export interface ConversationMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  sources?: AiSource[];
  notices?: AiNotice[];
  created_at: string;
}

/** GET /api/ai/conversations/{id} */
export interface ConversationDetail extends ConversationSummary {
  messages: ConversationMessage[];
}

export type FeedbackBody = { rating: 'up' } | { rating: 'down'; note?: string };
