import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../context/AuthContext.jsx';
import { ToastProvider } from '../context/ToastContext.jsx';
import AuthPage from './AuthPage.jsx';
import api from '../services/api.js';

vi.mock('../services/api.js', () => ({ default: { post: vi.fn() } }));

function renderPage() {
  return render(<AuthProvider><ToastProvider><MemoryRouter initialEntries={['/register']}><AuthPage /></MemoryRouter></ToastProvider></AuthProvider>);
}

describe('registration form', () => {
  beforeEach(() => vi.clearAllMocks());

  it('shows field validation and does not send invalid registration data', () => {
    renderPage();
    fireEvent.click(screen.getByRole('button', { name: /create your account/i }));
    expect(screen.getByText('Enter your name (at least 2 characters).')).toBeInTheDocument();
    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument();
    expect(screen.getByText('Use at least 8 characters.')).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
  });
});
