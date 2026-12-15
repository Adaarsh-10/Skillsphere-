<script lang="ts">
  import { onMount } from 'svelte';
  import { spring } from 'svelte/motion';

  export type LoginState = 'idle' | 'error' | 'success';
  export type FocusedField = 'email' | 'password' | null;

  interface Props {
    mousePos: { x: number; y: number };
    showPassword: boolean;
    loginState: LoginState;
    focusedField: FocusedField;
    onLogoClick?: () => void;
  }

  let { mousePos, showPassword, loginState, focusedField, onLogoClick }: Props = $props();
  let wordmarkFailed = $state(false);

  let stageEl = $state<HTMLDivElement | null>(null);

  // Entrance bounce springs
  const entranceY = spring(-70, { stiffness: 0.12, damping: 0.55 });
  const entranceScale = spring(0.86, { stiffness: 0.12, damping: 0.55 });

  // Pupil tracking springs
  const pupil = spring({ x: 0, y: 0 }, { stiffness: 0.18, damping: 0.62 });

  // Character body lean (skewX / slight rotation)
  const bodyLean = spring(0, { stiffness: 0.12, damping: 0.58 });

  // Vertical squash-and-stretch reaction (error slouch / success bounce)
  const reaction = spring({ y: 0, scaleY: 1 }, { stiffness: 0.14, damping: 0.52 });

  onMount(() => {
    entranceY.set(0);
    entranceScale.set(1);
  });

  function clamp(val: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, val));
  }

  $effect(() => {
    // 1. Reaction state (error slouch vs success jump vs idle)
    if (loginState === 'error') {
      reaction.set({ y: 8, scaleY: 0.92 });
    } else if (loginState === 'success') {
      reaction.set({ y: -12, scaleY: 1.04 });
    } else {
      reaction.set({ y: 0, scaleY: 1 });
    }

    // 2. Privacy mode overrides cursor tracking
    if (showPassword) {
      pupil.set({ x: -6, y: 0 });
      bodyLean.set(-5.5);
      return;
    }

    // 3. Error / Success overrides
    if (loginState === 'error') {
      pupil.set({ x: 0, y: 5.5 });
      bodyLean.set(0);
      return;
    }

    if (loginState === 'success') {
      pupil.set({ x: 0, y: -1.5 });
      bodyLean.set(0);
      return;
    }

    // 4. Real-time cursor tracking relative to stage center
    if (stageEl) {
      const rect = stageEl.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (mousePos.x - cx) / Math.max(1, rect.width / 2);
      const dy = (mousePos.y - cy) / Math.max(1, rect.height / 2);

      const px = clamp(dx * 5.5, -5.5, 5.5);
      const py = clamp(dy * 5, -5, 5);
      pupil.set({ x: px, y: py });

      const baseLean = clamp(dx * 4.5, -5, 5);
      const focusBias = focusedField ? 2.5 : 0;
      bodyLean.set(clamp(baseLean + focusBias, -6, 6.5));
    } else if (focusedField) {
      pupil.set({ x: 5, y: 0.5 });
      bodyLean.set(4.5);
    }
  });

  // Derived clamped offsets for smaller dot-eyed characters
  const dotPupilX = $derived(clamp($pupil.x * 0.72, -4.5, 4.5));
  const dotPupilY = $derived(clamp($pupil.y * 0.72, -4, 4));
</script>

<div
  bind:this={stageEl}
  class="relative w-full h-full min-h-[300px] sm:min-h-[360px] lg:min-h-[540px] bg-[#F6F4F0] flex items-end justify-center overflow-hidden select-none px-4 pt-20 pb-0"
