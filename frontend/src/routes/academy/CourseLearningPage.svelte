<script lang="ts">
  import { onMount } from 'svelte';
  import Button from '../../lib/components/ui/Button.svelte';
  import Badge from '../../lib/components/ui/Badge.svelte';
  import ProgressBar from '../../lib/components/ui/ProgressBar.svelte';
  import SurfaceCard from '../../lib/components/ui/SurfaceCard.svelte';
  import Tabs from '../../lib/components/ui/Tabs.svelte';
  import { apiRequest } from '../../lib/services/apiClient';
  import { router } from '../../lib/stores/router.svelte';
  import { toast } from '../../lib/stores/toast.svelte';

  interface Props {
    slug: string;
  }

  let { slug }: Props = $props();
  let loading = $state(true);
  let data = $state<any>(null);
  let activeLesson = $state<any>(null);
  let lessonTab = $state('notes');
  let curriculumOpen = $state(false);
  let quizAnswers = $state<Record<string, number>>({});
  let assignmentText = $state('');
  let completing = $state(false);

  const flatLessons = $derived(
    (data?.modules ?? []).flatMap((m: any) => m.lessons ?? [])
  );

  async function loadPlayer() {
    loading = true;
    try {
      data = await apiRequest(`/courses/${encodeURIComponent(slug)}/learn`);
      const firstIncomplete = flatLessons.find((l: any) => !l.isCompleted) ?? flatLessons[0];
      if (!activeLesson && firstIncomplete) {
        selectLesson(firstIncomplete);
      } else if (activeLesson) {
        const refreshed = flatLessons.find((l: any) => l.id === activeLesson.id);
        if (refreshed) activeLesson = refreshed;
      }
    } catch (err: any) {
      toast.push(err?.message || 'Unable to load course', 'danger');
    } finally {
      loading = false;
    }
  }

  onMount(loadPlayer);

  function selectLesson(lesson: any) {
    activeLesson = lesson;
    assignmentText = lesson.assignmentSubmissionText ?? '';
    quizAnswers = {};
    curriculumOpen = false;
  }

  async function markComplete() {
    if (!activeLesson) return;
    completing = true;
    try {
      const res = await apiRequest<{ enrollment: any; quizScore: number | null }>(
        `/courses/lessons/${activeLesson.id}/complete`,
        {
          method: 'POST',
          body: JSON.stringify({
            quizAnswers: activeLesson.lessonType === 'quiz' ? quizAnswers : undefined,
            assignmentText: activeLesson.lessonType === 'assignment' ? assignmentText : undefined
          })
        }
      );
      toast.push(
        res.quizScore !== null ? `Quiz submitted — Score: ${res.quizScore}%` : 'Lesson marked complete!',
        'success'
      );
      await loadPlayer();
    } catch (err: any) {
      toast.push(err?.message || 'Could not update lesson progress', 'danger');
    } finally {
      completing = false;
    }
  }

  function stepLesson(delta: number) {
    const idx = flatLessons.findIndex((l: any) => l.id === activeLesson?.id);
    if (idx >= 0 && flatLessons[idx + delta]) {
      selectLesson(flatLessons[idx + delta]);
    }
  }
</script>

