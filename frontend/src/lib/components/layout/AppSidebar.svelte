<script lang="ts">
  import { onMount } from 'svelte';
  import LogoMark from '../ui/LogoMark.svelte';
  import { router } from '../../stores/router.svelte';
  import { auth } from '../../stores/auth.svelte';
  import { sidebarStore } from '../../stores/sidebar.svelte';

  interface TooltipState {
    label: string;
    top: number;
    badge?: number;
  }

  let asideEl = $state<HTMLElement | null>(null);
  let tooltip = $state<TooltipState | null>(null);
  let hasFocusWithin = false;
  let isPointerInside = false;

  const isCollapsed = $derived(
    sidebarStore.viewport !== 'mobile' && !sidebarStore.expanded
  );

  const isFloatingOverlay = $derived(
    sidebarStore.isAutoHideActive && sidebarStore.isVisible
  );

  const navItems = $derived([
    { path: '/dashboard', label: 'Overview', icon: 'dashboard' },
    { path: '/profile', label: 'My Profile', icon: 'person' },
    { path: '/skills', label: 'Skill Exchange', icon: 'swap_horiz' },
    { path: '/partners', label: 'Find Mentors', icon: 'person_search' },
    { path: '/requests', label: 'Requests', icon: 'mark_email_unread' },
    { path: '/sessions', label: 'My Sessions', icon: 'event' },
    { path: '/academy', label: 'Academy', icon: 'school' },
    { path: '/my-learning', label: 'My Learning', icon: 'menu_book' },
    { path: '/creator/courses', label: 'Create Course', icon: 'edit_square' },
    { path: '/communities', label: 'Communities', icon: 'groups' },
    { path: '/messages', label: 'Messages', icon: 'chat_bubble', badge: auth.unreadMessages },
    { path: '/notifications', label: 'Notifications', icon: 'notifications', badge: auth.unreadNotifications },
    { path: '/settings', label: 'Settings', icon: 'settings' }
  ]);

  onMount(() => {
    const cleanupStore = sidebarStore.init();

    const handleKeydown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (sidebarStore.mobileDrawerOpen) {
        sidebarStore.closeMobileDrawer();
      } else if (sidebarStore.isAutoHideActive && sidebarStore.isVisible) {
        sidebarStore.cancelHide();
        sidebarStore.isRevealed = false;
      }
    };

    window.addEventListener('keydown', handleKeydown);
    return () => {
      cleanupStore();
      window.removeEventListener('keydown', handleKeydown);
      if (hasFocusWithin) {
        sidebarStore.endInteraction();
        hasFocusWithin = false;
      }
    };
  });

  function isActive(itemPath: string): boolean {
    if (itemPath === '/dashboard') return router.path === '/dashboard';
    return router.path === itemPath || router.path.startsWith(itemPath + '/');
  }

  function go(path: string) {
    tooltip = null;
    router.navigate(path);
    if (sidebarStore.viewport === 'mobile') {
      sidebarStore.closeMobileDrawer();
    }
  }

  function showTooltip(el: HTMLElement, label: string, badge?: number) {
    if (!isCollapsed) return;
    const rect = el.getBoundingClientRect();
    tooltip = {
      label,
      top: rect.top + rect.height / 2,
      badge
    };
  }

  function hideTooltip() {
    tooltip = null;
  }

  function handlePointerEnter(e: PointerEvent) {
    if (e.pointerType === 'touch') return;
    isPointerInside = true;
    sidebarStore.reveal();
  }

  function handlePointerLeave(e: PointerEvent) {
    if (e.pointerType === 'touch') return;
    isPointerInside = false;
    tooltip = null;
    sidebarStore.scheduleHide();
  }

  function handleFocusIn() {
    if (!hasFocusWithin) {
      hasFocusWithin = true;
      sidebarStore.beginInteraction();
    }
    if (sidebarStore.isAutoHideActive) {
      sidebarStore.reveal();
    }
  }

  function handleFocusOut(e: FocusEvent) {
    const nextTarget = e.relatedTarget as Node | null;
    if (nextTarget && asideEl?.contains(nextTarget)) {
      return;
    }
    if (hasFocusWithin) {
      hasFocusWithin = false;
      sidebarStore.endInteraction();
    }
    tooltip = null;
    if (!isPointerInside) {
      sidebarStore.scheduleHide();
    }
  }

  function handleNavKeydown(e: KeyboardEvent) {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const target = e.target as HTMLElement | null;
    const navEl = target?.closest('nav');
    if (!navEl) return;

    const links = Array.from(navEl.querySelectorAll<HTMLAnchorElement>('a[href]'));
    const idx = links.indexOf(target as HTMLAnchorElement);
    if (idx === -1) return;

    e.preventDefault();
    const nextIdx = e.key === 'ArrowDown'
      ? (idx + 1) % links.length
      : (idx - 1 + links.length) % links.length;
    links[nextIdx]?.focus();
  }
