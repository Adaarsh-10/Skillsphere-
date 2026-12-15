<script lang="ts">
  import { onMount } from 'svelte';
  import type { PartnerMatch } from '@skillsphere/shared';
  import AppShell from '../../lib/components/layout/AppShell.svelte';
  import SurfaceCard from '../../lib/components/ui/SurfaceCard.svelte';
  import Avatar from '../../lib/components/ui/Avatar.svelte';
  import Badge from '../../lib/components/ui/Badge.svelte';
  import CompatibilityRing from '../../lib/components/ui/CompatibilityRing.svelte';
  import Button from '../../lib/components/ui/Button.svelte';
  import Skeleton from '../../lib/components/ui/Skeleton.svelte';
  import { apiRequest } from '../../lib/services/apiClient';
  import { auth } from '../../lib/stores/auth.svelte';
  import { router } from '../../lib/stores/router.svelte';
  import { toast } from '../../lib/stores/toast.svelte';
  import { formatShortDate } from '../../lib/utils/formatters';

  interface Props {
    username: string;
  }

  let { username }: Props = $props();
  let loading = $state(true);
  let partner = $state<(PartnerMatch & {
    availability: { days: string[]; slots: string[] };
    experienceYears: number;
    learningFormat: string;
    learningGoals: string;
    reviews: Array<{ id: string; rating: number; comment: string; createdAt: string; reviewerName: string }>;
  }) | null>(null);

  onMount(async () => {
    try {
      partner = await apiRequest(`/matches/${encodeURIComponent(username)}`);
    } catch (err: any) {
      toast.push(err?.message || 'Partner not found', 'danger');
    } finally {
      loading = false;
    }
  });

  async function startMessage() {
    if (!partner) return;
    try {
      const conv = await apiRequest<{ id: string }>('/conversations', {
        method: 'POST',
        body: JSON.stringify({ partnerId: partner.userId })
      });
      router.navigate(`/messages/${conv.id}`);
    } catch (err: any) {
      toast.push(err?.message || 'Unable to open conversation', 'danger');
    }
  }

  async function sendRequest() {
    if (!partner) return;
    try {
      await apiRequest('/exchanges', {
        method: 'POST',
        body: JSON.stringify({
          receiverId: partner.userId,
          offeredSkillId: auth.profile?.offeredSkills[0]?.skillId ?? null,
          wantedSkillId: partner.offeredSkills[0]?.skillId ?? null,
          message: `Hi ${partner.fullName}, I viewed your profile (${partner.score}% match) and would love to exchange skills.`
        })
      });
      partner.requestStatus = 'pending';
      toast.push(`Exchange request sent to ${partner.fullName}`, 'success');
    } catch (err: any) {
      toast.push(err?.message || 'Could not send request', 'danger');
    }
  }
</script>

