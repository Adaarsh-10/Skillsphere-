<script lang="ts">
  interface Props {
    name: string;
    src?: string | null;
    size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
    online?: boolean;
    className?: string;
  }

  let { name, src = null, size = 'md', online = false, className = '' }: Props = $props();

  const sizeMap = {
    xs: 'w-8 h-8 text-[11px]',
    sm: 'w-10 h-10 text-[13px]',
    md: 'w-12 h-12 text-[14px]',
    lg: 'w-16 h-16 text-[18px]',
    xl: 'w-24 h-24 text-[26px]'
  };

  const initials = $derived(
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'SS'
  );
</script>

<div class="relative inline-flex shrink-0 {className}">
  <div
    role="img"
    aria-label={name}
    class="{sizeMap[size]} rounded-full overflow-hidden border border-border bg-brand-primary-soft text-brand-primary font-semibold flex items-center justify-center"
  >
    {#if src}
      <img {src} alt={name} class="w-full h-full object-cover" />
    {:else}
      <span>{initials}</span>
    {/if}
  </div>
  {#if online}
    <span
      title="Online"
      aria-label="Online"
      class="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-semantic-success ring-2 ring-surface"
    ></span>
  {/if}
</div>
