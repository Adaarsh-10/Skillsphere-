<script lang="ts">
  import { onMount } from 'svelte';
  import type { NotificationItem } from '@skillsphere/shared';
  import AppShell from '../../lib/components/layout/AppShell.svelte';
  import SurfaceCard from '../../lib/components/ui/SurfaceCard.svelte';
  import Button from '../../lib/components/ui/Button.svelte';
  import Badge from '../../lib/components/ui/Badge.svelte';
  import EmptyState from '../../lib/components/ui/EmptyState.svelte';
  import { apiRequest } from '../../lib/services/apiClient';
  import { auth } from '../../lib/stores/auth.svelte';
  import { router } from '../../lib/stores/router.svelte';
  import { formatRelativeTime } from '../../lib/utils/formatters';

  let category = $state('all');
  let items = $state<NotificationItem[]>([]);

  async function loadNotifications() {
    items = await apiRequest<NotificationItem[]>(`/notifications?category=${category}`);
  }

  onMount(loadNotifications);

  async function markRead(item: NotificationItem) {
    if (!item.isRead) {
      await apiRequest(`/notifications/${item.id}/read`, { method: 'PATCH' });
      item.isRead = true;
      await auth.loadMe();
    }
    if (item.actionUrl) router.navigate(item.actionUrl);
  }

  async function markAllRead() {
    await apiRequest('/notifications/read-all', { method: 'POST' });
    items = items.map((n) => ({ ...n, isRead: true }));
    await auth.loadMe();
  }

  const iconMap: Record<string, string> = {
    skill_exchange: 'swap_horiz',
    academy: 'school',
    communities: 'groups',
    messages: 'mail',
    system: 'info'
  };
</script>

<AppShell title="Notifications">
  <div class="max-w-4xl flex flex-col gap-6">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div>
        <h1 class="font-headline text-[26px] font-bold text-text-primary">Notifications</h1>
        <p class="text-[14px] text-text-secondary">Stay updated on exchange requests, sessions, courses, and messages.</p>
      </div>
      <Button size="sm" variant="secondary" onclick={markAllRead}>Mark all as read</Button>
    </div>

    <div class="flex flex-wrap gap-2">
      {#each [
        { id: 'all', label: 'All' },
        { id: 'skill_exchange', label: 'Skill Exchange' },
        { id: 'academy', label: 'Academy' },
        { id: 'communities', label: 'Communities' },
        { id: 'messages', label: 'Messages' },
        { id: 'system', label: 'System' }
      ] as f}
        <button
          type="button"
          onclick={() => {
            category = f.id;
            loadNotifications();
          }}
          class="px-3.5 py-2 rounded-pill text-[13px] font-semibold border transition-colors {category === f.id ? 'bg-brand-primary text-white border-brand-primary' : 'bg-surface text-text-secondary border-border hover:text-text-primary'}"
        >
          {f.label}
        </button>
      {/each}
    </div>

    {#if items.length === 0}
      <EmptyState icon="notifications_none" title="You are all caught up" description="No notifications in this category yet." />
    {:else}
      <SurfaceCard padding="none" className="divide-y divide-border overflow-hidden">
        {#each items as item (item.id)}
          <button
            type="button"
            onclick={() => markRead(item)}
            class="w-full p-4 sm:p-5 text-left flex items-start justify-between gap-4 hover:bg-surface-subtle transition-colors {item.isRead ? '' : 'bg-brand-primary-soft/35'}"
          >
            <div class="flex items-start gap-3.5">
              <span class="w-10 h-10 rounded-md bg-brand-primary-soft text-brand-primary flex items-center justify-center shrink-0">
                <span class="material-symbols-outlined text-[20px]">{iconMap[item.category] ?? 'notifications'}</span>
              </span>
              <div>
                <div class="flex items-center gap-2">
                  <h2 class="text-[14px] font-bold text-text-primary">{item.title}</h2>
                  {#if !item.isRead}
                    <Badge tone="purple">New</Badge>
                  {/if}
                </div>
                <p class="text-[13px] text-text-secondary mt-0.5">{item.body}</p>
              </div>
            </div>
            <span class="text-[12px] text-text-muted shrink-0 tabular-nums">{formatRelativeTime(item.createdAt)}</span>
          </button>
        {/each}
      </SurfaceCard>
    {/if}
  </div>
</AppShell>
