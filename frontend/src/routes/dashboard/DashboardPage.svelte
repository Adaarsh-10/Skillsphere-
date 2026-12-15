<script lang="ts">
  import { onMount } from 'svelte';
  import type { CourseSummary, PartnerMatch } from '@skillsphere/shared';
  import AppShell from '../../lib/components/layout/AppShell.svelte';
  import SurfaceCard from '../../lib/components/ui/SurfaceCard.svelte';
  import GlassCard from '../../lib/components/ui/GlassCard.svelte';
  import Badge from '../../lib/components/ui/Badge.svelte';
  import Avatar from '../../lib/components/ui/Avatar.svelte';
  import ProgressBar from '../../lib/components/ui/ProgressBar.svelte';
  import Skeleton from '../../lib/components/ui/Skeleton.svelte';
  import Button from '../../lib/components/ui/Button.svelte';
  import { apiRequest } from '../../lib/services/apiClient';
  import { auth } from '../../lib/stores/auth.svelte';
  import { router } from '../../lib/stores/router.svelte';
  import { toast } from '../../lib/stores/toast.svelte';
  import { formatDateTime, formatRelativeTime } from '../../lib/utils/formatters';

  interface DashboardData {
    kpis: {
      activeExchanges: number;
      enrolledCourses: number;
      completedSessions: number;
      learningHours: number;
    };
    recommendedPartners: PartnerMatch[];
    continueCourses: CourseSummary[];
    upcomingSessions: Array<{
      id: string;
      title: string;
      scheduledAt: string;
      durationMinutes: number;
      meetingLink: string;
      partnerName: string;
      roleInSession: 'mentor' | 'learner';
    }>;
    recentDiscussions: Array<{
      id: string;
      title: string;
      commentCount: number;
      createdAt: string;
      communitySlug: string;
      communityName: string;
    }>;
    recentNotifications: Array<{
      id: string;
      title: string;
      body: string;
      createdAt: string;
      action_url: string;
    }>;
  }

  let loading = $state(true);
  let data = $state<DashboardData | null>(null);

  onMount(async () => {
    try {
      data = await apiRequest<DashboardData>('/me/dashboard');
    } catch (err: any) {
      toast.push(err?.message || 'Failed to load dashboard', 'danger');
    } finally {
      loading = false;
    }
  });

  async function quickSendRequest(partner: PartnerMatch) {
    try {
      await apiRequest('/exchanges', {
        method: 'POST',
        body: JSON.stringify({
          receiverId: partner.userId,
          offeredSkillId: auth.profile?.offeredSkills[0]?.skillId ?? null,
          wantedSkillId: partner.offeredSkills[0]?.skillId ?? null,
          message: `Hi ${partner.fullName}, our Cosine Similarity match is ${partner.score}%! Would love to trade skills.`
        })
      });
      toast.push(`Request sent to ${partner.fullName}`, 'success');
      if (data) {
        data.recommendedPartners = data.recommendedPartners.map((p) =>
          p.userId === partner.userId ? { ...p, requestStatus: 'pending' } : p
        );
      }
    } catch (err: any) {
      toast.push(err?.message || 'Could not send request', 'danger');
    }
  }
</script>

