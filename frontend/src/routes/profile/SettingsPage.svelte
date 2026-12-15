<script lang="ts">
  import AppShell from '../../lib/components/layout/AppShell.svelte';
  import SurfaceCard from '../../lib/components/ui/SurfaceCard.svelte';
  import Input from '../../lib/components/ui/Input.svelte';
  import Select from '../../lib/components/ui/Select.svelte';
  import Button from '../../lib/components/ui/Button.svelte';
  import { auth } from '../../lib/stores/auth.svelte';
  import { apiRequest } from '../../lib/services/apiClient';
  import { toast } from '../../lib/stores/toast.svelte';

  let fullName = $state(auth.profile?.fullName ?? '');
  let location = $state(auth.profile?.location ?? '');
  let bio = $state(auth.profile?.bio ?? '');
  let learningFormat = $state(auth.profile?.learningFormat ?? 'hybrid');
  let learningGoals = $state(auth.profile?.learningGoals ?? '');
  let saving = $state(false);

  async function saveProfile(e: SubmitEvent) {
    e.preventDefault();
    saving = true;
    try {
      await apiRequest('/me', {
        method: 'PATCH',
        body: JSON.stringify({
          fullName,
          location,
          bio,
          learningFormat,
          learningGoals
        })
      });
      await auth.loadMe();
      toast.push('Profile settings saved', 'success');
    } catch (err: any) {
      toast.push(err?.message || 'Failed to save settings', 'danger');
    } finally {
      saving = false;
    }
  }
</script>

<AppShell title="Account Settings">
  <div class="max-w-3xl flex flex-col gap-6">
    <div>
      <h1 class="font-headline text-[26px] font-bold text-text-primary">Account Settings</h1>
      <p class="text-[14px] text-text-secondary">Update your public profile details and exchange preferences.</p>
    </div>

    <SurfaceCard padding="lg">
      <form onsubmit={saveProfile} class="flex flex-col gap-5">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input id="set-name" label="Full name" bind:value={fullName} required />
          <Input id="set-loc" label="Location" bind:value={location} placeholder="San Francisco, CA" />
        </div>

        <Select
          id="set-format"
          label="Preferred exchange format"
          bind:value={learningFormat}
          options={[
            { value: '1on1_video', label: '1-on-1 Live Video' },
            { value: 'async_chat', label: 'Async Chat & Reviews' },
            { value: 'group_workshop', label: 'Group Workshops' },
            { value: 'hybrid', label: 'Hybrid' }
          ]}
        />

        <div class="flex flex-col gap-1.5">
          <label for="set-bio" class="text-[13px] font-semibold text-text-primary">Bio</label>
          <textarea
            id="set-bio"
            rows="3"
            bind:value={bio}
            class="w-full rounded-sm bg-surface-subtle border border-border-strong p-3 text-[14px] focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20 focus:outline-none"
          ></textarea>
        </div>

        <div class="flex flex-col gap-1.5">
          <label for="set-goals" class="text-[13px] font-semibold text-text-primary">Learning goals</label>
          <textarea
            id="set-goals"
            rows="2"
            bind:value={learningGoals}
            class="w-full rounded-sm bg-surface-subtle border border-border-strong p-3 text-[14px] focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20 focus:outline-none"
          ></textarea>
        </div>

        <div class="flex justify-end">
          <Button type="submit" loading={saving}>Save Changes</Button>
        </div>
      </form>
    </SurfaceCard>
  </div>
</AppShell>
