<script lang="ts">
  import { onMount } from 'svelte';
  import type { PartnerMatch } from '@skillsphere/shared';
  import AppShell from '../../lib/components/layout/AppShell.svelte';
  import SurfaceCard from '../../lib/components/ui/SurfaceCard.svelte';
  import GlassCard from '../../lib/components/ui/GlassCard.svelte';
  import SkillMatchCard from '../../lib/components/features/SkillMatchCard.svelte';
  import Modal from '../../lib/components/ui/Modal.svelte';
  import Button from '../../lib/components/ui/Button.svelte';
  import Skeleton from '../../lib/components/ui/Skeleton.svelte';
  import EmptyState from '../../lib/components/ui/EmptyState.svelte';
  import { apiRequest } from '../../lib/services/apiClient';
  import { auth } from '../../lib/stores/auth.svelte';
  import { socketStore } from '../../lib/stores/socket.svelte';
  import { toast } from '../../lib/stores/toast.svelte';

  let loading = $state(true);
  let matches = $state<PartnerMatch[]>([]);
  let summary = $state({ total: 0, highCompatibility: 0, pendingRequests: 0 });

  let q = $state(typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('q') ?? '' : '');
  let category = $state('All');
  let proficiency = $state('All');
  let location = $state('All');
  let sort = $state<'best' | 'active'>('best');
  let minScore = $state(0);

  let requestTarget = $state<PartnerMatch | null>(null);
  let requestMessage = $state('');
  let sending = $state(false);

  async function loadMatches() {
    loading = true;
    try {
      const params = new URLSearchParams({
        q,
        category,
        proficiency,
        location,
        sort,
        minScore: String(minScore)
      });
      const res = await apiRequest<{
        matches: PartnerMatch[];
        summary: typeof summary;
      }>(`/matches?${params.toString()}`);
      matches = res.matches;
      summary = res.summary;
    } catch (err: any) {
      toast.push(err?.message || 'Failed to load matches', 'danger');
    } finally {
      loading = false;
    }
  }

  onMount(loadMatches);

  function openRequestModal(match: PartnerMatch) {
    requestTarget = match;
    requestMessage = `Hi ${match.fullName}! Our bidirectional Cosine Similarity match is ${match.score}%. Would you like to schedule a skill exchange?`;
  }

  async function submitExchangeRequest(e: SubmitEvent) {
    e.preventDefault();
    if (!requestTarget) return;
    sending = true;
    try {
      await apiRequest('/exchanges', {
        method: 'POST',
        body: JSON.stringify({
          receiverId: requestTarget.userId,
          offeredSkillId: auth.profile?.offeredSkills[0]?.skillId ?? null,
          wantedSkillId: requestTarget.offeredSkills[0]?.skillId ?? null,
          message: requestMessage
        })
      });
      toast.push(`Exchange request sent to ${requestTarget.fullName}!`, 'success');
      requestTarget = null;
      await loadMatches();
    } catch (err: any) {
      toast.push(err?.message || 'Could not send request', 'danger');
    } finally {
      sending = false;
    }
  }
</script>

