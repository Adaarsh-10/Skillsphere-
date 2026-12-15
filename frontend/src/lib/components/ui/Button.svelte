<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    variant?: 'primary' | 'secondary' | 'ghost' | 'destructive';
    size?: 'sm' | 'md' | 'lg';
    type?: 'button' | 'submit' | 'reset';
    disabled?: boolean;
    loading?: boolean;
    fullWidth?: boolean;
    className?: string;
    ariaLabel?: string;
    onclick?: (e: MouseEvent) => void;
    children: Snippet;
  }

  let {
    variant = 'primary',
    size = 'md',
    type = 'button',
    disabled = false,
    loading = false,
    fullWidth = false,
    className = '',
    ariaLabel,
    onclick,
    children
  }: Props = $props();

  const variantClasses: Record<NonNullable<Props['variant']>, string> = {
    primary:
      'bg-primary text-on-primary hover:bg-primary-hover shadow-sm border border-transparent',
    secondary:
      'bg-surface text-on-surface border border-outline-strong hover:bg-surface-subtle',
    ghost:
      'bg-transparent text-on-surface hover:bg-surface-subtle border border-transparent',
    destructive:
      'bg-error-container text-on-error-container border border-error/25 hover:bg-error hover:text-on-error'
  };

  const sizeClasses: Record<NonNullable<Props['size']>, string> = {
    sm: 'min-h-[38px] px-3.5 text-label-md rounded-md',
    md: 'min-h-[44px] px-5 text-label-lg rounded-md',
    lg: 'min-h-[48px] px-6 text-label-lg rounded-md'
  };
</script>

<button
  {type}
  aria-label={ariaLabel}
  disabled={disabled || loading}
  {onclick}
  class="inline-flex items-center justify-center gap-2 font-semibold transition-all duration-150 ease-aurora focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 {variantClasses[variant]} {sizeClasses[size]} {fullWidth ? 'w-full' : ''} {className}"
>
  {#if loading}
    <span class="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" aria-hidden="true"></span>
  {/if}
  {@render children()}
</button>
