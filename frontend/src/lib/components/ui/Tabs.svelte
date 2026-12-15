<script lang="ts">
  interface TabItem {
    id: string;
    label: string;
    count?: number;
  }

  interface Props {
    tabs: TabItem[];
    active: string;
    onchange: (id: string) => void;
  }

  let { tabs, active, onchange }: Props = $props();
</script>

<div role="tablist" class="flex items-center gap-1 border-b border-border overflow-x-auto">
  {#each tabs as tab}
    {@const isActive = tab.id === active}
    <button
      role="tab"
      type="button"
      aria-selected={isActive}
      onclick={() => onchange(tab.id)}
      class="relative inline-flex items-center gap-2 px-4 py-3 text-[14px] font-semibold whitespace-nowrap transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary {isActive ? 'text-brand-primary' : 'text-text-secondary hover:text-text-primary'}"
    >
      <span>{tab.label}</span>
      {#if tab.count !== undefined}
        <span
          class="px-2 py-0.5 rounded-pill text-[11px] tabular-nums {isActive ? 'bg-brand-primary-soft text-brand-primary' : 'bg-surface-subtle text-text-muted'}"
        >
          {tab.count}
        </span>
      {/if}
      {#if isActive}
        <span class="absolute bottom-0 inset-x-3 h-0.5 rounded-pill bg-brand-primary"></span>
      {/if}
    </button>
  {/each}
</div>
