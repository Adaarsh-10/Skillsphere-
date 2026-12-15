<script lang="ts">
  import { onMount } from 'svelte';
  import type { LearningFormat, LearningPriority, ProficiencyLevel, Skill } from '@skillsphere/shared';
  import LogoMark from '../../lib/components/ui/LogoMark.svelte';
  import Input from '../../lib/components/ui/Input.svelte';
  import Select from '../../lib/components/ui/Select.svelte';
  import Button from '../../lib/components/ui/Button.svelte';
  import ProgressBar from '../../lib/components/ui/ProgressBar.svelte';
  import Badge from '../../lib/components/ui/Badge.svelte';
  import { apiRequest } from '../../lib/services/apiClient';
  import { auth } from '../../lib/stores/auth.svelte';
  import { router } from '../../lib/stores/router.svelte';
  import { toast } from '../../lib/stores/toast.svelte';

  let step = $state(1);
  let catalog = $state<Skill[]>([]);
  let skillFilter = $state('');
  let saving = $state(false);

  let fullName = $state(auth.profile?.fullName ?? '');
  let username = $state(auth.profile?.username ?? '');
  let location = $state(auth.profile?.location ?? '');
  let bio = $state(auth.profile?.bio ?? '');
  let learningFormat = $state<LearningFormat>(auth.profile?.learningFormat ?? '1on1_video');
  let learningGoals = $state(auth.profile?.learningGoals ?? '');
  let selectedDays = $state<string[]>(['Tue', 'Thu', 'Sat']);

  let offered = $state<Array<{ skillId: string; name: string; proficiency: ProficiencyLevel }>>([]);
  let wanted = $state<Array<{ skillId: string; name: string; priority: LearningPriority }>>([]);

  onMount(async () => {
    catalog = await apiRequest<Skill[]>('/skills');
    if (auth.profile) {
      fullName = auth.profile.fullName;
      username = auth.profile.username;
      location = auth.profile.location;
      bio = auth.profile.bio;
      offered = auth.profile.offeredSkills.map((s) => ({
        skillId: s.skillId,
        name: s.name,
        proficiency: s.proficiency
      }));
      wanted = auth.profile.wantedSkills.map((s) => ({
        skillId: s.skillId,
        name: s.name,
        priority: s.priority
      }));
    }
  });

  const filteredCatalog = $derived(
    catalog.filter((s) => s.name.toLowerCase().includes(skillFilter.trim().toLowerCase()))
  );

  function addOffered(s: Skill) {
    if (offered.some((x) => x.skillId === s.id)) return;
    offered = [...offered, { skillId: s.id, name: s.name, proficiency: 'Intermediate' }];
  }

  function addWanted(s: Skill) {
    if (wanted.some((x) => x.skillId === s.id)) return;
    wanted = [...wanted, { skillId: s.id, name: s.name, priority: 'High' }];
  }

  function toggleDay(day: string) {
    selectedDays = selectedDays.includes(day)
      ? selectedDays.filter((d) => d !== day)
      : [...selectedDays, day];
  }

  async function finishOnboarding() {
    if (offered.length === 0 || wanted.length === 0) {
      toast.push('Add at least one offered and one wanted skill', 'warning');
      return;
    }
    saving = true;
    try {
      await apiRequest('/me/onboarding', {
        method: 'POST',
        body: JSON.stringify({
          fullName,
          username,
          location,
          bio,
          learningFormat,
          learningGoals,
          availability: { days: selectedDays, slots: ['16:00-18:00'] },
          offeredSkills: offered.map((s) => ({
            skillId: s.skillId,
            proficiency: s.proficiency,
            yearsExperience: 2
          })),
          wantedSkills: wanted.map((s) => ({
            skillId: s.skillId,
            priority: s.priority
          }))
        })
      });
      await auth.loadMe();
      toast.push('Profile setup complete!', 'success', 'Your Cosine Similarity matches are ready.');
      router.navigate('/dashboard');
    } catch (err: any) {
      toast.push(err?.message || 'Could not save onboarding', 'danger');
    } finally {
      saving = false;
    }
  }
</script>

