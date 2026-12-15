<script lang="ts">
  import { onMount } from 'svelte';
  import PublicNavbar from '../../lib/components/layout/PublicNavbar.svelte';
  import LogoMark from '../../lib/components/ui/LogoMark.svelte';
  import SkillsMarquee from '../../lib/components/features/SkillsMarquee.svelte';
  import { router } from '../../lib/stores/router.svelte';
  import { apiRequest } from '../../lib/services/apiClient';
  import type { DynamicPlatformSkill } from '../../lib/data/skillsMarqueeData';

  let popularSkills = $state<Array<{ name: string; category: string; icon: string; description: string }>>([
    { name: 'React Development', category: 'Programming', icon: 'code', description: 'Hooks, components & state architecture' },
    { name: 'UI/UX Design', category: 'Design', icon: 'design_services', description: 'Figma systems, flows & usability testing' },
    { name: 'Python Programming', category: 'Programming', icon: 'terminal', description: 'Automation, APIs & data workflows' },
    { name: 'Graphic Design', category: 'Design', icon: 'palette', description: 'Brand identity, typography & layout' },
    { name: 'Digital Marketing', category: 'Marketing', icon: 'campaign', description: 'SEO, content strategy & analytics' }
  ]);

  let marqueeSkills = $state<DynamicPlatformSkill[]>([]);

  let stats = $state({ activeLearners: 48500, publishedCourses: 1840, learningCommunities: 320 });

  onMount(async () => {
    try {
      const overview = await apiRequest<{
        stats: { activeLearners: number; publishedCourses: number; learningCommunities: number };
        popularSkills: Array<{ id?: string; slug?: string; name: string; category: string; icon: string; description: string }>;
      }>('/public/overview', { skipAuth: true });
      if (overview.popularSkills.length > 0) {
        marqueeSkills = overview.popularSkills;
        popularSkills = overview.popularSkills.slice(0, 5);
      }
      if (overview.stats.activeLearners > 0) {
        stats = {
          activeLearners: Math.max(48500, overview.stats.activeLearners),
          publishedCourses: Math.max(1840, overview.stats.publishedCourses),
          learningCommunities: Math.max(320, overview.stats.learningCommunities)
        };
      }
    } catch {
      // Keep default showcase metrics if API is offline
    }
  });
</script>

