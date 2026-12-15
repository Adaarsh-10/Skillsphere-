<script lang="ts">
  import type { Snippet } from 'svelte';
  import './Stepper.css';

  export interface StepConfig {
    title?: string;
    description?: string;
    icon?: string;
  }

  interface Props {
    steps: StepConfig[];
    step?: number;
    initialStep?: number;
    onStepChange?: (step: number) => void;
    onFinalStepCompleted?: () => void;
    onNextClick?: (event: MouseEvent, currentStep: number) => void | Promise<void>;
    indicator?: 'numbers' | 'dots' | 'bars';
    orientation?: 'horizontal' | 'vertical';
    transition?: 'slide' | 'fade' | 'none';
    linear?: boolean;
    disableStepIndicators?: boolean;
    showFooter?: boolean;
    backButtonText?: string;
    nextButtonText?: string;
    completeButtonText?: string;
    backDisabled?: boolean;
    nextDisabled?: boolean;
    theme?: 'dark' | 'light';
    accentColor?: string;
    frame?: boolean;
    radius?: number;
    width?: number | string;
    className?: string;
    stepContainerClassName?: string;
    contentClassName?: string;
    footerClassName?: string;
    children: Snippet<[number]>;
    completedContent?: Snippet;
  }

  const THEMES = {
    dark: {
      '--stepper-frame': 'rgba(38, 35, 46, 0.66)',
      '--stepper-frame-edge': 'rgba(255, 255, 255, 0.08)',
      '--stepper-frame-highlight': 'rgba(255, 255, 255, 0.07)',
      '--stepper-frame-shadow': '0 22px 44px -20px rgba(0, 0, 0, 0.8), 0 6px 16px -8px rgba(0, 0, 0, 0.5)',
      '--stepper-tile': 'linear-gradient(180deg, #3a3644 0%, #27242f 100%)',
      '--stepper-tile-edge': 'rgba(255, 255, 255, 0.07)',
      '--stepper-tile-highlight': 'rgba(255, 255, 255, 0.12)',
      '--stepper-tile-shadow': '0 4px 10px -4px rgba(0, 0, 0, 0.7)',
      '--stepper-well': 'rgba(255, 255, 255, 0.07)',
      '--stepper-track': 'rgba(255, 255, 255, 0.1)',
      '--stepper-ink': '#f4f4f5',
      '--stepper-muted': 'rgba(244, 244, 245, 0.55)',
      '--stepper-faint': 'rgba(255, 255, 255, 0.22)',
      '--stepper-ring': 'rgba(244, 244, 245, 0.3)',
      '--stepper-solid': '#f4f4f5',
      '--stepper-solid-ink': '#18181b',
      '--stepper-hover': 'brightness(1.12)',
      '--stepper-hover-fill': 'rgba(255, 255, 255, 0.04)',
      '--stepper-solid-hover': 'brightness(0.9)',
      '--stepper-press': 'brightness(0.85)'
    },
    light: {
      '--stepper-frame': 'rgba(240, 240, 243, 0.8)',
      '--stepper-frame-edge': 'rgba(24, 24, 27, 0.07)',
      '--stepper-frame-highlight': 'rgba(255, 255, 255, 0.95)',
      '--stepper-frame-shadow': '0 22px 44px -22px rgba(24, 24, 27, 0.3), 0 6px 16px -10px rgba(24, 24, 27, 0.16)',
      '--stepper-tile': 'linear-gradient(180deg, #ffffff 0%, #f6f6f8 100%)',
      '--stepper-tile-edge': 'rgba(24, 24, 27, 0.08)',
      '--stepper-tile-highlight': 'rgba(255, 255, 255, 1)',
      '--stepper-tile-shadow': '0 4px 10px -5px rgba(24, 24, 27, 0.25)',
      '--stepper-well': 'rgba(24, 24, 27, 0.05)',
      '--stepper-track': 'rgba(24, 24, 27, 0.08)',
      '--stepper-ink': '#27272a',
      '--stepper-muted': 'rgba(39, 39, 42, 0.55)',
      '--stepper-faint': 'rgba(24, 24, 27, 0.16)',
      '--stepper-ring': 'rgba(24, 24, 27, 0.28)',
      '--stepper-solid': '#27272a',
      '--stepper-solid-ink': '#ffffff',
      '--stepper-hover': 'brightness(0.97)',
      '--stepper-hover-fill': 'rgba(24, 24, 27, 0.035)',
      '--stepper-solid-hover': 'brightness(1.3)',
      '--stepper-press': 'brightness(0.92)'
    }
  } as const;

  const SPRING =
    'linear(0, 0.0603, 0.2033, 0.3821, 0.5633, 0.7258, 0.8584, 0.9574, 1.0242, 1.0634, 1.0809, 1.0828, 1.0747, 1.0613, 1.046, 1.0313, 1.0186, 1.0085, 1.0012, 0.9965, 0.994, 0.9931, 0.9933, 0.9941, 0.9953, 0.9966, 0.9978, 0.9988, 1)';
  const SETTLE = 'cubic-bezier(0.22, 1, 0.36, 1)';

  const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
  const formatSize = (value: number | string) => (typeof value === 'number' ? `${value}px` : value);

  function readableOn(color: string): string {
    let hex = String(color || '').trim().replace('#', '');
    if (hex.length === 3) hex = hex.replace(/./g, (c) => c + c);
    if (!/^[0-9a-f]{6}$/i.test(hex)) return '#ffffff';
    const [r, g, b] = [0, 2, 4].map((index) => {
      const c = parseInt(hex.slice(index, index + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.4 ? '#18181b' : '#ffffff';
  }

  function springEase(): string {
    return typeof CSS !== 'undefined' && CSS.supports?.('transition-timing-function', 'linear(0, 1)')
      ? SPRING
      : 'cubic-bezier(0.34, 1.4, 0.64, 1)';
  }

  let {
    steps = [],
    step,
    initialStep = 1,
    onStepChange,
    onFinalStepCompleted,
    onNextClick,
    indicator = 'numbers',
    orientation = 'horizontal',
    transition = 'slide',
    linear = false,
    disableStepIndicators = false,
    showFooter = true,
    backButtonText = 'Back',
    nextButtonText = 'Continue',
    completeButtonText = 'Complete',
    backDisabled = false,
    nextDisabled = false,
    theme = 'light',
    accentColor = '#2563EB',
    frame = true,
    radius = 20,
    width = '100%',
    className = '',
    stepContainerClassName = '',
    contentClassName = '',
    footerClassName = '',
    children,
    completedContent
  }: Props = $props();

  const total = $derived(steps.length);
  const controlled = $derived(typeof step === 'number');
  let internal = $state(1);
  $effect(() => {
    internal = initialStep;
  });

  const current = $derived(clamp(Math.round(controlled ? (step as number) : internal), 1, total + 1));
  const completed = $derived(current > total);
  const vertical = $derived(orientation === 'vertical');
  const kind = $derived(vertical ? 'numbers' : indicator);
  const labelled = $derived(steps.some((entry) => Boolean(entry.title)));

  let compact = $state(false);
  let tight = $state(false);
  const rail = $derived(vertical && !compact);
  let reached = $state(1);
  $effect(() => {
    if (current > reached) reached = current;
  });

  let view = $state<{ step: number; previous: number | null; direction: number; id: number }>({
    step: 1,
    previous: null,
    direction: 1,
    id: 0
  });
  $effect(() => {
    if (view.step !== current) {
      view = {
        step: current,
        previous: view.step,
        direction: current > view.step ? 1 : -1,
        id: view.id + 1
      };
    }
  });

  let rootEl = $state<HTMLDivElement | null>(null);
  let trackEl = $state<HTMLDivElement | null>(null);
  let gliderEl = $state<HTMLSpanElement | null>(null);
  let markerEls = $state<(HTMLButtonElement | null)[]>([]);
  let titleEls = $state<(HTMLSpanElement | null)[]>([]);
  let viewportEl = $state<HTMLDivElement | null>(null);
  let paneEl = $state<HTMLDivElement | null>(null);
  let leavingEl = $state<HTMLDivElement | null>(null);

  let heightCache = 0;
  const labelWidths: number[] = [];
  let placed = false;

  const inlineStyle = $derived.by(() => {
    const palette = THEMES[theme] ?? THEMES.light;
    const vars: Record<string, string> = {
      ...palette,
      '--stepper-radius': `${Math.max(0, radius)}px`,
      '--stepper-spring': SPRING,
      '--stepper-width': formatSize(width)
    };
    if (accentColor) {
      vars['--stepper-solid'] = accentColor;
      vars['--stepper-solid-ink'] = readableOn(accentColor);
    }
    return Object.entries(vars)
      .map(([k, v]) => `${k}: ${v}`)
      .join('; ');
  });

  function go(target: number) {
    const next = clamp(target, 1, total + 1);
    if (next === current) return;
    if (!controlled) internal = next;
    if (next > total) onFinalStepCompleted?.();
    else onStepChange?.(next);
  }

  function reachable(number: number): boolean {
    return !disableStepIndicators && number !== current && (!linear || number <= Math.min(reached, total));
  }

  // Responsive measure for rail collapse & tight labels
  $effect(() => {
    const root = rootEl;
    if (!root) return;
    const measure = () => {
      const folded = vertical && root.clientWidth < 520;
      compact = folded;
      const track = trackEl;
      if (!track || !labelled || (vertical && !folded)) {
        tight = false;
        return;
      }
      const segments = markerEls.slice(0, total);
      if (!tight) {
        segments.forEach((segment, index) => {
          const title = titleEls[index];
          labelWidths[index] = title && segment?.contains(title) ? title.scrollWidth + 8 : 0;
        });
      }
      const badges = segments.reduce(
        (sum, segment) => sum + (segment?.firstElementChild?.getBoundingClientRect().width ?? 22) + 20,
        0
      );
      const labels = labelWidths.slice(0, total).reduce((sum, value) => sum + (value || 0), 0);
      const room = track.clientWidth - 8 - 4 * Math.max(0, total - 1);
      tight = badges + labels > room + 0.5;
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => observer.disconnect();
  });

  // Track viewport height for smooth transition
  $effect(() => {
    const viewport = viewportEl;
    if (!viewport) return;
    heightCache = viewport.offsetHeight;
    const observer = new ResizeObserver(() => {
      heightCache = viewport.offsetHeight;
    });
    observer.observe(viewport);
    return () => observer.disconnect();
  });

  // Step content slide/fade animation
  $effect(() => {
    if (view.id === 0) return;
    const id = view.id;
    const viewport = viewportEl;
    const pane = paneEl;
    const leaving = leavingEl;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mode = transition === 'none' ? 'none' : reduced ? 'fade' : transition;
    const finish = () => {
      if (view.id === id) view = { ...view, previous: null };
    };
    if (leaving && pane && leaving.contains(document.activeElement)) pane.focus({ preventScroll: true });
    if (!viewport || typeof viewport.animate !== 'function' || mode === 'none') {
      finish();
      return;
    }
    for (const element of [viewport, pane, leaving]) element?.getAnimations().forEach((a) => a.cancel());
    const from = heightCache;
    const to = viewport.offsetHeight;
    const spring = springEase();
    if (Math.abs(from - to) > 0.5) {
      viewport.animate([{ height: `${from}px` }, { height: `${to}px` }], {
        duration: reduced ? 200 : 560,
        easing: reduced ? SETTLE : spring
      });
    }
    const axis = vertical ? 'Y' : 'X';
    const shift = mode === 'slide' ? 36 : 0;
    if (pane) {
      if (shift) {
        pane.animate([{ transform: `translate${axis}(${view.direction * shift}px)` }, { transform: 'none' }], {
          duration: 560,
          easing: spring
        });
      }
      pane.animate([{ opacity: 0 }, { opacity: 0, offset: 0.25 }, { opacity: 1 }], {
        duration: 420,
        easing: 'ease-out'
      });
    }
    if (leaving) {
      leaving.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 140,
        easing: 'cubic-bezier(0.2, 0, 0.4, 1)',
        fill: 'forwards'
      });
      const exit = leaving.animate(
        [{ transform: 'none' }, { transform: `translate${axis}(${-view.direction * shift}px)` }],
        { duration: 200, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' }
      );
      exit.onfinish = finish;
    } else {
      finish();
    }
  });

  // Active glider placement
  $effect(() => {
    const track = trackEl;
    const glider = gliderEl;
    void current;
    void total;
    void completed;
    void kind;
    void labelled;
    void vertical;
    void compact;
    void tight;
    if (!track || !glider) return;
    const place = (animate: boolean) => {
      const segment = markerEls[Math.min(current, total) - 1];
      if (!segment) return;
      const spring = springEase();
      glider.style.transition = animate
        ? `transform 560ms ${spring}, width 560ms ${spring}, height 560ms ${spring}, opacity 200ms ease`
        : 'opacity 200ms ease';
      glider.style.transform = `translate3d(${segment.offsetLeft}px, ${segment.offsetTop}px, 0)`;
      glider.style.width = `${segment.offsetWidth}px`;
      glider.style.height = `${segment.offsetHeight}px`;
      glider.style.opacity = completed ? '0' : '1';
    };
    place(placed && !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    placed = true;
    const observer = new ResizeObserver(() => place(false));
    observer.observe(track);
    return () => observer.disconnect();
  });

  const isLast = $derived(current === total);
  const nextLabel = $derived(isLast ? completeButtonText : nextButtonText);

  async function handleNext(event: MouseEvent) {
    if (onNextClick) {
      await onNextClick(event, current);
      if (event.defaultPrevented) return;
    }
    go(current + 1);
  }
</script>

<div
  bind:this={rootEl}
  class={`stepper stepper--${rail ? 'vertical' : 'horizontal'}${frame ? ' stepper--framed' : ''} ${className}`
    .replace(/\s+/g, ' ')
    .trim()}
  data-completed={completed ? '' : undefined}
  style={inlineStyle}
>
  <div class={`stepper__header stepper__header--${kind} ${stepContainerClassName}`.trim()}>
    {#if kind === 'dots'}
      <div class="stepper__dots">
        {#each steps as entry, index}
          {@const number = index + 1}
          {@const status = completed || number < current ? 'complete' : number === current ? 'active' : 'upcoming'}
          <button
            type="button"
            class="stepper__dot"
            data-status={status}
            aria-label={entry.title ? `Step ${number}: ${entry.title}` : `Step ${number}`}
            aria-current={number === current ? 'step' : undefined}
            disabled={!reachable(number)}
            onclick={() => go(number)}
          >
            <span class="stepper__dot-mark" data-status={status}></span>
          </button>
        {/each}
      </div>
    {:else if kind === 'bars'}
      <div class="stepper__bars">
        {#each steps as entry, index}
          {@const number = index + 1}
          {@const filled = completed || number <= current}
          <button
            type="button"
            class="stepper__bar"
            data-status={completed || number < current ? 'complete' : number === current ? 'active' : 'upcoming'}
            aria-label={entry.title ? `Step ${number}: ${entry.title}` : `Step ${number}`}
            aria-current={number === current ? 'step' : undefined}
            disabled={!reachable(number)}
            onclick={() => go(number)}
          >
            <span class="stepper__bar-track">
              <span class="stepper__bar-fill" data-filled={filled ? '' : undefined}></span>
            </span>
          </button>
        {/each}
      </div>
    {:else}
      <div bind:this={trackEl} class="stepper__track" data-layout={rail ? 'rail' : 'row'}>
        <span bind:this={gliderEl} class="stepper__glider" aria-hidden="true"></span>
        {#each steps as entry, index}
          {@const number = index + 1}
          {@const status = completed || number < current ? 'complete' : number === current ? 'active' : 'upcoming'}
          <button
            bind:this={markerEls[index]}
            type="button"
            class="stepper__segment"
            data-status={status}
            aria-label={entry.title ? `Step ${number}: ${entry.title}` : `Step ${number}`}
            aria-current={number === current ? 'step' : undefined}
            disabled={!reachable(number)}
            onclick={() => go(number)}
          >
            <span class="stepper__badge" data-status={status}>
              {#if status === 'complete'}
                <span class="stepper__check">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M5 13l4 4L19 7" />
                  </svg>
                </span>
              {:else if entry.icon}
                <span class="stepper__glyph material-symbols-outlined text-[14px]">{entry.icon}</span>
              {:else}
                {number}
              {/if}
            </span>
            {#if entry.title && !(tight && !rail)}
              <span class="stepper__text">
                <span bind:this={titleEls[index]} class="stepper__title" data-status={status}>
                  {entry.title}
                </span>
                {#if rail && entry.description}
                  <span class="stepper__description">{entry.description}</span>
                {/if}
              </span>
            {/if}
          </button>
        {/each}
      </div>
    {/if}
  </div>

  <div class="stepper__body">
    <div bind:this={viewportEl} class={`stepper__viewport ${contentClassName}`.trim()} aria-live="polite">
      {#if view.previous !== null}
        <div bind:this={leavingEl} class="stepper__pane stepper__pane--leaving" aria-hidden="true">
          <div class="stepper__step">
            {#if view.previous > total && completedContent}
              {@render completedContent()}
            {:else}
              {@render children(view.previous)}
            {/if}
          </div>
        </div>
      {/if}
      <div bind:this={paneEl} class="stepper__pane" tabindex="-1">
        <div class="stepper__step">
          {#if view.step > total && completedContent}
            {@render completedContent()}
          {:else}
            {@render children(view.step)}
          {/if}
        </div>
      </div>
    </div>

    {#if showFooter}
      <div
        class="stepper__footer-wrap"
        data-hidden={completed ? '' : undefined}
        aria-hidden={completed ? true : undefined}
      >
        <div class="stepper__footer-clip">
          <div class={`stepper__footer ${footerClassName}`.trim()}>
            <button
              type="button"
              class="stepper__button stepper__button--back"
              data-hidden={current <= 1 ? '' : undefined}
              disabled={backDisabled}
              tabindex={completed ? -1 : undefined}
              onclick={() => go(current - 1)}
            >
              <span class="material-symbols-outlined text-[16px]" aria-hidden="true">chevron_left</span>
              <span>{backButtonText}</span>
            </button>
            <button
              type="button"
              class="stepper__button stepper__button--next"
              disabled={nextDisabled}
              tabindex={completed ? -1 : undefined}
              onclick={handleNext}
            >
              <span>{nextLabel}</span>
              <span class="material-symbols-outlined text-[16px]" aria-hidden="true">
                {isLast ? 'check' : 'chevron_right'}
              </span>
            </button>
          </div>
        </div>
      </div>
    {/if}
  </div>

  {#if frame}<span class="stepper__rim" aria-hidden="true"></span>{/if}
</div>
