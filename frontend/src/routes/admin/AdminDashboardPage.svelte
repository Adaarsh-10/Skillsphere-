<script lang="ts">
  import { onMount } from 'svelte';
  import AdminShell from '../../lib/components/layout/AdminShell.svelte';
  import SurfaceCard from '../../lib/components/ui/SurfaceCard.svelte';
  import Badge from '../../lib/components/ui/Badge.svelte';
  import Button from '../../lib/components/ui/Button.svelte';
  import { apiRequest } from '../../lib/services/apiClient';
  import { router } from '../../lib/stores/router.svelte';
  import { toast } from '../../lib/stores/toast.svelte';
  import { formatCurrency, formatRelativeTime } from '../../lib/utils/formatters';

  let overview = $state<any>(null);

  onMount(async () => {
    try {
      overview = await apiRequest('/admin/overview');
    } catch (err: any) {
      toast.push(err?.message || 'Admin access required', 'danger');
    }
  });
</script>

<AdminShell title="Admin Dashboard">
  {#if overview}
    <div class="flex flex-col gap-6">
      <!-- 6 Bento KPI Cards -->
      <section class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-gutter-lg">
        {#each [
          { label: 'Registered Users', value: overview.kpis.registeredUsers, icon: 'group', bg: 'bg-bento-lavender' },
          { label: 'Active Users', value: overview.kpis.activeUsers, icon: 'verified_user', bg: 'bg-bento-sky' },
          { label: 'Published Courses', value: overview.kpis.publishedCourses, icon: 'school', bg: 'bg-lime-container' },
          { label: 'Communities', value: overview.kpis.activeCommunities, icon: 'groups', bg: 'bg-bento-cream' },
          { label: 'Total Revenue', value: formatCurrency(overview.kpis.totalRevenueCents), icon: 'payments', bg: 'bg-bento-pink' },
          { label: 'Pending Reports', value: overview.kpis.pendingComplaints, icon: 'flag', bg: 'bg-coral-container' }
        ] as kpi}
          <div class="{kpi.bg} border border-outline rounded-xl p-gutter-lg flex flex-col justify-between gap-gutter-sm">
            <div class="flex items-center justify-between text-on-surface">
              <span class="font-label text-label-sm">{kpi.label}</span>
              <span class="w-8 h-8 rounded-md bg-surface text-primary inline-flex items-center justify-center">
                <span class="material-symbols-outlined text-[18px]">{kpi.icon}</span>
              </span>
            </div>
            <span class="font-headline text-headline-md text-on-surface tabular-nums">{kpi.value}</span>
          </div>
        {/each}
      </section>

      <!-- Opaque Analytics & Moderation Queue -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <SurfaceCard padding="lg" className="lg:col-span-7 flex flex-col gap-4">
          <h2 class="font-headline text-[18px] font-bold text-text-primary">Platform Growth & Activity</h2>
          <div class="grid grid-cols-4 gap-3 items-end h-44 pt-4 border-b border-border pb-2">
            {#each [
              { label: 'Registrations', pct: 72 },
              { label: 'Exchanges', pct: 86 },
              { label: 'Enrolments', pct: 64 },
              { label: 'Revenue', pct: 90 }
            ] as bar}
              <div class="flex flex-col items-center gap-2 h-full justify-end">
                <div class="w-full max-w-[48px] rounded-t-md bg-brand-primary" style="height: {bar.pct}%;"></div>
                <span class="text-[11px] font-semibold text-text-secondary text-center">{bar.label}</span>
              </div>
            {/each}
          </div>
          <p class="text-[12px] text-text-muted">Opaque surface charts preserve high-contrast axis and label readability.</p>
        </SurfaceCard>

        <SurfaceCard padding="lg" className="lg:col-span-5 flex flex-col gap-4">
          <div class="flex items-center justify-between">
            <h2 class="font-headline text-[18px] font-bold text-text-primary">Pending Moderation</h2>
            <Button size="sm" variant="secondary" onclick={() => router.navigate('/admin/moderation')}>
              Review Queue
            </Button>
          </div>
          {#each overview.pendingModeration as rep}
            <div class="p-3 rounded-md bg-surface-subtle border border-border flex items-start justify-between gap-2">
              <div>
                <p class="text-[13px] font-bold text-text-primary">{rep.reason}</p>
                <p class="text-[12px] text-text-secondary">
                  Target: {rep.target_type} · Reported by {rep.reporter?.full_name ?? 'User'}
                </p>
              </div>
              <Badge tone="warning">Pending</Badge>
            </div>
          {:else}
            <p class="text-[13px] text-text-secondary">No pending moderation reports.</p>
          {/each}
        </SurfaceCard>
      </div>

      <!-- Recent Administrative Audit Logs -->
      <SurfaceCard padding="lg" className="flex flex-col gap-3">
        <h2 class="font-headline text-[18px] font-bold text-text-primary">Recent Administrative Activity</h2>
        {#each overview.recentAuditLogs as log}
          <div class="flex items-center justify-between text-[13px] py-2 border-b border-border last:border-none">
            <span>
              <strong class="text-text-primary">{log.admin?.full_name ?? 'Admin'}</strong>
              <span class="text-text-secondary ml-1">performed <code>{log.action}</code> on {log.target_type}</span>
            </span>
            <span class="text-[12px] text-text-muted tabular-nums">{formatRelativeTime(log.created_at)}</span>
          </div>
        {:else}
          <p class="text-[13px] text-text-secondary">No administrative actions recorded yet.</p>
        {/each}
      </SurfaceCard>
    </div>
  {/if}
</AdminShell>
