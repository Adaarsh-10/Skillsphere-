<script lang="ts">
  import { onMount } from 'svelte';
  import AppShell from '../../lib/components/layout/AppShell.svelte';
  import SurfaceCard from '../../lib/components/ui/SurfaceCard.svelte';
  import Badge from '../../lib/components/ui/Badge.svelte';
  import Button from '../../lib/components/ui/Button.svelte';
  import Tabs from '../../lib/components/ui/Tabs.svelte';
  import Skeleton from '../../lib/components/ui/Skeleton.svelte';
  import { apiRequest } from '../../lib/services/apiClient';
  import { router } from '../../lib/stores/router.svelte';
  import { toast } from '../../lib/stores/toast.svelte';
  import { formatCurrency, formatDuration, formatShortDate } from '../../lib/utils/formatters';

  interface Props {
    slug: string;
  }

  let { slug }: Props = $props();
  let loading = $state(true);
  let enrolling = $state(false);
  let activeTab = $state('overview');
  let course = $state<any>(null);

  onMount(async () => {
    try {
      course = await apiRequest(`/courses/${encodeURIComponent(slug)}`);
    } catch (err: any) {
      toast.push(err?.message || 'Course not found', 'danger');
    } finally {
      loading = false;
    }
  });

  async function handleEnrollOrCheckout() {
    if (!course) return;
    if (course.isEnrolled) {
      router.navigate(`/academy/learn/${course.slug}`);
      return;
    }
    if (course.pricingType !== 'free') {
      router.navigate(`/checkout/${course.id}`);
      return;
    }
    enrolling = true;
    try {
      await apiRequest(`/courses/${course.id}/enroll`, { method: 'POST' });
      toast.push('Enrolled! Opening course player...', 'success');
      router.navigate(`/academy/learn/${course.slug}`);
    } catch (err: any) {
      toast.push(err?.message || 'Enrollment failed', 'danger');
    } finally {
      enrolling = false;
    }
  }

  async function toggleSave() {
    if (!course) return;
    const res = await apiRequest<{ saved: boolean }>(`/courses/${course.id}/save`, { method: 'POST' });
    course.isSaved = res.saved;
    toast.push(res.saved ? 'Saved to My Learning' : 'Removed from saved courses', 'info');
  }

  const lessonIcon = (type: string) =>
    type === 'video' ? 'play_circle' : type === 'quiz' ? 'quiz' : type === 'assignment' ? 'assignment' : 'description';
</script>

