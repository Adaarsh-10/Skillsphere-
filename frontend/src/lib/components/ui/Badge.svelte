<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    tone?: 'neutral' | 'purple' | 'success' | 'warning' | 'danger' | 'info';
    icon?: string;
    className?: string;
    children: Snippet;
  }

  let { tone = 'neutral', icon = '', className = '', children }: Props = $props();

  const tones: Record<NonNullable<Props['tone']>, string> = {
    neutral: 'bg-surface-subtle border border-border text-text-secondary',
    purple: 'bg-brand-primary-soft border border-brand-primary/15 text-brand-primary',
    success: 'bg-semantic-success-soft border border-semantic-success/20 text-semantic-success-ink',
    warning: 'bg-semantic-warning-soft border border-semantic-warning/20 text-semantic-warning-ink',
    danger: 'bg-semantic-danger-soft border border-semantic-danger/20 text-semantic-danger-ink',
    info: 'bg-semantic-info-soft border border-semantic-info/20 text-semantic-info-ink'
  };
</script>

<span
  class="inline-flex items-center gap-1 px-2.5 py-1 rounded-pill text-[12px] font-semibold leading-none tabular-nums {tones[tone]} {className}"
>
  {#if icon}
    <span class="material-symbols-outlined text-[14px]" aria-hidden="true">{icon}</span>
  {/if}
  {@render children()}
</span>
