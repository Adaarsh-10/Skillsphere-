<script lang="ts">
  import LogoMark from '../ui/LogoMark.svelte';
  import AnimatedActionButton from '../ui/AnimatedActionButton.svelte';
  import PillNav, { type PillNavItem } from '../ui/PillNav.svelte';
  import { router } from '../../stores/router.svelte';
  import { auth } from '../../stores/auth.svelte';

  let activeHref = $state('#home');

  const navItems: PillNavItem[] = [
    { label: 'Home', href: '#home' },
    { label: 'Skill Exchange', href: '#how-it-works' },
    { label: 'Academy', href: '#features' },
    { label: 'Communities', href: '#popular-skills' },
    { label: 'About', href: '#testimonials' }
  ];

  function handleItemClick(item: PillNavItem) {
    if (item.href) {
      activeHref = item.href;
    }
  }
</script>

<header class="sticky top-0 z-40 bg-surface-canvas/90 backdrop-blur-md border-b border-outline">
  <div class="max-w-7xl mx-auto px-gutter-lg md:px-gutter-xl h-[88px] flex items-center justify-between gap-6 lg:gap-10">
    <!-- Brand Text + PillNav -->
    <div class="public-pill-nav flex-1 min-w-0 flex items-center">
      <PillNav
        items={navItems}
        {activeHref}
        logoAlt="SkillSphere"
        logoHref="/"
        onLogoClick={(e) => {
          e.preventDefault();
          router.navigate('/');
        }}
        onItemClick={handleItemClick}
        theme="light"
        layout="split"
        size="md"
        surface="glass"
        itemStyle="pill"
        hoverEffect="fill"
        indicator="dot"
        highlightColor="#2563EB"
        ariaLabel="Primary navigation"
      >
        {#snippet logo()}
          <LogoMark size={22} className="text-current" maskId="ss-mask-pillnav" />
        {/snippet}
      </PillNav>
    </div>

    <!-- Desktop Actions -->
    <div class="hidden sm:flex items-center gap-3.5 shrink-0">
      {#if auth.session}
        <button
          type="button"
          onclick={() => router.navigate('/dashboard')}
          class="inline-flex items-center justify-center min-h-[44px] px-gutter-xl py-gutter-sm rounded-full bg-primary text-on-primary border border-outline-strong font-label text-label-lg hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 active:scale-[0.98] transition-colors duration-state-change ease-state-change"
        >
          Go to Dashboard
        </button>
      {:else}
        <AnimatedActionButton
          label="Login"
          variant="neutral"
          icon="login"
          onclick={() => router.navigate('/login')}
        />
        <AnimatedActionButton
          label="Get Started"
          variant="primary"
          icon="spark"
          onclick={() => router.navigate('/signup')}
        />
      {/if}
    </div>
  </div>
</header>

<style>
  .public-pill-nav :global(.pill-nav) {
    --pn-gap: 20px;
    --pn-item-gap: 8px;
    --pn-px: 18px;
  }

  .public-pill-nav :global(.pill-nav__bar) {
    padding: 5px 8px;
  }
</style>
