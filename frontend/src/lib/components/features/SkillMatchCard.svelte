<script lang="ts">
  import type { PartnerMatch } from '@skillsphere/shared';
  import Avatar from '../ui/Avatar.svelte';
  import Badge from '../ui/Badge.svelte';
  import CompatibilityRing from '../ui/CompatibilityRing.svelte';
  import Button from '../ui/Button.svelte';
  import { router } from '../../stores/router.svelte';

  interface Props {
    match: PartnerMatch;
    online?: boolean;
    onSendRequest: (match: PartnerMatch) => void;
  }

  let { match, online = false, onSendRequest }: Props = $props();
</script>

<article class="bg-surface border border-outline rounded-xl p-gutter-xl shadow-sm flex flex-col justify-between gap-gutter-lg h-full">
  <div class="flex flex-col gap-gutter-md">
    <div class="flex items-start justify-between gap-gutter-md">
      <div class="flex items-center gap-gutter-md min-w-0">
        <Avatar name={match.fullName} src={match.avatarUrl} size="md" {online} />
        <div class="min-w-0">
          <h3 class="font-headline text-headline-sm text-on-surface truncate">{match.fullName}</h3>
          <p class="font-label text-label-sm text-on-surface-variant truncate">
            @{match.username}{match.location ? ` · ${match.location}` : ''}
          </p>
        </div>
      </div>

      <CompatibilityRing score={match.score} />
    </div>

    <p class="text-body-md text-on-surface-variant line-clamp-2">{match.bio || 'Ready for reciprocal skill exchange.'}</p>

    <div class="px-gutter-md py-gutter-sm rounded-md bg-primary-container border border-primary/15 flex items-center gap-gutter-sm">
      <span class="material-symbols-outlined text-[18px] text-primary shrink-0">sync_alt</span>
      <span class="font-label text-label-sm text-on-primary-container tabular-nums">{match.explanation}</span>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div class="flex flex-col gap-1.5">
        <span class="text-[11px] font-semibold uppercase tracking-wide text-text-muted">Skills They Can Teach</span>
        <div class="flex flex-wrap gap-1.5">
          {#each match.offeredSkills.slice(0, 3) as s}
            <Badge tone="success">{s.name} · {s.proficiency}</Badge>
          {/each}
        </div>
      </div>
      <div class="flex flex-col gap-1.5">
        <span class="text-[11px] font-semibold uppercase tracking-wide text-text-muted">Skills They Want to Learn</span>
        <div class="flex flex-wrap gap-1.5">
          {#each match.wantedSkills.slice(0, 3) as s}
            <Badge tone="neutral">{s.name}</Badge>
          {/each}
        </div>
      </div>
    </div>
  </div>

  <div class="pt-4 border-t border-border flex flex-col sm:flex-row gap-2.5">
    <Button
      variant="secondary"
      size="sm"
      className="flex-1"
      onclick={() => router.navigate(`/partners/${match.username}`)}
    >
      View Profile
    </Button>
    {#if match.requestStatus === 'accepted'}
      <Button
        variant="secondary"
        size="sm"
        className="flex-1"
        onclick={() => router.navigate('/sessions')}
      >
        <span class="material-symbols-outlined text-[16px]">event</span>
        Schedule Session
      </Button>
    {:else if match.requestStatus === 'pending'}
      <Button variant="ghost" size="sm" disabled className="flex-1 bg-semantic-success-soft text-semantic-success-ink">
        <span class="material-symbols-outlined text-[16px]">check</span>
        Request Pending
      </Button>
    {:else}
      <Button variant="primary" size="sm" className="flex-1" onclick={() => onSendRequest(match)}>
        <span class="material-symbols-outlined text-[16px]">send</span>
        Send Exchange Request
      </Button>
    {/if}
  </div>
</article>
