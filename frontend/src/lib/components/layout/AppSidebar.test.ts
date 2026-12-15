// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { tick } from 'svelte';
import { cleanup, fireEvent, render, screen } from '@testing-library/svelte';
import AppSidebar from './AppSidebar.svelte';
import { sidebarStore } from '../../stores/sidebar.svelte';
import { router } from '../../stores/router.svelte';

describe('AppSidebar', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    sidebarStore.resetForTest();
    Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 1280 });
    window.scrollTo = vi.fn();
    router.navigate('/dashboard', true);
  });

  afterEach(() => {
    cleanup();
    sidebarStore.resetForTest();
    vi.useRealTimers();
  });

  it('renders expanded with navigation labels and active state on desktop', () => {
    render(AppSidebar);

    const aside = screen.getByLabelText('Application sidebar');
    expect(aside.getAttribute('data-expanded')).toBe('true');
    expect(aside.getAttribute('data-pinned')).toBe('true');

    const overviewLink = screen.getByRole('link', { name: 'Overview' });
    expect(overviewLink.getAttribute('aria-current')).toBe('page');
    expect(screen.getByText('Skill Exchange')).toBeTruthy();
  });

  it('collapses to icon-only mode and shows tooltip on hover', async () => {
    render(AppSidebar);

    const collapseBtn = screen.getByRole('button', { name: 'Collapse sidebar' });
    await fireEvent.click(collapseBtn);

    expect(sidebarStore.expanded).toBe(false);
    expect(screen.queryByText('Skill Exchange')).toBeNull();

    const skillsLink = screen.getByRole('link', { name: 'Skill Exchange' });
    await fireEvent.mouseEnter(skillsLink);

    const tooltip = screen.getByRole('tooltip');
    expect(tooltip.textContent).toContain('Skill Exchange');
  });

  it('enables auto-hide on unpin, hides on pointer leave, and reveals on left-edge hover', async () => {
    const { container } = render(AppSidebar);

    const pinBtn = screen.getByRole('button', { name: /Enable auto-hide/i });
    await fireEvent.click(pinBtn);

    expect(sidebarStore.pinned).toBe(false);
    expect(sidebarStore.autoHideEnabled).toBe(true);
    expect(sidebarStore.isVisible).toBe(true);

    const aside = screen.getByLabelText('Application sidebar');
    await fireEvent.pointerLeave(aside, { pointerType: 'mouse' });
    vi.advanceTimersByTime(300);
    await tick();

    expect(sidebarStore.isVisible).toBe(false);
    expect(aside.className).toContain('lg:-translate-x-full');

    const trigger = container.querySelector('.cursor-pointer');
    expect(trigger).toBeTruthy();
    await fireEvent.mouseEnter(trigger!);

    expect(sidebarStore.isVisible).toBe(true);
  });

  it('navigates while auto-hide is enabled without breaking active route', async () => {
    render(AppSidebar);

    await fireEvent.click(screen.getByRole('button', { name: /Enable auto-hide/i }));
    const academyLink = screen.getByRole('link', { name: 'Academy' });
    await fireEvent.click(academyLink);

    expect(router.path).toBe('/academy');
    expect(academyLink.getAttribute('aria-current')).toBe('page');
  });

  it('supports mobile slide-in drawer and closes on navigation item click', async () => {
    Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 390 });
    render(AppSidebar);

    sidebarStore.openMobileDrawer();
    await Promise.resolve();

    const aside = screen.getByLabelText('Application sidebar');
    expect(aside.className).toContain('translate-x-0');

    const partnersLink = screen.getByRole('link', { name: 'Find Mentors' });
    await fireEvent.click(partnersLink);

    expect(router.path).toBe('/partners');
    expect(sidebarStore.mobileDrawerOpen).toBe(false);
  });

  it('supports keyboard ArrowDown/ArrowUp navigation and Escape key', async () => {
    render(AppSidebar);

    const overviewLink = screen.getByRole('link', { name: 'Overview' });
    overviewLink.focus();

    await fireEvent.keyDown(overviewLink, { key: 'ArrowDown' });
    expect(document.activeElement?.getAttribute('href')).toBe('/profile');

    await fireEvent.keyDown(document.activeElement!, { key: 'ArrowUp' });
    expect(document.activeElement?.getAttribute('href')).toBe('/dashboard');

    (document.activeElement as HTMLElement)?.blur();
    sidebarStore.setAutoHide(true);
    await fireEvent.keyDown(window, { key: 'Escape' });
    await tick();
    expect(sidebarStore.isVisible).toBe(false);
  });
});
