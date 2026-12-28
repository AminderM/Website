import React from 'react';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { ThemeProvider } from '../../contexts/ThemeContext';

// Use the sample client (agreement shapes) instead of the network.
jest.mock('../client', () => {
  const actual = jest.requireActual('../client');
  const { sampleApi } = jest.requireActual('../sample');
  return { ...actual, ai: { ...sampleApi } };
});

// eslint-disable-next-line import/first
import ChatPage from '../../pages/ChatPage';
// eslint-disable-next-line import/first
import { ai } from '../client';
// eslint-disable-next-line import/first
import { sampleApi } from '../sample';
// eslint-disable-next-line import/first
import { ApiError } from '../../utils/apiFetch';

let where = '';
const Where = () => { where = useLocation().search; return null; };

const renderAt = (url = '/chat') =>
  render(
    <HelmetProvider>
      <ThemeProvider>
        <MemoryRouter initialEntries={[url]}>
          <Routes>
            <Route path="/chat" element={<><ChatPage /><Where /></>} />
            <Route path="/account" element={<p>account page</p>} />
          </Routes>
        </MemoryRouter>
      </ThemeProvider>
    </HelmetProvider>,
  );

beforeEach(() => {
  window.localStorage.clear();
  Object.assign(ai, sampleApi);
});

test('empty page: three starters (IFTA, border, rate), the AI notice and the warning', async () => {
  renderAt();
  const starters = screen.getAllByRole('button').filter(b => b.className === 'ai-starter');
  expect(starters).toHaveLength(3);
  expect(starters[0].textContent).toMatch(/IFTA/);
  expect(starters[1].textContent).toMatch(/border/i);
  expect(starters[2].textContent).toMatch(/rate/i);
  expect(screen.getByText(/You are chatting with an AI/)).toBeInTheDocument();
  expect(screen.getByText("Check important answers. Don't enter SINs, licence numbers or bank details.")).toBeInTheDocument();
  await waitFor(() => expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('AI assistant'));
});

test('name and logo come from the brand endpoint; a failure shows "AI assistant" with no logo', async () => {
  const logo = 'data:image/png;base64,iVBORw0KGgo=';
  ai.brand = jest.fn().mockResolvedValue({ name: 'Brand From API', logo_slate: logo, logo_light: logo });
  const { container, unmount } = renderAt();
  await waitFor(() => expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Brand From API'));
  expect(container.querySelector('.ai-chat__brand img')?.getAttribute('src')).toBe(logo);
  unmount();

  ai.brand = jest.fn().mockRejectedValue(new Error('down'));
  const second = renderAt();
  await act(async () => {});
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('AI assistant');
  expect(second.container.querySelector('.ai-chat__brand img')).toBeNull();
});

test('asking sends product "website" and context null, shows the answer with its source, and survives a reload', async () => {
  const spy = jest.spyOn(ai, 'chat');
  const { unmount } = renderAt();
  fireEvent.click(screen.getAllByRole('button').find(b => /IFTA/.test(b.textContent || ''))!);
  await screen.findByText(/Distance driven in each state/);
  expect(spy).toHaveBeenCalledWith(expect.objectContaining({ product: 'website', context: null, conversation_id: null }));
  expect(spy.mock.calls[0][0].request_id).toMatch(/^[0-9a-f-]{36}$/);
  expect(screen.getByText(/Source:/)).toBeInTheDocument();
  await waitFor(() => expect(where).toMatch(/c=c_/));
  const url = `/chat${where}`;
  unmount();

  const again = renderAt(url); // a reload of the same address
  await screen.findByText(/Distance driven in each state/);
  expect(again.container.querySelector('.ai-q')?.textContent).toBe('What records do I need to keep for IFTA?');
});

test('a failed send keeps the text, says it was not counted, and Try again reuses the request_id', async () => {
  const spy = jest.spyOn(ai, 'chat').mockRejectedValueOnce(
    new ApiError('The assistant did not respond.', { status: 503, code: 'ai_unavailable' }),
  );
  renderAt();
  const box = screen.getByLabelText('Your question') as HTMLTextAreaElement;
  fireEvent.change(box, { target: { value: 'Border question please' } });
  fireEvent.click(screen.getByRole('button', { name: 'Send' }));
  await screen.findByText("No response. This message wasn't counted.");
  expect(box.value).toBe('Border question please');
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
  await screen.findByText(/send an ACE eManifest/);
  expect(spy).toHaveBeenCalledTimes(2);
  expect(spy.mock.calls[1][0].request_id).toBe(spy.mock.calls[0][0].request_id);
});

test('each error code shows the table wording', async () => {
  renderAt();
  const box = screen.getByLabelText('Your question') as HTMLTextAreaElement;
  const sendText = async (t: string) => {
    fireEvent.change(box, { target: { value: t } });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));
  };
  await sendText('help [sample:ai_guardrail_blocked]');
  await screen.findByText('This message asks for something the assistant cannot help with.');
  expect(box.value).toBe('help [sample:ai_guardrail_blocked]');
  await sendText('x [sample:ai_paused]');
  await screen.findByText('The assistant is paused. Contact us.');
  await sendText('x [sample:ai_limit_reached]');
  await screen.findByText(/They reset on February 1/);
  expect(screen.getAllByRole('button', { name: 'Upgrade' }).length).toBeGreaterThan(0);
  await sendText('x [sample:ai_not_included]');
  await screen.findByText('Your plan does not include the AI assistant.');
});