>
  <!-- Top-left Brand Logo with Lettering -->
  <a
    href="/"
    onclick={(e) => {
      e.preventDefault();
      onLogoClick?.();
    }}
    aria-label="SkillSphere Home"
    class="absolute top-6 left-6 z-10 inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] rounded-lg"
  >
    {#if !wordmarkFailed}
      <img
        src="/logos/logo-wordmark.png"
        alt="SkillSphere"
        class="h-14 sm:h-16 md:h-20 w-auto max-w-[260px] object-contain"
        onerror={() => (wordmarkFailed = true)}
      />
    {:else}
      <span class="font-bold text-lg tracking-tight text-[#111111]">SkillSphere</span>
    {/if}
  </a>

  <svg
    viewBox="0 0 420 380"
    class="w-full max-w-[420px] h-auto overflow-visible"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <defs>
      <!-- Subtle tactile grain texture filter -->
      <filter id="ss-character-grain" x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.82"
          numOctaves="3"
          stitchTiles="stitch"
          result="noise"
        />
        <feColorMatrix
          type="matrix"
          values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.06 0"
          in="noise"
          result="softNoise"
        />
        <feComposite in="softNoise" in2="SourceGraphic" operator="atop" />
      </filter>
    </defs>

    <!-- Soft ground shadow -->
    <ellipse cx="210" cy="364" rx="164" ry="10" fill="#111111" opacity="0.06" />

    <g
      transform="translate(0, {$entranceY + $reaction.y}) scale(1, {$entranceScale * $reaction.scaleY})"
      style="transform-origin: 210px 362px;"
      filter="url(#ss-character-grain)"
    >
      <!-- 1. Purple Tall Rectangle (Back-Left) -->
      <g
        transform="skewX({$bodyLean * 0.85})"
        style="transform-origin: 146px 362px;"
      >
        <rect x="86" y="54" width="120" height="308" rx="24" fill="#6C3CE9" />
        <!-- Eyes -->
        <circle cx="126" cy="112" r="14" fill="#FFFFFF" />
        <circle cx="166" cy="112" r="14" fill="#FFFFFF" />
        <circle cx={126 + $pupil.x} cy={112 + $pupil.y} r="6.2" fill="#111111" />
        <circle cx={166 + $pupil.x} cy={112 + $pupil.y} r="6.2" fill="#111111" />

        <!-- Expressive Mouth -->
        {#if loginState === 'error'}
          <path d="M 134 150 Q 146 139 158 150" fill="none" stroke="#111111" stroke-width="3.2" stroke-linecap="round" />
        {:else if loginState === 'success'}
          <path d="M 133 142 Q 146 156 159 142" fill="none" stroke="#111111" stroke-width="3.2" stroke-linecap="round" />
        {:else if showPassword}
          <line x1="136" y1="145" x2="156" y2="145" stroke="#111111" stroke-width="3" stroke-linecap="round" />
        {:else}
          <path d="M 137 143 Q 146 150 155 143" fill="none" stroke="#111111" stroke-width="3" stroke-linecap="round" />
        {/if}
      </g>

      <!-- 2. Pink Medium Rectangle (Center-Right) -->
      <g
        transform="skewX({$bodyLean * 0.7})"
        style="transform-origin: 242px 362px;"
      >
        <rect x="180" y="138" width="124" height="224" rx="22" fill="#FF4F8B" />
        <!-- Eyes -->
        <circle cx="222" cy="190" r="13" fill="#FFFFFF" />
        <circle cx="262" cy="190" r="13" fill="#FFFFFF" />
        <circle cx={222 + $pupil.x} cy={190 + $pupil.y} r="5.8" fill="#111111" />
        <circle cx={262 + $pupil.x} cy={190 + $pupil.y} r="5.8" fill="#111111" />

        <!-- Expressive Mouth -->
        {#if loginState === 'error'}
          <path d="M 230 226 Q 242 216 254 226" fill="none" stroke="#111111" stroke-width="3" stroke-linecap="round" />
        {:else if loginState === 'success'}
          <path d="M 229 218 Q 242 232 255 218" fill="none" stroke="#111111" stroke-width="3" stroke-linecap="round" />
        {:else if showPassword}
          <line x1="233" y1="221" x2="251" y2="221" stroke="#111111" stroke-width="3" stroke-linecap="round" />
        {:else}
          <path d="M 233 219 Q 242 226 251 219" fill="none" stroke="#111111" stroke-width="3" stroke-linecap="round" />
        {/if}
      </g>

      <!-- 3. Orange Semicircle / Dome (Front-Left) -->
      <g
        transform="skewX({$bodyLean * 0.35})"
        style="transform-origin: 128px 362px;"
      >
        <path d="M 38 362 A 90 90 0 0 1 218 362 Z" fill="#FF7A2F" />
        <!-- Simple black dot eyes -->
        <circle cx={106 + dotPupilX} cy={312 + dotPupilY} r="5.5" fill="#111111" />
        <circle cx={150 + dotPupilX} cy={312 + dotPupilY} r="5.5" fill="#111111" />

        <!-- Small curved mouth path -->
        {#if loginState === 'error'}
          <path d="M 116 339 Q 128 329 140 339" fill="none" stroke="#111111" stroke-width="3.2" stroke-linecap="round" />
        {:else if loginState === 'success'}
          <path d="M 114 330 Q 128 345 142 330" fill="none" stroke="#111111" stroke-width="3.2" stroke-linecap="round" />
        {:else if showPassword}
          <line x1="118" y1="334" x2="138" y2="334" stroke="#111111" stroke-width="3" stroke-linecap="round" />
        {:else}
          <path d="M 117 331 Q 128 340 139 331" fill="none" stroke="#111111" stroke-width="3" stroke-linecap="round" />
        {/if}
      </g>

      <!-- 4. Yellow Pill / Arch (Front-Right) -->
      <g
        transform="skewX({$bodyLean * 0.65})"
        style="transform-origin: 298px 362px;"
      >
        <path d="M 240 362 L 240 264 A 58 58 0 0 1 356 264 L 356 362 Z" fill="#FFD23F" />
        <!-- Simple black dot eyes -->
        <circle cx={278 + dotPupilX} cy={272 + dotPupilY} r="5.2" fill="#111111" />
        <circle cx={318 + dotPupilX} cy={272 + dotPupilY} r="5.2" fill="#111111" />

        <!-- Straight horizontal mouth in idle/privacy, frowning in error, smile in success -->
        {#if loginState === 'error'}
          <path d="M 284 303 Q 298 292 312 303" fill="none" stroke="#111111" stroke-width="3.2" stroke-linecap="round" />
        {:else if loginState === 'success'}
          <path d="M 283 294 Q 298 309 313 294" fill="none" stroke="#111111" stroke-width="3.2" stroke-linecap="round" />
        {:else}
          <line x1="283" y1="297" x2="313" y2="297" stroke="#111111" stroke-width="3.2" stroke-linecap="round" />
        {/if}
      </g>
    </g>
  </svg>
</div>
