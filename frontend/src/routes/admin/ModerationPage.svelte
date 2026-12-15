<script lang="ts">
  import { onMount } from 'svelte';
  import AdminShell from '../../lib/components/layout/AdminShell.svelte';
  import SurfaceCard from '../../lib/components/ui/SurfaceCard.svelte';
  import Tabs from '../../lib/components/ui/Tabs.svelte';
  import Badge from '../../lib/components/ui/Badge.svelte';
  import Button from '../../lib/components/ui/Button.svelte';
  import Modal from '../../lib/components/ui/Modal.svelte';
  import { apiRequest } from '../../lib/services/apiClient';
  import { toast } from '../../lib/stores/toast.svelte';
  import { formatShortDate } from '../../lib/utils/formatters';

  let tab = $state<'users' | 'moderation'>('users');
  let users = $state<any[]>([]);
  let reports = $state<any[]>([]);
  let q = $state('');
  let confirmUser = $state<{ id: string; name: string; nextStatus: 'active' | 'suspended' } | null>(null);

  async function loadAll() {
    const [uRes, rRes] = await Promise.all([
      apiRequest<any[]>(`/admin/users?q=${encodeURIComponent(q)}`),
      apiRequest<any[]>('/admin/moderation')
    ]);
    users = uRes;
    reports = rRes;
  }

  onMount(loadAll);

  async function confirmStatusChange() {
    if (!confirmUser) return;
    await apiRequest(`/admin/users/${confirmUser.id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: confirmUser.nextStatus })
    });
    toast.push(`User ${confirmUser.nextStatus}`, 'info');
    confirmUser = null;
    await loadAll();
  }

  async function decideReport(id: string, status: 'approved' | 'removed' | 'dismissed') {
    await apiRequest(`/admin/moderation/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });
    toast.push(`Report marked ${status}`, 'success');
    await loadAll();
  }
</script>

<AdminShell title="User Management & Moderation">
  <div class="flex flex-col gap-6">
    <Tabs
      tabs={[
        { id: 'users', label: 'Users', count: users.length },
        { id: 'moderation', label: 'Content & Complaints Queue', count: reports.length }
      ]}
      active={tab}
      onchange={(id) => (tab = id as typeof tab)}
    />

    {#if tab === 'users'}
      <SurfaceCard className="flex flex-col gap-4">
        <input
          type="search"
          bind:value={q}
          oninput={loadAll}
          placeholder="Search users by name or username..."
          class="max-w-md min-h-[42px] px-3.5 rounded-sm bg-surface-subtle border border-border-strong text-[14px]"
        />

        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-[13px]">
            <thead>
              <tr class="border-b border-border text-text-secondary">
                <th class="py-3 px-3 font-semibold">User</th>
                <th class="py-3 px-3 font-semibold">Location</th>
                <th class="py-3 px-3 font-semibold">Status</th>
                <th class="py-3 px-3 font-semibold">Joined</th>
                <th class="py-3 px-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-border">
              {#each users as u}
                <tr>
                  <td class="py-3 px-3">
                    <p class="font-bold text-text-primary">{u.full_name}</p>
                    <p class="text-[12px] text-text-muted">@{u.username}</p>
                  </td>
                  <td class="py-3 px-3 text-text-secondary">{u.location || '—'}</td>
                  <td class="py-3 px-3">
                    <Badge tone={u.account_status === 'active' ? 'success' : 'danger'}>
                      {u.account_status}
                    </Badge>
                  </td>
                  <td class="py-3 px-3 text-text-secondary tabular-nums">{formatShortDate(u.created_at)}</td>
                  <td class="py-3 px-3 text-right">
                    {#if u.account_status === 'active'}
                      <Button
                        size="sm"
                        variant="destructive"
                        onclick={() => (confirmUser = { id: u.id, name: u.full_name, nextStatus: 'suspended' })}
                      >
                        Suspend
                      </Button>
                    {:else}
                      <Button
                        size="sm"
                        variant="secondary"
                        onclick={() => (confirmUser = { id: u.id, name: u.full_name, nextStatus: 'active' })}
                      >
                        Reactivate
                      </Button>
                    {/if}
                  </td>
                </tr>
              {/each}
            </tbody>
          </table>
        </div>
      </SurfaceCard>
    {:else}
      <div class="flex flex-col gap-4">
        {#each reports as rep}
          <SurfaceCard className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div class="flex flex-col gap-1">
              <div class="flex items-center gap-2">
                <Badge tone={rep.status === 'pending' ? 'warning' : 'success'}>{rep.status}</Badge>
                <span class="text-[12px] font-semibold text-text-muted uppercase">{rep.target_type}</span>
              </div>
              <h3 class="text-[15px] font-bold text-text-primary">{rep.reason}</h3>
              <p class="text-[13px] text-text-secondary">{rep.details}</p>
              <span class="text-[12px] text-text-muted">Reported by @{rep.reporter?.username ?? 'member'}</span>
            </div>

            {#if rep.status === 'pending'}
              <div class="flex flex-wrap gap-2 shrink-0">
                <Button size="sm" variant="secondary" onclick={() => decideReport(rep.id, 'approved')}>Approve</Button>
                <Button size="sm" variant="destructive" onclick={() => decideReport(rep.id, 'removed')}>Remove</Button>
                <Button size="sm" variant="ghost" onclick={() => decideReport(rep.id, 'dismissed')}>Dismiss</Button>
              </div>
            {/if}
          </SurfaceCard>
        {/each}
      </div>
    {/if}
  </div>

  <Modal
    open={Boolean(confirmUser)}
    title={confirmUser?.nextStatus === 'suspended' ? 'Suspend User Account?' : 'Reactivate User Account?'}
    description={confirmUser ? `Confirm action for ${confirmUser.name}. This will be logged in the admin audit trail.` : ''}
    maxWidth="sm"
    onclose={() => (confirmUser = null)}
  >
    <p class="text-[14px] text-text-secondary">
      {confirmUser?.nextStatus === 'suspended'
        ? 'Suspended users are immediately blocked from signing in and accessing SkillSphere endpoints.'
        : 'Reactivating restores full SkillSphere access for this member.'}
    </p>
    {#snippet footer()}
      <Button variant="secondary" onclick={() => (confirmUser = null)}>Cancel</Button>
      <Button variant={confirmUser?.nextStatus === 'suspended' ? 'destructive' : 'primary'} onclick={confirmStatusChange}>
        Confirm
      </Button>
    {/snippet}
  </Modal>
</AdminShell>
