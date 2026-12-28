// What the page shows for each usage state and error code. Screens act on `code`, never on wording.
import { ApiError } from '../utils/apiFetch';
import type { UsageResponse } from './types';

export type AiNextStep = 'upgrade' | 'retry' | 'wait' | 'contact' | 'admin' | null;

export interface AiProblem {
  code: string;
  text: string;
  next: AiNextStep;
  resetsAt?: string;
  retryAfter?: number;
}

/** "February 1" style date, in the visitor's time zone. */
export const formatResetDate = (iso?: string | null) => {
  if (!iso) return '';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-CA', { month: 'long', day: 'numeric' });
};

export const describeError = (err: unknown): AiProblem => {
  const e = err instanceof ApiError ? err : null;
  const code = e?.code || 'unknown';
  switch (code) {
    case 'ai_limit_reached': {
      const date = formatResetDate(e?.resets_at);
      return {
        code,
        text: date ? `You've used all your AI messages for this month. They reset on ${date}.` : e!.message,
        next: 'upgrade',
        resetsAt: e?.resets_at,
      };
    }
    case 'ai_not_included':
      return { code, text: 'Your plan does not include the AI assistant.', next: 'upgrade' };
    case 'ai_paused':
      return { code, text: 'The assistant is paused. Contact us.', next: 'contact' };
    case 'ai_guardrail_blocked':
      return { code, text: e?.message || 'This message was blocked.', next: null };
    case 'ai_unavailable':
      return { code, text: "No response. This message wasn't counted.", next: 'retry' };
    case 'ai_no_access':
      return { code, text: 'You do not have access to this. Ask your company admin.', next: 'admin' };
    case 'ai_request_in_progress':
      return { code, text: 'Still working on your last message. Keep waiting, then try again.', next: 'retry' };
    case 'ai_slow_down':
      return {
        code,
        text: e?.retry_after ? `Too many messages at once. Wait ${e.retry_after} seconds and try again.` : 'Too many messages at once. Wait a moment and try again.',
        next: 'retry',
        retryAfter: e?.retry_after,
      };
    default:
      return { code, text: "Couldn't send. Check your connection and try again.", next: 'retry' };
  }
};

/** Banner for the current allowance, or null when nothing needs saying. */
export const describeUsage = (u: UsageResponse | null): AiProblem | null => {
  if (!u) return null;
  const date = formatResetDate(u.resets_at);
  switch (u.state) {
    case 'near_limit': {
      const left = u.messages_limit == null ? null : Math.max(0, u.messages_limit - u.messages_used);
      return left == null ? null : { code: 'near_limit', text: `${left} AI messages left until ${date}`, next: null, resetsAt: u.resets_at };
    }
    case 'limit_reached':
      return { code: 'ai_limit_reached', text: `You've used all your AI messages for this month. They reset on ${date}.`, next: 'upgrade', resetsAt: u.resets_at };
    case 'not_included':
      return { code: 'ai_not_included', text: 'Your plan does not include the AI assistant.', next: 'upgrade' };
    case 'paused':
      return { code: 'ai_paused', text: 'The assistant is paused. Contact us.', next: 'contact' };
    default:
      return null;
  }
};
