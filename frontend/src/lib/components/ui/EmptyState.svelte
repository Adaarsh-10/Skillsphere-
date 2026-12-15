<script lang="ts">
  interface Props {
    icon?: string;
    title: string;
    description: string;
    actionLabel?: string;
    onaction?: () => void;
  }

  let { icon = 'inbox', title, description, actionLabel = '', onaction }: Props = $props();
</script>

<div class="bg-surface border border-border rounded-lg p-8 text-center flex flex-col items-center gap-3">
  <div class="w-12 h-12 rounded-md bg-brand-primary-soft text-brand-primary flex items-center justify-center">
    <span class="material-symbols-outlined text-[24px]" aria-hidden="true">{icon}</span>
  </div>
  <h3 class="font-headline text-[17px] font-bold text-text-primary">{title}</h3>
  <p class="text-[14px] text-text-secondary max-w-md">{description}</p>
  {#if actionLabel && onaction}
    <button
      type="button"
      onclick={onaction}
      class="mt-2 min-h-[42px] px-5 rounded-md bg-brand-primary hover:bg-brand-primary-hover text-white text-[14px] font-semibold transition-colors"
    >
      {actionLabel}
    </button>
  {/if}
</div>
