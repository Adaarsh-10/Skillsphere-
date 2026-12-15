<script lang="ts">
  import type { Snippet } from 'svelte';
  import { onMount, tick } from 'svelte';
  import './PillNav.css';

  export interface PillNavItem {
    label: string;
    href?: string;
    ariaLabel?: string;
  }

  interface Props {
    items?: PillNavItem[];
    logo?: string | Snippet;
    logoAlt?: string;
    logoHref?: string;
    activeHref?: string;
    defaultActiveIndex?: number;
    onItemClick?: (item: PillNavItem, index: number, event: MouseEvent) => void;
    onLogoClick?: (event: MouseEvent) => void;
    theme?: 'dark' | 'light';
    layout?: 'split' | 'joined';
    size?: 'sm' | 'md' | 'lg';
    surface?: 'glass' | 'solid' | 'none';
    itemStyle?: 'pill' | 'plain';
    hoverEffect?: 'fill' | 'glide' | 'none';
    indicator?: 'dot' | 'pill' | 'none';
    highlightColor?: string;
    highlightTextColor?: string;
    barColor?: string;
    textColor?: string;
    bounce?: number;
    stretch?: number;
    intro?: boolean;
    collapse?: 'auto' | 'always' | 'never';
    onMenuToggle?: (open: boolean) => void;
    ariaLabel?: string;
    className?: string;
  }

  const THEMES = {
    dark: {
      '--pn-surface': 'rgba(38, 35, 46, 0.66)',
      '--pn-solid': '#26232e',
      '--pn-edge': 'rgba(255, 255, 255, 0.08)',
      '--pn-rim': 'rgba(255, 255, 255, 0.07)',
      '--pn-shadow': '0 22px 44px -20px rgba(0, 0, 0, 0.8), 0 6px 16px -8px rgba(0, 0, 0, 0.5)',
      '--pn-text': 'rgba(244, 244, 245, 0.64)',
      '--pn-strong': '#f4f4f5',
      '--pn-pill': 'linear-gradient(180deg, #ffffff 0%, #ebebf0 100%)',
      '--pn-pill-ink': '#121016',
      '--pn-pill-shadow': 'inset 0 1px 0 rgba(255, 255, 255, 0.9), 0 6px 16px -6px rgba(0, 0, 0, 0.6)',
      '--pn-dot': '#f4f4f5',
      '--pn-ring': 'rgba(244, 244, 245, 0.55)',
      '--pn-row-hover': 'rgba(255, 255, 255, 0.06)',
      '--pn-tile': 'linear-gradient(180deg, #3a3644 0%, #27242f 100%)',
      '--pn-tile-rim':
        'inset 0 0 0 1px rgba(255, 255, 255, 0.07), inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 4px 10px -4px rgba(0, 0, 0, 0.7)'
    },
    light: {
      '--pn-surface': 'rgba(240, 240, 243, 0.85)',
      '--pn-solid': '#f0f0f3',
      '--pn-edge': 'rgba(24, 24, 27, 0.07)',
      '--pn-rim': 'rgba(255, 255, 255, 0.95)',
      '--pn-shadow': '0 22px 44px -22px rgba(24, 24, 27, 0.3), 0 6px 16px -10px rgba(24, 24, 27, 0.16)',
      '--pn-text': 'rgba(24, 24, 27, 0.6)',
      '--pn-strong': '#18181b',
      '--pn-pill': 'linear-gradient(180deg, #2c2c31 0%, #18181b 100%)',
      '--pn-pill-ink': '#ffffff',
      '--pn-pill-shadow': 'inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 6px 14px -6px rgba(24, 24, 27, 0.45)',
      '--pn-dot': '#18181b',
      '--pn-ring': 'rgba(24, 24, 27, 0.45)',
      '--pn-row-hover': 'rgba(24, 24, 27, 0.05)',
      '--pn-tile': 'linear-gradient(180deg, #ffffff 0%, #f6f6f8 100%)',
      '--pn-tile-rim':
        'inset 0 0 0 1px rgba(24, 24, 27, 0.08), inset 0 1px 0 rgba(255, 255, 255, 1), 0 4px 10px -5px rgba(24, 24, 27, 0.25)'
    }
  } as const;

  const SIZES = {
    sm: {
      '--pn-h': '36px',
      '--pn-pad': '3px',
      '--pn-inner': '30px',
      '--pn-x': '12px',
      '--pn-font': '13px',
      '--pn-gap': '6px',
      '--pn-mark': '18px'
    },
    md: {
      '--pn-h': '44px',
      '--pn-pad': '4px',
      '--pn-inner': '36px',
      '--pn-x': '16px',
      '--pn-font': '14px',
      '--pn-gap': '8px',
      '--pn-mark': '22px'
    },
    lg: {
      '--pn-h': '52px',
      '--pn-pad': '5px',
      '--pn-inner': '42px',
      '--pn-x': '20px',
      '--pn-font': '15px',
      '--pn-gap': '10px',
      '--pn-mark': '26px'
    }
  } as const;

  const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)';
  const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

  function contrastInk(color: string | undefined): string | null {
    const hex = String(color || '').trim().replace('#', '');
    if (!/^([0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex)) return null;
    const full = hex.length === 3 ? hex.split('').map((c) => c + c).join('') : hex;
    const channel = (index: number) => {
      const value = parseInt(full.slice(index, index + 2), 16) / 255;
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    };
    const luminance = 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
    return luminance > 0.36 ? '#121016' : '#ffffff';
  }

  let {
    items = [],
    logo,
    logoAlt = 'Logo',
    logoHref = '#',
    activeHref,
    defaultActiveIndex = 0,
    onItemClick,
    onLogoClick,
    theme = 'dark',
    layout = 'split',
    size = 'md',
    surface = 'glass',
    itemStyle = 'pill',
    hoverEffect = 'fill',
    indicator = 'dot',
    highlightColor,
    highlightTextColor,
    barColor,
    textColor,
    bounce = 0.3,
    stretch = 0.5,
    intro = true,
    collapse = 'auto',
    onMenuToggle,
    ariaLabel = 'Main',
    className = ''
  }: Props = $props();

  const panelId = `pn-panel-${Math.random().toString(36).slice(2, 9)}`;

  let rootEl = $state<HTMLElement | null>(null);
  let barEl = $state<HTMLDivElement | null>(null);
  let trackEl = $state<HTMLDivElement | null>(null);
  let glideEl = $state<HTMLSpanElement | null>(null);
  let inkEl = $state<HTMLDivElement | null>(null);
  let dotEl = $state<HTMLSpanElement | null>(null);
  let logoEl = $state<HTMLSpanElement | null>(null);
  let markEl = $state<HTMLSpanElement | null>(null);
  let toggleEl = $state<HTMLButtonElement | null>(null);
  let panelEl = $state<HTMLDivElement | null>(null);
  let measureEl = $state<HTMLDivElement | null>(null);
  let measureListEl = $state<HTMLDivElement | null>(null);
  let slotEls = $state<(HTMLLIElement | null)[]>([]);

  let selected = $state(0);
  $effect(() => {
    selected = defaultActiveIndex;
  });

  let collapsed = $state(false);
  let open = $state(false);
  let panelShown = $state(false);
  let introPlayed = false;

  const controlled = $derived(activeHref !== undefined);
  const activeIndex = $derived(controlled ? items.findIndex((item) => item.href === activeHref) : selected);
  const joined = $derived(layout === 'joined');
  const hasLogo = $derived(Boolean(logo));
  const fill = $derived(hoverEffect === 'fill');
  const glide = $derived(!fill && (hoverEffect === 'glide' || indicator === 'pill'));

  const inlineStyle = $derived.by(() => {
    const palette = THEMES[theme] ?? THEMES.dark;
    const vars: Record<string, string> = { ...palette, ...(SIZES[size] ?? SIZES.md) };

    if (surface === 'glass') vars['--pn-blur'] = 'blur(20px) saturate(1.6)';
    if (surface === 'solid') {
      vars['--pn-surface'] = palette['--pn-solid'];
      vars['--pn-blur'] = 'none';
    }
    if (surface === 'none') {
      vars['--pn-surface'] = 'transparent';
      vars['--pn-shadow'] = 'none';
      vars['--pn-blur'] = 'none';
      vars['--pn-edge'] = 'transparent';
      vars['--pn-rim'] = 'transparent';
    }
    if (barColor) {
      vars['--pn-surface'] = barColor;
      vars['--pn-solid'] = barColor;
    }
    if (textColor) {
      vars['--pn-strong'] = textColor;
      vars['--pn-text'] = `color-mix(in srgb, ${textColor} 64%, transparent)`;
    }
    if (highlightColor) {
      vars['--pn-pill'] = highlightColor;
      vars['--pn-dot'] = highlightColor;
      vars['--pn-pill-shadow'] = 'inset 0 1px 0 rgba(255, 255, 255, 0.22), 0 6px 16px -6px rgba(0, 0, 0, 0.45)';
      vars['--pn-pill-ink'] = highlightTextColor || contrastInk(highlightColor) || palette['--pn-pill-ink'];
    } else if (highlightTextColor) {
      vars['--pn-pill-ink'] = highlightTextColor;
    }

    return Object.entries(vars)
      .map(([k, v]) => `${k}: ${v}`)
      .join('; ');
  });

  let engine = $state<{
    enter: (index: number, event: PointerEvent) => void;
    leave: () => void;
    focus: (index: number, event: FocusEvent) => void;
    blur: () => void;
    press: (event: PointerEvent) => void;
    release: () => void;
    refresh: () => void;
  } | null>(null);

  // Spring physics & hover/dot engine
  $effect(() => {
    const root = rootEl;
    const _collapsed = collapsed;
    const _len = items.length;
    if (!root || _collapsed) {
      engine = null;
      return;
    }

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const state = {
      x0: 0,
      x1: 0,
      v0: 0,
      v1: 0,
      alpha: 0,
      pop: 1,
      press: 1,
      pressVelocity: 0,
      dotX: 0,
      dotVelocity: 0,
      dotAlpha: 0,
      hover: -1,
      focus: false,
      sliding: false,
      pressing: false
    };
    const rects: Array<{ left: number; width: number }> = [];
    let trackWidth = 0;
    let trackHeight = 0;
    let raf = 0;
    let last = 0;

    const measure = () => {
      if (!trackEl) return;
      trackWidth = trackEl.offsetWidth;
      trackHeight = trackEl.offsetHeight;
      slotEls.forEach((slot, index) => {
        if (!slot) return;
        rects[index] = { left: slot.offsetLeft, width: slot.offsetWidth };
        const reach = Math.ceil(2 * Math.sqrt((slot.offsetWidth / 2) ** 2 + slot.offsetHeight ** 2)) + 2;
        slot.style.setProperty('--pn-fill', `${reach}px`);
      });
    };

    const glideIndex = () => {
      if (hoverEffect === 'fill') return -1;
      if (hoverEffect === 'glide' && state.hover >= 0) return state.hover;
      return indicator === 'pill' ? activeIndex : -1;
    };

    const sync = () => {
      slotEls.forEach((slot, index) => {
        if (!slot) return;
        const hovered = state.hover === index;
        slot.toggleAttribute('data-lit', hovered);
        slot.toggleAttribute('data-hover', hovered && hoverEffect === 'fill');
      });
      root.toggleAttribute('data-focus', state.focus && state.hover >= 0);
      root.toggleAttribute(
        'data-dot-lit',
        hoverEffect === 'fill' && state.hover >= 0 && state.hover === activeIndex
      );
    };

    const render = () => {
      const width = Math.max(0, state.x1 - state.x0);
      const scale = state.press * state.pop;
      const target = rects[glideIndex()];
      const squash = target ? 1 - clamp((width / Math.max(target.width, 1) - 1) * 0.3, 0, 0.14) : 1;
      if (glideEl) {
        glideEl.style.width = `${width}px`;
        glideEl.style.transform = `translate3d(${state.x0}px, 0, 0) scale(${scale}, ${scale * squash})`;
        glideEl.style.opacity = `${state.alpha}`;
      }
      if (inkEl) {
        const half = (width * scale) / 2;
        const center = (state.x0 + state.x1) / 2;
        const inset = (trackHeight * (1 - scale * squash)) / 2;
        inkEl.style.clipPath = `inset(${inset}px ${trackWidth - center - half}px ${inset}px ${center - half}px round ${trackHeight / 2}px)`;
        inkEl.style.opacity = `${state.alpha}`;
      }
      if (dotEl) {
        const pull = clamp(Math.abs(state.dotVelocity) / 700, 0, 2.2);
        dotEl.style.transform = `translate3d(${state.dotX}px, 0, 0) scaleX(${1 + pull})`;
        dotEl.style.opacity = `${state.dotAlpha}`;
      }
    };

    const tick = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      const b = clamp(bounce, 0, 1);
      const st = clamp(stretch, 0, 1);
      const index = glideIndex();
      const target = rects[index];
      const zeta = 1 - 0.55 * b;
      const base = 520;
      let busy = false;

      if (target) {
        const t0 = target.left;
        const t1 = target.left + target.width;
        if (state.alpha < 0.02 && !state.sliding) {
          state.x0 = t0;
          state.x1 = t1;
          state.v0 = 0;
          state.v1 = 0;
          state.pop = 0.9;
        }
        if (reduce) {
          state.x0 = t0;
          state.x1 = t1;
          state.v0 = 0;
          state.v1 = 0;
        } else {
          const direction = Math.sign((t0 + t1) / 2 - (state.x0 + state.x1) / 2);
          const lead = base * (1 + 0.9 * st);
          const trail = base * (1 - 0.5 * st);
          const k0 = direction < 0 ? lead : direction > 0 ? trail : base;
          const k1 = direction > 0 ? lead : direction < 0 ? trail : base;
          const steps = Math.ceil(dt / (1 / 240));
          const h = dt / steps;
          for (let i = 0; i < steps; i++) {
            state.v0 += (-k0 * (state.x0 - t0) - 2 * zeta * Math.sqrt(k0) * state.v0) * h;
            state.x0 += state.v0 * h;
            state.v1 += (-k1 * (state.x1 - t1) - 2 * zeta * Math.sqrt(k1) * state.v1) * h;
            state.x1 += state.v1 * h;
          }
        }
        state.alpha += (1 - state.alpha) * (reduce ? 1 : 1 - Math.exp(-dt / 0.06));
        busy =
          Math.abs(state.x0 - t0) > 0.05 ||
          Math.abs(state.x1 - t1) > 0.05 ||
          Math.abs(state.v0) > 0.5 ||
          Math.abs(state.v1) > 0.5 ||
          state.alpha < 0.999;
        if (!busy) state.sliding = false;
      } else {
        state.alpha += (0 - state.alpha) * (reduce ? 1 : 1 - Math.exp(-dt / 0.07));
        if (state.alpha > 0.002) busy = true;
        else state.alpha = 0;
      }

      state.pop += (1 - state.pop) * (reduce ? 1 : 1 - Math.exp(-dt / 0.09));
      if (Math.abs(1 - state.pop) > 0.001) busy = true;

      const pressTarget = state.pressing ? 0.95 : 1;
      if (reduce) {
        state.press = pressTarget;
        state.pressVelocity = 0;
      } else {
        state.pressVelocity += (-700 * (state.press - pressTarget) - 30 * state.pressVelocity) * dt;
        state.press += state.pressVelocity * dt;
      }
      if (Math.abs(state.press - pressTarget) > 0.0005 || Math.abs(state.pressVelocity) > 0.01) busy = true;

      const dotTarget = indicator === 'dot' ? rects[activeIndex] : null;
      if (dotTarget) {
        const center = dotTarget.left + dotTarget.width / 2;
        if (state.dotAlpha < 0.02) {
          state.dotX = center;
          state.dotVelocity = 0;
        }
        if (reduce) {
          state.dotX = center;
          state.dotVelocity = 0;
        } else {
          const k = 360;
          const steps = Math.ceil(dt / (1 / 240));
          const h = dt / steps;
          for (let i = 0; i < steps; i++) {
            state.dotVelocity +=
              (-k * (state.dotX - center) - 2 * (1 - 0.5 * b) * Math.sqrt(k) * state.dotVelocity) * h;
            state.dotX += state.dotVelocity * h;
          }
        }
        state.dotAlpha += (1 - state.dotAlpha) * (reduce ? 1 : 1 - Math.exp(-dt / 0.1));
        if (Math.abs(state.dotX - center) > 0.05 || Math.abs(state.dotVelocity) > 0.5 || state.dotAlpha < 0.999) {
          busy = true;
        }
      } else {
        state.dotAlpha += (0 - state.dotAlpha) * (reduce ? 1 : 1 - Math.exp(-dt / 0.1));
        if (state.dotAlpha > 0.002) busy = true;
        else state.dotAlpha = 0;
      }

      render();
      if (busy) raf = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(tick);
      }
    };

    const api = {
      enter: (index: number, event: PointerEvent) => {
        if (event?.pointerType === 'touch') return;
        state.hover = index;
        state.focus = false;
        sync();
        wake();
      },
      leave: () => {
        if (state.focus) return;
        state.hover = -1;
        sync();
        wake();
      },
      focus: (index: number, event: FocusEvent) => {
        const target = event?.target;
        const visible = target instanceof Element && target.matches(':focus-visible');
        state.focus = visible;
        state.hover = visible ? index : state.hover;
        sync();
        wake();
      },
      blur: () => {
        if (!state.focus) return;
        state.focus = false;
        state.hover = -1;
        sync();
        wake();
      },
      press: (event: PointerEvent) => {
        if (event && event.button > 0) return;
        state.pressing = true;
        wake();
      },
      release: () => {
        if (!state.pressing) return;
        state.pressing = false;
        wake();
      },
      refresh: () => {
        measure();
        sync();
        wake();
      }
    };
    engine = api;

    measure();
    sync();
    render();
    wake();

    const resizeObserver = new ResizeObserver(() => {
      measure();
      render();
      wake();
    });
    if (trackEl) resizeObserver.observe(trackEl);
    document.fonts?.ready?.then(() => api.refresh()).catch(() => {});
    window.addEventListener('pointerup', api.release);
    window.addEventListener('pointercancel', api.release);

    return () => {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      window.removeEventListener('pointerup', api.release);
      window.removeEventListener('pointercancel', api.release);
      engine = null;
    };
  });

  $effect(() => {
    void activeIndex;
    engine?.refresh();
  });

  // Auto-collapse measurement
  $effect(() => {
    const root = rootEl;
    const mEl = measureEl;
    if (!root || !mEl) return;

    const readVar = (el: HTMLElement, name: string) =>
      parseFloat(getComputedStyle(el).getPropertyValue(name)) || 0;

    const evaluate = () => {
      if (collapse === 'always' || collapse === 'never') {
        collapsed = collapse === 'always';
        return;
      }
      const parent = root.parentElement;
      if (!parent) return;
      const styles = getComputedStyle(parent);
      const available =
        parent.clientWidth - (parseFloat(styles.paddingLeft) || 0) - (parseFloat(styles.paddingRight) || 0);
      const listWidth = measureListEl?.offsetWidth ?? 0;
      const height = readVar(root, '--pn-h');
      const pad = readVar(root, '--pn-pad');
      const gap = readVar(root, '--pn-gap');
      const inner = readVar(root, '--pn-inner');
      const need = joined
        ? pad * 2 + (hasLogo ? inner + 2 : 0) + listWidth
        : (hasLogo ? height + gap : 0) + listWidth + pad * 2;
      collapsed = need > available + 0.5;
    };

    evaluate();
    const observer = new ResizeObserver(evaluate);
    if (root.parentElement) observer.observe(root.parentElement);
    observer.observe(mEl);
    return () => observer.disconnect();
  });

  onMount(async () => {
    await tick();
    if (!intro || introPlayed) return;
    introPlayed = true;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const pop = (element: HTMLElement | null, delay: number) =>
      element?.animate(
        [
          { opacity: 0, transform: 'scale(0.6)' },
          { opacity: 1, transform: 'scale(1)' }
        ],
        { duration: 700, delay, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)', fill: 'backwards' }
      );

    pop(logoEl, 0);
    if (collapsed) {
      pop(toggleEl, 120);
      return;
    }
    const barTarget = joined ? rootEl : barEl;
    if (barTarget) {
      const width = barTarget.offsetWidth;
      const height = barTarget.offsetHeight;
      barTarget.animate(
        [
          { clipPath: `inset(0px ${Math.max(0, width - height)}px 0px 0px round ${height / 2}px)` },
          { clipPath: `inset(0px 0px 0px 0px round ${height / 2}px)` }
        ],
        { duration: 760, delay: 90, easing: EASE_OUT, fill: 'backwards' }
      );
    }
    slotEls.forEach((slot, index) => {
      slot?.animate(
        [
          { opacity: 0, transform: 'translateX(-10px)' },
          { opacity: 1, transform: 'translateX(0)' }
        ],
        { duration: 560, delay: 200 + index * 50, easing: EASE_OUT, fill: 'backwards' }
      );
    });
  });

  $effect(() => {
    if (!collapsed && open) open = false;
  });

  // Panel open/close animation
  $effect(() => {
    if (!panelShown || !panelEl || !rootEl) return;
    const panel = panelEl;
    const root = rootEl;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const width = panel.offsetWidth;
    const height = panel.offsetHeight;
    const header = joined ? root.offsetHeight : (toggleEl?.offsetHeight ?? 44);
    const start = joined
      ? `inset(0px 0px ${Math.max(0, height - header)}px 0px round ${header / 2}px)`
      : `inset(0px 0px ${Math.max(0, height - header)}px ${Math.max(0, width - header)}px round ${header / 2}px)`;
    const end = 'inset(0px 0px 0px 0px round 24px)';
    const rows = panel.querySelectorAll('li');
    const running: Animation[] = [];

    if (open) {
      if (reduce) return;
      running.push(panel.animate([{ clipPath: start }, { clipPath: end }], { duration: 560, easing: EASE_OUT }));
      rows.forEach((row, index) => {
        running.push(
          row.animate(
            [
              { opacity: 0, transform: 'translateY(-8px)' },
              { opacity: 1, transform: 'translateY(0)' }
            ],
            { duration: 420, delay: 90 + index * 40, easing: EASE_OUT, fill: 'backwards' }
          )
        );
      });
    } else {
      if (reduce) {
        panelShown = false;
        return;
      }
      const morph = panel.animate([{ clipPath: end }, { clipPath: start }], {
        duration: 380,
        easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
        fill: 'forwards'
      });
      morph.onfinish = () => (panelShown = false);
      running.push(morph);
      rows.forEach((row) => {
        running.push(row.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }));
      });
    }

    return () => {
      running.forEach((animation) => {
        animation.onfinish = null;
        animation.cancel();
      });
    };
  });

  $effect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (target instanceof Node && rootEl?.contains(target)) return;
      open = false;
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      open = false;
      toggleEl?.focus();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  });

  function spin(event: PointerEvent) {
    if (!markEl || event.pointerType === 'touch' || markEl.getAnimations().length) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    markEl.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], {
      duration: 900,
      easing: 'cubic-bezier(0.65, 0, 0.25, 1)'
    });
  }

  function choose(item: PillNavItem, index: number, event: MouseEvent) {
    onItemClick?.(item, index, event);
    if (!controlled) selected = index;
  }

  function toggleMenu() {
    const next = !open;
    if (next) panelShown = true;
    open = next;
    onMenuToggle?.(next);
  }
