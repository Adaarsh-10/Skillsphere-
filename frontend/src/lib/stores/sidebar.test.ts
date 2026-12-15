// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SidebarStore } from './sidebar.svelte';

describe('SidebarStore', () => {
  let store: SidebarStore;

  beforeEach(() => {
    vi.useFakeTimers();
    store = new SidebarStore();
    store.resetForTest();
    Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 1280 });
  });

  afterEach(() => {
    store.resetForTest();
    vi.useRealTimers();
  });

  it('defaults to expanded and pinned on desktop', () => {
    const cleanup = store.init();
    expect(store.viewport).toBe('desktop');
    expect(store.expanded).toBe(true);
    expect(store.collapsed).toBe(false);
    expect(store.pinned).toBe(true);
    expect(store.autoHideEnabled).toBe(false);
    expect(store.isAutoHideActive).toBe(false);
    expect(store.isVisible).toBe(true);
    cleanup();
  });

  it('supports collapsed and pinned state', () => {
    const cleanup = store.init();
    store.toggleCollapse();
    expect(store.expanded).toBe(false);
    expect(store.collapsed).toBe(true);
    expect(store.pinned).toBe(true);
    expect(store.isVisible).toBe(true);
    cleanup();
  });

  it('supports expanded and auto-hide enabled, hiding after delay and revealing on hover', () => {
    const cleanup = store.init();
    store.setPinned(false);
    expect(store.pinned).toBe(false);
    expect(store.autoHideEnabled).toBe(true);
    expect(store.isAutoHideActive).toBe(true);
    expect(store.isVisible).toBe(true); // stays revealed immediately after unpinning

    store.scheduleHide(250);
    expect(store.isVisible).toBe(true);

    vi.advanceTimersByTime(249);
    expect(store.isVisible).toBe(true);

    vi.advanceTimersByTime(1);
    expect(store.isVisible).toBe(false);

    store.reveal();
    expect(store.isVisible).toBe(true);
    cleanup();
  });

  it('cancels scheduled hide when cursor re-enters', () => {
    const cleanup = store.init();
    store.setAutoHide(true);
    store.scheduleHide(250);
    vi.advanceTimersByTime(150);
    store.reveal();
    vi.advanceTimersByTime(200);
    expect(store.isVisible).toBe(true);
    cleanup();
  });

  it('does not auto-hide while an interaction or modal is active', () => {
    const cleanup = store.init();
    store.setAutoHide(true);
    store.beginInteraction();
    store.scheduleHide(200);
    vi.advanceTimersByTime(300);
    expect(store.isVisible).toBe(true);
    store.endInteraction();

    const modal = document.createElement('div');
    modal.setAttribute('aria-modal', 'true');
    document.body.appendChild(modal);

    store.scheduleHide(200);
    vi.advanceTimersByTime(300);
    expect(store.isVisible).toBe(true);

    modal.remove();
    cleanup();
  });

  it('toggles collapse/expand independently of auto-hide mode', () => {
    const cleanup = store.init();
    store.setAutoHide(true);
    expect(store.expanded).toBe(true);

    store.toggleCollapse();
    expect(store.expanded).toBe(false);
    expect(store.autoHideEnabled).toBe(true);
    expect(store.pinned).toBe(false);

    store.toggleCollapse();
    expect(store.expanded).toBe(true);
    expect(store.autoHideEnabled).toBe(true);
    cleanup();
  });

  it('handles tablet and mobile viewports without hover auto-hide', () => {
    Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 900 });
    const cleanup = store.init();
    expect(store.viewport).toBe('tablet');
    expect(store.expanded).toBe(false); // tablet defaults to collapsed for space efficiency
    expect(store.isAutoHideActive).toBe(false);

    store.toggleCollapse();
    expect(store.expanded).toBe(true);

    Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 390 });
    window.dispatchEvent(new Event('resize'));
    expect(store.viewport).toBe('mobile');
    expect(store.isVisible).toBe(false);

    store.openMobileDrawer();
    expect(store.mobileDrawerOpen).toBe(true);
    expect(store.isVisible).toBe(true);

    store.closeMobileDrawer();
    expect(store.mobileDrawerOpen).toBe(false);
    expect(store.isVisible).toBe(false);
    cleanup();
  });
});
