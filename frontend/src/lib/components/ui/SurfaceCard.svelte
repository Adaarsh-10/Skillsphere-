<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    variant?: 'default' | 'subtle' | 'interactive';
    padding?: 'none' | 'sm' | 'md' | 'lg';
    className?: string;
    children: Snippet;
  }

  let { variant = 'default', padding = 'md', className = '', children }: Props = $props();

  const padMap = {
    none: '',
    sm: 'p-4',
    md: 'p-5 sm:p-6',
    lg: 'p-6 sm:p-8'
  };

  const varMap = {
    default: 'bg-surface border border-outline shadow-sm',
    subtle: 'bg-surface-subtle border border-outline',
    interactive:
      'bg-surface border border-outline shadow-sm transition-all duration-card-hover ease-card-hover hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md'
  };
</script>

<div class="rounded-xl {varMap[variant]} {padMap[padding]} {className}">
  {@render children()}
</div>
