class RouterStore {
  path = $state(typeof window !== 'undefined' ? window.location.pathname : '/');
  search = $state(typeof window !== 'undefined' ? window.location.search : '');

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('popstate', () => {
        this.path = window.location.pathname;
        this.search = window.location.search;
      });
    }
  }

  navigate(to: string, replace = false) {
    if (typeof window === 'undefined') return;
    const url = new URL(to, window.location.origin);
    if (replace) {
      window.history.replaceState({}, '', url.pathname + url.search);
    } else {
      window.history.pushState({}, '', url.pathname + url.search);
    }
    this.path = url.pathname;
    this.search = url.search;
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }

  matches(pattern: string): Record<string, string> | null {
    const cleanPath = this.path.replace(/\/+$/, '') || '/';
    const cleanPattern = pattern.replace(/\/+$/, '') || '/';
    const pathParts = cleanPath.split('/');
    const patParts = cleanPattern.split('/');
    if (pathParts.length !== patParts.length) return null;

    const params: Record<string, string> = {};
    for (let i = 0; i < patParts.length; i++) {
      const p = patParts[i];
      const v = pathParts[i];
      if (p.startsWith(':')) {
        params[p.slice(1)] = decodeURIComponent(v);
      } else if (p !== v) {
        return null;
      }
    }
    return params;
  }
}

export const router = new RouterStore();