<!-- Distraction-free Opaque Learning Layout (design.md #15) -->
<div class="min-h-screen bg-surface-canvas flex flex-col">
  <header class="h-[64px] bg-surface border-b border-outline px-gutter-lg md:px-gutter-xl flex items-center justify-between gap-gutter-lg sticky top-0 z-30">
    <div class="flex items-center gap-gutter-md min-w-0">
      <button
        type="button"
        onclick={() => router.navigate('/my-learning')}
        class="min-h-[38px] px-gutter-md rounded-md border border-outline text-label-md text-on-surface hover:bg-surface-subtle shrink-0"
      >
        ← My Learning
      </button>
      <h1 class="font-headline text-title-md text-on-surface truncate">
        {data?.course?.title ?? 'Course Player'}
      </h1>
    </div>

    <div class="flex items-center gap-gutter-lg shrink-0">
      <div class="hidden sm:block w-44">
        <ProgressBar value={data?.enrollment?.progress_pct ?? 0} label="Course Progress" />
      </div>
      <button
        type="button"
        onclick={() => (curriculumOpen = !curriculumOpen)}
        class="lg:hidden min-h-[38px] px-gutter-md rounded-md bg-primary-container text-on-primary-container text-label-md"
      >
        Curriculum
      </button>
    </div>
  </header>

  {#if !loading && data}
    <div class="flex-1 grid grid-cols-1 lg:grid-cols-12">
      <!-- Main Lesson Workspace -->
      <main class="lg:col-span-8 xl:col-span-9 p-gutter-lg sm:p-gutter-xl lg:p-section-sm flex flex-col gap-gutter-xl max-w-5xl w-full mx-auto">
        {#if activeLesson}
          <!-- Player / Lesson Surface -->
          {#if activeLesson.lessonType === 'video'}
            <div class="rounded-xl bg-player-bg text-on-player aspect-video flex flex-col items-center justify-center p-gutter-xl text-center gap-gutter-md border border-player-surface shadow-md">
              <span class="w-16 h-16 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-lg">
                <span class="material-symbols-outlined text-[34px]">play_arrow</span>
              </span>
              <h2 class="font-headline text-headline-sm text-on-player">{activeLesson.title}</h2>
              <p class="text-body-md text-on-player/75 max-w-md">
                Video lesson player ({activeLesson.durationMinutes} min). Review the structured notes below and mark complete when finished.
              </p>
            </div>
          {/if}

          <SurfaceCard padding="lg" className="flex flex-col gap-5">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div class="flex items-center gap-2">
                  <Badge tone="purple">{activeLesson.lessonType}</Badge>
                  {#if activeLesson.isCompleted}
                    <Badge tone="success" icon="check_circle">Completed</Badge>
                  {/if}
                </div>
                <h2 class="font-headline text-[22px] font-bold text-text-primary mt-2">{activeLesson.title}</h2>
              </div>

              <div class="flex items-center gap-2">
                <Button size="sm" variant="secondary" onclick={() => stepLesson(-1)}>Previous</Button>
                <Button size="sm" variant="secondary" onclick={() => stepLesson(1)}>Next</Button>
              </div>
            </div>

            <Tabs
              tabs={[
                { id: 'notes', label: activeLesson.lessonType === 'quiz' ? 'Quiz' : activeLesson.lessonType === 'assignment' ? 'Assignment' : 'Overview & Notes' },
                { id: 'resources', label: 'Resources' }
              ]}
              active={lessonTab}
              onchange={(id) => (lessonTab = id)}
            />

            {#if lessonTab === 'notes'}
              {#if activeLesson.lessonType === 'quiz' && activeLesson.quizJson?.questions}
                <div class="flex flex-col gap-5">
                  {#each activeLesson.quizJson.questions as q, qi}
                    <div class="p-4 rounded-md bg-surface-subtle border border-border flex flex-col gap-2.5">
                      <p class="text-[14px] font-bold text-text-primary">{qi + 1}. {q.prompt}</p>
                      {#each q.options as opt, oi}
                        <label class="flex items-center gap-2.5 text-[14px] text-text-primary cursor-pointer">
                          <input
                            type="radio"
                            name={q.id}
                            checked={quizAnswers[q.id] === oi}
                            onchange={() => (quizAnswers = { ...quizAnswers, [q.id]: oi })}
                            class="text-brand-primary focus:ring-brand-primary"
                          />
                          <span>{opt}</span>
                        </label>
                      {/each}
                    </div>
                  {/each}
                  {#if activeLesson.quizScore !== null}
                    <p class="text-[14px] font-semibold text-semantic-success">Latest score: {activeLesson.quizScore}%</p>
                  {/if}
                </div>
              {:else if activeLesson.lessonType === 'assignment'}
                <div class="flex flex-col gap-4">
                  <p class="text-[14px] text-text-primary bg-surface-subtle p-4 rounded-md border border-border">
                    {activeLesson.assignmentPrompt || activeLesson.contentMarkdown}
                  </p>
                  <textarea
                    rows="5"
                    bind:value={assignmentText}
                    placeholder="Write your assignment summary or link your work..."
                    class="w-full rounded-sm bg-surface-subtle border border-border-strong p-3 text-[14px]"
                  ></textarea>
                </div>
              {:else}
                <div class="prose max-w-none text-[15px] text-text-secondary whitespace-pre-line leading-relaxed">
                  {activeLesson.contentMarkdown || 'Lesson notes and walkthrough details.'}
                </div>
              {/if}
            {:else}
              <p class="text-[14px] text-text-secondary">Downloadable worksheets and reference links for this module appear here.</p>
            {/if}

            <div class="pt-4 border-t border-border flex justify-end">
              <Button loading={completing} onclick={markComplete}>
                {activeLesson.isCompleted ? 'Completed ✓ (Re-submit)' : 'Mark as Complete'}
              </Button>
            </div>
          </SurfaceCard>
        {/if}
      </main>

      <!-- Right Curriculum Panel (Opaque) -->
      <aside
        class="lg:col-span-4 xl:col-span-3 bg-surface border-l border-border p-4 overflow-y-auto {curriculumOpen ? 'fixed inset-y-16 right-0 w-80 z-40 shadow-lg' : 'hidden lg:block'}"
      >
        <h2 class="font-headline text-[16px] font-bold text-text-primary mb-4">Course Curriculum</h2>
        <div class="flex flex-col gap-4">
          {#each data.modules as mod, mi}
            <div class="flex flex-col gap-1.5">
              <h3 class="text-[13px] font-bold text-text-secondary uppercase tracking-wide">
                Module {mi + 1}: {mod.title}
              </h3>
              {#each mod.lessons as lesson}
                {@const current = activeLesson?.id === lesson.id}
                <button
                  type="button"
                  onclick={() => selectLesson(lesson)}
                  class="w-full text-left p-2.5 rounded-sm border text-[13px] flex items-center justify-between gap-2 transition-colors {current ? 'bg-brand-primary-soft border-brand-primary/30 text-brand-primary font-semibold' : 'bg-surface-subtle border-border text-text-primary hover:bg-surface'}"
                >
                  <span class="truncate">{lesson.title}</span>
                  <span class="material-symbols-outlined text-[16px] shrink-0 {lesson.isCompleted ? 'text-semantic-success' : 'text-text-muted'}">
                    {lesson.isCompleted ? 'check_circle' : 'radio_button_unchecked'}
                  </span>
                </button>
              {/each}
            </div>
          {/each}
        </div>
      </aside>
    </div>
  {/if}
</div>
