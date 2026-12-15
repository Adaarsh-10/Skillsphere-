<script lang="ts">
  interface Props {
    id: string;
    label: string;
    type?: 'text' | 'email' | 'password' | 'search' | 'url' | 'number' | 'datetime-local' | 'date';
    value?: string;
    placeholder?: string;
    helperText?: string;
    error?: string;
    required?: boolean;
    disabled?: boolean;
    icon?: string;
    autocomplete?: string;
    className?: string;
    oninput?: (value: string) => void;
  }

  let {
    id,
    label,
    type = 'text',
    value = $bindable(''),
    placeholder = '',
    helperText = '',
    error = '',
    required = false,
    disabled = false,
    icon = '',
    autocomplete,
    className = '',
    oninput
  }: Props = $props();

  let showPassword = $state(false);
  const effectiveType = $derived(type === 'password' && showPassword ? 'text' : type);
</script>

<div class="flex flex-col gap-1.5 {className}">
  <label for={id} class="text-[13px] font-semibold text-text-primary">
    {label}
    {#if required}<span class="text-semantic-danger ml-0.5">*</span>{/if}
  </label>

  <div class="relative">
    {#if icon}
      <span class="material-symbols-outlined text-[18px] text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
        {icon}
      </span>
    {/if}

    <input
      {id}
      type={effectiveType}
      bind:value
      {placeholder}
      {required}
      {disabled}
      autocomplete={autocomplete as any}
      aria-invalid={Boolean(error)}
      aria-describedby={error ? `${id}-error` : helperText ? `${id}-help` : undefined}
      oninput={(e) => oninput?.((e.currentTarget as HTMLInputElement).value)}
      class="w-full min-h-[44px] rounded-md bg-surface-subtle border text-body-md text-on-surface placeholder:text-on-surface-muted transition-colors focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary disabled:opacity-60 {icon ? 'pl-10' : 'px-gutter-lg'} {type === 'password' || (type === 'search' && value) ? 'pr-10' : 'pr-gutter-lg'} {error ? 'border-error' : 'border-outline-strong'}"
    />

    {#if type === 'password'}
      <button
        type="button"
        aria-label={showPassword ? 'Hide password' : 'Show password'}
        onclick={() => (showPassword = !showPassword)}
        class="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-sm inline-flex items-center justify-center text-text-muted hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
      >
        <span class="material-symbols-outlined text-[18px]">
          {showPassword ? 'visibility_off' : 'visibility'}
        </span>
      </button>
    {:else if type === 'search' && value}
      <button
        type="button"
        aria-label="Clear search"
        onclick={() => {
          value = '';
          oninput?.('');
        }}
        class="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-sm inline-flex items-center justify-center text-text-muted hover:text-text-primary"
      >
        <span class="material-symbols-outlined text-[18px]">close</span>
      </button>
    {/if}
  </div>

  {#if error}
    <p id={`${id}-error`} class="text-[12px] font-medium text-semantic-danger flex items-center gap-1">
      <span class="material-symbols-outlined text-[14px]">error</span>
      {error}
    </p>
  {:else if helperText}
    <p id={`${id}-help`} class="text-[12px] text-text-muted">{helperText}</p>
  {/if}
</div>
