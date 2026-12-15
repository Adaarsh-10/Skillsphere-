<script lang="ts">
  import { toast } from '../../stores/toast.svelte';

  const toneClasses = {
    info: 'border-semantic-info/30 text-semantic-info-ink bg-surface',
    success: 'border-semantic-success/30 text-semantic-success-ink bg-surface',
    warning: 'border-semantic-warning/30 text-semantic-warning-ink bg-surface',
    danger: 'border-semantic-danger/30 text-semantic-danger-ink bg-surface'
  };

  const icons = {
    info: 'info',
    success: 'check_circle',
    warning: 'warning',
    danger: 'error'
  };
</script>

<div
  aria-live="polite"
  class="fixed bottom-4 right-4 z-[60] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
>
  {#each toast.items as item (item.id)}
    <div
      class="pointer-events-auto rounded-md border px-4 py-3 shadow-lg flex items-start gap-3 transition-all duration-200 {toneClasses[item.tone]}"
    >
      <span class="material-symbols-outlined text-[20px] shrink-0 mt-0.5">{icons[item.tone]}</span>
      <div class="flex-1 min-w-0">
        <p class="text-[13px] font-semibold text-text-primary">{item.title}</p>
        {#if item.description}
          <p class="text-[12px] text-text-secondary mt-0.5">{item.description}</p>
        {/if}
      </div>
      <button
        type="button"
        aria-label="Dismiss notification"
        onclick={() => toast.dismiss(item.id)}
        class="text-text-muted hover:text-text-primary p-0.5"
      >
        <span class="material-symbols-outlined text-[16px]">close</span>
      </button>
    </div>
  {/each}
</div>
