<script lang="ts">
  import { onMount } from 'svelte';
  import AdminShell from '../../lib/components/layout/AdminShell.svelte';
  import SurfaceCard from '../../lib/components/ui/SurfaceCard.svelte';
  import Badge from '../../lib/components/ui/Badge.svelte';
  import Button from '../../lib/components/ui/Button.svelte';
  import Modal from '../../lib/components/ui/Modal.svelte';
  import { apiRequest } from '../../lib/services/apiClient';
  import { auth } from '../../lib/stores/auth.svelte';
  import { formatCurrency, formatDateTime } from '../../lib/utils/formatters';

  let txs = $state<any[]>([]);
  let status = $state('all');
  let pricingType = $state('all');
  let selectedTx = $state<any>(null);

  async function loadTransactions() {
    const params = new URLSearchParams({ status, pricingType });
    txs = await apiRequest(`/admin/transactions?${params.toString()}`);
  }

  onMount(loadTransactions);

  const succeededRevenue = $derived(
    txs.filter((t) => t.status === 'succeeded').reduce((s, t) => s + t.amount_cents, 0)
  );
  const activeSubs = $derived(
    txs.filter((t) => t.status === 'succeeded' && (t.pricing_type === 'monthly' || t.pricing_type === 'yearly')).length
  );

  async function exportCsv() {
    const base = (import.meta.env.VITE_API_URL as string) || 'http://localhost:4000/api/v1';
    const token = auth.session?.access_token;
    const res = await fetch(`${base}/admin/transactions/export`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'skillsphere-transactions.csv';
    a.click();
    URL.revokeObjectURL(url);
  }
</script>

<AdminShell title="Transactions & Payments">
  <div class="flex flex-col gap-6">
    <div class="grid grid-cols-1 sm:grid-cols-4 gap-4">
      <SurfaceCard padding="sm">
        <span class="text-[12px] font-semibold text-text-secondary">Gross Revenue</span>
        <p class="font-headline text-[24px] font-bold tabular-nums">{formatCurrency(succeededRevenue)}</p>
      </SurfaceCard>
      <SurfaceCard padding="sm">
        <span class="text-[12px] font-semibold text-text-secondary">Succeeded</span>
        <p class="font-headline text-[24px] font-bold tabular-nums">{txs.filter((t) => t.status === 'succeeded').length}</p>
      </SurfaceCard>
      <SurfaceCard padding="sm">
        <span class="text-[12px] font-semibold text-text-secondary">Failed / Pending</span>
        <p class="font-headline text-[24px] font-bold tabular-nums">{txs.filter((t) => t.status !== 'succeeded').length}</p>
      </SurfaceCard>
      <SurfaceCard padding="sm">
        <span class="text-[12px] font-semibold text-text-secondary">Active Subscriptions</span>
        <p class="font-headline text-[24px] font-bold tabular-nums">{activeSubs}</p>
      </SurfaceCard>
    </div>

    <SurfaceCard className="flex flex-col gap-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap gap-3">
          <select bind:value={status} onchange={loadTransactions} class="min-h-[40px] rounded-sm bg-surface-subtle border border-border-strong text-[13px]">
            <option value="all">All Statuses</option>
            <option value="succeeded">Succeeded</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
          </select>
          <select bind:value={pricingType} onchange={loadTransactions} class="min-h-[40px] rounded-sm bg-surface-subtle border border-border-strong text-[13px]">
            <option value="all">All Purchase Types</option>
            <option value="one_time">One-Time</option>
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
          </select>
        </div>

        <Button size="sm" variant="secondary" onclick={exportCsv}>Export CSV</Button>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse text-[13px]">
          <thead>
            <tr class="border-b border-border text-text-secondary">
              <th class="py-3 px-3 font-semibold">Reference</th>
              <th class="py-3 px-3 font-semibold">User</th>
              <th class="py-3 px-3 font-semibold">Course</th>
              <th class="py-3 px-3 font-semibold">Method</th>
              <th class="py-3 px-3 font-semibold">Amount</th>
              <th class="py-3 px-3 font-semibold">Status</th>
              <th class="py-3 px-3 font-semibold">Date</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-border">
            {#each txs as tx}
              <tr class="hover:bg-surface-subtle cursor-pointer" onclick={() => (selectedTx = tx)}>
                <td class="py-3 px-3 font-mono text-[12px] text-brand-primary">{tx.gateway_reference}</td>
                <td class="py-3 px-3 font-semibold text-text-primary">{tx.user?.full_name ?? 'User'}</td>
                <td class="py-3 px-3 text-text-secondary">{tx.course?.title ?? 'Course'}</td>
                <td class="py-3 px-3 text-text-secondary">{tx.payment_method}</td>
                <td class="py-3 px-3 font-bold tabular-nums">{formatCurrency(tx.amount_cents, tx.currency)}</td>
                <td class="py-3 px-3">
                  <Badge tone={tx.status === 'succeeded' ? 'success' : tx.status === 'failed' ? 'danger' : 'warning'}>
                    {tx.status}
                  </Badge>
                </td>
                <td class="py-3 px-3 text-text-muted tabular-nums">{formatDateTime(tx.created_at)}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </SurfaceCard>
  </div>

  <Modal open={Boolean(selectedTx)} title="Transaction Metadata" onclose={() => (selectedTx = null)} maxWidth="sm">
    {#if selectedTx}
      <div class="flex flex-col gap-2 text-[13px]">
        <p><strong>Gateway Ref:</strong> <code>{selectedTx.gateway_reference}</code></p>
        <p><strong>Amount:</strong> {formatCurrency(selectedTx.amount_cents, selectedTx.currency)}</p>
        <p><strong>Purchase Type:</strong> {selectedTx.pricing_type}</p>
        <p><strong>Status:</strong> {selectedTx.status}</p>
        <pre class="mt-2 p-3 rounded-sm bg-surface-subtle border border-border text-[12px] overflow-x-auto">{JSON.stringify(selectedTx.metadata, null, 2)}</pre>
      </div>
    {/if}
  </Modal>
</AdminShell>
