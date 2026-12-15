<script lang="ts">
  import Avatar from '../ui/Avatar.svelte';
  import PillNav, { type PillNavItem } from '../ui/PillNav.svelte';
  import { auth } from '../../stores/auth.svelte';
  import { router } from '../../stores/router.svelte';
  import { sidebarStore } from '../../stores/sidebar.svelte';

  interface Props {
    title?: string;
    onOpenMobileMenu?: () => void;
  }

  let { title = 'SkillSphere', onOpenMobileMenu }: Props = $props();
  let searchQuery = $state('');
  let menuOpen = $state(false);

  const quickNavItems: PillNavItem[] = [
    { label: 'Overview', href: '/dashboard' },
    { label: 'Skills', href: '/skills' },
    { label: 'Mentors', href: '/partners' },
    { label: 'Academy', href: '/academy' },
    { label: 'Communities', href: '/communities' }
  ];

  const activeNavHref = $derived.by(() => {
    const p = router.path;
    if (p.startsWith('/partners')) return '/partners';
    if (p.startsWith('/academy') || p.startsWith('/my-learning') || p.startsWith('/creator') || p.startsWith('/checkout')) {
      return '/academy';
    }
    if (p.startsWith('/communities')) return '/communities';
    if (p.startsWith('/skills') || p.startsWith('/requests') || p.startsWith('/sessions')) return '/skills';
    if (p === '/dashboard') return '/dashboard';
    return '';
  });

  function handleSearchSubmit(e: SubmitEvent) {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    router.navigate(`/partners?q=${encodeURIComponent(q)}`);
  }
</script>

<header class="sticky top-0 z-20 bg-surface border-b border-outline px-gutter-lg md:px-gutter-xl py-gutter-md">
  <div class="flex items-center justify-between gap-gutter-lg xl:gap-gutter-xl">
    <div class="flex items-center gap-gutter-md min-w-0">
      <button
        type="button"
        aria-label="Open navigation"
        aria-expanded={sidebarStore.mobileDrawerOpen}
        aria-controls="app-sidebar"
        onclick={() => (onOpenMobileMenu ? onOpenMobileMenu() : sidebarStore.openMobileDrawer())}
        class="md:hidden min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-md border border-outline text-on-surface shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <span class="material-symbols-outlined text-title-md">menu</span>
      </button>

      <span class="hidden sm:inline xl:hidden font-headline text-title-md text-on-surface truncate shrink-0">
        {title}
      </span>

      <form onsubmit={handleSearchSubmit} class="relative hidden md:block w-48 2xl:w-64">
        <span class="material-symbols-outlined text-title-md text-on-surface-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
          search
        </span>
        <input
          type="search"
          bind:value={searchQuery}
          placeholder="Search skills, mentors..."
          aria-label="Search skills, mentors and courses"
          class="w-full min-h-[42px] pl-10 pr-gutter-md rounded-full bg-surface-subtle border border-outline text-body-md text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:ring-2 focus:ring-primary-container focus:outline-none"
        />
      </form>
    </div>

    <!-- User PillNav Quick Navigation -->
    <div class="hidden xl:flex items-center justify-center shrink-0 px-gutter-sm">
      <PillNav
        items={quickNavItems}
        activeHref={activeNavHref}
        onItemClick={(item, _idx, e) => {
          e.preventDefault();
          if (item.href) router.navigate(item.href);
        }}
        theme="light"
        layout="joined"
        size="md"
        surface="glass"
        itemStyle="pill"
        hoverEffect="fill"
        indicator="dot"
        highlightColor="#2563EB"
        collapse="never"
        intro={false}
        ariaLabel="Workspace quick navigation"
      />
    </div>

    <div class="flex items-center gap-gutter-sm sm:gap-gutter-md shrink-0">
      <button
        type="button"
        aria-label="Notifications"
        onclick={() => router.navigate('/notifications')}
        class="relative min-h-[40px] min-w-[40px] rounded-full border border-outline bg-surface hover:bg-surface-subtle inline-flex items-center justify-center text-on-surface-variant transition-colors"
      >
        <span class="material-symbols-outlined text-title-md">notifications</span>
        {#if auth.unreadNotifications > 0}
          <span class="absolute top-2 right-2 w-2 h-2 rounded-full bg-primary ring-2 ring-surface" aria-hidden="true"></span>
        {/if}
      </button>

      <button
        type="button"
        aria-label="Messages"
        onclick={() => router.navigate('/messages')}
        class="relative min-h-[40px] min-w-[40px] rounded-full border border-outline bg-surface hover:bg-surface-subtle inline-flex items-center justify-center text-on-surface-variant transition-colors"
      >
        <span class="material-symbols-outlined text-title-md">mail</span>
        {#if auth.unreadMessages > 0}
          <span class="absolute top-2 right-2 w-2 h-2 rounded-full bg-success ring-2 ring-surface" aria-hidden="true"></span>
        {/if}
      </button>

      <div class="relative">
        <button
          type="button"
          aria-expanded={menuOpen}
          aria-haspopup="true"
          onclick={() => (menuOpen = !menuOpen)}
          class="flex items-center gap-gutter-sm pl-gutter-xs pr-gutter-sm py-gutter-xs rounded-full border border-outline bg-surface hover:bg-surface-subtle transition-colors"
        >
          <Avatar name={auth.profile?.fullName ?? 'Member'} src={auth.profile?.avatarUrl} size="xs" online />
          <span class="hidden sm:inline font-label text-label-md text-on-surface max-w-[120px] truncate">
            {auth.profile?.fullName ?? 'Account'}
          </span>
          <span class="material-symbols-outlined text-body-md text-on-surface-variant">expand_more</span>
        </button>

        {#if menuOpen}
          <div
            class="absolute right-0 mt-2 w-48 bg-surface border border-outline rounded-lg shadow-md p-gutter-xs flex flex-col gap-gutter-xs z-30"
          >
            <button
              type="button"
              onclick={() => {
                menuOpen = false;
                router.navigate('/profile');
              }}
              class="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-sm hover:bg-surface-subtle font-label text-label-md text-on-surface text-left"
            >
              <span class="material-symbols-outlined text-body-lg text-on-surface-variant">person</span>
              My Profile
            </button>
            <button
              type="button"
              onclick={() => {
                menuOpen = false;
                router.navigate('/skills');
              }}
              class="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-sm hover:bg-surface-subtle font-label text-label-md text-on-surface text-left"
            >
              <span class="material-symbols-outlined text-body-lg text-on-surface-variant">swap_horiz</span>
              My Skills
            </button>
            <button
              type="button"
              onclick={() => {
                menuOpen = false;
                router.navigate('/settings');
              }}
              class="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-sm hover:bg-surface-subtle font-label text-label-md text-on-surface text-left"
            >
              <span class="material-symbols-outlined text-body-lg text-on-surface-variant">settings</span>
              Settings
            </button>
            <div class="my-0.5 border-t border-outline"></div>
            <button
              type="button"
              onclick={async () => {
                menuOpen = false;
                await auth.signOut();
                router.navigate('/login');
              }}
              class="flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-sm hover:bg-error-container font-label text-label-md text-on-error-container text-left"
            >
              <span class="material-symbols-outlined text-body-lg">logout</span>
              Logout
            </button>
          </div>
        {/if}
      </div>
    </div>
  </div>
</header>
