<script lang="ts">
  import AppShell from '../../lib/components/layout/AppShell.svelte';
  import SurfaceCard from '../../lib/components/ui/SurfaceCard.svelte';
  import Avatar from '../../lib/components/ui/Avatar.svelte';
  import Badge from '../../lib/components/ui/Badge.svelte';
  import Button from '../../lib/components/ui/Button.svelte';
  import Tabs from '../../lib/components/ui/Tabs.svelte';
  import { auth } from '../../lib/stores/auth.svelte';
  import { router } from '../../lib/stores/router.svelte';
  import { apiRequest } from '../../lib/services/apiClient';
  import { toast } from '../../lib/stores/toast.svelte';

  let activeTab = $state('about');
  let uploading = $state(false);

  async function handleAvatarUpload(e: Event) {
    const input = e.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    uploading = true;
    try {
      const signed = await apiRequest<{ path: string; signedUrl: string }>('/uploads/signed-url', {
        method: 'POST',
        body: JSON.stringify({ bucket: 'avatars', fileName: file.name })
      });
      await fetch(signed.signedUrl, {
        method: 'PUT',
        headers: { 'Content-Type': file.type },
        body: file
      });
      await apiRequest('/me', {
        method: 'PATCH',
        body: JSON.stringify({ avatarPath: signed.path })
      });
      await auth.loadMe();
      toast.push('Avatar updated!', 'success');
    } catch (err: any) {
      toast.push(err?.message || 'Upload failed', 'danger');
    } finally {
      uploading = false;
    }
  }
</script>

<AppShell title="My Profile">
  {#if auth.profile}
    {@const p = auth.profile}
    <div class="flex flex-col gap-6">
      <SurfaceCard padding="lg" className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div class="flex flex-col sm:flex-row sm:items-center gap-5">
          <div class="relative w-fit">
            <Avatar name={p.fullName} src={p.avatarUrl} size="xl" online />
            <label
              class="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-brand-primary text-white flex items-center justify-center cursor-pointer shadow-md hover:bg-brand-primary-hover"
              title="Upload avatar"
            >
              <span class="material-symbols-outlined text-[16px]">{uploading ? 'hourglass_top' : 'edit'}</span>
              <input type="file" accept="image/png,image/jpeg,image/webp" class="hidden" onchange={handleAvatarUpload} />
            </label>
          </div>

          <div class="flex flex-col gap-2">
            <div>
              <h1 class="font-headline text-[26px] font-bold text-text-primary">{p.fullName}</h1>
              <p class="text-[14px] text-text-secondary">
                @{p.username}{p.location ? ` · ${p.location}` : ''}
              </p>
            </div>
            <div class="flex flex-wrap gap-2">
              {#if p.capabilities.isLearner}
                <Badge tone="info" icon="school">Learner</Badge>
              {/if}
              {#if p.capabilities.isMentor}
                <Badge tone="success" icon="handshake">Mentor</Badge>
              {/if}
              {#if p.capabilities.isCreator}
                <Badge tone="purple" icon="edit_square">Course Creator</Badge>
              {/if}
            </div>
          </div>
        </div>

        <div class="flex flex-wrap gap-2.5">
          <Button variant="secondary" onclick={() => router.navigate('/skills')}>Manage Skills</Button>
          <Button variant="primary" onclick={() => router.navigate('/settings')}>Edit Profile</Button>
        </div>
      </SurfaceCard>

      <Tabs
        tabs={[
          { id: 'about', label: 'About & Preferences' },
          { id: 'skills', label: 'Offered & Wanted Skills', count: p.offeredSkills.length + p.wantedSkills.length },
          { id: 'achievements', label: 'Achievements & Stats' }
        ]}
        active={activeTab}
        onchange={(id) => (activeTab = id)}
      />

      {#if activeTab === 'about'}
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <SurfaceCard className="flex flex-col gap-3">
            <h2 class="font-headline text-[18px] font-bold text-text-primary">Bio</h2>
            <p class="text-[14px] text-text-secondary leading-relaxed">
              {p.bio || 'No bio added yet. Add a short introduction in Settings.'}
            </p>
            <h3 class="font-headline text-[15px] font-bold text-text-primary pt-3">Learning Goals</h3>
            <p class="text-[14px] text-text-secondary">{p.learningGoals || 'Not specified yet.'}</p>
          </SurfaceCard>

          <SurfaceCard className="flex flex-col gap-3">
            <h2 class="font-headline text-[18px] font-bold text-text-primary">Exchange Availability</h2>
            <p class="text-[14px] text-text-secondary">
              Preferred format: <strong class="text-text-primary">{p.learningFormat.replace('_', ' ')}</strong>
            </p>
            <div class="flex flex-wrap gap-2 pt-1">
              {#each p.availability.days as d}
                <Badge tone="purple">{d}</Badge>
              {:else}
                <span class="text-[13px] text-text-muted">No availability days set</span>
              {/each}
            </div>
          </SurfaceCard>
        </div>
      {:else if activeTab === 'skills'}
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <SurfaceCard className="flex flex-col gap-4">
            <h2 class="font-headline text-[18px] font-bold text-text-primary">Skills I Can Teach</h2>
            <div class="flex flex-wrap gap-2">
              {#each p.offeredSkills as s}
                <Badge tone="success">{s.name} · {s.proficiency}</Badge>
              {:else}
                <p class="text-[13px] text-text-secondary">No teaching skills added yet.</p>
              {/each}
            </div>
          </SurfaceCard>

          <SurfaceCard className="flex flex-col gap-4">
            <h2 class="font-headline text-[18px] font-bold text-text-primary">Skills I Want to Learn</h2>
            <div class="flex flex-wrap gap-2">
              {#each p.wantedSkills as s}
                <Badge tone="purple">{s.name} · {s.priority} Priority</Badge>
              {:else}
                <p class="text-[13px] text-text-secondary">No learning goals added yet.</p>
              {/each}
            </div>
          </SurfaceCard>
        </div>
      {:else}
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <SurfaceCard className="flex flex-col gap-1">
            <span class="text-[13px] text-text-secondary font-semibold">Experience</span>
            <span class="font-headline text-[28px] font-bold tabular-nums">{p.experienceYears} yrs</span>
          </SurfaceCard>
          <SurfaceCard className="flex flex-col gap-1">
            <span class="text-[13px] text-text-secondary font-semibold">Offered Skills</span>
            <span class="font-headline text-[28px] font-bold tabular-nums">{p.offeredSkills.length}</span>
          </SurfaceCard>
          <SurfaceCard className="flex flex-col gap-1">
            <span class="text-[13px] text-text-secondary font-semibold">Target Skills</span>
            <span class="font-headline text-[28px] font-bold tabular-nums">{p.wantedSkills.length}</span>
          </SurfaceCard>
        </div>
      {/if}
    </div>
  {/if}
</AppShell>
