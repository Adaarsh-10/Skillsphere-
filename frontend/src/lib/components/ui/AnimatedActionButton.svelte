<script lang="ts">
  interface Props {
    label: string;
    variant?: 'neutral' | 'primary';
    icon?: 'login' | 'spark';
    onclick?: () => void;
  }

  let { label, variant = 'neutral', icon = 'login', onclick }: Props = $props();

  const chars = $derived(Array.from(label));
  const shadowId = $derived(`uiv-btn-shadow-${variant}-${icon}`);
</script>

<button
  type="button"
  {onclick}
  class="uiv-btn uiv-btn--{variant}"
  aria-label={label}
>
  <span class="uiv-outline" aria-hidden="true"></span>
  <span class="uiv-state" aria-hidden="true">
    <span class="uiv-icon">
      {#if icon === 'login'}
        <svg
          width="1em"
          height="1em"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <g style="filter: url(#{shadowId})">
            <path
              d="M15 3H19C20.1 3 21 3.9 21 5V19C21 20.1 20.1 21 19 21H15"
              stroke="currentColor"
              stroke-width="2.1"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              d="M10 17L15 12L10 7"
              stroke="currentColor"
              stroke-width="2.1"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              d="M15 12H3"
              stroke="currentColor"
              stroke-width="2.1"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </g>
          <defs>
            <filter id={shadowId}>
              <feDropShadow dx="0" dy="1" stdDeviation="0.5" flood-opacity="0.35" />
            </filter>
          </defs>
        </svg>
      {:else}
        <svg
          width="1em"
          height="1em"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <g style="filter: url(#{shadowId})">
            <path
              d="M14.22 21.63C13.04 21.63 11.37 20.8 10.05 16.83L9.33 14.67L7.17 13.95C3.21 12.63 2.38 10.96 2.38 9.78C2.38 8.61 3.21 6.93 7.17 5.6L15.66 2.77C17.78 2.06 19.55 2.27 20.64 3.35C21.73 4.43 21.94 6.21 21.23 8.33L18.4 16.82C17.07 20.8 15.4 21.63 14.22 21.63Z"
              stroke="currentColor"
              stroke-width="1.9"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              d="M10.11 14.4L13.69 10.81"
              stroke="currentColor"
              stroke-width="1.9"
              stroke-linecap="round"
            />
          </g>
          <defs>
            <filter id={shadowId}>
              <feDropShadow dx="0" dy="1" stdDeviation="0.5" flood-opacity="0.35" />
            </filter>
          </defs>
        </svg>
      {/if}
    </span>

    <span class="uiv-letters">
      {#each chars as ch, i}
        <span
          class="uiv-char {ch === ' ' ? 'uiv-space' : ''}"
          style="--i:{i}"
        >
          {ch === ' ' ? '\u00A0' : ch}
        </span>
      {/each}
    </span>
  </span>
</button>

<style>
  .uiv-btn {
    --radius: 9999px;
    cursor: pointer;
    border-radius: var(--radius);
    border: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    position: relative;
    transition: all 0.28s ease;
    min-width: 118px;
    height: 44px;
    padding: 0 20px;
    font-family: 'Inter', system-ui, -apple-system, sans-serif;
    font-size: 14px;
    font-weight: 600;
    line-height: 1;
    animation: uiv-idle-breathe 4s ease-in-out infinite;
  }

  .uiv-btn--neutral {
    --accent: #2563eb;
    --neutral-1: #ffffff;
    --neutral-2: #edf0f7;
    color: #111827;
    text-shadow: 0 1px 0 rgba(255, 255, 255, 0.8);
    box-shadow:
      0 0.5px 0.5px 1px rgba(255, 255, 255, 0.35),
      0 6px 14px rgba(17, 24, 39, 0.1),
      0 2px 4px rgba(17, 24, 39, 0.05);
  }

  .uiv-btn--primary {
    --accent: #bdf531;
    --neutral-1: #3b76f6;
    --neutral-2: #1d4ed8;
    color: #ffffff;
    min-width: 146px;
    text-shadow: 0 1px 1px rgba(0, 0, 0, 0.28);
    box-shadow:
      0 0.5px 0.5px 1px rgba(255, 255, 255, 0.22),
      0 8px 18px rgba(37, 99, 235, 0.28),
      0 2px 5px rgba(17, 24, 39, 0.08);
  }

  .uiv-btn:hover {
    transform: scale(1.03);
  }

  .uiv-btn--neutral:hover {
    box-shadow:
      0 0 1px 2px rgba(255, 255, 255, 0.45),
      0 10px 22px rgba(17, 24, 39, 0.14),
      0 4px 6px rgba(17, 24, 39, 0.05);
  }

  .uiv-btn--primary:hover {
    box-shadow:
      0 0 1px 2px rgba(255, 255, 255, 0.35),
      0 12px 26px rgba(37, 99, 235, 0.36),
      0 4px 6px rgba(17, 24, 39, 0.08);
  }

  .uiv-btn:active {
    transform: scale(0.98);
  }

  .uiv-btn:focus-visible {
    outline: 2px solid #2563eb;
    outline-offset: 3px;
  }

  .uiv-btn::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: var(--radius);
    border: 2px solid transparent;
    background:
      linear-gradient(var(--neutral-1), var(--neutral-2)) padding-box,
      linear-gradient(to bottom, rgba(17, 24, 39, 0.08), rgba(17, 24, 39, 0.28)) border-box;
    z-index: 0;
    transition: all 0.35s ease;
  }

  .uiv-btn--primary::after {
    background:
      linear-gradient(var(--neutral-1), var(--neutral-2)) padding-box,
      linear-gradient(to bottom, rgba(255, 255, 255, 0.35), rgba(17, 24, 39, 0.3)) border-box;
  }

  .uiv-btn:hover::after {
    transform: scale(1.03, 1.07);
  }

  .uiv-btn::before {
    content: '';
    inset: 4px 4px 4px 4px;
    position: absolute;
    background: linear-gradient(to top, var(--neutral-1), var(--neutral-2));
    border-radius: 9999px;
    z-index: 2;
  }

  .uiv-outline {
    position: absolute;
    border-radius: inherit;
    overflow: hidden;
    z-index: 1;
    opacity: 0;
    transition: opacity 0.35s ease;
    inset: -2px -3px;
  }

  .uiv-outline::before {
    content: '';
    position: absolute;
    inset: -100%;
    background: conic-gradient(from 180deg, transparent 60%, white 80%, transparent 100%);
    animation: uiv-spin 2s linear infinite;
    animation-play-state: paused;
  }

  .uiv-btn:hover .uiv-outline {
    opacity: 1;
  }

  .uiv-btn:hover .uiv-outline::before {
    animation-play-state: running;
  }

  .uiv-state {
    position: relative;
    z-index: 3;
    display: inline-flex;
    align-items: center;
    padding-left: 24px;
  }

  .uiv-icon {
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    margin: auto;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 16px;
    transition: transform 0.3s ease;
  }

  .uiv-btn--primary:hover .uiv-icon {
    transform: rotate(35deg) scale(1.12);
  }

  .uiv-btn--neutral:hover .uiv-icon {
    transform: translateX(2px) scale(1.1);
  }

  .uiv-letters {
    display: inline-flex;
    align-items: center;
  }

  .uiv-char {
    display: block;
    opacity: 0;
    animation: uiv-slide-down 0.7s ease forwards calc(var(--i) * 0.025s);
  }

  .uiv-space {
    width: 4px;
  }

  .uiv-btn:hover .uiv-char {
    opacity: 1;
    animation: uiv-wave 0.45s ease forwards calc(var(--i) * 0.02s);
  }

  @keyframes uiv-spin {
    0% {
      transform: rotate(0deg);
    }
    100% {
      transform: rotate(360deg);
    }
  }

  @keyframes uiv-wave {
    30% {
      opacity: 1;
      transform: translateY(3px);
    }
    50% {
      opacity: 1;
      transform: translateY(-2.5px);
      color: var(--accent);
    }
    100% {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @keyframes uiv-slide-down {
    0% {
      opacity: 0;
      transform: translateY(-14px) translateX(4px) rotate(-65deg);
      color: var(--accent);
      filter: blur(4px);
    }
    35% {
      opacity: 1;
      transform: translateY(3px) translateX(0) rotate(0);
      filter: blur(0);
    }
    60% {
      opacity: 1;
      transform: translateY(-2px) translateX(0) rotate(0);
    }
    100% {
      opacity: 1;
      transform: translateY(0) translateX(0) rotate(0);
    }
  }

  @keyframes uiv-idle-breathe {
    0%,
    100% {
      transform: scale(1);
    }
    50% {
      transform: scale(1.015);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .uiv-btn {
      animation: none;
    }
    .uiv-btn:hover {
      transform: none;
    }
    .uiv-char {
      animation: none;
      opacity: 1;
    }
    .uiv-btn:hover .uiv-char {
      animation: none;
    }
  }
</style>