</script>

<!-- Mobile Drawer Backdrop -->
{#if sidebarStore.mobileDrawerOpen}
  <div
    class="fixed inset-0 z-30 bg-ink-950/40 backdrop-blur-[1px] md:hidden transition-opacity duration-200"
    role="presentation"
    aria-hidden="true"
    onclick={() => sidebarStore.closeMobileDrawer()}
  ></div>
{/if}

<!-- Desktop Left-Edge Auto-Hide Trigger Zone -->
{#if sidebarStore.isAutoHideActive && !sidebarStore.isVisible}
  <div
    class="fixed inset-y-0 left-0 z-30 w-3.5 hidden lg:flex items-center group cursor-pointer"
    aria-hidden="true"
    onmouseenter={() => sidebarStore.reveal()}
    onmousemove={() => sidebarStore.reveal()}
  >
    <div
      class="w-1 h-16 rounded-r-full bg-primary/35 group-hover:bg-primary group-hover:w-1.5 transition-all duration-200 shadow-sm"
    ></div>
  </div>
{/if}

<aside
  bind:this={asideEl}
  id="app-sidebar"
  aria-label="Application sidebar"
  data-expanded={sidebarStore.expanded}
  data-pinned={sidebarStore.pinned}
  data-autohide={sidebarStore.autoHideEnabled}
  onpointerenter={handlePointerEnter}
  onpointerleave={handlePointerLeave}
  onfocusin={handleFocusIn}
  onfocusout={handleFocusOut}
  class="fixed inset-y-0 left-0 z-40 bg-surface border-r border-outline flex flex-col justify-between transition-all duration-200 ease-out w-64 {isCollapsed ? 'md:w-[76px]' : 'md:w-64'} {sidebarStore.mobileDrawerOpen ? 'translate-x-0 shadow-lg' : '-translate-x-full'} md:translate-x-0 {sidebarStore.isAutoHideActive ? (sidebarStore.isVisible ? 'lg:translate-x-0 lg:shadow-lg' : 'lg:-translate-x-full lg:shadow-none') : 'lg:translate-x-0 lg:shadow-none'}"
>
  <div class="flex flex-col gap-gutter-lg p-gutter-lg overflow-y-auto overflow-x-hidden flex-1">
    <!-- Sidebar Header: Brand + Manual Controls -->
    <div class="flex items-center {isCollapsed ? 'justify-center' : 'justify-between'} gap-gutter-xs px-gutter-xs pt-gutter-xs">
      <a
        href="/dashboard"
        onclick={(e) => {
          e.preventDefault();
          go('/dashboard');
        }}
        onmouseenter={(e) => showTooltip(e.currentTarget, 'SkillSphere')}
        onmouseleave={hideTooltip}
        aria-label="SkillSphere Dashboard"
        class="inline-flex items-center gap-gutter-sm min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
      >
        <LogoMark size={32} className="text-primary shrink-0" maskId="ss-mask-sidebar" />
        {#if !isCollapsed}
          <span class="font-headline text-title-md text-on-surface truncate">SkillSphere</span>
        {/if}
      </a>

      {#if !isCollapsed}
        <div class="flex items-center gap-1 shrink-0">
          <!-- Desktop Pin / Auto-Hide Toggle -->
          <button
            type="button"
            aria-label={sidebarStore.pinned ? 'Enable auto-hide (unpin sidebar)' : 'Pin sidebar (disable auto-hide)'}
            aria-pressed={sidebarStore.pinned}
            title={sidebarStore.pinned ? 'Pinned — click to enable Auto-Hide' : 'Auto-Hide active — click to pin sidebar'}
            onclick={() => sidebarStore.togglePin()}
            class="hidden lg:inline-flex w-8 h-8 rounded-sm items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary {sidebarStore.pinned ? 'text-primary bg-primary-container/70 hover:bg-primary-container' : 'text-on-surface-muted hover:bg-surface-subtle hover:text-on-surface'}"
          >
            <span
              class="material-symbols-outlined text-[18px]"
              aria-hidden="true"
              style={sidebarStore.pinned ? "font-variation-settings: 'FILL' 1;" : ''}
            >
              push_pin
            </span>
          </button>

          <!-- Tablet & Desktop Collapse Toggle -->
          <button
            type="button"
            aria-label="Collapse sidebar"
            aria-expanded={sidebarStore.expanded}
            title="Collapse sidebar"
            onclick={() => sidebarStore.toggleCollapse()}
            class="hidden md:inline-flex w-8 h-8 rounded-sm items-center justify-center text-on-surface-muted hover:bg-surface-subtle hover:text-on-surface transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">chevron_left</span>
          </button>

          <!-- Mobile Close Button -->
          <button
            type="button"
            aria-label="Close navigation"
            onclick={() => sidebarStore.closeMobileDrawer()}
            class="md:hidden p-gutter-xs rounded-sm text-on-surface-variant hover:bg-surface-subtle hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <span class="material-symbols-outlined text-title-md" aria-hidden="true">close</span>
          </button>
        </div>
      {/if}
    </div>

    {#if isCollapsed}
      <!-- Compact Expand + Pin Controls when Collapsed -->
      <div class="hidden md:flex flex-col items-center gap-1.5 pb-gutter-xs border-b border-outline">
        <button
          type="button"
          aria-label="Expand sidebar"
          aria-expanded={sidebarStore.expanded}
          onclick={() => sidebarStore.toggleCollapse()}
          onmouseenter={(e) => showTooltip(e.currentTarget, 'Expand sidebar')}
          onmouseleave={hideTooltip}
          onfocus={(e) => showTooltip(e.currentTarget, 'Expand sidebar')}
          onblur={hideTooltip}
          class="w-10 h-9 rounded-md inline-flex items-center justify-center text-on-surface-muted hover:bg-surface-subtle hover:text-on-surface transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">chevron_right</span>
        </button>

        <button
          type="button"
          aria-label={sidebarStore.pinned ? 'Enable auto-hide (unpin sidebar)' : 'Pin sidebar (disable auto-hide)'}
          aria-pressed={sidebarStore.pinned}
          onclick={() => sidebarStore.togglePin()}
          onmouseenter={(e) =>
            showTooltip(
              e.currentTarget,
              sidebarStore.pinned ? 'Pinned (click for Auto-Hide)' : 'Auto-Hide (click to Pin)'
            )}
          onmouseleave={hideTooltip}
          onfocus={(e) =>
            showTooltip(
              e.currentTarget,
              sidebarStore.pinned ? 'Pinned (click for Auto-Hide)' : 'Auto-Hide (click to Pin)'
            )}
          onblur={hideTooltip}
          class="hidden lg:inline-flex w-10 h-9 rounded-md items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary {sidebarStore.pinned ? 'text-primary bg-primary-container/70 hover:bg-primary-container' : 'text-on-surface-muted hover:bg-surface-subtle hover:text-on-surface'}"
        >
          <span
            class="material-symbols-outlined text-[17px]"
            aria-hidden="true"
            style={sidebarStore.pinned ? "font-variation-settings: 'FILL' 1;" : ''}
          >
            push_pin
          </span>
        </button>
      </div>
    {/if}

    <!-- Main Navigation -->
    <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
    <nav
      aria-label="Main navigation"
      onkeydown={handleNavKeydown}
      class="flex flex-col gap-gutter-xs"
    >
      {#each navItems as item}
        {@const active = isActive(item.path)}
        <a
          href={item.path}
          aria-label={isCollapsed ? item.label : undefined}
          aria-current={active ? 'page' : undefined}
          onclick={(e) => {
            e.preventDefault();
            go(item.path);
          }}
          onmouseenter={(e) => showTooltip(e.currentTarget, item.label, item.badge)}
          onmouseleave={hideTooltip}
          onfocus={(e) => showTooltip(e.currentTarget, item.label, item.badge)}
          onblur={hideTooltip}
          class="group relative flex items-center {isCollapsed ? 'justify-center px-0' : 'justify-between px-gutter-md'} min-h-[40px] rounded-md font-label text-label-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary {active ? 'bg-primary-container text-on-primary-container font-semibold' : 'text-on-surface-variant hover:bg-surface-subtle hover:text-on-surface'}"
        >
          {#if active && !isCollapsed}
            <span
              class="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-primary"
              aria-hidden="true"
            ></span>
          {/if}
          <span class="flex items-center {isCollapsed ? 'justify-center' : 'gap-gutter-md min-w-0'}">
            <span class="relative inline-flex items-center justify-center shrink-0">
              <span
                class="material-symbols-outlined text-title-md shrink-0 {active ? 'text-primary' : ''}"
                aria-hidden="true"
                style={active ? "font-variation-settings: 'FILL' 1;" : ''}
              >
                {item.icon}
              </span>
              {#if isCollapsed && item.badge && item.badge > 0}
                <span
                  class="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-primary ring-2 ring-surface"
                  aria-hidden="true"
                ></span>
              {/if}
            </span>
            {#if !isCollapsed}
              <span class="truncate">{item.label}</span>
            {/if}
          </span>
          {#if !isCollapsed && item.badge && item.badge > 0}
            <span class="px-gutter-sm py-gutter-xs rounded-full bg-primary-container text-on-primary-container font-label text-label-sm tabular-nums">
              {item.badge}
            </span>
          {/if}
        </a>
      {/each}

      {#if auth.profile?.capabilities.isAdmin}
        <div class="my-gutter-sm border-t border-outline"></div>
        <a
          href="/admin"
          aria-label={isCollapsed ? 'Admin Console' : undefined}
          onclick={(e) => {
            e.preventDefault();
            go('/admin');
          }}
          onmouseenter={(e) => showTooltip(e.currentTarget, 'Admin Console')}
          onmouseleave={hideTooltip}
          onfocus={(e) => showTooltip(e.currentTarget, 'Admin Console')}
          onblur={hideTooltip}
          class="flex items-center {isCollapsed ? 'justify-center px-0' : 'gap-gutter-md px-gutter-md'} min-h-[40px] rounded-md font-label text-label-md text-on-primary-container bg-primary-container/70 hover:bg-primary-container transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span class="material-symbols-outlined text-title-md text-primary shrink-0" aria-hidden="true">admin_panel_settings</span>
          {#if !isCollapsed}
            <span class="truncate">Admin Console</span>
          {/if}
        </a>
      {/if}
    </nav>
  </div>

  <!-- Sidebar Footer -->
  <div class="p-gutter-lg pt-gutter-md border-t border-outline flex flex-col gap-gutter-xs">
    {#if !isCollapsed && isFloatingOverlay}
      <div class="px-gutter-sm pb-gutter-xs flex items-center justify-between text-label-sm text-on-surface-muted">
        <span class="inline-flex items-center gap-1.5">
          <span class="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" aria-hidden="true"></span>
          Auto-Hide active
        </span>
        <button
          type="button"
          onclick={() => sidebarStore.setPinned(true)}
          class="text-primary hover:underline font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
        >
          Pin
        </button>
      </div>
    {/if}

    <button
      type="button"
      aria-label={isCollapsed ? 'Logout' : undefined}
      onclick={async () => {
        tooltip = null;
        await auth.signOut();
        router.navigate('/login');
      }}
      onmouseenter={(e) => showTooltip(e.currentTarget, 'Logout')}
      onmouseleave={hideTooltip}
      onfocus={(e) => showTooltip(e.currentTarget, 'Logout')}
      onblur={hideTooltip}
      class="w-full flex items-center {isCollapsed ? 'justify-center px-0' : 'gap-gutter-md px-gutter-md'} min-h-[40px] rounded-md text-on-surface-variant hover:bg-error-container hover:text-on-error-container font-label text-label-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <span class="material-symbols-outlined text-title-md shrink-0" aria-hidden="true">logout</span>
      {#if !isCollapsed}
        <span>Logout</span>
      {/if}
    </button>
  </div>

  <!-- Floating Tooltip for Collapsed State -->
  {#if isCollapsed && tooltip}
    <div
      role="tooltip"
      style="top: {tooltip.top}px;"
      class="fixed left-[84px] -translate-y-1/2 z-50 bg-ink-950 text-white text-label-sm font-medium px-2.5 py-1.5 rounded-md shadow-md whitespace-nowrap pointer-events-none hidden md:flex items-center gap-1.5"
    >
      <span>{tooltip.label}</span>
      {#if tooltip.badge && tooltip.badge > 0}
        <span class="px-1.5 py-0.5 rounded-full bg-primary text-on-primary text-[11px] leading-none tabular-nums">
          {tooltip.badge}
        </span>
      {/if}
    </div>
  {/if}
</aside>
