<script lang="ts">
  import { onMount } from 'svelte';
  import type { ExchangeRequestItem } from '@skillsphere/shared';
  import AppShell from '../../lib/components/layout/AppShell.svelte';
  import SurfaceCard from '../../lib/components/ui/SurfaceCard.svelte';
  import Tabs from '../../lib/components/ui/Tabs.svelte';
  import Avatar from '../../lib/components/ui/Avatar.svelte';
  import Badge from '../../lib/components/ui/Badge.svelte';
  import Button from '../../lib/components/ui/Button.svelte';
  import Modal from '../../lib/components/ui/Modal.svelte';
  import EmptyState from '../../lib/components/ui/EmptyState.svelte';
  import { apiRequest } from '../../lib/services/apiClient';
  import { router } from '../../lib/stores/router.svelte';
  import { toast } from '../../lib/stores/toast.svelte';
  import { formatShortDate } from '../../lib/utils/formatters';

  let tab = $state<'incoming' | 'sent'>('incoming');
  let items = $state<ExchangeRequestItem[]>([]);
  let loading = $state(true);
  let confirmAction = $state<{ id: string; action: 'reject' | 'cancel'; name: string } | null>(null);

  async function loadRequests() {
    loading = true;
    try {
      items = await apiRequest<ExchangeRequestItem[]>(`/exchanges?tab=${tab}`);
    } catch (err: any) {
      toast.push(err?.message || 'Failed to load exchange requests', 'danger');
    } finally {
      loading = false;
    }
  }

  onMount(loadRequests);

  async function handleTransition(id: string, action: 'accept' | 'reject' | 'cancel') {
    try {
      await apiRequest(`/exchanges/${id}/${action}`, { method: 'PATCH' });
      toast.push(`Request ${action}ed`, action === 'accept' ? 'success' : 'info');
      confirmAction = null;
      await loadRequests();
    } catch (err: any) {
      toast.push(err?.message || 'Action failed', 'danger');
    }
  }

  function statusTone(status: ExchangeRequestItem['status']) {
    if (status === 'accepted') return 'success';
    if (status === 'rejected' || status === 'cancelled') return 'danger';
    return 'warning';
  }
</script>

<AppShell title="Exchange Requests">
  <div class="flex flex-col gap-6">
    <div>
      <h1 class="font-headline text-[26px] font-bold text-text-primary">Exchange Requests</h1>
      <p class="text-[14px] text-text-secondary">Review incoming proposals and track your outgoing skill swap invitations.</p>
    </div>

    <Tabs
      tabs={[
        { id: 'incoming', label: 'Incoming Requests' },
        { id: 'sent', label: 'Sent Requests' }
      ]}
      active={tab}
      onchange={(id) => {
        tab = id as 'incoming' | 'sent';
        loadRequests();
      }}
    />

    {#if !loading && items.length === 0}
      <EmptyState
        icon="swap_horiz"
        title="No {tab} requests"
        description={tab === 'incoming' ? 'When peers propose a skill exchange, their invitations will appear here.' : 'Discover compatible partners and send your first exchange request.'}
        actionLabel="Find Skill Partners"
        onaction={() => router.navigate('/partners')}
      />
    {:else}
      <div class="flex flex-col gap-4">
        {#each items as item (item.id)}
          <SurfaceCard className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div class="flex items-start gap-4 min-w-0">
              <Avatar name={item.partner.fullName} src={item.partner.avatarUrl} size="md" />
              <div class="flex flex-col gap-1.5 min-w-0">
                <div class="flex flex-wrap items-center gap-2">
                  <h2 class="font-headline text-[17px] font-bold text-text-primary">{item.partner.fullName}</h2>
                  <Badge tone="purple">{item.compatibilityScore}% Match</Badge>
                  <Badge tone={statusTone(item.status)}>{item.status}</Badge>
                </div>
                <p class="text-[13px] text-text-secondary">{item.message}</p>
                <div class="flex flex-wrap gap-3 text-[12px] text-text-muted tabular-nums">
                  {#if item.offeredSkill}
                    <span>Offered: <strong class="text-text-primary">{item.offeredSkill.name}</strong></span>
                  {/if}
                  {#if item.wantedSkill}
                    <span>Wanted: <strong class="text-text-primary">{item.wantedSkill.name}</strong></span>
                  {/if}
                  <span>{formatShortDate(item.createdAt)}</span>
                </div>
              </div>
            </div>

            <div class="flex flex-wrap gap-2.5 shrink-0">
              {#if tab === 'incoming' && item.status === 'pending'}
                <Button size="sm" variant="primary" onclick={() => handleTransition(item.id, 'accept')}>
                  Accept
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onclick={() => (confirmAction = { id: item.id, action: 'reject', name: item.partner.fullName })}
                >
                  Reject
                </Button>
              {:else if tab === 'sent' && item.status === 'pending'}
                <Button
                  size="sm"
                  variant="destructive"
                  onclick={() => (confirmAction = { id: item.id, action: 'cancel', name: item.partner.fullName })}
                >
                  Cancel Request
                </Button>
              {:else if item.status === 'accepted'}
                <Button size="sm" variant="primary" onclick={() => router.navigate('/sessions')}>
                  Schedule Session
                </Button>
              {/if}
            </div>
          </SurfaceCard>
        {/each}
      </div>
    {/if}
  </div>

  <Modal
    open={Boolean(confirmAction)}
    title={confirmAction?.action === 'reject' ? 'Reject Exchange Request?' : 'Cancel Sent Request?'}
    description={confirmAction ? `Are you sure you want to ${confirmAction.action} the request with ${confirmAction.name}?` : ''}
    maxWidth="sm"
    onclose={() => (confirmAction = null)}
  >
    <p class="text-[14px] text-text-secondary">This action cannot be undone, though you can send a new proposal later.</p>
    {#snippet footer()}
      <Button variant="secondary" onclick={() => (confirmAction = null)}>Keep Request</Button>
      <Button
        variant="destructive"
        onclick={() => confirmAction && handleTransition(confirmAction.id, confirmAction.action)}
      >
        Confirm {confirmAction?.action === 'reject' ? 'Reject' : 'Cancel'}
      </Button>
    {/snippet}
  </Modal>
</AppShell>