<AppShell title="Find Skill Partners">
  <div class="flex flex-col gap-6">
    <!-- Header + Cosine Explanation -->
    <section class="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div>
        <h1 class="font-headline text-[28px] font-bold text-text-primary">Discover your skill match.</h1>
        <p class="text-[14px] text-text-secondary mt-1">
          Find peers who can teach what you want to learn and learn what you can teach.
        </p>
      </div>

      <GlassCard tone="strong" padding="sm" className="lg:max-w-md flex items-start gap-2.5 border-brand-primary/20">
        <span class="material-symbols-outlined text-[20px] text-brand-primary shrink-0 mt-0.5">hub</span>
        <p class="text-[12px] font-medium text-text-primary">
          SkillSphere computes bidirectional Cosine Similarity across your offered and wanted skill vectors—no fabricated scores.
        </p>
      </GlassCard>
    </section>

    <!-- Top Overview Cards -->
    <section class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <SurfaceCard padding="sm" className="flex items-center justify-between">
        <div>
          <span class="text-[12px] font-semibold text-text-secondary">Potential Matches</span>
          <p class="font-headline text-[26px] font-bold text-text-primary tabular-nums">{summary.total}</p>
        </div>
        <span class="w-10 h-10 rounded-md bg-brand-primary-soft text-brand-primary flex items-center justify-center">
          <span class="material-symbols-outlined">group</span>
        </span>
      </SurfaceCard>
      <SurfaceCard padding="sm" className="flex items-center justify-between">
        <div>
          <span class="text-[12px] font-semibold text-text-secondary">High Compatibility (70%+)</span>
          <p class="font-headline text-[26px] font-bold text-text-primary tabular-nums">{summary.highCompatibility}</p>
        </div>
        <span class="w-10 h-10 rounded-md bg-semantic-success-soft text-semantic-success-ink flex items-center justify-center">
          <span class="material-symbols-outlined">auto_awesome</span>
        </span>
      </SurfaceCard>
      <SurfaceCard padding="sm" className="flex items-center justify-between">
        <div>
          <span class="text-[12px] font-semibold text-text-secondary">Pending Requests</span>
          <p class="font-headline text-[26px] font-bold text-text-primary tabular-nums">{summary.pendingRequests}</p>
        </div>
        <span class="w-10 h-10 rounded-md bg-brand-primary-soft text-brand-primary flex items-center justify-center">
          <span class="material-symbols-outlined">send</span>
        </span>
      </SurfaceCard>
    </section>

    <!-- Search & Filters -->
    <SurfaceCard className="flex flex-col gap-4">
      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-6 gap-3 items-end">
        <div class="xl:col-span-2 flex flex-col gap-1">
          <label for="fp-q" class="text-[12px] font-semibold text-text-primary">Search Skill or Username</label>
          <input
            id="fp-q"
            type="search"
            bind:value={q}
            oninput={loadMatches}
            placeholder="e.g. Python, @liamchen..."
            class="min-h-[42px] px-3.5 rounded-sm bg-surface-subtle border border-border-strong text-[14px] focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20 focus:outline-none"
          />
        </div>

        <div class="flex flex-col gap-1">
          <label for="fp-cat" class="text-[12px] font-semibold text-text-primary">Category</label>
          <select id="fp-cat" bind:value={category} onchange={loadMatches} class="min-h-[42px] rounded-sm bg-surface-subtle border border-border-strong text-[14px]">
            <option value="All">All Categories</option>
            <option value="Programming">Programming</option>
            <option value="Design">Design</option>
            <option value="Data Science">Data Science</option>
            <option value="Marketing">Marketing</option>
            <option value="Business">Business</option>
          </select>
        </div>

        <div class="flex flex-col gap-1">
          <label for="fp-prof" class="text-[12px] font-semibold text-text-primary">Proficiency</label>
          <select id="fp-prof" bind:value={proficiency} onchange={loadMatches} class="min-h-[42px] rounded-sm bg-surface-subtle border border-border-strong text-[14px]">
            <option value="All">All Levels</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
            <option value="Expert">Expert</option>
          </select>
        </div>

        <div class="flex flex-col gap-1">
          <label for="fp-loc" class="text-[12px] font-semibold text-text-primary">Location</label>
          <select id="fp-loc" bind:value={location} onchange={loadMatches} class="min-h-[42px] rounded-sm bg-surface-subtle border border-border-strong text-[14px]">
            <option value="All">All Locations</option>
            <option value="San Francisco">San Francisco, CA</option>
            <option value="Seattle">Seattle, WA</option>
            <option value="New York">New York, NY</option>
            <option value="Austin">Austin, TX</option>
          </select>
        </div>

        <div class="flex flex-col gap-1">
          <label for="fp-sort" class="text-[12px] font-semibold text-text-primary">Sort By</label>
          <select id="fp-sort" bind:value={sort} onchange={loadMatches} class="min-h-[42px] rounded-sm bg-surface-subtle border border-border-strong text-[14px]">
            <option value="best">Best Match</option>
            <option value="active">Recently Active</option>
          </select>
        </div>
      </div>

      <div class="pt-3 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="flex items-center gap-3 flex-1 max-w-md">
          <label for="fp-min" class="text-[12px] font-semibold text-text-primary shrink-0">Min Compatibility:</label>
          <input id="fp-min" type="range" min="0" max="100" step="5" bind:value={minScore} onchange={loadMatches} class="w-full accent-brand-primary cursor-pointer" />
          <span class="text-[13px] font-bold text-brand-primary tabular-nums shrink-0">{minScore}%</span>
        </div>
        <span class="text-[12px] font-semibold text-text-secondary tabular-nums">
          Showing {matches.length} {matches.length === 1 ? 'partner' : 'partners'}
        </span>
      </div>
    </SurfaceCard>

    <!-- Matches Grid -->
    {#if loading}
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {#each [1, 2, 3, 4] as _}
          <SurfaceCard><Skeleton className="h-56 w-full" /></SurfaceCard>
        {/each}
      </div>
    {:else if matches.length === 0}
      <EmptyState
        icon="person_search"
        title="No matching partners found"
        description="Try lowering your minimum compatibility threshold or broadening your category filters."
        actionLabel="Reset Filters"
        onaction={() => {
          q = '';
          category = 'All';
          proficiency = 'All';
          location = 'All';
          minScore = 0;
          loadMatches();
        }}
      />
    {:else}
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {#each matches as match (match.userId)}
          <SkillMatchCard
            {match}
            online={socketStore.onlineUserIds.has(match.userId)}
            onSendRequest={openRequestModal}
          />
        {/each}
      </div>
    {/if}
  </div>

  <Modal
    open={Boolean(requestTarget)}
    title="Send Skill Exchange Request"
    description={requestTarget ? `Propose a reciprocal exchange with ${requestTarget.fullName} (${requestTarget.score}% match)` : ''}
    onclose={() => (requestTarget = null)}
  >
    <form id="send-req-form" onsubmit={submitExchangeRequest} class="flex flex-col gap-4">
      <div class="flex flex-col gap-1.5">
        <label for="req-msg" class="text-[13px] font-semibold text-text-primary">Introduction message</label>
        <textarea
          id="req-msg"
          rows="4"
          bind:value={requestMessage}
          required
          class="w-full rounded-sm bg-surface-subtle border border-border-strong p-3 text-[14px] focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20 focus:outline-none"
        ></textarea>
      </div>
    </form>

    {#snippet footer()}
      <Button variant="secondary" onclick={() => (requestTarget = null)}>Cancel</Button>
      <Button
        type="submit"
        loading={sending}
        onclick={() => (document.getElementById('send-req-form') as HTMLFormElement)?.requestSubmit()}
      >
        Send Request
      </Button>
    {/snippet}
  </Modal>
</AppShell>
