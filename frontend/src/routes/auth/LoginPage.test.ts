// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { tick } from 'svelte';
import { cleanup, fireEvent, render, screen } from '@testing-library/svelte';

vi.hoisted(() => {
  if (typeof window !== 'undefined' && !window.matchMedia) {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      configurable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn()
      }))
    });
  }
});

import LoginPage from './LoginPage.svelte';

describe('LoginPage', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    window.scrollTo = vi.fn();
    Element.prototype.animate = vi.fn().mockReturnValue({
      onfinish: null,
      cancel: vi.fn(),
      finish: vi.fn()
    } as unknown as Animation);
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('renders the 4 SVG geometric characters with grain filter and login form', () => {
    const { container } = render(LoginPage);

    expect(container.querySelector('#ss-character-grain')).toBeTruthy();
    expect(container.querySelector('rect[fill="#6C3CE9"]')).toBeTruthy();
    expect(container.querySelector('rect[fill="#FF4F8B"]')).toBeTruthy();
    expect(container.querySelector('path[fill="#FF7A2F"]')).toBeTruthy();
    expect(container.querySelector('path[fill="#FFD23F"]')).toBeTruthy();

    expect(screen.getByRole('heading', { name: 'Welcome back!' })).toBeTruthy();
    expect(screen.getByLabelText('Email or Username')).toBeTruthy();
    expect(screen.getByLabelText('Password')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Log In' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Log in with Google' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'User (Maya Lin)' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Admin Console' })).toBeTruthy();
  });

  it('toggles password visibility for privacy mode', async () => {
    render(LoginPage);

    const passwordInput = screen.getByLabelText('Password') as HTMLInputElement;
    expect(passwordInput.type).toBe('password');

    const toggleBtn = screen.getByRole('button', { name: 'Show password' });
    await fireEvent.click(toggleBtn);
    expect(passwordInput.type).toBe('text');
    expect(screen.getByRole('button', { name: 'Hide password' }).getAttribute('aria-pressed')).toBe('true');

    await fireEvent.click(screen.getByRole('button', { name: 'Hide password' }));
    expect(passwordInput.type).toBe('password');
  });

  it('shows error state on invalid credentials and resets when user types again', async () => {
    render(LoginPage);

    const emailInput = screen.getByLabelText('Email or Username');
    const passwordInput = screen.getByLabelText('Password');

    await fireEvent.input(emailInput, { target: { value: 'demo@example.com' } });
    await fireEvent.input(passwordInput, { target: { value: 'wrongpass' } });
    await fireEvent.click(screen.getByRole('button', { name: 'Log In' }));

    expect(screen.getByRole('alert')).toBeTruthy();
    const shakenPasswordInput = screen.getByLabelText('Password');
    expect(shakenPasswordInput.getAttribute('aria-invalid')).toBe('true');
    expect(shakenPasswordInput.className).toContain('border-[#EF4444]');

    await fireEvent.input(shakenPasswordInput, { target: { value: 'password123' } });
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByLabelText('Password').getAttribute('aria-invalid')).toBe('false');
  });

  it('transitions to authenticated confirmation view on valid demo credentials', async () => {
    render(LoginPage);

    await fireEvent.input(screen.getByLabelText('Email or Username'), {
      target: { value: 'demo@example.com' }
    });
    await fireEvent.input(screen.getByLabelText('Password'), {
      target: { value: 'password123' }
    });
    await fireEvent.click(screen.getByRole('button', { name: 'Log In' }));

    vi.advanceTimersByTime(800);
    await tick();

    expect(screen.getByText('Continue to Dashboard')).toBeTruthy();
    expect(screen.getByText('demo@example.com')).toBeTruthy();
  });
});