<AppShell title="Partner Profile">
  {#if loading}
    <SurfaceCard><Skeleton className="h-64 w-full" /></SurfaceCard>
  {:else if partner}
    <div class="flex flex-col gap-6">
      <SurfaceCard padding="lg" className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div class="flex items-center gap-5">
          <Avatar name={partner.fullName} src={partner.avatarUrl} size="xl" />
          <div>
            <h1 class="font-headline text-[26px] font-bold text-text-primary">{partner.fullName}</h1>
            <p class="text-[14px] text-text-secondary">
              @{partner.username}{partner.location ? ` · ${partner.location}` : ''} · {partner.experienceYears} yrs experience
            </p>
            <div class="flex flex-wrap gap-2 mt-2">
              <Badge tone="purple">{partner.tier}</Badge>
              <Badge tone="info">{partner.learningFormat.replace('_', ' ')}</Badge>
            </div>
          </div>
        </div>

        <div class="flex items-center gap-5">
          <CompatibilityRing score={partner.score} size={76} />
          <div class="flex flex-col gap-2">
            <Button
              size="sm"
              disabled={partner.requestStatus === 'pending'}
              onclick={sendRequest}
            >
              {partner.requestStatus === 'pending' ? 'Request Sent' : 'Send Exchange Request'}
            </Button>
            <Button size="sm" variant="secondary" onclick={startMessage}>
              Message {partner.fullName.split(' ')[0]}
            </Button>
          </div>
        </div>
      </SurfaceCard>

      <!-- Reciprocal Match Breakdown -->
      <SurfaceCard className="bg-brand-primary-soft/50 border-brand-primary/20 flex flex-col gap-4">
        <h2 class="font-headline text-[18px] font-bold text-text-primary">Reciprocal Match Breakdown</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="bg-surface border border-border rounded-md p-4">
            <span class="text-[12px] font-bold text-semantic-success-ink uppercase">What {partner.fullName.split(' ')[0]} Can Teach You ({partner.userLearnsScore}%)</span>
            <div class="flex flex-wrap gap-1.5 mt-2">
              {#each partner.matchedTheyTeach as s}
                <Badge tone="success">{s}</Badge>
              {:else}
                <span class="text-[13px] text-text-secondary">Explore their full offered list below.</span>
              {/each}
            </div>
          </div>
          <div class="bg-surface border border-border rounded-md p-4">
            <span class="text-[12px] font-bold text-brand-primary uppercase">What You Can Teach Them ({partner.partnerLearnsScore}%)</span>
            <div class="flex flex-wrap gap-1.5 mt-2">
              {#each partner.matchedYouTeach as s}
                <Badge tone="purple">{s}</Badge>
              {:else}
                <span class="text-[13px] text-text-secondary">Explore their wanted list below.</span>
              {/each}
            </div>
          </div>
        </div>
      </SurfaceCard>

      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div class="lg:col-span-2 flex flex-col gap-6">
          <SurfaceCard className="flex flex-col gap-4">
            <h2 class="font-headline text-[18px] font-bold text-text-primary">About & Goals</h2>
            <p class="text-[14px] text-text-secondary leading-relaxed">{partner.bio}</p>
            {#if partner.learningGoals}
              <p class="text-[14px] text-text-primary"><strong>Learning Goal:</strong> {partner.learningGoals}</p>
            {/if}
          </SurfaceCard>

          <SurfaceCard className="flex flex-col gap-4">
            <h2 class="font-headline text-[18px] font-bold text-text-primary">Peer Reviews ({partner.reviews.length})</h2>
            {#each partner.reviews as rev}
              <div class="p-3.5 rounded-md bg-surface-subtle border border-border flex flex-col gap-1">
                <div class="flex items-center justify-between text-[13px]">
                  <span class="font-bold text-text-primary">{rev.reviewerName}</span>
                  <span class="font-semibold text-semantic-warning tabular-nums">{'★'.repeat(rev.rating)}</span>
                </div>
                <p class="text-[13px] text-text-secondary">{rev.comment}</p>
                <span class="text-[11px] text-text-muted">{formatShortDate(rev.createdAt)}</span>
              </div>
            {:else}
              <p class="text-[13px] text-text-secondary">No peer reviews yet.</p>
            {/each}
          </SurfaceCard>
        </div>

        <div class="flex flex-col gap-6">
          <SurfaceCard className="flex flex-col gap-3">
            <h2 class="font-headline text-[18px] font-bold text-text-primary">All Offered Skills</h2>
            <div class="flex flex-wrap gap-1.5">
              {#each partner.offeredSkills as s}
                <Badge tone="success">{s.name} · {s.proficiency}</Badge>
              {/each}
            </div>
            <h2 class="font-headline text-[18px] font-bold text-text-primary pt-3">Wanted Skills</h2>
            <div class="flex flex-wrap gap-1.5">
              {#each partner.wantedSkills as s}
                <Badge tone="neutral">{s.name} · {s.priority}</Badge>
              {/each}
            </div>
          </SurfaceCard>

          <SurfaceCard className="flex flex-col gap-3">
            <h2 class="font-headline text-[18px] font-bold text-text-primary">Availability</h2>
            <div class="flex flex-wrap gap-1.5">
              {#each partner.availability.days as d}
                <Badge tone="purple">{d}</Badge>
              {:else}
                <span class="text-[13px] text-text-secondary">Flexible schedule</span>
              {/each}
            </div>
          </SurfaceCard>
        </div>
      </div>
    </div>
  {/if}
</AppShell>
