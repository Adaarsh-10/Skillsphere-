<script lang="ts">
  import {
    buildMarqueeSkills,
    type DynamicPlatformSkill
  } from '../../data/skillsMarqueeData';

  interface Props {
    dynamicSkills?: DynamicPlatformSkill[];
    durationSeconds?: number;
  }

  let { dynamicSkills = [], durationSeconds = 55 }: Props = $props();

  const skills = $derived(buildMarqueeSkills(dynamicSkills));

  function renderSvgForTrack(svgContent: string, trackSuffix: string): string {
    return svgContent.replace(/ss-gemini-grad/g, `ss-gemini-grad-${trackSuffix}`);
  }
</script>

<section
  aria-label="Technologies and skills available on SkillSphere"
  class="w-full bg-[#F5F6FC] border-y border-outline/70 py-5 sm:py-6 overflow-hidden select-none"
>
  <div class="max-w-7xl mx-auto px-gutter-lg md:px-section-md mb-3 flex items-center justify-center">
    <p class="font-label text-label-sm tracking-wide uppercase text-[#6757E8]">
      Learn, Teach &amp; Exchange Across 30+ Technologies
    </p>
  </div>

  <div class="skills-marquee-viewport logo-strip-mask w-full overflow-hidden">
    <div
      class="skills-marquee-track flex w-max items-center"
      style="--marquee-duration: {durationSeconds}s;"
    >
      <!-- Primary accessible skills track -->
      <ul
        class="skills-marquee-list flex items-center shrink-0 gap-8 sm:gap-10 md:gap-12 pr-8 sm:pr-10 md:pr-12"
      >
        {#each skills as skill (skill.id)}
          <li
            class="skills-marquee-item group inline-flex items-center gap-2.5 py-1.5 px-2 rounded-lg transition-all duration-200 hover:scale-[1.04]"
          >
            <svg
              viewBox="0 0 24 24"
              class="w-7 h-7 shrink-0 transition-transform duration-200 group-hover:scale-105"
              aria-hidden="true"
            >
              {@html renderSvgForTrack(skill.svgContent, 'primary')}
            </svg>
            <span
              class="font-label text-[15px] font-medium text-on-surface/85 group-hover:text-[#6757E8] transition-colors duration-200 whitespace-nowrap"
            >
              {skill.name}
            </span>
          </li>
        {/each}
      </ul>

      <!-- Duplicated track for seamless infinite loop (hidden from screen readers) -->
      <ul
        aria-hidden="true"
        class="skills-marquee-list skills-marquee-duplicate flex items-center shrink-0 gap-8 sm:gap-10 md:gap-12 pr-8 sm:pr-10 md:pr-12"
      >
        {#each skills as skill (`dup-${skill.id}`)}
          <li
            class="skills-marquee-item group inline-flex items-center gap-2.5 py-1.5 px-2 rounded-lg transition-all duration-200 hover:scale-[1.04]"
          >
            <svg
              viewBox="0 0 24 24"
              class="w-7 h-7 shrink-0 transition-transform duration-200 group-hover:scale-105"
              aria-hidden="true"
            >
              {@html renderSvgForTrack(skill.svgContent, 'dup')}
            </svg>
            <span
              class="font-label text-[15px] font-medium text-on-surface/85 group-hover:text-[#6757E8] transition-colors duration-200 whitespace-nowrap"
            >
              {skill.name}
            </span>
          </li>
        {/each}
      </ul>
    </div>
  </div>
</section>

<style>
  .skills-marquee-track {
    display: flex;
    width: max-content;
    will-change: transform;
    animation-name: skills-marquee-scroll;
    animation-duration: var(--marquee-duration, 55s);
    animation-timing-function: linear;
    animation-iteration-count: infinite;
  }

  .skills-marquee-viewport:hover .skills-marquee-track,
  .skills-marquee-viewport:focus-within .skills-marquee-track {
    animation-play-state: paused;
  }

  @keyframes skills-marquee-scroll {
    0% {
      transform: translate3d(0, 0, 0);
    }
    100% {
      transform: translate3d(-50%, 0, 0);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .skills-marquee-track {
      animation: none !important;
      transform: none !important;
      width: 100%;
      justify-content: center;
    }

    .skills-marquee-list {
      flex-wrap: wrap;
      justify-content: center;
      padding-right: 0;
      gap: 1.25rem 2rem;
    }

    .skills-marquee-duplicate {
      display: none;
    }
  }
</style>