<AppShell title="Course Details">
  {#if loading}
    <SurfaceCard><Skeleton className="h-72 w-full" /></SurfaceCard>
  {:else if course}
    <div class="flex flex-col gap-6">
      <!-- Hero -->
      <section class="aurora-dark text-white rounded-xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div class="lg:col-span-8 flex flex-col gap-3">
          <div class="flex flex-wrap gap-2">
            <Badge tone="purple">{course.category}</Badge>
            <Badge tone="neutral">{course.level}</Badge>
          </div>
          <h1 class="font-headline text-[28px] sm:text-[34px] font-bold">{course.title}</h1>
          <p class="text-[15px] text-white/80 max-w-2xl">{course.subtitle}</p>
          <div class="flex flex-wrap items-center gap-4 text-[13px] text-white/80 pt-1 tabular-nums">
            <span>Instructor: <strong class="text-white">{course.creatorName}</strong></span>
            <span>★ {course.ratingAvg.toFixed(1)} ({course.ratingCount} reviews)</span>
            <span>{course.enrolmentCount.toLocaleString()} enrolled</span>
            <span>{formatDuration(course.totalDurationMinutes)}</span>
          </div>
        </div>

        <div class="lg:col-span-4 bg-surface text-text-primary rounded-lg p-5 shadow-lg flex flex-col gap-3">
          <div class="flex items-baseline justify-between">
            <span class="font-headline text-[26px] font-bold tabular-nums">
              {course.pricingType === 'free'
                ? 'Free'
                : `${formatCurrency(course.priceCents, course.currency)}${course.pricingType === 'monthly' ? '/mo' : course.pricingType === 'yearly' ? '/yr' : ''}`}
            </span>
            <Badge tone={course.pricingType === 'free' ? 'success' : 'purple'}>
              {course.pricingType.replace('_', ' ')}
            </Badge>
          </div>
          <p class="text-[12px] text-text-secondary">
            {course.pricingType === 'free'
              ? 'Full lifetime access to all modules, notes, and quizzes.'
              : 'Transparent access terms. Cancel subscriptions anytime from Settings.'}
          </p>
          <Button fullWidth loading={enrolling} onclick={handleEnrollOrCheckout}>
            {course.isEnrolled ? 'Continue Learning' : course.pricingType === 'free' ? 'Enroll for Free' : 'Proceed to Checkout'}
          </Button>
          <Button fullWidth variant="secondary" onclick={toggleSave}>
            {course.isSaved ? 'Saved ✓' : 'Save for Later'}
          </Button>
        </div>
      </section>

      <Tabs
        tabs={[
          { id: 'overview', label: 'Overview' },
          { id: 'curriculum', label: 'Curriculum', count: course.modules?.length ?? 0 },
          { id: 'instructor', label: 'Instructor' },
          { id: 'reviews', label: 'Reviews', count: course.reviews?.length ?? 0 }
        ]}
        active={activeTab}
        onchange={(id) => (activeTab = id)}
      />

      {#if activeTab === 'overview'}
        <SurfaceCard padding="lg" className="flex flex-col gap-3">
          <h2 class="font-headline text-[20px] font-bold text-text-primary">About this course</h2>
          <p class="text-[15px] text-text-secondary leading-relaxed whitespace-pre-line">{course.description}</p>
        </SurfaceCard>
      {:else if activeTab === 'curriculum'}
        <div class="flex flex-col gap-4">
          {#each course.modules ?? [] as mod, i}
            <SurfaceCard className="flex flex-col gap-3">
              <h3 class="font-headline text-[17px] font-bold text-text-primary">
                Module {i + 1}: {mod.title}
              </h3>
              <div class="flex flex-col divide-y divide-border">
                {#each mod.lessons ?? [] as lesson}
                  <div class="py-2.5 flex items-center justify-between gap-3 text-[14px]">
                    <div class="flex items-center gap-2.5">
                      <span class="material-symbols-outlined text-[18px] text-brand-primary">{lessonIcon(lesson.lesson_type)}</span>
                      <span class="font-medium text-text-primary">{lesson.title}</span>
                      {#if lesson.is_preview}
                        <Badge tone="success">Preview</Badge>
                      {/if}
                    </div>
                    <span class="text-[12px] text-text-muted tabular-nums">{lesson.duration_minutes}m · {lesson.lesson_type}</span>
                  </div>
                {/each}
              </div>
            </SurfaceCard>
          {/each}
        </div>
      {:else if activeTab === 'instructor'}
        <SurfaceCard padding="lg">
          <h2 class="font-headline text-[20px] font-bold text-text-primary">{course.creatorName}</h2>
          <p class="text-[13px] text-brand-primary font-semibold">@{course.creatorUsername}</p>
          <p class="text-[14px] text-text-secondary mt-3">{course.creatorBio || 'SkillSphere mentor and curriculum creator.'}</p>
        </SurfaceCard>
      {:else}
        <div class="flex flex-col gap-3">
          {#each course.reviews ?? [] as r}
            <SurfaceCard>
              <div class="flex items-center justify-between text-[13px]">
                <strong class="text-text-primary">{r.userName}</strong>
                <span class="text-semantic-warning">{'★'.repeat(r.rating)}</span>
              </div>
              <p class="text-[14px] text-text-secondary mt-1">{r.comment}</p>
              <span class="text-[11px] text-text-muted">{formatShortDate(r.createdAt)}</span>
            </SurfaceCard>
          {:else}
            <SurfaceCard><p class="text-[14px] text-text-secondary">No course reviews yet.</p></SurfaceCard>
          {/each}
        </div>
      {/if}
    </div>
  {/if}
</AppShell>
