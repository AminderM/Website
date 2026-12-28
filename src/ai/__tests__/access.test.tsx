import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

jest.mock('../../contexts/AuthContext', () => ({ useAuth: jest.fn() }));
jest.mock('../client', () => {
  const actual = jest.requireActual('../client');
  const { sampleApi } = jest.requireActual('../sample');
  return { ...actual, ai: { ...sampleApi } };
});

// eslint-disable-next-line import/first
import { useAuth } from '../../contexts/AuthContext';
// eslint-disable-next-line import/first
import ProtectedRoute from '../../components/ProtectedRoute';
// eslint-disable-next-line import/first
import AiAllowanceCard from '../AiAllowanceCard';
// eslint-disable-next-line import/first
import { ai } from '../client';

test('a signed-out visitor to /chat is sent to sign in', () => {
  (useAuth as jest.Mock).mockReturnValue({ isAuthenticated: false, isLoading: false });
  render(
    <MemoryRouter initialEntries={['/chat']}>
      <Routes>
        <Route path="/chat" element={<ProtectedRoute><p>chat page</p></ProtectedRoute>} />
        <Route path="/login" element={<p>sign in page</p>} />
      </Routes>
    </MemoryRouter>,
  );
  expect(screen.getByText('sign in page')).toBeInTheDocument();
  expect(screen.queryByText('chat page')).toBeNull();
});

test('a signed-in user reaches /chat', () => {
  (useAuth as jest.Mock).mockReturnValue({ isAuthenticated: true, isLoading: false });
  render(
    <MemoryRouter initialEntries={['/chat']}>
      <Routes>
        <Route path="/chat" element={<ProtectedRoute><p>chat page</p></ProtectedRoute>} />
        <Route path="/login" element={<p>sign in page</p>} />
      </Routes>
    </MemoryRouter>,
  );
  expect(screen.getByText('chat page')).toBeInTheDocument();
});

test('AI allowance card shows used, limit and reset date from the API, and Upgrade uses the given checkout', async () => {
  ai.usage = jest.fn().mockResolvedValue({
    plan_name: 'Sample plan', state: 'near_limit', messages_used: 4120, messages_limit: 5000, documents_used: 96,
    documents_limit: 300, resets_at: '2027-02-01T17:00:00Z', can_manage_plan: true,
  });
  const onUpgrade = jest.fn();
  render(<AiAllowanceCard onUpgrade={onUpgrade} />);
  expect((await screen.findByTestId('ai-used')).textContent).toBe('4,120');
  expect(screen.getByTestId('ai-limit').textContent).toBe('5,000');
  expect(screen.getByTestId('ai-resets').textContent).toBe('February 1');
  expect(screen.getByText('880 AI messages left until February 1')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Upgrade' }));
  expect(onUpgrade).toHaveBeenCalled();
});

test('no limit, and no Upgrade button when the account cannot manage its plan', async () => {
  ai.usage = jest.fn().mockResolvedValue({
    plan_name: 'Team', state: 'ok', messages_used: 12, messages_limit: null, documents_used: 0, documents_limit: null,
    resets_at: '2027-02-01T17:00:00Z', can_manage_plan: false,
  });
  render(<AiAllowanceCard onUpgrade={() => {}} />);
  expect((await screen.findByTestId('ai-limit')).textContent).toBe('No limit');
  expect(screen.queryByRole('button', { name: 'Upgrade' })).toBeNull();
});
