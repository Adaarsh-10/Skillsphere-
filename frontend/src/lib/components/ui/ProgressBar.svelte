<script lang="ts">
  interface Props {
    value: number;
    label?: string;
    showPercent?: boolean;
  }

  let { value, label = 'Progress', showPercent = true }: Props = $props();
  const clamped = $derived(Math.min(100, Math.max(0, Math.round(value))));
</script>

<div class="flex flex-col gap-1.5">
  <div class="flex items-center justify-between text-[12px] font-semibold">
    <span class="text-text-secondary">{label}</span>
    {#if showPercent}
      <span class="text-brand-primary tabular-nums">{clamped}%</span>
    {/if}
  </div>
  <div
    role="progressbar"
    aria-label={label}
    aria-valuenow={clamped}
    aria-valuemin={0}
    aria-valuemax={100}
    class="w-full h-2 rounded-pill bg-border overflow-hidden"
  >
    <div
      class="h-full rounded-pill bg-brand-primary transition-[width] duration-200"
      style="width: {clamped}%;"
    ></div>
  </div>
</div>
