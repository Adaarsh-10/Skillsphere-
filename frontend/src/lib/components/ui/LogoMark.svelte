<script lang="ts">
  interface Props {
    size?: number;
    className?: string;
    maskId?: string;
  }
  let { size = 32, className = 'text-brand-primary', maskId = 'ss-logo-mask' }: Props = $props();
</script>

<svg
  width={size}
  height={size}
  viewBox="0 0 100 100"
  fill="none"
  xmlns="http://www.w3.org/2000/svg"
  class="shrink-0 {className}"
  aria-hidden="true"
>
  <defs>
    <mask id={maskId}>
      <rect width="100" height="100" fill="white" />
      <path d="M 4 21 Q 44 37 89 16" stroke="black" stroke-width="6.5" stroke-linecap="round" fill="none" />
      <path d="M 1 56 Q 42 66 99 41" stroke="black" stroke-width="6.5" stroke-linecap="round" fill="none" />
      <circle cx="66.5" cy="72" r="7" fill="black" />
      <path d="M 75.5 75.5 L 65.5 98 L 60.5 97 Z" fill="black" />
    </mask>
  </defs>
  <circle cx="50" cy="50" r="47" fill="currentColor" mask="url(#{maskId})" />
</svg>
