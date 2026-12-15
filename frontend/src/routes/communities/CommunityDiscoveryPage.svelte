<script lang="ts">
  import { onMount } from 'svelte';
  import type { CommunitySummary } from '@skillsphere/shared';
  import AppShell from '../../lib/components/layout/AppShell.svelte';
  import SurfaceCard from '../../lib/components/ui/SurfaceCard.svelte';
  import CommunityCard from '../../lib/components/features/CommunityCard.svelte';
  import Button from '../../lib/components/ui/Button.svelte';
  import Modal from '../../lib/components/ui/Modal.svelte';
  import Input from '../../lib/components/ui/Input.svelte';
  import Select from '../../lib/components/ui/Select.svelte';
  import EmptyState from '../../lib/components/ui/EmptyState.svelte';
  import Stepper from '../../lib/components/ui/Stepper.svelte';
  import { apiRequest } from '../../lib/services/apiClient';
  import { toast } from '../../lib/stores/toast.svelte';

  let communities = $state<CommunitySummary[]>([]);
  let q = $state('');
  let category = $state('All');
  let createOpen = $state(false);
  let createStep = $state(1);

  let name = $state('');
  let description = $state('');
  let newCategory = $state('Programming');
  let visibility = $state('public');
  let rulesMarkdown = $state('');
  let saving = $state(false);

  const createSteps = [
    { title: 'Identity' },
    { title: 'About & Rules' },
    { title: 'Review' }
  ];

  async function loadCommunities() {
    const params = new URLSearchParams({ q, category });
    communities = await apiRequest<CommunitySummary[]>(`/communities?${params.toString()}`);
  }

  onMount(loadCommunities);

  const myCommunities = $derived(communities.filter((c) => c.isMember));

  async function joinCommunity(comm: CommunitySummary) {
    try {
      const res = await apiRequest<{ status: string }>(`/communities/${comm.id}/join`, { method: 'POST' });
      toast.push(
        res.status === 'active' ? `Joined ${comm.name}!` : 'Membership request submitted',
        'success'
      );
      await loadCommunities();
    } catch (err: any) {
      toast.push(err?.message || 'Unable to join community', 'danger');
    }
  }

  async function handleCreateStepNext(event: MouseEvent, currentStep: number) {
    if (currentStep === 1 && !name.trim()) {
      event.preventDefault();
      toast.push('Please enter a community name.', 'warning');
      return;
    }
    if (currentStep === 2 && !description.trim()) {
      event.preventDefault();
      toast.push('Please add a community description.', 'warning');
      return;
    }
    if (currentStep === 3) {
      event.preventDefault();
      await createCommunity();
    }
  }

  async function createCommunity() {
    saving = true;
    try {
      await apiRequest('/communities', {
        method: 'POST',
        body: JSON.stringify({
          name,
          description,
          category: newCategory,
          visibility,
          rulesMarkdown
        })
      });
      createOpen = false;
      createStep = 1;
      name = '';
      description = '';
      rulesMarkdown = '';
      toast.push('Community created!', 'success');
      await loadCommunities();
    } catch (err: any) {
      toast.push(err?.message || 'Could not create community', 'danger');
    } finally {
      saving = false;
    }
  }
</script>

