<script lang="ts">
  import { onMount } from 'svelte';
  import AppShell from '../../lib/components/layout/AppShell.svelte';
  import SurfaceCard from '../../lib/components/ui/SurfaceCard.svelte';
  import Tabs from '../../lib/components/ui/Tabs.svelte';
  import CourseCard from '../../lib/components/features/CourseCard.svelte';
  import EmptyState from '../../lib/components/ui/EmptyState.svelte';
  import { apiRequest } from '../../lib/services/apiClient';
  import { router } from '../../lib/stores/router.svelte';
  import { toast } from '../../lib/stores/toast.svelte';

  let tab = $state<'inProgress' | 'completed' | 'saved'>('inProgress');
  let data = $state<{ inProgress: any[]; completed: any[]; saved: any[] }>({
    inProgress: [],
    completed: [],
    saved: []
  });

  onMount(async () => {
    try {
      data = await apiRequest('/courses/my-learning');
    } catch (err: any) {
      toast.push(err?.message || 'Could not load your courses', 'danger');
    }
  });

  const activeList = $derived(data[tab] ?? []);
</script>

<AppShell title="My Learning">
  <div class="flex flex-col gap-6">
    <div>
      <h1 class="font-headline text-[26px] font-bold text-text-primary">My Learning</h1>
      <p class="text-[14px] text-text-secondary">Track enrolled courses, certificates, and saved Academy paths.</p>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <SurfaceCard padding="sm">
        <span class="text-[12px] font-semibold text-text-secondary">In Progress</span>
        <p class="font-headline text-[26px] font-bold tabular-nums">{data.inProgress.length}</p>
      </SurfaceCard>
      <SurfaceCard padding="sm">
        <span class="text-[12px] font-semibold text-text-secondary">Completed & Certified</span>
        <p class="font-headline text-[26px] font-bold tabular-nums">{data.completed.length}</p>
      </SurfaceCard>
      <SurfaceCard padding="sm">
        <span class="text-[12px] font-semibold text-text-secondary">Saved Courses</span>
        <p class="font-headline text-[26px] font-bold tabular-nums">{data.saved.length}</p>
      </SurfaceCard>
    </div>

    <Tabs
      tabs={[
        { id: 'inProgress', label: 'In Progress', count: data.inProgress.length },
        { id: 'completed', label: 'Completed', count: data.completed.length },
        { id: 'saved', label: 'Saved', count: data.saved.length }
      ]}
      active={tab}
      onchange={(id) => (tab = id as typeof tab)}
    />

    {#if activeList.length === 0}
      <EmptyState
        icon="menu_book"
        title="No courses in this tab yet"
        description="Explore SkillSphere Academy to start learning with structured modules."
        actionLabel="Browse Academy"
        onaction={() => router.navigate('/academy')}
      />
    {:else}
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {#each activeList as course (course.id)}
          <CourseCard {course} showProgress={tab !== 'saved'} />
        {/each}
      </div>
    {/if}
  </div>
</AppShell>