test('near the limit the page says how many messages are left', async () => {
  renderAt();
  await screen.findByText(/AI messages left until February 1/);
});

test('thumbs up and down send feedback; Delete conversation removes it', async () => {
  const fb = jest.spyOn(ai, 'feedback');
  renderAt();
  fireEvent.click(screen.getAllByRole('button').find(b => /rate/i.test(b.textContent || '') && b.className === 'ai-starter')!);
  await screen.findByText(/cost per mile/);
  fireEvent.click(screen.getByRole('button', { name: 'Helpful' }));
  expect(screen.getByRole('button', { name: 'Helpful' })).toHaveAttribute('aria-pressed', 'true');
  expect(fb).toHaveBeenCalledWith(expect.stringMatching(/^m_/), { rating: 'up' });
  fireEvent.click(screen.getByRole('button', { name: 'Not helpful' }));
  expect(fb).toHaveBeenLastCalledWith(expect.stringMatching(/^m_/), { rating: 'down' });

  fireEvent.click(screen.getByRole('button', { name: 'Delete conversation' }));
  fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
  await waitFor(() => expect(where).toBe(''));
  expect((await sampleApi.conversations()).conversations).toHaveLength(0);
});

test('answers with HTML are shown as text; no uploads, voice or load actions on the page', async () => {
  ai.chat = jest.fn().mockResolvedValue({
    conversation_id: 'c_x', message_id: 'm_x', reply: '<script>window.__ran=1</script><b>hi</b>',
    sources: [{ title: 'Bad link', url: 'javascript:alert(1)' }], actions: [], notices: [{ rule: 'private_info', message: 'A licence number was hidden before sending.' }],
    usage: { messages_used: 1, messages_limit: 1000, resets_at: '2027-02-01T05:00:00Z' },
  });
  const { container } = renderAt();
  fireEvent.change(screen.getByLabelText('Your question'), { target: { value: 'hi' } });
  fireEvent.click(screen.getByRole('button', { name: 'Send' }));
  await screen.findByText('A licence number was hidden before sending.');
  expect(container.querySelector('.ai-a script, .ai-a b')).toBeNull();
  expect(container.querySelector('.ai-a')?.textContent).toContain('<script>');
  expect(container.querySelector('.ai-source')?.textContent).toContain('Bad link');
  expect(container.querySelector('.ai-source a')).toBeNull();
  expect((window as any).__ran).toBeUndefined();
  expect(container.querySelector('input[type="file"]')).toBeNull();
  expect(screen.queryByRole('button', { name: /voice|microphone|record|load/i })).toBeNull();
});

test('Enter sends and the composer is keyboard reachable', async () => {
  const spy = jest.spyOn(ai, 'chat');
  renderAt();
  const box = screen.getByLabelText('Your question');
  fireEvent.change(box, { target: { value: 'What about IFTA?' } });
  fireEvent.keyDown(box, { key: 'Enter' });
  await screen.findByText(/Distance driven in each state/);
  expect(spy).toHaveBeenCalledTimes(1);
});
