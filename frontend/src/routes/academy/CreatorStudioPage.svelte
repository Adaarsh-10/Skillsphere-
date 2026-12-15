<script lang="ts">
  import { onMount } from 'svelte';
  import AppShell from '../../lib/components/layout/AppShell.svelte';
  import SurfaceCard from '../../lib/components/ui/SurfaceCard.svelte';
  import Input from '../../lib/components/ui/Input.svelte';
  import Select from '../../lib/components/ui/Select.svelte';
  import Button from '../../lib/components/ui/Button.svelte';
  import Badge from '../../lib/components/ui/Badge.svelte';
  import Stepper from '../../lib/components/ui/Stepper.svelte';
  import { apiRequest } from '../../lib/services/apiClient';
  import { toast } from '../../lib/stores/toast.svelte';

  let myCourses = $state<any[]>([]);
  let activeCourse = $state<any>(null);
  let step = $state(1);

  const studioSteps = [
    { title: 'Course Info' },
    { title: 'Curriculum' },
    { title: 'Pricing' },
    { title: 'Publish' }
  ];

  // Step 1 fields
  let title = $state('');
  let subtitle = $state('');
  let description = $state('');
  let category = $state('Programming');
  let level = $state('Beginner');
  let pricingType = $state('free');
  let priceDollars = $state('0');

  // Module / lesson builder
  let newModuleTitle = $state('');
  let selectedModuleId = $state('');
  let newLessonTitle = $state('');
  let newLessonType = $state('video');
  let newLessonContent = $state('');

  async function loadCreatorCourses() {
    myCourses = await apiRequest('/creator/courses');
  }

  onMount(loadCreatorCourses);

  async function saveCourseDetails() {
    const priceCents = pricingType === 'free' ? 0 : Math.round(Number(priceDollars) * 100);
    if (!activeCourse) {
      const created = await apiRequest<any>('/creator/courses', {
        method: 'POST',
        body: JSON.stringify({ title, subtitle, description, category, level, pricingType, priceCents })
      });
      activeCourse = { ...created, modules: [] };
      toast.push('Draft course created!', 'success');
      await loadCreatorCourses();
    } else {
      await apiRequest(`/creator/courses/${activeCourse.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ title, subtitle, description, category, level, pricingType, priceCents })
      });
      toast.push('Course details updated', 'success');
    }
  }

  async function handleStudioNext(event: MouseEvent, currentStep: number) {
    if (currentStep === 1) {
      if (!title.trim()) {
        event.preventDefault();
        toast.push('Please enter a course title.', 'warning');
        return;
      }
      event.preventDefault();
      try {
        await saveCourseDetails();
        step = 2;
      } catch (err: any) {
        toast.push(err?.message || 'Could not save course details', 'danger');
      }
    } else if (currentStep === 3 && activeCourse) {
      event.preventDefault();
      try {
        await saveCourseDetails();
        step = 4;
      } catch (err: any) {
        toast.push(err?.message || 'Could not save pricing', 'danger');
      }
    } else if (currentStep === 4) {
      event.preventDefault();
      await publishCourse();
    }
  }

  async function editCourse(id: string) {
    const full = await apiRequest<any>(`/creator/courses/${id}`);
    activeCourse = full;
    title = full.title;
    subtitle = full.subtitle;
    description = full.description;
    category = full.category;
    level = full.level;
    pricingType = full.pricing_type;
    priceDollars = String((full.price_cents ?? 0) / 100);
    if (full.modules?.length > 0) selectedModuleId = full.modules[0].id;
    step = 1;
  }

  async function addModule() {
    if (!activeCourse || !newModuleTitle.trim()) return;
    const mod = await apiRequest<any>(`/creator/courses/${activeCourse.id}/modules`, {
      method: 'POST',
      body: JSON.stringify({ title: newModuleTitle.trim() })
    });
    newModuleTitle = '';
    selectedModuleId = mod.id;
    await editCourse(activeCourse.id);
    step = 2;
  }

  async function addLesson() {
    if (!selectedModuleId || !newLessonTitle.trim()) return;
    await apiRequest(`/creator/courses/modules/${selectedModuleId}/lessons`, {
      method: 'POST',
      body: JSON.stringify({
        title: newLessonTitle.trim(),
        lessonType: newLessonType,
        contentMarkdown: newLessonContent
      })
    });
    newLessonTitle = '';
    newLessonContent = '';
    await editCourse(activeCourse.id);
    step = 2;
    toast.push('Lesson added', 'success');
  }

  async function publishCourse() {
    if (!activeCourse) return;
    await apiRequest(`/creator/courses/${activeCourse.id}/publish`, { method: 'POST' });
    toast.push('Course published to SkillSphere Academy!', 'success');
    await loadCreatorCourses();
    await editCourse(activeCourse.id);
  }
</script>

<AppShell title="Course Creator Studio">
  <div class="flex flex-col gap-6">
    <div class="aurora-feature-card rounded-xl p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="font-headline text-[24px] font-bold">Course Creator Studio</h1>
        <p class="text-[14px] text-white/85">Design modules, video lessons, notes, quizzes, and pricing from your single account.</p>
      </div>
      <button
        type="button"
        onclick={() => {
          activeCourse = null;
          title = '';
          subtitle = '';
          description = '';
          step = 1;
        }}
        class="min-h-[42px] px-4 rounded-md bg-white text-brand-primary text-[13px] font-semibold shrink-0"
      >
        + New Course Draft
      </button>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <!-- Left: My Drafts & Published -->
      <div class="lg:col-span-4 flex flex-col gap-3">
        <SurfaceCard className="flex flex-col gap-3">
          <h2 class="font-headline text-[17px] font-bold text-text-primary">My Courses ({myCourses.length})</h2>
          {#each myCourses as c}
            <button
              type="button"
              onclick={() => editCourse(c.id)}
              class="text-left p-3 rounded-md border transition-colors {activeCourse?.id === c.id ? 'bg-brand-primary-soft border-brand-primary/30' : 'bg-surface-subtle border-border hover:bg-surface'}"
            >
              <div class="flex items-center justify-between gap-2">
                <span class="text-[14px] font-bold text-text-primary truncate">{c.title}</span>
                <Badge tone={c.status === 'published' ? 'success' : 'warning'}>{c.status}</Badge>
              </div>
              <span class="text-[12px] text-text-secondary">{c.category} · {c.level}</span>
            </button>
          {:else}
            <p class="text-[13px] text-text-secondary">Create your first Academy course using the editor.</p>
          {/each}
        </SurfaceCard>
      </div>

      <!-- Right: 4-Step Stepper Builder -->
      <div class="lg:col-span-8">
        <SurfaceCard padding="lg">
          <Stepper
            steps={studioSteps}
            {step}
            onStepChange={(next) => (step = next)}
            onNextClick={handleStudioNext}
            theme="light"
            accentColor="#2563EB"
            frame={false}
            backButtonText="Back"
            nextButtonText={step === 1 ? (activeCourse ? 'Save & Continue' : 'Create Draft & Continue') : step === 3 ? 'Save Pricing' : 'Continue'}
            completeButtonText="Publish Course to Academy"
            nextDisabled={step === 4 && !activeCourse}
          >
            {#snippet children(activeStep)}
              {#if activeStep === 1}
                <div class="flex flex-col gap-gutter-lg">
                  <Input id="cs-title" label="Course title" bind:value={title} placeholder="e.g. Modern Svelte & TypeScript" required />
                  <Input id="cs-sub" label="Subtitle" bind:value={subtitle} placeholder="One-sentence outcome statement" />
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-lg">
                    <Select
                      id="cs-cat"
                      label="Category"
                      bind:value={category}
                      options={[
                        { value: 'Programming', label: 'Programming' },
                        { value: 'Design', label: 'Design' },
                        { value: 'Data Science', label: 'Data Science' },
                        { value: 'Marketing', label: 'Marketing' },
                        { value: 'Business', label: 'Business' }
                      ]}
                    />
                    <Select
                      id="cs-lvl"
                      label="Level"
                      bind:value={level}
                      options={[
                        { value: 'Beginner', label: 'Beginner' },
                        { value: 'Intermediate', label: 'Intermediate' },
                        { value: 'Advanced', label: 'Advanced' }
                      ]}
                    />
                  </div>
                  <div class="flex flex-col gap-1.5">
                    <label for="cs-desc" class="text-label-md text-on-surface">Description</label>
                    <textarea id="cs-desc" rows="4" bind:value={description} class="w-full rounded-md bg-surface-subtle border border-outline-strong p-3 text-body-md text-on-surface"></textarea>
                  </div>
                </div>
              {:else if activeStep === 2}
                {#if !activeCourse}
                  <p class="text-body-md text-on-surface-variant">Create or select a course draft in Step 1 first.</p>
                {:else}
                  <div class="flex flex-col gap-gutter-lg">
                    <div class="flex gap-2">
                      <input
                        type="text"
                        bind:value={newModuleTitle}
                        placeholder="New module title..."
                        class="flex-1 min-h-[42px] px-3.5 rounded-md bg-surface-subtle border border-outline-strong text-body-md text-on-surface"
                      />
                      <Button size="sm" onclick={addModule}>+ Add Module</Button>
                    </div>

                    {#if (activeCourse.modules ?? []).length > 0}
                      <div class="p-gutter-lg rounded-lg bg-surface-subtle border border-outline flex flex-col gap-gutter-md">
                        <h3 class="text-label-lg text-on-surface">Add Lesson to Module</h3>
                        <Select
                          id="cs-mod-sel"
                          label="Module"
                          bind:value={selectedModuleId}
                          options={(activeCourse.modules ?? []).map((m: any) => ({ value: m.id, label: m.title }))}
                        />
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                          <Input id="cs-l-title" label="Lesson title" bind:value={newLessonTitle} placeholder="e.g. Reactivity Deep Dive" />
                          <Select
                            id="cs-l-type"
                            label="Lesson type"
                            bind:value={newLessonType}
                            options={[
                              { value: 'video', label: 'Video' },
                              { value: 'notes', label: 'Notes' },
                              { value: 'quiz', label: 'Quiz' },
                              { value: 'assignment', label: 'Assignment' }
                            ]}
                          />
                        </div>
                        <textarea
                          rows="3"
                          bind:value={newLessonContent}
                          placeholder="Lesson notes or overview markdown..."
                          class="w-full rounded-md bg-surface border border-outline-strong p-3 text-body-md text-on-surface"
                        ></textarea>
                        <Button size="sm" onclick={addLesson}>+ Add Lesson</Button>
                      </div>

                      <div class="flex flex-col gap-gutter-md">
                        {#each activeCourse.modules as mod, i}
                          <div class="border border-outline rounded-md p-gutter-md">
                            <p class="font-label text-label-lg text-on-surface">Module {i + 1}: {mod.title}</p>
                            <ul class="mt-2 flex flex-col gap-1 text-body-md text-on-surface-variant">
                              {#each mod.lessons ?? [] as l}
                                <li>• {l.title} ({l.lesson_type})</li>
                              {/each}
                            </ul>
                          </div>
                        {/each}
                      </div>
                    {/if}
                  </div>
                {/if}
              {:else if activeStep === 3}
                <div class="flex flex-col gap-gutter-lg">
                  <Select
                    id="cs-price-type"
                    label="Access & pricing model"
                    bind:value={pricingType}
                    options={[
                      { value: 'free', label: 'Free Access' },
                      { value: 'one_time', label: 'One-Time Purchase' },
                      { value: 'monthly', label: 'Monthly Subscription' },
                      { value: 'yearly', label: 'Yearly Subscription' }
                    ]}
                  />
                  {#if pricingType !== 'free'}
                    <Input id="cs-price" label="Price (USD)" type="number" bind:value={priceDollars} />
                  {/if}
                </div>
              {:else}
                <div class="flex flex-col gap-gutter-md rounded-lg bg-surface-subtle border border-outline p-gutter-lg">
                  <h3 class="font-headline text-headline-sm text-on-surface">{title || 'Untitled Course'}</h3>
                  <p class="text-body-md text-on-surface-variant">{subtitle || 'No subtitle provided'}</p>
                  <div class="flex flex-wrap gap-2">
                    <Badge tone="purple">{category}</Badge>
                    <Badge tone="neutral">{level}</Badge>
                    <Badge tone={pricingType === 'free' ? 'success' : 'purple'}>
                      {pricingType === 'free' ? 'Free' : `$${priceDollars}`}
                    </Badge>
                  </div>
                </div>
              {/if}
            {/snippet}
          </Stepper>
        </SurfaceCard>
      </div>
    </div>
  </div>
</AppShell>
