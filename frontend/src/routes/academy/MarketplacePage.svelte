<script lang="ts">
  import { onMount } from 'svelte';
  import type { CourseSummary } from '@skillsphere/shared';
  import AppShell from '../../lib/components/layout/AppShell.svelte';
  import SurfaceCard from '../../lib/components/ui/SurfaceCard.svelte';
  import CourseCard from '../../lib/components/features/CourseCard.svelte';
  import Skeleton from '../../lib/components/ui/Skeleton.svelte';
  import EmptyState from '../../lib/components/ui/EmptyState.svelte';
  import { apiRequest } from '../../lib/services/apiClient';
  import { router } from '../../lib/stores/router.svelte';
  import { toast } from '../../lib/stores/toast.svelte';

  let courses = $state<CourseSummary[]>([]);
  let loading = $state(true);
  let q = $state('');
  let category = $state('All');
  let level = $state('All');
  let accessType = $state('All');

  async function loadCourses() {
    loading = true;
    try {
      const params = new URLSearchParams({ q, category, level, accessType });
      courses = await apiRequest<CourseSummary[]>(`/courses?${params.toString()}`);
    } catch (err: any) {
      toast.push(err?.message || 'Failed to load Academy', 'danger');
    } finally {
      loading = false;
    }
  }

  onMount(loadCourses);

  const featured = $derived(courses.filter((c) => c.isFeatured));
</script>

<AppShell title="SkillSphere Academy">
  <div class="flex flex-col gap-6">
    <!-- Restrained Aurora Feature Banner -->
    <section class="aurora-feature-card rounded-xl p-6 sm:p-8 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-5">
      <div class="max-w-xl flex flex-col gap-2">
        <span class="text-[12px] font-semibold uppercase tracking-wider text-white/80">SkillSphere Academy</span>
        <h1 class="font-headline text-[26px] sm:text-[32px] font-bold">Structured courses taught by community mentors</h1>
        <p class="text-[14px] text-white/85">
          Combine 1-on-1 skill swaps with self-paced video modules, notes, quizzes, and hands-on assignments.
        </p>
      </div>
      <button
        type="button"
        onclick={() => router.navigate('/creator/courses')}
        class="min-h-[44px] px-5 rounded-md bg-white text-brand-primary font-semibold text-[14px] hover:bg-brand-primary-soft transition-colors shrink-0"
      >
        + Create a Course
      </button>
    </section>

    <!-- Search & Filter Bar -->
    <SurfaceCard className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
      <div class="flex flex-col gap-1">
        <label for="ac-q" class="text-[12px] font-semibold text-text-primary">Search Courses</label>
        <input
          id="ac-q"
          type="search"
          bind:value={q}
          oninput={loadCourses}
          placeholder="UI/UX, Python, Marketing..."
          class="min-h-[42px] px-3.5 rounded-sm bg-surface-subtle border border-border-strong text-[14px]"
        />
      </div>
      <div class="flex flex-col gap-1">
        <label for="ac-cat" class="text-[12px] font-semibold text-text-primary">Category</label>
        <select id="ac-cat" bind:value={category} onchange={loadCourses} class="min-h-[42px] rounded-sm bg-surface-subtle border border-border-strong text-[14px]">
          <option value="All">All Categories</option>
          <option value="Design">Design</option>
          <option value="Data Science">Data Science</option>
          <option value="Programming">Programming</option>
          <option value="Marketing">Marketing</option>
        </select>
      </div>
      <div class="flex flex-col gap-1">
        <label for="ac-lvl" class="text-[12px] font-semibold text-text-primary">Level</label>
        <select id="ac-lvl" bind:value={level} onchange={loadCourses} class="min-h-[42px] rounded-sm bg-surface-subtle border border-border-strong text-[14px]">
          <option value="All">All Levels</option>
          <option value="Beginner">Beginner</option>
          <option value="Intermediate">Intermediate</option>
          <option value="Advanced">Advanced</option>
        </select>
      </div>
      <div class="flex flex-col gap-1">
        <label for="ac-acc" class="text-[12px] font-semibold text-text-primary">Access Type</label>
        <select id="ac-acc" bind:value={accessType} onchange={loadCourses} class="min-h-[42px] rounded-sm bg-surface-subtle border border-border-strong text-[14px]">
          <option value="All">Free & Paid</option>
          <option value="free">Free Only</option>
          <option value="paid">Paid / Subscription</option>
        </select>
      </div>
    </SurfaceCard>

    {#if loading}
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {#each [1, 2, 3] as _}
          <SurfaceCard><Skeleton className="h-64 w-full" /></SurfaceCard>
        {/each}
      </div>
    {:else if courses.length === 0}
      <EmptyState
        icon="school"
        title="No courses match your filters"
        description="Try resetting your category or access filters to explore all Academy courses."
        actionLabel="Reset Filters"
        onaction={() => {
          q = '';
          category = 'All';
          level = 'All';
          accessType = 'All';
          loadCourses();
        }}
      />
    {:else}
      {#if featured.length > 0}
        <section class="flex flex-col gap-4">
          <h2 class="font-headline text-[20px] font-bold text-text-primary">Featured Courses</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {#each featured as course (course.id)}
              <CourseCard {course} />
            {/each}
          </div>
        </section>
      {/if}

      <section class="flex flex-col gap-4">
        <h2 class="font-headline text-[20px] font-bold text-text-primary">All Courses ({courses.length})</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {#each courses as course (course.id)}
            <CourseCard {course} />
          {/each}
        </div>
      </section>
    {/if}
  </div>
</AppShell>
