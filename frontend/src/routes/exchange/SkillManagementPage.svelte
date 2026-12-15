<script lang="ts">
  import { onMount } from 'svelte';
  import type { LearningPriority, ProficiencyLevel, Skill } from '@skillsphere/shared';
  import AppShell from '../../lib/components/layout/AppShell.svelte';
  import SurfaceCard from '../../lib/components/ui/SurfaceCard.svelte';
  import Badge from '../../lib/components/ui/Badge.svelte';
  import Button from '../../lib/components/ui/Button.svelte';
  import Modal from '../../lib/components/ui/Modal.svelte';
  import Input from '../../lib/components/ui/Input.svelte';
  import Select from '../../lib/components/ui/Select.svelte';
  import Stepper from '../../lib/components/ui/Stepper.svelte';
  import { apiRequest } from '../../lib/services/apiClient';
  import { auth } from '../../lib/stores/auth.svelte';
  import { toast } from '../../lib/stores/toast.svelte';

  let catalog = $state<Skill[]>([]);
  let modalOpen = $state(false);
  let modalStep = $state(1);
  let modalMode = $state<'offered' | 'wanted'>('offered');
  let search = $state('');
  let selectedSkillId = $state('');
  let proficiency = $state<ProficiencyLevel>('Intermediate');
  let priority = $state<LearningPriority>('High');
  let saving = $state(false);

  const skillSteps = $derived([
    { title: 'Select Skill' },
    { title: modalMode === 'offered' ? 'Proficiency' : 'Priority' },
    { title: 'Confirm' }
  ]);
  const selectedSkillObj = $derived(catalog.find((s) => s.id === selectedSkillId) ?? null);

  onMount(async () => {
    catalog = await apiRequest<Skill[]>('/skills');
    if (catalog.length > 0) selectedSkillId = catalog[0].id;
  });

  const filteredSkills = $derived(
    catalog.filter((s) => s.name.toLowerCase().includes(search.trim().toLowerCase()))
  );

  function openAdd(mode: 'offered' | 'wanted') {
    modalMode = mode;
    modalStep = 1;
    search = '';
    if (catalog.length > 0) selectedSkillId = catalog[0].id;
    modalOpen = true;
  }

  async function handleSkillStepNext(event: MouseEvent, currentStep: number) {
    if (currentStep === 1 && !selectedSkillId) {
      event.preventDefault();
      toast.push('Please select a skill first.', 'warning');
      return;
    }
    if (currentStep === 3) {
      event.preventDefault();
      await submitSkill();
    }
  }

  async function submitSkill() {
    if (!selectedSkillId) return;
    saving = true;
    try {
      if (modalMode === 'offered') {
        await apiRequest('/skills/offered', {
          method: 'POST',
          body: JSON.stringify({ skillId: selectedSkillId, proficiency, yearsExperience: 2 })
        });
      } else {
        await apiRequest('/skills/wanted', {
          method: 'POST',
          body: JSON.stringify({ skillId: selectedSkillId, priority })
        });
      }
      await auth.loadMe();
      modalOpen = false;
      modalStep = 1;
      toast.push('Skill list updated!', 'success', 'Partner match scores refreshed.');
    } catch (err: any) {
      toast.push(err?.message || 'Could not update skill', 'danger');
    } finally {
      saving = false;
    }
  }

  async function removeSkill(mode: 'offered' | 'wanted', id: string) {
    try {
      await apiRequest(`/skills/${mode}/${id}`, { method: 'DELETE' });
      await auth.loadMe();
      toast.push('Skill removed', 'info');
    } catch (err: any) {
      toast.push(err?.message || 'Could not remove skill', 'danger');
    }
  }
</script>

