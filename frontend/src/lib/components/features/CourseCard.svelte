<script lang="ts">
  import type { CourseSummary } from '@skillsphere/shared';
  import Badge from '../ui/Badge.svelte';
  import ProgressBar from '../ui/ProgressBar.svelte';
  import { formatCurrency, formatDuration } from '../../utils/formatters';
  import { router } from '../../stores/router.svelte';

  interface Props {
    course: CourseSummary;
    showProgress?: boolean;
  }

  let { course, showProgress = false }: Props = $props();

  const priceLabel = $derived(
    course.pricingType === 'free'
      ? 'Free'
      : course.pricingType === 'monthly'
        ? `${formatCurrency(course.priceCents, course.currency)}/mo`
        : course.pricingType === 'yearly'
          ? `${formatCurrency(course.priceCents, course.currency)}/yr`
          : formatCurrency(course.priceCents, course.currency)
  );
</script>

<article class="bg-surface border border-outline rounded-xl overflow-hidden shadow-sm hover:-translate-y-0.5 hover:shadow-md transition-all duration-card-hover ease-card-hover flex flex-col justify-between h-full">
  <div>
    <div class="relative h-40 aurora-feature-card flex items-end p-4 overflow-hidden">
      {#if course.thumbnailUrl}
        <img src={course.thumbnailUrl} alt={course.title} class="absolute inset-0 w-full h-full object-cover" />
        <div class="absolute inset-0 bg-ink-950/35"></div>
      {/if}
      <div class="relative z-10 flex items-center justify-between w-full gap-2">
        <Badge tone={course.pricingType === 'free' ? 'success' : 'purple'}>{priceLabel}</Badge>
        <Badge tone="neutral">{course.level}</Badge>
      </div>
    </div>

    <div class="p-5 flex flex-col gap-2.5">
      <div class="flex items-center justify-between text-[12px] text-text-muted font-medium">
        <span>{course.category}</span>
        <span class="inline-flex items-center gap-1 tabular-nums">
          <span class="material-symbols-outlined text-[15px] text-semantic-warning">star</span>
          {course.ratingAvg.toFixed(1)} ({course.ratingCount})
        </span>
      </div>

      <h3 class="font-headline text-[17px] font-bold text-text-primary line-clamp-2">{course.title}</h3>
      <p class="text-[13px] text-text-secondary line-clamp-2">{course.subtitle}</p>

      <div class="flex items-center justify-between text-[12px] text-text-muted pt-1 tabular-nums">
        <span>By {course.creatorName}</span>
        <span>{formatDuration(course.totalDurationMinutes)}</span>
      </div>

      {#if showProgress && course.progressPct !== undefined}
        <div class="pt-2">
          <ProgressBar value={course.progressPct} label="Progress" />
        </div>
      {/if}
    </div>
  </div>

  <div class="px-5 pb-5 pt-2">
    <button
      type="button"
      onclick={() =>
        router.navigate(course.isEnrolled ? `/academy/learn/${course.slug}` : `/academy/courses/${course.slug}`)
      }
      class="w-full min-h-[42px] px-4 rounded-md font-semibold text-[13px] transition-colors {course.isEnrolled ? 'bg-brand-primary text-white hover:bg-brand-primary-hover' : 'bg-surface-subtle border border-border-strong text-brand-primary hover:bg-brand-primary-soft/60'}"
    >
      {course.isEnrolled ? 'Continue Learning' : 'View Course'}
    </button>
  </div>
</article>
