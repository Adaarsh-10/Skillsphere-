const STORAGE_KEY = 'skillsphere:sidebar:v1';
const DEFAULT_HIDE_DELAY_MS = 280;

export type ViewportKind = 'mobile' | 'tablet' | 'desktop';

interface PersistedSidebarState {
  expanded: boolean;
  pinned: boolean;
}

function detectViewport(): ViewportKind {
  if (typeof window === 'undefined') return 'desktop';
  const width = window.innerWidth;
  if (width < 768) return 'mobile';
  if (width < 1024) return 'tablet';
  return 'desktop';
}

function loadPersistedState(): PersistedSidebarState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedSidebarState>;
    if (typeof parsed.expanded === 'boolean' && typeof parsed.pinned === 'boolean') {
      return { expanded: parsed.expanded, pinned: parsed.pinned };
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

function savePersistedState(state: PersistedSidebarState) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

export class SidebarStore {
  expanded = $state(true);
  collapsed = $derived(!this.expanded);
  pinned = $state(true);
  autoHideEnabled = $state(false);
  mobileDrawerOpen = $state(false);

  isRevealed = $state(false);
  viewport = $state<ViewportKind>('desktop');
  activeInteractions = $state(0);

  private hideTimer: ReturnType<typeof setTimeout> | null = null;
  private initialized = false;

  isAutoHideActive = $derived(
    this.autoHideEnabled && !this.pinned && this.viewport === 'desktop'
  );

  isVisible = $derived(
    this.viewport === 'mobile'
      ? this.mobileDrawerOpen
      : this.isAutoHideActive
        ? this.isRevealed || this.activeInteractions > 0
        : true
  );

  init(): () => void {
    if (typeof window === 'undefined') return () => {};

    const initialViewport = detectViewport();
    this.viewport = initialViewport;

    if (!this.initialized) {
      this.initialized = true;
      const persisted = loadPersistedState();
      if (persisted) {
        this.expanded = persisted.expanded;
        this.pinned = persisted.pinned;
        this.autoHideEnabled = !persisted.pinned;
      } else {
        this.expanded = initialViewport !== 'tablet';
        this.pinned = true;
        this.autoHideEnabled = false;
      }
    }

    const handleResize = () => {
      const next = detectViewport();
      if (next !== this.viewport) {
        this.viewport = next;
        if (next !== 'mobile' && this.mobileDrawerOpen) {
          this.mobileDrawerOpen = false;
        }
        if (next !== 'desktop') {
          this.cancelHide();
          this.isRevealed = false;
        }
      }
    };

    window.addEventListener('resize', handleResize, { passive: true });
    return () => {
      window.removeEventListener('resize', handleResize);
      this.cancelHide();
    };
  }

  toggleCollapse() {
    this.setExpanded(!this.expanded);
  }

  setExpanded(value: boolean) {
    this.expanded = value;
    savePersistedState({ expanded: this.expanded, pinned: this.pinned });
  }

  togglePin() {
    this.setPinned(!this.pinned);
  }

  setPinned(value: boolean) {
    this.cancelHide();
    this.pinned = value;
    this.autoHideEnabled = !value;
    // Keep sidebar revealed immediately after unpinning until cursor leaves
    this.isRevealed = !value;
    savePersistedState({ expanded: this.expanded, pinned: this.pinned });
  }

  setAutoHide(enabled: boolean) {
    this.setPinned(!enabled);
  }

  openMobileDrawer() {
    this.mobileDrawerOpen = true;
  }

  closeMobileDrawer() {
    this.mobileDrawerOpen = false;
  }

  toggleMobileDrawer() {
    this.mobileDrawerOpen = !this.mobileDrawerOpen;
  }

  reveal() {
    this.cancelHide();
    if (this.isAutoHideActive) {
      this.isRevealed = true;
    }
  }

  cancelHide() {
    if (this.hideTimer !== null) {
      clearTimeout(this.hideTimer);
      this.hideTimer = null;
    }
  }

  hasBlockingOverlay(): boolean {
    if (typeof document === 'undefined') return false;
    return document.querySelector('[aria-modal="true"]') !== null;
  }

  scheduleHide(delayMs = DEFAULT_HIDE_DELAY_MS) {
    this.cancelHide();
    if (!this.isAutoHideActive) return;
    if (this.activeInteractions > 0 || this.hasBlockingOverlay()) return;

    this.hideTimer = setTimeout(() => {
      this.hideTimer = null;
      if (!this.isAutoHideActive) return;
      if (this.activeInteractions > 0 || this.hasBlockingOverlay()) return;
      this.isRevealed = false;
    }, delayMs);
  }

  beginInteraction() {
    this.activeInteractions += 1;
    this.cancelHide();
  }

  endInteraction() {
    this.activeInteractions = Math.max(0, this.activeInteractions - 1);
  }

  resetForTest() {
    this.cancelHide();
    this.expanded = true;
    this.pinned = true;
    this.autoHideEnabled = false;
    this.mobileDrawerOpen = false;
    this.isRevealed = false;
    this.viewport = 'desktop';
    this.activeInteractions = 0;
    this.initialized = false;
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore
      }
    }
  }
}

export const sidebarStore = new SidebarStore();
