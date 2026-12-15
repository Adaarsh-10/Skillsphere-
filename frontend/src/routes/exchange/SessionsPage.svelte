<script lang="ts">
  import { onMount } from 'svelte';
  import type { PartnerMatch, SessionItem } from '@skillsphere/shared';
  import AppShell from '../../lib/components/layout/AppShell.svelte';
  import SurfaceCard from '../../lib/components/ui/SurfaceCard.svelte';
  import Tabs from '../../lib/components/ui/Tabs.svelte';
  import Badge from '../../lib/components/ui/Badge.svelte';
  import Avatar from '../../lib/components/ui/Avatar.svelte';
  import Button from '../../lib/components/ui/Button.svelte';
  import Modal from '../../lib/components/ui/Modal.svelte';
  import Input from '../../lib/components/ui/Input.svelte';
  import Select from '../../lib/components/ui/Select.svelte';
  import EmptyState from '../../lib/components/ui/EmptyState.svelte';
  import { apiRequest } from '../../lib/services/apiClient';
  import { toast } from '../../lib/stores/toast.svelte';
  import { formatDateTime } from '../../lib/utils/formatters';

  let statusTab = $state<'upcoming' | 'completed' | 'cancelled'>('upcoming');
  let viewMode = $state<'list' | 'calendar'>('list');
  let sessions = $state<SessionItem[]>([]);
  let partners = $state<PartnerMatch[]>([]);

  let scheduleOpen = $state(false);
  let partnerId = $state('');
  let title = $state('');
  let scheduledAt = $state('');
  let durationMinutes = $state('45');
  let roleInSession = $state<'mentor' | 'learner'>('learner');

  let reviewTarget = $state<SessionItem | null>(null);
  let rating = $state('5');
  let reviewComment = $state('');

  async function loadData() {
    const [sessRes, matchRes] = await Promise.all([
      apiRequest<SessionItem[]>(`/sessions?status=${statusTab}`),
      apiRequest<{ matches: PartnerMatch[] }>('/matches')
    ]);
    sessions = sessRes;
    partners = matchRes.matches;
    if (!partnerId && partners.length > 0) partnerId = partners[0].userId;
  }

  onMount(loadData);

  async function createSession(e: SubmitEvent) {
    e.preventDefault();
    try {
      await apiRequest('/sessions', {
        method: 'POST',
        body: JSON.stringify({
          partnerId,
          roleInSession,
          title,
          scheduledAt: new Date(scheduledAt).toISOString(),
          durationMinutes: Number(durationMinutes)
        })
      });
      scheduleOpen = false;
      title = '';
      toast.push('Session scheduled!', 'success');
      await loadData();
    } catch (err: any) {
      toast.push(err?.message || 'Could not schedule session', 'danger');
    }
  }

  async function updateStatus(id: string, status: 'completed' | 'cancelled') {
    try {
      await apiRequest(`/sessions/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
      toast.push(`Session marked ${status}`, 'info');
      await loadData();
    } catch (err: any) {
      toast.push(err?.message || 'Update failed', 'danger');
    }
  }

  async function submitReview(e: SubmitEvent) {
    e.preventDefault();
    if (!reviewTarget) return;
    try {
      await apiRequest(`/sessions/${reviewTarget.id}/review`, {
        method: 'POST',
        body: JSON.stringify({ rating: Number(rating), comment: reviewComment })
      });
      reviewTarget = null;
      reviewComment = '';
      toast.push('Feedback submitted!', 'success');
      await loadData();
    } catch (err: any) {
      toast.push(err?.message || 'Could not submit review', 'danger');
    }
  }
</script>

<AppShell title="Session Management">
  <div class="flex flex-col gap-6">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="font-headline text-[26px] font-bold text-text-primary">My Sessions</h1>
        <p class="text-[14px] text-text-secondary">Coordinate 1-on-1 mentoring and skill exchange sessions.</p>
      </div>
      <div class="flex items-center gap-2.5">
        <div class="inline-flex rounded-md border border-border bg-surface p-0.5">
          <button
            type="button"
            onclick={() => (viewMode = 'list')}
            class="px-3 py-1.5 rounded-sm text-[12px] font-semibold {viewMode === 'list' ? 'bg-brand-primary-soft text-brand-primary' : 'text-text-secondary'}"
          >
            List
          </button>
          <button
            type="button"
            onclick={() => (viewMode = 'calendar')}
            class="px-3 py-1.5 rounded-sm text-[12px] font-semibold {viewMode === 'calendar' ? 'bg-brand-primary-soft text-brand-primary' : 'text-text-secondary'}"
          >
            Timeline
          </button>
        </div>
        <Button size="sm" onclick={() => (scheduleOpen = true)}>+ Schedule Session</Button>
      </div>
    </div>

    <Tabs
      tabs={[
        { id: 'upcoming', label: 'Upcoming' },
        { id: 'completed', label: 'Completed' },
        { id: 'cancelled', label: 'Cancelled' }
      ]}
      active={statusTab}
      onchange={(id) => {
        statusTab = id as typeof statusTab;
        loadData();
      }}
    />

    {#if sessions.length === 0}
      <EmptyState
        icon="event"
        title="No {statusTab} sessions"
        description="Schedule a session with one of your skill exchange partners to start learning together."
        actionLabel="Schedule Session"
        onaction={() => (scheduleOpen = true)}
      />
    {:else}
      <div class={viewMode === 'calendar' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4' : 'flex flex-col gap-4'}>
        {#each sessions as s (s.id)}
          <SurfaceCard className="flex flex-col justify-between gap-4">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div class="flex items-center gap-3.5">
                <Avatar name={s.partner.fullName} src={s.partner.avatarUrl} size="md" />
                <div>
                  <h2 class="font-headline text-[17px] font-bold text-text-primary">{s.title}</h2>
                  <p class="text-[13px] text-text-secondary">
                    With {s.partner.fullName} · You are <strong class="text-text-primary">{s.roleInSession}</strong>
                  </p>
                </div>
              </div>
              <Badge tone={s.status === 'completed' ? 'success' : s.status === 'cancelled' ? 'danger' : 'purple'}>
                {s.status}
              </Badge>
            </div>

            <div class="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border">
              <span class="text-[13px] text-text-secondary font-medium tabular-nums flex items-center gap-1.5">
                <span class="material-symbols-outlined text-[18px] text-brand-primary">schedule</span>
                {formatDateTime(s.scheduledAt)} · {s.durationMinutes} min
              </span>

              <div class="flex flex-wrap gap-2">
                {#if s.status === 'upcoming'}
                  {#if s.meetingLink}
                    <a
                      href={s.meetingLink}
                      target="_blank"
                      rel="noreferrer"
                      class="min-h-[38px] px-4 rounded-md bg-brand-primary hover:bg-brand-primary-hover text-white text-[13px] font-semibold inline-flex items-center gap-1.5"
                    >
                      Join Room
                    </a>
                  {/if}
                  <Button size="sm" variant="secondary" onclick={() => updateStatus(s.id, 'completed')}>
                    Mark Completed
                  </Button>
                  <Button size="sm" variant="destructive" onclick={() => updateStatus(s.id, 'cancelled')}>
                    Cancel
                  </Button>
                {:else if s.status === 'completed' && !s.hasReviewed}
                  <Button size="sm" variant="primary" onclick={() => (reviewTarget = s)}>
                    Leave Feedback
                  </Button>
                {/if}
              </div>
            </div>
          </SurfaceCard>
        {/each}
      </div>
    {/if}
  </div>

  <!-- Schedule Modal -->
  <Modal open={scheduleOpen} title="Schedule Skill Session" onclose={() => (scheduleOpen = false)}>
    <form id="sched-form" onsubmit={createSession} class="flex flex-col gap-4">
      <Select
        id="sched-partner"
        label="Partner"
        bind:value={partnerId}
        options={partners.map((p) => ({ value: p.userId, label: `${p.fullName} (@${p.username})` }))}
      />
      <Select
        id="sched-role"
        label="Your role in this session"
        bind:value={roleInSession}
        options={[
          { value: 'learner', label: 'Learner (Partner teaches you)' },
          { value: 'mentor', label: 'Mentor (You teach partner)' }
        ]}
      />
      <Input id="sched-title" label="Session topic" bind:value={title} placeholder="e.g. Async Python & APIs" required />
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input id="sched-dt" label="Date & time" type="datetime-local" bind:value={scheduledAt} required />
        <Select
          id="sched-dur"
          label="Duration"
          bind:value={durationMinutes}
          options={[
            { value: '30', label: '30 minutes' },
            { value: '45', label: '45 minutes' },
            { value: '60', label: '60 minutes' },
            { value: '90', label: '90 minutes' }
          ]}
        />
      </div>
    </form>
    {#snippet footer()}
      <Button variant="secondary" onclick={() => (scheduleOpen = false)}>Cancel</Button>
      <Button type="submit" onclick={() => (document.getElementById('sched-form') as HTMLFormElement)?.requestSubmit()}>
        Schedule
      </Button>
    {/snippet}
  </Modal>

  <!-- Feedback Modal -->
  <Modal open={Boolean(reviewTarget)} title="Session Feedback" onclose={() => (reviewTarget = null)} maxWidth="sm">
    <form id="rev-form" onsubmit={submitReview} class="flex flex-col gap-4">
      <Select
        id="rev-rating"
        label="Rating"
        bind:value={rating}
        options={[
          { value: '5', label: '5 ★ — Exceptional' },
          { value: '4', label: '4 ★ — Very helpful' },
          { value: '3', label: '3 ★ — Good' },
          { value: '2', label: '2 ★ — Needs improvement' },
          { value: '1', label: '1 ★ — Poor' }
        ]}
      />
      <div class="flex flex-col gap-1.5">
        <label for="rev-comment" class="text-[13px] font-semibold text-text-primary">Comment</label>
        <textarea
          id="rev-comment"
          rows="3"
          bind:value={reviewComment}
          required
          placeholder="Share what went well in this session..."
          class="w-full rounded-sm bg-surface-subtle border border-border-strong p-3 text-[14px]"
        ></textarea>
      </div>
    </form>
    {#snippet footer()}
      <Button variant="secondary" onclick={() => (reviewTarget = null)}>Cancel</Button>
      <Button type="submit" onclick={() => (document.getElementById('rev-form') as HTMLFormElement)?.requestSubmit()}>
        Submit Review
      </Button>
    {/snippet}
  </Modal>
</AppShell>
