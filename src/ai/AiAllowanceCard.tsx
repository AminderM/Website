import React, { useEffect, useState } from 'react';
import '../components/marketing/chat.css';
import { ai } from './client';
import { describeUsage, formatResetDate } from './messages';
import type { UsageResponse } from './types';

/* "AI allowance" card for the Account page. Every number comes from GET /api/ai/usage; nothing is typed
   into the plan table. Upgrade uses the page's existing Stripe checkout. */

const fmt = (n: number) => n.toLocaleString('en-CA');

const AiAllowanceCard: React.FC<{ onUpgrade: () => void; upgrading?: boolean }> = ({ onUpgrade, upgrading }) => {
  const [usage, setUsage] = useState<UsageResponse | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    ai.usage()
      .then(u => { if (live) setUsage(u); })
      .catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, []);

  const pct = usage && usage.messages_limit ? Math.min(100, Math.round((usage.messages_used / usage.messages_limit) * 100)) : 0;
  const note = describeUsage(usage);

  return (
    <section className="mk-panel ai-allowance" aria-labelledby="ai-allowance-title" data-testid="ai-allowance">
      <h2 id="ai-allowance-title" className="mk-h3 mk-h3--sm" style={{ marginBottom: 16 }}>AI allowance</h2>
      {failed && <p className="mk-body">Your AI allowance could not be loaded. Try again later.</p>}
      {!failed && !usage && <p className="mk-body">Loading…</p>}
      {usage && (
        <>
          <p className="mk-mono" style={{ margin: '0 0 12px' }}>{usage.plan_name}</p>
          <dl className="ai-allowance__grid">
            <div>
              <dt className="mk-label">Messages used</dt>
              <dd data-testid="ai-used">{fmt(usage.messages_used)}</dd>
            </div>
            <div>
              <dt className="mk-label">Monthly limit</dt>
              <dd data-testid="ai-limit">{usage.messages_limit == null ? 'No limit' : fmt(usage.messages_limit)}</dd>
            </div>
            <div>
              <dt className="mk-label">Resets</dt>
              <dd data-testid="ai-resets">{formatResetDate(usage.resets_at)}</dd>
            </div>
          </dl>
          {usage.messages_limit != null && (
            <div
              className="ai-allowance__bar"
              role="progressbar"
              aria-label="AI messages used this month"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={pct}
            >
              <span style={{ width: `${pct}%` }} />
            </div>
          )}
          {note && <p className="mk-body" style={{ marginTop: 12 }} role="status">{note.text}</p>}
          {usage.can_manage_plan && (
            <button type="button" className="mk-btn mk-btn--primary" style={{ marginTop: 16 }} onClick={onUpgrade} disabled={upgrading}>
              {upgrading ? 'Loading…' : 'Upgrade'}
            </button>
          )}
        </>
      )}
    </section>
  );
};

export default AiAllowanceCard;