<div class="min-h-screen flex flex-col bg-surface-canvas text-on-surface">
  <PublicNavbar />

  <main class="flex-1">
    <!-- Hero Section -->
    <section id="home" class="bg-surface-canvas border-b border-outline">
      <div class="max-w-7xl mx-auto px-gutter-lg md:px-section-md pt-section-sm pb-section-md lg:pt-section-md lg:pb-section-lg">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl lg:gap-section-sm items-stretch">
          <!-- Left Column: Reciprocal Match Card + Community Avatar Stat -->
          <div class="lg:col-span-3 flex flex-col justify-between gap-section-md">
            <div class="rounded-xl border border-outline bg-bento-lavender p-gutter-lg flex flex-col justify-between gap-gutter-lg">
              <div class="flex items-center justify-between gap-gutter-sm">
                <span class="px-gutter-md py-gutter-xs rounded-full bg-surface text-on-surface font-label text-label-sm">
                  94% Match
                </span>
                <span class="w-9 h-9 rounded-md bg-primary text-on-primary inline-flex items-center justify-center">
                  <span class="material-symbols-outlined text-[18px]">sync_alt</span>
                </span>
              </div>
              <div class="flex flex-col gap-gutter-sm">
                <div class="flex items-center gap-gutter-sm">
                  <div class="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center font-label text-label-md">
                    ST
                  </div>
                  <div>
                    <p class="font-label text-label-lg text-on-surface">Sam Taylor</p>
                    <p class="font-body text-label-sm text-on-surface-variant">Product Engineer</p>
                  </div>
                </div>
                <div class="rounded-lg bg-surface border border-outline p-gutter-md flex flex-col gap-gutter-xs">
                  <span class="font-label text-label-sm text-success">Offers: React &amp; TypeScript</span>
                  <span class="font-label text-label-sm text-on-surface-variant">Wants: UI/UX Critique</span>
                </div>
              </div>
            </div>

            <div class="flex flex-col gap-gutter-md">
              <div class="flex -space-x-3">
                {#each ['ML', 'LC', 'PN', 'AM'] as init, idx}
                  <div
                    class="w-11 h-11 rounded-full border-2 border-surface flex items-center justify-center font-label text-label-sm {idx % 2 === 0 ? 'bg-primary text-on-primary' : 'bg-lime text-on-lime'}"
                  >
                    {init}
                  </div>
                {/each}
              </div>
              <div class="flex flex-col gap-gutter-xs">
                <span class="font-display text-headline-md text-on-surface tabular-nums">
                  {(stats.activeLearners / 1000).toFixed(1)}K+
                </span>
                <p class="font-body text-label-md text-on-surface-muted">
                  Learners, mentors &amp; creators on one account
                </p>
              </div>
            </div>
          </div>

          <!-- Center Column: Headline, Supporting Copy & Pill CTAs -->
          <div class="lg:col-span-5 flex flex-col justify-center items-start gap-gutter-xl lg:px-gutter-md">
            <h1 class="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
              Your Skills Have Value. Share Them.
            </h1>

            <p class="font-body text-body-lg text-on-surface-variant text-pretty max-w-[440px]">
              Exchange knowledge one-on-one with peers who complement your goals, learn directly from experienced mentors, and access structured courses inside SkillSphere Academy.
            </p>

            <div class="flex flex-wrap items-center gap-gutter-md pt-gutter-sm">
              <button
                type="button"
                onclick={() => router.navigate('/signup')}
                class="cta-compound inline-flex items-center justify-between gap-gutter-lg min-h-[56px] pl-gutter-xl pr-gutter-xs py-gutter-xs rounded-full bg-primary text-on-primary font-label text-label-lg hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 active:scale-[0.98] transition-colors duration-state-change ease-state-change"
              >
                <span>Start Learning for Free</span>
                <span class="w-11 h-11 rounded-full bg-surface text-on-surface flex items-center justify-center shrink-0" aria-hidden="true">
                  <span class="material-symbols-outlined text-[18px] cta-arrow-icon transition-transform duration-state-change ease-state-change">arrow_outward</span>
                </span>
              </button>

              <button
                type="button"
                onclick={() => document.getElementById('popular-skills')?.scrollIntoView({ behavior: 'smooth' })}
                class="inline-flex items-center justify-center min-h-[56px] px-gutter-xl py-gutter-sm rounded-full bg-transparent text-on-surface border border-outline-strong font-label text-label-lg hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 active:scale-[0.98] transition-colors duration-state-change ease-state-change"
              >
                Explore Skills
              </button>
            </div>
          </div>

          <!-- Right Column: Tagline Callout + Academy Spotlight Card -->
          <div class="lg:col-span-4 flex flex-col justify-between gap-section-lg">
            <div class="flex flex-col items-start gap-gutter-md pt-gutter-sm lg:pl-gutter-lg">
              <span class="material-symbols-outlined text-[28px] text-on-surface" aria-hidden="true">school</span>
              <p class="font-body text-label-md text-on-surface-variant text-pretty max-w-[190px]">
                Learn. Teach. Exchange. Grow. A smarter path to skills.
              </p>
            </div>

            <div class="rounded-xl border border-outline bg-bento-sky p-gutter-xl flex flex-col justify-between gap-gutter-lg">
              <div class="flex items-center justify-between">
                <span class="px-gutter-md py-gutter-xs rounded-full bg-surface text-on-surface font-label text-label-sm">
                  SkillSphere Academy
                </span>
                <span class="w-9 h-9 rounded-md bg-lime text-on-lime inline-flex items-center justify-center">
                  <span class="material-symbols-outlined text-[18px]">play_arrow</span>
                </span>
              </div>
              <div class="flex flex-col gap-gutter-xs">
                <h2 class="font-headline text-headline-sm text-on-surface">UI/UX Design Fundamentals</h2>
                <p class="font-body text-body-md text-on-surface-variant">
                  12 video lessons, study notes, quizzes &amp; peer workshops.
                </p>
              </div>
              <div class="flex items-center justify-between pt-gutter-sm border-t border-outline/70 font-label text-label-sm text-on-surface">
                <span>1-on-1 Mentoring + Courses</span>
                <span class="text-primary">4.9 ★</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>

    <!-- Continuous Infinite Skills Logo Marquee -->
    <SkillsMarquee dynamicSkills={marqueeSkills} />

    <!-- How It Works Section -->
    <section id="how-it-works" class="bg-surface py-section-lg border-b border-outline">
      <div class="max-w-7xl mx-auto px-gutter-lg md:px-gutter-xl">
        <div class="max-w-2xl mx-auto text-center mb-section-md flex flex-col gap-gutter-sm">
          <span class="font-label text-label-md text-primary">How It Works</span>
          <h2 class="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
            Start trading skills in three simple steps
          </h2>
          <p class="font-body text-body-lg text-on-surface-variant text-pretty">
            One unified account lets you learn, mentor, and build courses without switching platforms.
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-gutter-xl items-stretch">
          {#each [
            { step: 'Step 1', icon: 'psychology', title: 'Share Your Skills', desc: 'Add the skills you can teach and the subjects you want to learn, along with your proficiency level and availability.' },
            { step: 'Step 2', icon: 'handshake', title: 'Find Your Match', desc: 'Our reciprocal matching engine pairs you with peers whose offered and wanted skills align in both directions.' },
            { step: 'Step 3', icon: 'school', title: 'Learn and Teach', desc: 'Schedule live exchange sessions, chat in real time, and complement peer mentoring with structured Academy courses.' }
          ] as item}
            <article class="h-full bg-surface-subtle border border-outline rounded-lg p-gutter-xl shadow-sm flex flex-col gap-gutter-md">
              <div class="flex items-center justify-between gap-gutter-sm">
                <div class="w-12 h-12 rounded-md bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                  <span class="material-symbols-outlined text-[24px]" aria-hidden="true">{item.icon}</span>
                </div>
                <span class="font-label text-label-sm text-primary bg-primary-container px-gutter-md py-gutter-xs rounded-full">{item.step}</span>
              </div>
              <h3 class="font-headline text-headline-sm text-on-surface">{item.title}</h3>
              <p class="font-body text-body-md text-on-surface-variant text-pretty">{item.desc}</p>
            </article>
          {/each}
        </div>
      </div>
    </section>

    <!-- Main Features Section -->
    <section id="features" class="bg-surface-subtle py-section-lg border-b border-outline">
      <div class="max-w-7xl mx-auto px-gutter-lg md:px-gutter-xl">
        <div class="max-w-2xl mb-section-md flex flex-col gap-gutter-sm">
          <span class="font-label text-label-md text-primary">Platform Capabilities</span>
          <h2 class="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
            Everything you need to grow together
          </h2>
          <p class="font-body text-body-lg text-on-surface-variant text-pretty">
            Four connected workspaces designed for peer-to-peer knowledge exchange, structured courses, and active communities.
          </p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-gutter-xl items-stretch">
          {#each [
            { icon: 'sync_alt', title: 'Skill Exchange', desc: 'Trade expertise directly with verified peers. See clear compatibility breakdowns, send exchange requests, and book 1-on-1 mentoring sessions.' },
            { icon: 'menu_book', title: 'SkillSphere Academy', desc: 'Enroll in structured courses with video lessons, study notes, quizzes, and assignments—or publish your own curriculum in Creator Studio.' },
            { icon: 'groups', title: 'SkillSphere Communities', desc: 'Join public, private, or invite-only learning groups for peer feedback, resource sharing, and live collaborative workshops.' },
            { icon: 'chat', title: 'Real-Time Messaging', desc: 'Coordinate sessions, share files, and stay connected with your exchange partners and community members through instant chat.' }
          ] as cap}
            <article class="h-full bg-surface border border-outline rounded-lg p-gutter-xl shadow-sm flex flex-col gap-gutter-md">
              <div class="w-12 h-12 rounded-md bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                <span class="material-symbols-outlined text-[24px]" aria-hidden="true">{cap.icon}</span>
              </div>
              <div class="flex flex-col gap-gutter-xs">
                <h3 class="font-headline text-headline-sm text-on-surface">{cap.title}</h3>
                <p class="font-body text-body-md text-on-surface-variant text-pretty">{cap.desc}</p>
              </div>
            </article>
          {/each}
        </div>
      </div>
    </section>

    <!-- Popular Skills Section -->
    <section id="popular-skills" class="bg-surface py-section-lg border-b border-outline">
      <div class="max-w-7xl mx-auto px-gutter-lg md:px-gutter-xl">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-gutter-lg mb-section-md">
          <div class="max-w-xl flex flex-col gap-gutter-sm">
            <span class="font-label text-label-md text-primary">Popular Skills</span>
            <h2 class="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
              Explore trending skills on SkillSphere
            </h2>
          </div>
          <button
            type="button"
            onclick={() => router.navigate('/signup')}
            class="inline-flex items-center justify-center min-h-[44px] px-gutter-xl py-gutter-md rounded-md bg-surface text-primary border border-outline-strong font-label text-label-lg hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-state-change ease-state-change shrink-0"
          >
            Join to Exchange
          </button>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-gutter-lg items-stretch">
          {#each popularSkills as skill}
            <button
              type="button"
              onclick={() => router.navigate('/signup')}
              class="text-left h-full bg-surface border border-outline rounded-lg p-gutter-xl shadow-sm hover:-translate-y-0.5 hover:border-primary hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-transform duration-card-hover ease-card-hover flex flex-col justify-between gap-gutter-lg"
            >
              <div class="flex flex-col gap-gutter-md">
                <div class="w-11 h-11 rounded-md bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                  <span class="material-symbols-outlined text-[22px]" aria-hidden="true">{skill.icon || 'school'}</span>
                </div>
                <div class="flex flex-col gap-gutter-xs">
                  <h3 class="font-headline text-title-md text-on-surface">{skill.name}</h3>
                  <p class="font-body text-body-md text-on-surface-variant">{skill.description}</p>
                </div>
              </div>
              <span class="font-label text-label-sm text-primary">{skill.category} →</span>
            </button>
          {/each}
        </div>
      </div>
    </section>

    <!-- Statistics Section -->
    <section class="bg-ink-950 py-section-lg">
      <div class="max-w-7xl mx-auto px-gutter-lg md:px-gutter-xl">
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-gutter-xl text-center">
          <div class="flex flex-col gap-gutter-xs p-gutter-lg rounded-lg border border-outline/20 bg-ink-800/60">
            <span class="font-display text-headline-lg-mobile md:text-headline-lg text-on-primary tabular-nums">{stats.activeLearners.toLocaleString()}+</span>
            <span class="font-label text-label-md text-primary-container">Active learners</span>
          </div>
          <div class="flex flex-col gap-gutter-xs p-gutter-lg rounded-lg border border-outline/20 bg-ink-800/60">
            <span class="font-display text-headline-lg-mobile md:text-headline-lg text-on-primary tabular-nums">6,200+</span>
            <span class="font-label text-label-md text-primary-container">Available mentors</span>
          </div>
          <div class="flex flex-col gap-gutter-xs p-gutter-lg rounded-lg border border-outline/20 bg-ink-800/60">
            <span class="font-display text-headline-lg-mobile md:text-headline-lg text-on-primary tabular-nums">{stats.publishedCourses.toLocaleString()}+</span>
            <span class="font-label text-label-md text-primary-container">Published courses</span>
          </div>
          <div class="flex flex-col gap-gutter-xs p-gutter-lg rounded-lg border border-outline/20 bg-ink-800/60">
            <span class="font-display text-headline-lg-mobile md:text-headline-lg text-on-primary tabular-nums">{stats.learningCommunities.toLocaleString()}+</span>
            <span class="font-label text-label-md text-primary-container">Learning communities</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Testimonials Section -->
    <section id="testimonials" class="bg-surface-subtle py-section-lg border-b border-outline">
      <div class="max-w-7xl mx-auto px-gutter-lg md:px-gutter-xl">
        <div class="max-w-2xl mx-auto text-center mb-section-md flex flex-col gap-gutter-sm">
          <span class="font-label text-label-md text-primary">Community Stories</span>
          <h2 class="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
            Loved by learners, mentors, and creators
          </h2>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-gutter-xl items-stretch">
          {#each [
            { quote: '"I traded weekly Figma critiques for React mentoring. Within six weeks, I shipped my first interactive portfolio and landed two freelance clients."', name: 'Maya Lin', role: 'UI/UX Designer · Taught Figma, Learned React', init: 'ML' },
            { quote: '"SkillSphere let me teach Python automation while taking structured Academy courses on product design. Having everything under one account is refreshing."', name: 'Liam Chen', role: 'Backend Engineer · Mentor & Learner', init: 'LC' },
            { quote: '"Our Digital Marketing community hosts bi-weekly growth workshops and real-time Q&A threads. It feels like a focused campus without the noise."', name: 'Priya Patel', role: 'Growth Lead · Academy Creator', init: 'PP' }
          ] as story}
            <article class="h-full bg-surface border border-outline rounded-lg p-gutter-xl shadow-sm flex flex-col justify-between gap-gutter-lg">
              <p class="font-body text-body-md text-on-surface text-pretty">{story.quote}</p>
              <div class="flex items-center gap-gutter-md pt-gutter-md border-t border-outline">
                <div class="w-12 h-12 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-label text-label-md shrink-0">
                  {story.init}
                </div>
                <div>
                  <p class="font-label text-label-lg text-on-surface">{story.name}</p>
                  <p class="font-body text-label-sm text-on-surface-variant">{story.role}</p>
                </div>
              </div>
            </article>
          {/each}
        </div>
      </div>
    </section>
  </main>

  <!-- Footer -->
  <footer class="bg-surface py-section-md">
    <div class="max-w-7xl mx-auto px-gutter-lg md:px-gutter-xl">
      <div class="flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-xl pb-gutter-xl border-b border-outline">
        <div class="flex flex-col gap-gutter-xs">
          <div class="flex items-center gap-gutter-sm">
            <LogoMark size={28} className="text-on-surface" maskId="ss-mask-footer" />
            <span class="font-headline text-title-md text-on-surface">SkillSphere</span>
          </div>
          <p class="font-body text-label-md text-on-surface-variant">Learn. Teach. Exchange. Grow.</p>
        </div>

        <nav aria-label="Footer navigation" class="flex flex-wrap items-center gap-gutter-xl">
          <a href="#testimonials" class="font-label text-label-md text-on-surface-variant hover:text-primary transition-colors">About</a>
          <a href="#features" class="font-label text-label-md text-on-surface-variant hover:text-primary transition-colors">Academy</a>
          <a href="#popular-skills" class="font-label text-label-md text-on-surface-variant hover:text-primary transition-colors">Skills</a>
          <a href="/login" onclick={(e) => { e.preventDefault(); router.navigate('/login'); }} class="font-label text-label-md text-on-surface-variant hover:text-primary transition-colors">Login</a>
        </nav>
      </div>

      <p class="pt-gutter-lg font-body text-label-sm text-on-surface-muted">
        © 2026 SkillSphere. Built for peer-to-peer knowledge exchange.
      </p>
    </div>
  </footer>
</div>
