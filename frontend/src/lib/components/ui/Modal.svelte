<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    open: boolean;
    title: string;
    description?: string;
    maxWidth?: 'sm' | 'md' | 'lg';
    onclose: () => void;
    children?: Snippet;
    footer?: Snippet;
  }

  let {
    open,
    title,
    description = '',
    maxWidth = 'md',
    onclose,
    children,
    footer
  }: Props = $props();

  const widthClass = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl'
  };

  function handleKeydown(e: KeyboardEvent) {
    if (open && e.key === 'Escape') {
      onclose();
    }
  }
</script>

<svelte:window onkeydown={handleKeydown} />

{#if open}
  <div
    class="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-ink-950/55 backdrop-blur-sm"
    role="presentation"
    onclick={(e) => {
      if (e.target === e.currentTarget) onclose();
    }}
  >
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      class="w-full {widthClass[maxWidth]} bg-surface border border-border rounded-t-xl sm:rounded-xl shadow-lg max-h-[90vh] flex flex-col overflow-hidden"
    >
      <div class="flex items-start justify-between gap-4 px-6 py-5 border-b border-border">
        <div>
          <h2 id="modal-title" class="font-headline text-[19px] font-bold text-text-primary">{title}</h2>
          {#if description}
            <p class="mt-1 text-[13px] text-text-secondary">{description}</p>
          {/if}
        </div>
        <button
          type="button"
          aria-label="Close dialog"
          onclick={onclose}
          class="w-9 h-9 rounded-sm inline-flex items-center justify-center text-text-muted hover:bg-surface-subtle hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
        >
          <span class="material-symbols-outlined text-[20px]">close</span>
        </button>
      </div>

      <div class="p-6 overflow-y-auto flex-1">
        {@render children?.()}
      </div>

      {#if footer}
        <div class="px-6 py-4 border-t border-border bg-surface-subtle flex items-center justify-end gap-3">
          {@render footer()}
        </div>
      {/if}
    </div>
  </div>
{/if}
