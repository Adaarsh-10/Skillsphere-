<script lang="ts">
  import type { Snippet } from 'svelte';
  import AppSidebar from './AppSidebar.svelte';
  import Topbar from './Topbar.svelte';
  import { router } from '../../stores/router.svelte';
  import { sidebarStore } from '../../stores/sidebar.svelte';

  interface Props {
    title?: string;
    children: Snippet;
  }

  let { title = 'Overview', children }: Props = $props();

  const contentPaddingClass = $derived.by(() => {
    const tabletPad = sidebarStore.expanded ? 'md:pl-64' : 'md:pl-[76px]';
    const desktopPad = sidebarStore.pinned
      ? sidebarStore.expanded
        ? 'lg:pl-64'
        : 'lg:pl-[76px]'
      : 'lg:pl-0';
    return `${tabletPad} ${desktopPad}`;
  });

  const mobileTabs = [
    { path: '/dashboard', label: 'Home', icon: 'dashboard' },
    { path: '/partners', label: 'Mentors', icon: 'person_search' },
    { path: '/academy', label: 'Academy', icon: 'school' },
    { path: '/communities', label: 'Groups', icon: 'groups' },
    { path: '/messages', label: 'Chat', icon: 'chat_bubble' }
  ];
</script>

<div class="min-h-screen flex bg-surface-canvas overflow-x-hidden">
  <AppSidebar />

  <div class="flex-1 min-w-0 flex flex-col transition-[padding] duration-200 ease-out {contentPaddingClass}">
    <Topbar {title} onOpenMobileMenu={() => sidebarStore.openMobileDrawer()} />

    <main class="flex-1 w-full max-w-7xl mx-auto p-gutter-lg md:p-gutter-xl pb-24 md:pb-gutter-xl">
      {@render children()}
    </main>
  </div>

  <!-- Mobile Bottom Navigation -->
  <nav
    aria-label="Mobile quick navigation"
    class="md:hidden fixed bottom-0 inset-x-0 z-30 bg-surface border-t border-outline px-gutter-sm py-1.5 flex items-center justify-around"
  >
    {#each mobileTabs as tab}
      {@const active = router.path === tab.path || router.path.startsWith(tab.path + '/')}
      <a
        href={tab.path}
        onclick={(e) => {
          e.preventDefault();
          router.navigate(tab.path);
        }}
        class="flex flex-col items-center justify-center min-w-[56px] min-h-[44px] rounded-sm text-[11px] font-semibold {active ? 'text-primary' : 'text-on-surface-variant'}"
      >
        <span
          class="material-symbols-outlined text-[20px]"
          style={active ? "font-variation-settings: 'FILL' 1;" : ''}
        >{tab.icon}</span>
        <span>{tab.label}</span>
      </a>
    {/each}
  </nav>
</div>
