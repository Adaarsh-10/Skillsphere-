<script lang="ts">
  interface Props {
    score: number;
    size?: number;
  }

  let { score, size = 64 }: Props = $props();
  const radius = 24;
  const circumference = 2 * Math.PI * radius;
  const clamped = $derived(Math.min(100, Math.max(0, score)));
  const offset = $derived(circumference - (clamped / 100) * circumference);
</script>

<div
  class="relative shrink-0 inline-flex items-center justify-center"
  style="width: {size}px; height: {size}px;"
  aria-label="{clamped}% compatibility"
>
  <svg class="w-full h-full -rotate-90" viewBox="0 0 60 60">
    <circle cx="30" cy="30" r={radius} stroke="#E6E8F1" stroke-width="5" fill="none" />
    <circle
      cx="30"
      cy="30"
      r={radius}
      stroke="#6757E8"
      stroke-width="5"
      fill="none"
      stroke-linecap="round"
      stroke-dasharray={circumference.toFixed(1)}
      stroke-dashoffset={offset.toFixed(1)}
    />
  </svg>
  <span class="absolute text-[13px] font-bold text-brand-primary tabular-nums">{clamped}%</span>
</div>
