<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    tone?: 'light' | 'strong' | 'dark';
    padding?: 'sm' | 'md' | 'lg';
    className?: string;
    children: Snippet;
  }

  let { tone = 'light', padding = 'md', className = '', children }: Props = $props();

  const toneClass = {
    light: 'glass-panel',
    strong: 'glass-panel-strong',
    dark: 'glass-dark text-white'
  };

  const padClass = {
    sm: 'p-4',
    md: 'p-5 sm:p-6',
    lg: 'p-6 sm:p-8'
  };
</script>

<div class="rounded-lg {toneClass[tone]} {padClass[padding]} {className}">
  {@render children()}
</div>