</script>

<nav
  bind:this={rootEl}
  class={['pill-nav', joined ? 'pill-nav__surface' : '', className].filter(Boolean).join(' ')}
  data-layout={layout}
  data-items={itemStyle}
  data-collapsed={collapsed ? '' : undefined}
  data-open={open ? '' : undefined}
  data-panel={panelShown ? '' : undefined}
  style={inlineStyle}
  aria-label={ariaLabel}
>
  {#if logo}
    <span bind:this={logoEl} class={['pill-nav__logo', joined ? '' : 'pill-nav__surface'].filter(Boolean).join(' ')}>
      <a
        href={logoHref}
        class="pill-nav__logo-link"
        aria-label={logoAlt}
        onpointerenter={spin}
        onclick={(e) => onLogoClick?.(e)}
      >
        <span bind:this={markEl} class="pill-nav__mark">
          {#if typeof logo === 'string'}
            <img src={logo} alt="" draggable="false" />
          {:else}
            {@render logo()}
          {/if}
        </span>
      </a>
      {#if !joined}<span class="pill-nav__rim"></span>{/if}
    </span>
  {/if}

  {#if !collapsed}
    <div bind:this={barEl} class={['pill-nav__bar', joined ? '' : 'pill-nav__surface'].filter(Boolean).join(' ')}>
      <div bind:this={trackEl} class="pill-nav__track" role="presentation" onpointerleave={() => engine?.leave()}>
        <ul class="pill-nav__list">
          {#each items as item, index}
            <li
              bind:this={slotEls[index]}
              class="pill-nav__slot"
              data-on={fill && indicator === 'pill' && index === activeIndex ? '' : undefined}
              onpointerenter={(event) => engine?.enter(index, event)}
              onpointerdown={(event) => engine?.press(event)}
              onfocusin={(event) => engine?.focus(index, event)}
              onfocusout={() => engine?.blur()}
            >
              {#if !item.href}
                <button
                  type="button"
                  class="pill-nav__item"
                  aria-current={index === activeIndex ? 'page' : undefined}
                  aria-label={item.ariaLabel}
                  onclick={(event) => choose(item, index, event)}
                >
                  {#if fill}<span class="pill-nav__fill" aria-hidden="true"></span>{/if}
                  <span class="pill-nav__face">{item.label}</span>
                  {#if fill}
                    <span class="pill-nav__face-alt" aria-hidden="true">{item.label}</span>
                  {/if}
                </button>
              {:else}
                <a
                  href={item.href}
                  class="pill-nav__item"
                  aria-current={index === activeIndex ? 'page' : undefined}
                  aria-label={item.ariaLabel}
                  onclick={(event) => choose(item, index, event)}
                >
                  {#if fill}<span class="pill-nav__fill" aria-hidden="true"></span>{/if}
                  <span class="pill-nav__face">{item.label}</span>
                  {#if fill}
                    <span class="pill-nav__face-alt" aria-hidden="true">{item.label}</span>
                  {/if}
                </a>
              {/if}
            </li>
          {/each}
        </ul>
        {#if glide}<span bind:this={glideEl} class="pill-nav__glide" aria-hidden="true"></span>{/if}
        {#if glide}
          <div bind:this={inkEl} class="pill-nav__ink" aria-hidden="true">
            {#each items as item}
              <span class="pill-nav__ink-item">{item.label}</span>
            {/each}
          </div>
        {/if}
        {#if indicator === 'dot'}<span bind:this={dotEl} class="pill-nav__dot" aria-hidden="true"></span>{/if}
      </div>
      {#if !joined}<span class="pill-nav__rim"></span>{/if}
    </div>
  {/if}

  {#if collapsed}
    <button
      bind:this={toggleEl}
      type="button"
      class={['pill-nav__toggle', joined ? 'pill-nav__toggle--bare' : 'pill-nav__surface'].join(' ')}
      aria-expanded={open}
      aria-controls={panelId}
      aria-label={open ? 'Close menu' : 'Open menu'}
      onclick={toggleMenu}
    >
      <span class="pill-nav__burger" aria-hidden="true">
        <span class="pill-nav__line pill-nav__line--top"></span>
        <span class="pill-nav__line pill-nav__line--bottom"></span>
      </span>
      {#if !joined}<span class="pill-nav__rim"></span>{/if}
    </button>
  {/if}

  {#if collapsed && panelShown}
    <div bind:this={panelEl} id={panelId} class="pill-nav__panel pill-nav__surface">
      <ul class="pill-nav__menu">
        {#each items as item, index}
          <li>
            {#if !item.href}
              <button
                type="button"
                class="pill-nav__row"
                aria-current={index === activeIndex ? 'page' : undefined}
                tabindex={open ? undefined : -1}
                onclick={(event) => {
                  choose(item, index, event);
                  open = false;
                  onMenuToggle?.(false);
                }}
              >
                {item.label}
              </button>
            {:else}
              <a
                href={item.href}
                class="pill-nav__row"
                aria-current={index === activeIndex ? 'page' : undefined}
                tabindex={open ? undefined : -1}
                onclick={(event) => {
                  choose(item, index, event);
                  open = false;
                  onMenuToggle?.(false);
                }}
              >
                {item.label}
              </a>
            {/if}
          </li>
        {/each}
      </ul>
      <span class="pill-nav__rim"></span>
    </div>
  {/if}

  <div bind:this={measureEl} class="pill-nav__measure" aria-hidden="true">
    <div bind:this={measureListEl} class="pill-nav__list">
      {#each items as item}
        <span class="pill-nav__ink-item">{item.label}</span>
      {/each}
    </div>
  </div>

  {#if joined}<span class="pill-nav__rim pill-nav__rim--root"></span>{/if}
</nav>
