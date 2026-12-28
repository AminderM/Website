import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import SEO from '../components/SEO';
import { useTheme } from '../contexts/ThemeContext';
import { ai, AI_SAMPLE_DATA, newRequestId } from '../ai/client';
import { AiProblem, describeError, describeUsage } from '../ai/messages';
import SafeText, { safeHref } from '../ai/SafeText';
import { useBrand } from '../ai/useBrand';
import type { AiNotice, AiSource, ConversationSummary, UsageResponse } from '../ai/types';
import { chatCopy as copy } from '../content/chat';
import '../components/marketing/chat.css';

interface Msg {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  sources?: AiSource[];
  notices?: AiNotice[];
  rating?: 'up' | 'down';
}

/** The message being sent, kept so Try again reuses the same request_id and text. */
interface Pending {
  requestId: string;
  text: string;
  conversationId: string | null;
}

const ChatPage: React.FC = () => {
  const brand = useBrand();
  const { iaTheme } = useTheme();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const activeId = params.get('c');

  const [list, setList] = useState<ConversationSummary[]>([]);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [pending, setPending] = useState<Pending | null>(null);
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState<AiProblem | null>(null);
  const [usage, setUsage] = useState<UsageResponse | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const refreshList = useCallback(() => {
    ai.conversations().then(r => setList(r.conversations)).catch(() => setList([]));
  }, []);

  useEffect(() => {
    refreshList();
    ai.usage().then(setUsage).catch(() => setUsage(null));
  }, [refreshList]);

  // Open the conversation named in the address (?c=…), so a reload shows it again.
  useEffect(() => {
    setConfirmDelete(false);
    setProblem(null);
    setLoadError(false);
    if (!activeId) { setMessages([]); return; }
    let live = true;
    ai.conversation(activeId)
      .then(c => {
        if (!live) return;
        setMessages(c.messages.map(m => ({ id: m.id, role: m.role, text: m.text, sources: m.sources, notices: m.notices })));
      })
      .catch(() => { if (live) { setMessages([]); setLoadError(true); } });
    return () => { live = false; };
  }, [activeId]);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, sending]);

  const openConversation = (id: string | null) => {
    setDrawer(false);
    setParams(id ? { c: id } : {}, { replace: false });
  };

  const send = async (p: Pending) => {
    setSending(true);
    setProblem(null);
    setPending(p);
    setInput('');
    setMessages(m => [...m.filter(x => x.id !== `pending-${p.requestId}`), { id: `pending-${p.requestId}`, role: 'user', text: p.text }]);
    try {
      const r = await ai.chat({ request_id: p.requestId, conversation_id: p.conversationId, product: 'website', context: null, message: p.text });
      setMessages(m => [
        ...m.map(x => (x.id === `pending-${p.requestId}` ? { ...x, id: `u-${r.message_id}` } : x)),
        { id: r.message_id, role: 'assistant', text: r.reply, sources: r.sources, notices: r.notices },
      ]);
      setPending(null);
      setUsage(u => {
        const base = u || { plan_name: '', documents_used: 0, documents_limit: null, can_manage_plan: false, state: 'ok' as const };
        const lim = r.usage.messages_limit;
        const used = r.usage.messages_used;
        const state = lim == null ? 'ok' : used >= lim ? 'limit_reached' : used >= lim * 0.8 ? 'near_limit' : 'ok';
        return { ...base, ...r.usage, state } as UsageResponse;
      });
      if (r.conversation_id !== activeId) setParams({ c: r.conversation_id }, { replace: true });
      refreshList();
    } catch (err) {
      // Keep the user's text so nothing is lost, and keep the request_id for Try again.
      setMessages(m => m.filter(x => x.id !== `pending-${p.requestId}`));
      setInput(p.text);
      const d = describeError(err);
      setProblem(d);
      // Only a retryable failure keeps the request_id; anything else gets a fresh one next time.
      if (d.next !== 'retry') setPending(null);
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  };

  const submit = (text: string) => {
    const t = text.trim();
    if (!t || sending) return;
    // Same text as the failed message → same request_id, so the Backend counts it once.
    const reuse = pending && pending.text === t && pending.conversationId === activeId;
    send(reuse ? pending! : { requestId: newRequestId(), text: t, conversationId: activeId });
  };

  const retry = () => { if (pending) send(pending); };

  const rate = (id: string, rating: 'up' | 'down') => {
    setMessages(m => m.map(x => (x.id === id ? { ...x, rating } : x)));
    ai.feedback(id, rating === 'up' ? { rating: 'up' } : { rating: 'down' }).catch(() => {});
  };

  const remove = async () => {
    if (!activeId) return;
    try {
      await ai.deleteConversation(activeId);
      setList(l => l.filter(c => c.id !== activeId));
      openConversation(null);
    } catch (err) {
      setProblem(describeError(err));
    }
    setConfirmDelete(false);
  };

  const banner = describeUsage(usage);
  const logo = iaTheme === 'light' ? brand.logoLight || brand.logoSlate : brand.logoSlate || brand.logoLight;
  const nextStep = (p: AiProblem) => {
    if (p.next === 'retry' && pending) return <button type="button" className="ai-btn ai-btn--ghost" onClick={retry}>{copy.tryAgain}</button>;
    if (p.next === 'upgrade') return <button type="button" className="ai-btn" onClick={() => navigate('/account?tab=subscription')}>{copy.upgrade}</button>;
    if (p.next === 'contact') return <Link className="ai-btn ai-btn--ghost" to="/contact">{copy.contact}</Link>;
    return null;
  };

  const conversations = (
    <nav className="ai-convs" aria-label={copy.conversations}>
      <button type="button" className="ai-btn ai-convs__new" onClick={() => openConversation(null)}>{copy.newChat}</button>
      {list.length ? (
        <ul>
          {list.map(c => (
            <li key={c.id}>
              <button type="button" aria-current={c.id === activeId ? 'page' : undefined} onClick={() => openConversation(c.id)}>
                {c.title}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="ai-mut">{copy.noConversations}</p>
      )}
    </nav>
  );

  return (
    <div className="ai-chat">
      {/* The assistant's name is deliberately kept out of the title and description for now. */}
      <SEO title={copy.seoTitle} description={copy.seoDescription} canonical="https://integratedtech.ca/chat" noIndex />

      <aside className="ai-chat__side" data-open={drawer}>
        {conversations}
      </aside>

      <section className="ai-chat__main" aria-labelledby="ai-chat-title">
        <header className="ai-chat__head">
          <div className="ai-chat__brand">
            {logo && <img src={logo} alt="" width={36} height={36} />}
            <h1 id="ai-chat-title">{brand.name}</h1>
          </div>
          <div className="ai-chat__headtools">
            {AI_SAMPLE_DATA && <span className="ai-sample">{copy.sampleData}</span>}
            <button
              type="button"
              className="ai-btn ai-btn--ghost ai-chat__drawerbtn"
              aria-expanded={drawer}
              onClick={() => setDrawer(v => !v)}
            >
              {copy.conversations}
            </button>
            {activeId && (confirmDelete ? (
              <span className="ai-confirm" role="group" aria-label={copy.deleteConfirm}>
                <span>{copy.deleteConfirm}</span>
                <button type="button" className="ai-btn ai-btn--danger" onClick={remove}>{copy.deleteYes}</button>
                <button type="button" className="ai-btn ai-btn--ghost" onClick={() => setConfirmDelete(false)}>{copy.cancel}</button>
              </span>
            ) : (
              <button type="button" className="ai-btn ai-btn--ghost" onClick={() => setConfirmDelete(true)}>{copy.delete}</button>
            ))}
          </div>
        </header>
        <p className="ai-chat__isai">{copy.isAi}</p>

        {banner && (
          <div className={`ai-banner${banner.next ? ' ai-banner--stop' : ''}`} role="status">
            <span>{banner.text}</span>
            {banner.next === 'upgrade' && <button type="button" className="ai-btn" onClick={() => navigate('/account?tab=subscription')}>{copy.upgrade}</button>}
            {banner.next === 'contact' && <Link className="ai-btn ai-btn--ghost" to="/contact">{copy.contact}</Link>}
          </div>
        )}

        <div className="ai-log" ref={logRef} role="log" aria-live="polite" aria-label={copy.conversationLabel}>
          {loadError && <p className="ai-mut">{copy.loadError}</p>}
          {!messages.length && !loadError && (
            <div className="ai-starters">
              <p className="ai-mut">{copy.startersLead}</p>
              {copy.starters.map(s => (
                <button key={s} type="button" className="ai-starter" onClick={() => submit(s)} disabled={sending}>{s}</button>
              ))}
            </div>
          )}
          {messages.map(m => (m.role === 'user' ? (
            <div key={m.id} className="ai-q"><p>{m.text}</p></div>
          ) : (
            <div key={m.id} className="ai-a">
              <SafeText text={m.text} className="ai-a__text" />
              {!!m.notices?.length && (
                <ul className="ai-notices">
                  {m.notices.map((n, i) => <li key={i}>{n.message}</li>)}
                </ul>
              )}
              {!!m.sources?.length && (
                <p className="ai-source">
                  {copy.source}{' '}
                  {m.sources.map((s, i) => {
                    const href = safeHref(s.url);
                    return (
                      <React.Fragment key={i}>
                        {i > 0 && '; '}
                        {href ? <a href={href} target="_blank" rel="noopener noreferrer">{s.title}</a> : s.title}
                      </React.Fragment>
                    );
                  })}
                </p>
              )}
              <div className="ai-rate" role="group" aria-label={copy.rateLabel}>
                <button type="button" aria-pressed={m.rating === 'up'} aria-label={copy.helpful} onClick={() => rate(m.id, 'up')}>
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M7 10v11H3V10h4zm0 0l4-8a3 3 0 0 1 3 3v4h6a2 2 0 0 1 2 2.3l-1.4 8A2 2 0 0 1 18.6 21H7" /></svg>
                </button>
                <button type="button" aria-pressed={m.rating === 'down'} aria-label={copy.notHelpful} onClick={() => rate(m.id, 'down')}>
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M17 14V3h4v11h-4zm0 0l-4 8a3 3 0 0 1-3-3v-4H4a2 2 0 0 1-2-2.3l1.4-8A2 2 0 0 1 5.4 3H17" /></svg>
                </button>
              </div>
            </div>
          )))}
          {sending && <p className="ai-mut ai-typing">{copy.thinking}</p>}
        </div>

        {problem && (
          <div className="ai-problem" role="alert">
            <span>{problem.text}</span>
            {nextStep(problem)}
          </div>
        )}

        <form className="ai-ask" onSubmit={e => { e.preventDefault(); submit(input); }}>
          <label htmlFor="ai-input" className="ai-sr">{copy.inputLabel}</label>
          <textarea
            id="ai-input"
            ref={inputRef}
            rows={1}
            value={input}
            placeholder={copy.placeholder}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(input); } }}
          />
          <button type="submit" className="ai-btn ai-btn--send" disabled={sending || !input.trim()}>{copy.send}</button>
        </form>
        <p className="ai-disclaimer">{copy.disclaimer}</p>
      </section>
    </div>
  );
};

export default ChatPage;