<AppShell title="Overview">
  <div class="flex flex-col gap-gutter-xl">
    <!-- Welcome Section -->
    <section class="bg-surface border border-outline rounded-xl p-gutter-xl flex flex-col md:flex-row md:items-center md:justify-between gap-gutter-lg">
      <div class="flex flex-col gap-gutter-xs">
        <h1 class="font-headline text-headline-lg text-on-surface">
          Good morning, {auth.profile?.fullName ?? 'Learner'}!
        </h1>
        <p class="font-body text-body-md text-on-surface-variant max-w-2xl">
          Ready to learn something new today? You have {data?.upcomingSessions.length ?? 0} upcoming sessions and {data?.recommendedPartners.length ?? 0} new skill matches.
        </p>
      </div>
      <div class="flex items-center gap-gutter-md shrink-0">
        <button
          type="button"
          onclick={() => router.navigate(auth.profile?.onboardingCompleted ? '/skills' : '/onboarding')}
          class="min-h-[44px] px-gutter-lg rounded-md bg-lime hover:bg-lime-container text-on-lime font-label text-label-md inline-flex items-center gap-gutter-sm transition-colors"
        >
          <span class="material-symbols-outlined text-body-lg">verified_user</span>
          <span>{auth.profile?.onboardingCompleted ? 'Update My Skills' : 'Complete Your Profile'}</span>
        </button>
      </div>
    </section>

    <!-- Learning Overview Cards (Vibrant Bento Grid) -->
    <section aria-label="Learning overview" class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-lg items-stretch">
      {#if loading}
        {#each [1, 2, 3, 4] as _}
          <SurfaceCard><Skeleton className="h-16 w-full" /></SurfaceCard>
        {/each}
      {:else if data}
        {#each [
          { label: 'Active Skill Exchanges', val: String(data.kpis.activeExchanges), icon: 'swap_horiz', chip: 'Mutual swaps', cardClass: 'bg-bento-lavender', iconClass: 'bg-surface text-primary', chipClass: 'text-on-surface bg-surface' },
          { label: 'Enrolled Courses', val: String(data.kpis.enrolledCourses), icon: 'school', chip: 'Academy', cardClass: 'bg-bento-sky', iconClass: 'bg-surface text-primary', chipClass: 'text-on-surface bg-surface' },
          { label: 'Completed Sessions', val: String(data.kpis.completedSessions), icon: 'task_alt', chip: 'Verified', cardClass: 'bg-coral-container', iconClass: 'bg-coral text-on-coral', chipClass: 'text-on-coral-container bg-surface' },
          { label: 'Learning Hours', val: `${data.kpis.learningHours}h`, icon: 'schedule', chip: 'Logged', cardClass: 'bg-lime-container', iconClass: 'bg-lime text-on-lime', chipClass: 'text-on-lime-container bg-surface' }
        ] as kpi}
          <div class="{kpi.cardClass} border border-outline rounded-xl p-gutter-lg flex flex-col justify-between gap-gutter-md h-full">
            <div class="flex items-center justify-between gap-gutter-sm">
              <span class="font-label text-label-md text-on-surface">{kpi.label}</span>
              <span class="w-9 h-9 rounded-md {kpi.iconClass} inline-flex items-center justify-center shrink-0">
                <span class="material-symbols-outlined text-title-md">{kpi.icon}</span>
              </span>
            </div>
            <div class="flex items-baseline justify-between gap-gutter-sm">
              <span class="font-headline text-headline-lg text-on-surface tabular-nums">{kpi.val}</span>
              <span class="font-label text-label-sm {kpi.chipClass} px-gutter-sm py-gutter-xs rounded-full tabular-nums">{kpi.chip}</span>
            </div>
          </div>
        {/each}
      {/if}
    </section>

    <!-- 8 + 4 Main Grid -->
    <div class="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      <div class="xl:col-span-8 flex flex-col gap-6">
        <!-- Skill Exchange Recommendations -->
        <SurfaceCard className="flex flex-col gap-5">
          <div class="flex items-center justify-between gap-3">
            <div>
              <h2 class="font-headline text-[19px] font-bold text-text-primary">Skill Exchange Recommendations</h2>
              <p class="text-[13px] text-text-secondary">Compatible peers ranked from your offered and wanted skill vectors.</p>
            </div>
            <button
              type="button"
              onclick={() => router.navigate('/partners')}
              class="text-[13px] font-semibold text-brand-primary hover:underline shrink-0"
            >
              View all
            </button>
          </div>

          {#if loading}
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              {#each [1, 2, 3] as _}
                <Skeleton className="h-52 w-full" />
              {/each}
            </div>
          {:else if data && data.recommendedPartners.length > 0}
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              {#each data.recommendedPartners as partner}
                <article class="border border-border rounded-lg p-4 bg-surface-subtle flex flex-col justify-between gap-4">
                  <div class="flex flex-col gap-3">
                    <div class="flex items-center justify-between">
                      <Badge tone="purple">{partner.score}% Match</Badge>
                      {#if partner.isMutual}
                        <span class="text-[11px] font-semibold text-semantic-success">Mutual</span>
                      {/if}
                    </div>

                    <div class="flex items-center gap-2.5">
                      <Avatar name={partner.fullName} src={partner.avatarUrl} size="sm" />
                      <div class="min-w-0">
                        <h3 class="text-[14px] font-bold text-text-primary truncate">{partner.fullName}</h3>
                        <p class="text-[12px] text-text-secondary truncate">@{partner.username}</p>
                      </div>
                    </div>

                    <div class="flex flex-col gap-1.5 text-[12px]">
                      <span class="text-text-muted font-medium">Offers</span>
                      <div class="flex flex-wrap gap-1">
                        {#each partner.offeredSkills.slice(0, 2) as s}
                          <Badge tone="success">{s.name}</Badge>
                        {/each}
                      </div>
                      <span class="text-text-muted font-medium mt-1">Wants</span>
                      <div class="flex flex-wrap gap-1">
                        {#each partner.wantedSkills.slice(0, 2) as s}
                          <Badge tone="neutral">{s.name}</Badge>
                        {/each}
                      </div>
                    </div>
                  </div>

                  <div class="flex flex-col gap-2 pt-3 border-t border-border">
                    <Button
                      size="sm"
                      variant={partner.requestStatus === 'pending' ? 'secondary' : 'primary'}
                      disabled={partner.requestStatus === 'pending'}
                      onclick={() => quickSendRequest(partner)}
                    >
                      {partner.requestStatus === 'pending' ? 'Request Sent' : 'Send Request'}
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onclick={() => router.navigate(`/partners/${partner.username}`)}
                    >
                      View Profile
                    </Button>
                  </div>
                </article>
              {/each}
            </div>
          {:else}
            <p class="text-[14px] text-text-secondary">Add skills you teach and want to learn to unlock personalized matches.</p>
          {/if}
        </SurfaceCard>

        <!-- Continue Learning -->
        <SurfaceCard className="flex flex-col gap-5">
          <div class="flex items-center justify-between">
            <h2 class="font-headline text-[19px] font-bold text-text-primary">Continue Learning</h2>
            <button
              type="button"
              onclick={() => router.navigate('/my-learning')}
              class="text-[13px] font-semibold text-brand-primary hover:underline"
            >
              All courses
            </button>
          </div>

          {#if data && data.continueCourses.length > 0}
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              {#each data.continueCourses as course}
                <article class="border border-border rounded-lg overflow-hidden bg-surface-subtle flex flex-col justify-between">
                  <div class="h-28 aurora-feature-card p-4 flex items-end">
                    <Badge tone="neutral">{course.category}</Badge>
                  </div>
                  <div class="p-4 flex flex-col gap-3 flex-1 justify-between">
                    <div class="flex flex-col gap-2">
                      <h3 class="text-[15px] font-bold text-text-primary">{course.title}</h3>
                      <ProgressBar value={course.progressPct ?? 0} label="Progress" />
                    </div>
                    <Button size="sm" fullWidth onclick={() => router.navigate(`/academy/learn/${course.slug}`)}>
                      Continue Learning
                    </Button>
                  </div>
                </article>
              {/each}
            </div>
          {:else}
            <div class="text-center py-4">
              <p class="text-[14px] text-text-secondary mb-3">You have not enrolled in an Academy course yet.</p>
              <Button size="sm" onclick={() => router.navigate('/academy')}>Browse Academy</Button>
            </div>
          {/if}
        </SurfaceCard>
      </div>

      <!-- Right 4 Columns -->
      <div class="xl:col-span-4 flex flex-col gap-6">
        <!-- Upcoming Sessions -->
        <SurfaceCard className="flex flex-col gap-4">
          <div class="flex items-center justify-between">
            <h2 class="font-headline text-[18px] font-bold text-text-primary">Upcoming Sessions</h2>
            <button
              type="button"
              onclick={() => router.navigate('/sessions')}
              class="text-[13px] font-semibold text-brand-primary hover:underline"
            >
              Schedule
            </button>
          </div>

          {#if data && data.upcomingSessions.length > 0}
            <div class="flex flex-col gap-3">
              {#each data.upcomingSessions as sess}
                <div class="border border-border rounded-md p-3.5 bg-surface-subtle flex flex-col gap-2.5">
                  <div class="flex items-start justify-between gap-2">
                    <div>
                      <p class="text-[14px] font-bold text-text-primary">{sess.title}</p>
                      <p class="text-[12px] text-text-secondary">With {sess.partnerName}</p>
                    </div>
                    <Badge tone="purple">{sess.roleInSession}</Badge>
                  </div>
                  <div class="flex items-center gap-1.5 text-[12px] text-text-muted tabular-nums">
                    <span class="material-symbols-outlined text-[16px]">schedule</span>
                    {formatDateTime(sess.scheduledAt)} · {sess.durationMinutes}m
                  </div>
                  <Button size="sm" fullWidth onclick={() => router.navigate('/sessions')}>
                    View Session
                  </Button>
                </div>
              {/each}
            </div>
          {:else}
            <p class="text-[13px] text-text-secondary">No upcoming sessions scheduled yet.</p>
          {/if}
        </SurfaceCard>

        <!-- Community Activity & Recent Notifications -->
        <SurfaceCard className="flex flex-col gap-4">
          <div class="flex items-center justify-between">
            <h2 class="font-headline text-[18px] font-bold text-text-primary">Community Activity</h2>
            <button
              type="button"
              onclick={() => router.navigate('/communities')}
              class="text-[13px] font-semibold text-brand-primary hover:underline"
            >
              Explore
            </button>
          </div>

          <div class="flex flex-col gap-2">
            {#each data?.recentDiscussions ?? [] as post}
              <a
                href="/communities/{post.communitySlug}"
                onclick={(e) => {
                  e.preventDefault();
                  router.navigate(`/communities/${post.communitySlug}`);
                }}
                class="p-2.5 rounded-sm hover:bg-surface-subtle transition-colors flex flex-col gap-0.5"
              >
                <span class="text-[13px] font-semibold text-text-primary">{post.title || 'Discussion thread'}</span>
                <span class="text-[12px] text-text-muted tabular-nums">
                  {post.communityName} · {post.commentCount} replies · {formatRelativeTime(post.createdAt)}
                </span>
              </a>
            {/each}
          </div>
        </SurfaceCard>
      </div>
    </div>
  </div>
</AppShell>