<AppShell title="Communities">
  <div class="flex flex-col gap-6">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div>
        <h1 class="font-headline text-[26px] font-bold text-text-primary">SkillSphere Communities</h1>
        <p class="text-[14px] text-text-secondary">Collaborate in focused peer groups, share resources, and attend live workshops.</p>
      </div>
      <Button
        size="sm"
        onclick={() => {
          createStep = 1;
          createOpen = true;
        }}
      >
        + Create Community
      </Button>
    </div>

    <SurfaceCard className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <input
        type="search"
        bind:value={q}
        oninput={loadCommunities}
        placeholder="Search communities..."
        class="min-h-[42px] px-3.5 rounded-sm bg-surface-subtle border border-border-strong text-[14px]"
      />
      <select bind:value={category} onchange={loadCommunities} class="min-h-[42px] rounded-sm bg-surface-subtle border border-border-strong text-[14px]">
        <option value="All">All Categories</option>
        <option value="Programming">Programming</option>
        <option value="Design">Design</option>
        <option value="Marketing">Marketing</option>
        <option value="Data Science">Data Science</option>
      </select>
    </SurfaceCard>

    {#if myCommunities.length > 0}
      <section class="flex flex-col gap-4">
        <h2 class="font-headline text-[19px] font-bold text-text-primary">My Communities ({myCommunities.length})</h2>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {#each myCommunities as community (community.id)}
            <CommunityCard {community} />
          {/each}
        </div>
      </section>
    {/if}

    <section class="flex flex-col gap-4">
      <h2 class="font-headline text-[19px] font-bold text-text-primary">Discover Communities</h2>
      {#if communities.length === 0}
        <EmptyState icon="groups" title="No communities found" description="Create a new learning community or broaden your search." />
      {:else}
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {#each communities as community (community.id)}
            <CommunityCard {community} onJoin={joinCommunity} />
          {/each}
        </div>
      {/if}
    </section>
  </div>

  <Modal open={createOpen} title="Create Learning Community" maxWidth="lg" onclose={() => (createOpen = false)}>
    <Stepper
      steps={createSteps}
      step={createStep}
      onStepChange={(next) => (createStep = next)}
      onNextClick={handleCreateStepNext}
      theme="light"
      accentColor="#2563EB"
      frame={false}
      linear={true}
      backButtonText="Back"
      nextButtonText="Continue"
      completeButtonText={saving ? 'Creating...' : 'Create Community'}
      nextDisabled={saving}
    >
      {#snippet children(activeStep)}
        {#if activeStep === 1}
          <div class="flex flex-col gap-gutter-lg">
            <Input id="comm-name" label="Community name" bind:value={name} placeholder="e.g. TypeScript Study Group" required />
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-gutter-lg">
              <Select
                id="comm-cat"
                label="Category"
                bind:value={newCategory}
                options={[
                  { value: 'Programming', label: 'Programming' },
                  { value: 'Design', label: 'Design' },
                  { value: 'Data Science', label: 'Data Science' },
                  { value: 'Marketing', label: 'Marketing' }
                ]}
              />
              <Select
                id="comm-vis"
                label="Visibility"
                bind:value={visibility}
                options={[
                  { value: 'public', label: 'Public' },
                  { value: 'private', label: 'Private (Approval required)' },
                  { value: 'invite_only', label: 'Invite-Only' }
                ]}
              />
            </div>
          </div>
        {:else if activeStep === 2}
          <div class="flex flex-col gap-gutter-lg">
            <div class="flex flex-col gap-1.5">
              <label for="comm-desc" class="text-label-md text-on-surface">Description</label>
              <textarea id="comm-desc" rows="3" bind:value={description} placeholder="What will members learn and share here?" required class="w-full rounded-md bg-surface-subtle border border-outline-strong p-3 text-body-md text-on-surface"></textarea>
            </div>
            <div class="flex flex-col gap-1.5">
              <label for="comm-rules" class="text-label-md text-on-surface">Community rules</label>
              <textarea id="comm-rules" rows="2" bind:value={rulesMarkdown} placeholder="Optional guidelines for posts and discussions" class="w-full rounded-md bg-surface-subtle border border-outline-strong p-3 text-body-md text-on-surface"></textarea>
            </div>
          </div>
        {:else}
          <div class="rounded-lg bg-surface-subtle border border-outline p-gutter-lg flex flex-col gap-gutter-sm">
            <h3 class="font-headline text-title-md text-on-surface">{name}</h3>
            <p class="font-label text-label-sm text-primary">{newCategory} · {visibility.replace('_', '-')}</p>
            <p class="font-body text-body-md text-on-surface-variant">{description}</p>
            {#if rulesMarkdown.trim()}
              <p class="font-body text-label-sm text-on-surface-muted pt-gutter-xs border-t border-outline">
                Rules: {rulesMarkdown}
              </p>
            {/if}
          </div>
        {/if}
      {/snippet}
    </Stepper>
  </Modal>
</AppShell>
