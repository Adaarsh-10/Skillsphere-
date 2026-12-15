<script lang="ts">
  import type { CommunitySummary } from '@skillsphere/shared';
  import Badge from '../ui/Badge.svelte';
  import { router } from '../../stores/router.svelte';

  interface Props {
    community: CommunitySummary;
    onJoin?: (community: CommunitySummary) => void;
  }

  let { community, onJoin }: Props = $props();
</script>

<article class="bg-surface border border-outline rounded-xl overflow-hidden shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all duration-card-hover ease-card-hover flex flex-col justify-between h-full">
  <div>
    <div class="h-28 aurora-dark relative p-4 flex items-end justify-between">
      {#if community.coverUrl}
        <img src={community.coverUrl} alt={community.name} class="absolute inset-0 w-full h-full object-cover" />
        <div class="absolute inset-0 bg-ink-950/50"></div>
      {/if}
      <div class="relative z-10 flex items-center gap-2">
        <Badge tone={community.visibility === 'public' ? 'success' : community.visibility === 'private' ? 'warning' : 'purple'}>
          {community.visibility.replace('_', '-')}
        </Badge>
      </div>
      <span class="relative z-10 text-[12px] font-semibold text-white/90 tabular-nums">
        {community.memberCount.toLocaleString()} members
      </span>
    </div>

    <div class="p-5 flex flex-col gap-2">
      <span class="text-[12px] font-semibold text-brand-primary">{community.category}</span>
      <h3 class="font-headline text-[18px] font-bold text-text-primary">{community.name}</h3>
      <p class="text-[13px] text-text-secondary line-clamp-2">{community.description}</p>
    </div>
  </div>

  <div class="px-5 pb-5 pt-2 flex gap-2.5">
    <button
      type="button"
      onclick={() => router.navigate(`/communities/${community.slug}`)}
      class="flex-1 min-h-[40px] px-3.5 rounded-md border border-border-strong bg-surface hover:bg-surface-subtle text-[13px] font-semibold text-text-primary transition-colors"
    >
      Open
    </button>
    {#if !community.isMember && onJoin}
      <button
        type="button"
        onclick={() => onJoin(community)}
        class="flex-1 min-h-[40px] px-3.5 rounded-md bg-brand-primary hover:bg-brand-primary-hover text-white text-[13px] font-semibold transition-colors"
      >
        Join Community
      </button>
    {:else if community.isMember}
      <span class="inline-flex items-center justify-center px-3 rounded-md bg-semantic-success-soft text-semantic-success-ink text-[12px] font-semibold">
        Joined
      </span>
    {/if}
  </div>
</article>
