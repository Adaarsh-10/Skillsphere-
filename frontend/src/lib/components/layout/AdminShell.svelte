<script lang="ts">
  import type { Snippet } from 'svelte';
  import LogoMark from '../ui/LogoMark.svelte';
  import { router } from '../../stores/router.svelte';
  import { auth } from '../../stores/auth.svelte';

  interface Props {
    title?: string;
    children: Snippet;
  }

  let { title = 'Admin Overview', children }: Props = $props();

  const adminNav = [
    { path: '/admin', label: 'Admin Dashboard', icon: 'monitoring' },
    { path: '/admin/moderation', label: 'Users & Moderation', icon: 'shield_person' },
    { path: '/admin/transactions', label: 'Transactions', icon: 'receipt_long' }
  ];
</script>

<div class="min-h-screen flex bg-surface-canvas">
  <aside class="w-64 bg-ink-950 text-white border-r border-white/10 hidden lg:flex flex-col justify-between p-gutter-lg shrink-0">
    <div class="flex flex-col gap-gutter-xl">
      <div class="flex items-center gap-gutter-sm px-gutter-sm pt-gutter-xs">
        <LogoMark size={32} className="text-primary" maskId="ss-mask-admin" />
        <div>
          <span class="font-headline text-title-md text-white block leading-tight">SkillSphere</span>
          <span class="text-[11px] font-semibold text-bento-sky uppercase tracking-wider">Admin Console</span>
        </div>
      </div>

      <nav aria-label="Admin navigation" class="flex flex-col gap-gutter-xs">
        {#each adminNav as item}
          {@const active = router.path === item.path}
          <a
            href={item.path}
            onclick={(e) => {
              e.preventDefault();
              router.navigate(item.path);
            }}
            class="flex items-center gap-gutter-md min-h-[40px] px-gutter-md rounded-md font-label text-label-md transition-colors {active ? 'bg-primary text-on-primary' : 'text-white/75 hover:bg-white/10 hover:text-white'}"
          >
            <span class="material-symbols-outlined text-title-md">{item.icon}</span>
            <span>{item.label}</span>
          </a>
        {/each}
      </nav>
    </div>

    <div class="pt-gutter-md border-t border-white/10 flex flex-col gap-gutter-xs">
      <button
        type="button"
        onclick={() => router.navigate('/dashboard')}
        class="flex items-center gap-gutter-md min-h-[40px] px-gutter-md rounded-md font-label text-label-md text-white/80 hover:bg-white/10 text-left"
      >
        <span class="material-symbols-outlined text-title-md">arrow_back</span>
        Back to App
      </button>
      <button
        type="button"
        onclick={async () => {
          await auth.signOut();
          router.navigate('/login');
        }}
        class="flex items-center gap-gutter-md min-h-[40px] px-gutter-md rounded-md font-label text-label-md text-rose-300 hover:bg-rose-500/15 text-left"
      >
        <span class="material-symbols-outlined text-title-md">logout</span>
        Logout
      </button>
    </div>
  </aside>

  <div class="flex-1 min-w-0 flex flex-col">
    <header class="sticky top-0 z-20 bg-surface border-b border-outline px-gutter-lg md:px-gutter-xl py-gutter-md flex items-center justify-between gap-gutter-md">
      <div class="flex items-center gap-gutter-md">
        <span class="font-headline text-headline-sm text-on-surface">{title}</span>
      </div>
      <div class="flex items-center gap-gutter-sm lg:hidden">
        {#each adminNav as item}
          <button
            type="button"
            onclick={() => router.navigate(item.path)}
            class="px-gutter-md py-1.5 rounded-full font-label text-label-sm {router.path === item.path ? 'bg-primary text-on-primary' : 'bg-surface-subtle text-on-surface-variant border border-outline'}"
          >
            {item.label.split(' ')[0]}
          </button>
        {/each}
      </div>
      <button
        type="button"
        onclick={() => router.navigate('/dashboard')}
        class="hidden lg:inline-flex items-center gap-gutter-xs font-label text-label-md text-primary hover:underline"
      >
        <span class="material-symbols-outlined text-body-lg">open_in_new</span>
        Member Workspace
      </button>
    </header>

    <main class="flex-1 w-full max-w-7xl mx-auto p-gutter-lg md:p-gutter-xl">
      {@render children()}
    </main>
  </div>
</div>