<AppShell title="Skill Exchange Management">
  <div class="flex flex-col gap-6">
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div>
        <h1 class="font-headline text-[26px] font-bold text-text-primary">Skill Management</h1>
        <p class="text-[14px] text-text-secondary">
          Keep your teaching and learning vectors accurate so Cosine Similarity surfaces your strongest partners.
        </p>
      </div>
      <div class="px-4 py-2.5 rounded-lg bg-brand-primary-soft border border-brand-primary/20 text-[12px] font-semibold text-brand-primary flex items-center gap-2">
        <span class="material-symbols-outlined text-[18px]">hub</span>
        Offered & wanted weights directly power bidirectional match scores.
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Skills I Can Teach -->
      <SurfaceCard padding="lg" className="flex flex-col gap-5">
        <div class="flex items-center justify-between gap-3">
          <div>
            <h2 class="font-headline text-[20px] font-bold text-text-primary">Skills I Can Teach</h2>
            <p class="text-[13px] text-text-secondary">Weighted by your mentoring proficiency</p>
          </div>
          <Button size="sm" onclick={() => openAdd('offered')}>+ Add Skill</Button>
        </div>

        <div class="flex flex-col gap-2.5">
          {#each auth.profile?.offeredSkills ?? [] as skill}
            <div class="flex items-center justify-between gap-3 p-3.5 rounded-md bg-surface-subtle border border-border">
              <div class="flex items-center gap-3 min-w-0">
                <span class="w-9 h-9 rounded-sm bg-semantic-success-soft text-semantic-success-ink flex items-center justify-center shrink-0">
                  <span class="material-symbols-outlined text-[18px]">workspace_premium</span>
                </span>
                <div class="min-w-0">
                  <p class="text-[14px] font-bold text-text-primary truncate">{skill.name}</p>
                  <p class="text-[12px] text-text-secondary">{skill.category}</p>
                </div>
              </div>
              <div class="flex items-center gap-2">
                <Badge tone="success">{skill.proficiency}</Badge>
                <button
                  type="button"
                  aria-label="Remove {skill.name}"
                  onclick={() => removeSkill('offered', skill.id)}
                  class="w-8 h-8 rounded-sm text-text-muted hover:text-semantic-danger hover:bg-semantic-danger-soft flex items-center justify-center"
                >
                  <span class="material-symbols-outlined text-[18px]">delete</span>
                </button>
              </div>
            </div>
          {:else}
            <p class="text-[14px] text-text-secondary py-4">No teaching skills listed yet.</p>
          {/each}
        </div>
      </SurfaceCard>

      <!-- Skills I Want to Learn -->
      <SurfaceCard padding="lg" className="flex flex-col gap-5">
        <div class="flex items-center justify-between gap-3">
          <div>
            <h2 class="font-headline text-[20px] font-bold text-text-primary">Skills I Want to Learn</h2>
            <p class="text-[13px] text-text-secondary">Weighted by your learning priority</p>
          </div>
          <Button size="sm" variant="secondary" onclick={() => openAdd('wanted')}>+ Add Goal</Button>
        </div>

        <div class="flex flex-col gap-2.5">
          {#each auth.profile?.wantedSkills ?? [] as skill}
            <div class="flex items-center justify-between gap-3 p-3.5 rounded-md bg-surface-subtle border border-border">
              <div class="flex items-center gap-3 min-w-0">
                <span class="w-9 h-9 rounded-sm bg-brand-primary-soft text-brand-primary flex items-center justify-center shrink-0">
                  <span class="material-symbols-outlined text-[18px]">school</span>
                </span>
                <div class="min-w-0">
                  <p class="text-[14px] font-bold text-text-primary truncate">{skill.name}</p>
                  <p class="text-[12px] text-text-secondary">{skill.category}</p>
                </div>
              </div>
              <div class="flex items-center gap-2">
                <Badge tone="purple">{skill.priority} Priority</Badge>
                <button
                  type="button"
                  aria-label="Remove {skill.name}"
                  onclick={() => removeSkill('wanted', skill.id)}
                  class="w-8 h-8 rounded-sm text-text-muted hover:text-semantic-danger hover:bg-semantic-danger-soft flex items-center justify-center"
                >
                  <span class="material-symbols-outlined text-[18px]">delete</span>
                </button>
              </div>
            </div>
          {:else}
            <p class="text-[14px] text-text-secondary py-4">No learning goals listed yet.</p>
          {/each}
        </div>
      </SurfaceCard>
    </div>
  </div>

  <Modal
    open={modalOpen}
    title={modalMode === 'offered' ? 'Add a Skill You Can Teach' : 'Add a Skill You Want to Learn'}
    maxWidth="lg"
    onclose={() => (modalOpen = false)}
  >
    <Stepper
      steps={skillSteps}
      step={modalStep}
      onStepChange={(next) => (modalStep = next)}
      onNextClick={handleSkillStepNext}
      theme="light"
      accentColor="#2563EB"
      frame={false}
      linear={true}
      backButtonText="Back"
      nextButtonText="Continue"
      completeButtonText={saving ? 'Saving...' : 'Save Skill'}
      nextDisabled={saving}
    >
      {#snippet children(activeStep)}
        {#if activeStep === 1}
          <div class="flex flex-col gap-gutter-lg">
            <Input id="skill-filter" label="Filter skills" type="search" icon="search" bind:value={search} placeholder="Type to filter..." />
            <Select
              id="skill-select"
              label="Skill"
              bind:value={selectedSkillId}
              options={filteredSkills.map((s) => ({ value: s.id, label: `${s.name} (${s.category})` }))}
            />
          </div>
        {:else if activeStep === 2}
          <div class="flex flex-col gap-gutter-lg">
            {#if modalMode === 'offered'}
              <Select
                id="skill-prof"
                label="Proficiency level"
                bind:value={proficiency}
                options={[
                  { value: 'Beginner', label: 'Beginner (0.25 weight)' },
                  { value: 'Intermediate', label: 'Intermediate (0.50 weight)' },
                  { value: 'Advanced', label: 'Advanced (0.75 weight)' },
                  { value: 'Expert', label: 'Expert (1.00 weight)' }
                ]}
              />
            {:else}
              <Select
                id="skill-prio"
                label="Learning priority"
                bind:value={priority}
                options={[
                  { value: 'Low', label: 'Low Priority (0.33 weight)' },
                  { value: 'Medium', label: 'Medium Priority (0.67 weight)' },
                  { value: 'High', label: 'High Priority (1.00 weight)' }
                ]}
              />
            {/if}
          </div>
        {:else}
          <div class="rounded-lg bg-surface-subtle border border-outline p-gutter-lg flex flex-col gap-gutter-xs">
            <p class="font-label text-label-md text-on-surface">
              {modalMode === 'offered' ? 'Adding Teaching Skill' : 'Adding Learning Goal'}
            </p>
            <p class="font-body text-body-md text-on-surface-variant">
              Skill: <strong class="text-on-surface">{selectedSkillObj?.name ?? 'Selected skill'}</strong>
            </p>
            <p class="font-body text-body-md text-on-surface-variant">
              {modalMode === 'offered' ? 'Proficiency' : 'Priority'}:
              <strong class="text-primary">{modalMode === 'offered' ? proficiency : priority}</strong>
            </p>
          </div>
        {/if}
      {/snippet}
    </Stepper>
  </Modal>
</AppShell>