<div class="min-h-screen bg-surface-canvas py-section-sm px-gutter-lg sm:px-gutter-xl flex flex-col items-center">
  <div class="w-full max-w-3xl flex flex-col gap-gutter-xl">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-gutter-sm">
        <LogoMark size={32} className="text-primary" maskId="ss-mask-onboard" />
        <span class="font-headline text-title-md text-on-surface">SkillSphere Setup</span>
      </div>
      <span class="px-gutter-md py-gutter-xs rounded-full bg-primary-container text-on-primary-container font-label text-label-sm tabular-nums">Step {step} of 4</span>
    </div>

    <ProgressBar value={(step / 4) * 100} label="Onboarding progress" />

    <div class="bg-surface border border-outline rounded-xl p-gutter-xl sm:p-section-sm shadow-sm flex flex-col gap-gutter-xl">
      {#if step === 1}
        <div>
          <h1 class="font-headline text-[24px] font-bold text-text-primary">Personal Information</h1>
          <p class="text-[14px] text-text-secondary mt-1">Introduce yourself to prospective exchange partners and communities.</p>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input id="ob-name" label="Full name" bind:value={fullName} required />
          <Input id="ob-user" label="Username" bind:value={username} required />
        </div>
        <Input id="ob-loc" label="Location" bind:value={location} placeholder="San Francisco, CA" />
        <div class="flex flex-col gap-1.5">
          <label for="ob-bio" class="text-[13px] font-semibold text-text-primary">Short bio</label>
          <textarea
            id="ob-bio"
            rows="3"
            bind:value={bio}
            placeholder="Share your background and what excites you about peer learning..."
            class="w-full rounded-sm bg-surface-subtle border border-border-strong p-3 text-[14px] focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20 focus:outline-none"
          ></textarea>
        </div>
      {:else if step === 2}
        <div>
          <h1 class="font-headline text-[24px] font-bold text-text-primary">Skills I Can Teach</h1>
          <p class="text-[14px] text-text-secondary mt-1">
            Select skills you can mentor others in. These form your <strong class="text-semantic-success-ink">Offered Skill Vector</strong>.
          </p>
        </div>

        <Input id="ob-search-off" label="Search skills" type="search" icon="search" bind:value={skillFilter} placeholder="e.g. React, Python, Figma..." />

        {#if offered.length > 0}
          <div class="p-4 rounded-lg bg-semantic-success-soft/60 border border-semantic-success/20 flex flex-col gap-3">
            <span class="text-[12px] font-bold text-semantic-success-ink uppercase tracking-wide">Selected to Teach ({offered.length})</span>
            <div class="flex flex-col gap-2">
              {#each offered as item, idx}
                <div class="flex flex-wrap items-center justify-between gap-2 bg-surface p-2.5 rounded-sm border border-border">
                  <span class="text-[13px] font-semibold text-text-primary">{item.name}</span>
                  <div class="flex items-center gap-2">
                    <select
                      bind:value={offered[idx].proficiency}
                      class="rounded-sm border-border-strong bg-surface-subtle text-[12px] py-1 px-2"
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                      <option value="Expert">Expert</option>
                    </select>
                    <button
                      type="button"
                      aria-label="Remove {item.name}"
                      onclick={() => (offered = offered.filter((x) => x.skillId !== item.skillId))}
                      class="w-7 h-7 rounded-sm text-text-muted hover:text-semantic-danger flex items-center justify-center"
                    >
                      <span class="material-symbols-outlined text-[16px]">close</span>
                    </button>
                  </div>
                </div>
              {/each}
            </div>
          </div>
        {/if}

        <div class="flex flex-wrap gap-2 max-h-52 overflow-y-auto p-1">
          {#each filteredCatalog as s}
            {@const added = offered.some((x) => x.skillId === s.id)}
            <button
              type="button"
              onclick={() => addOffered(s)}
              disabled={added}
              class="px-3.5 py-2 rounded-pill text-[13px] font-semibold border transition-colors {added ? 'bg-semantic-success-soft border-semantic-success/30 text-semantic-success-ink' : 'bg-surface-subtle border-border hover:border-brand-primary text-text-primary'}"
            >
              {added ? '✓ ' : '+ '}{s.name}
            </button>
          {/each}
        </div>
      {:else if step === 3}
        <div>
          <h1 class="font-headline text-[24px] font-bold text-text-primary">Skills I Want to Learn</h1>
          <p class="text-[14px] text-text-secondary mt-1">
            Select target skills and learning priority. These form your <strong class="text-brand-primary">Wanted Skill Vector</strong>.
          </p>
        </div>

        <Input id="ob-search-want" label="Search skills" type="search" icon="search" bind:value={skillFilter} placeholder="e.g. Data Visualization, Marketing..." />

        {#if wanted.length > 0}
          <div class="p-4 rounded-lg bg-brand-primary-soft/60 border border-brand-primary/20 flex flex-col gap-3">
            <span class="text-[12px] font-bold text-brand-primary uppercase tracking-wide">Selected to Learn ({wanted.length})</span>
            <div class="flex flex-col gap-2">
              {#each wanted as item, idx}
                <div class="flex flex-wrap items-center justify-between gap-2 bg-surface p-2.5 rounded-sm border border-border">
                  <span class="text-[13px] font-semibold text-text-primary">{item.name}</span>
                  <div class="flex items-center gap-2">
                    <select
                      bind:value={wanted[idx].priority}
                      class="rounded-sm border-border-strong bg-surface-subtle text-[12px] py-1 px-2"
                    >
                      <option value="Low">Low Priority</option>
                      <option value="Medium">Medium Priority</option>
                      <option value="High">High Priority</option>
                    </select>
                    <button
                      type="button"
                      aria-label="Remove {item.name}"
                      onclick={() => (wanted = wanted.filter((x) => x.skillId !== item.skillId))}
                      class="w-7 h-7 rounded-sm text-text-muted hover:text-semantic-danger flex items-center justify-center"
                    >
                      <span class="material-symbols-outlined text-[16px]">close</span>
                    </button>
                  </div>
                </div>
              {/each}
            </div>
          </div>
        {/if}

        <div class="flex flex-wrap gap-2 max-h-52 overflow-y-auto p-1">
          {#each filteredCatalog as s}
            {@const added = wanted.some((x) => x.skillId === s.id)}
            <button
              type="button"
              onclick={() => addWanted(s)}
              disabled={added}
              class="px-3.5 py-2 rounded-pill text-[13px] font-semibold border transition-colors {added ? 'bg-brand-primary-soft border-brand-primary/30 text-brand-primary' : 'bg-surface-subtle border-border hover:border-brand-primary text-text-primary'}"
            >
              {added ? '✓ ' : '+ '}{s.name}
            </button>
          {/each}
        </div>
      {:else}
        <div>
          <h1 class="font-headline text-[24px] font-bold text-text-primary">Format, Availability & Goals</h1>
          <p class="text-[14px] text-text-secondary mt-1">Let peers know how and when you prefer to collaborate.</p>
        </div>

        <Select
          id="ob-format"
          label="Preferred learning format"
          bind:value={learningFormat}
          options={[
            { value: '1on1_video', label: '1-on-1 Live Video Exchange' },
            { value: 'async_chat', label: 'Async Chat & Code/Design Reviews' },
            { value: 'group_workshop', label: 'Group Workshops & Critique Circles' },
            { value: 'hybrid', label: 'Hybrid (Live + Async)' }
          ]}
        />

        <div>
          <span class="text-[13px] font-semibold text-text-primary block mb-2">Weekly availability</span>
          <div class="flex flex-wrap gap-2">
            {#each ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as day}
              {@const active = selectedDays.includes(day)}
              <button
                type="button"
                onclick={() => toggleDay(day)}
                class="min-w-[48px] min-h-[40px] px-3 rounded-pill text-[13px] font-semibold border transition-colors {active ? 'bg-brand-primary text-white border-brand-primary' : 'bg-surface-subtle text-text-secondary border-border'}"
              >
                {day}
              </button>
            {/each}
          </div>
        </div>

        <div class="flex flex-col gap-1.5">
          <label for="ob-goals" class="text-[13px] font-semibold text-text-primary">Learning goals</label>
          <textarea
            id="ob-goals"
            rows="3"
            bind:value={learningGoals}
            placeholder="What milestone do you want to achieve in the next 8 weeks?"
            class="w-full rounded-sm bg-surface-subtle border border-border-strong p-3 text-[14px] focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20 focus:outline-none"
          ></textarea>
        </div>
      {/if}

      <div class="pt-4 border-t border-border flex items-center justify-between gap-3">
        <Button variant="secondary" disabled={step === 1} onclick={() => (step = Math.max(1, step - 1))}>
          Back
        </Button>

        {#if step < 4}
          <Button variant="primary" onclick={() => { skillFilter = ''; step += 1; }}>
            Continue
          </Button>
        {:else}
          <Button variant="primary" loading={saving} onclick={finishOnboarding}>
            Finish Setup & Enter Dashboard
          </Button>
        {/if}
      </div>
    </div>
  </div>
</div>
