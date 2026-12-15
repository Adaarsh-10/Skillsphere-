<script lang="ts">
  interface Option {
    value: string;
    label: string;
  }

  interface Props {
    id: string;
    label: string;
    value?: string;
    options: Option[];
    error?: string;
    disabled?: boolean;
    onchange?: (value: string) => void;
  }

  let {
    id,
    label,
    value = $bindable(''),
    options,
    error = '',
    disabled = false,
    onchange
  }: Props = $props();
</script>

<div class="flex flex-col gap-1.5">
  <label for={id} class="text-[13px] font-semibold text-text-primary">{label}</label>
  <select
    {id}
    bind:value
    {disabled}
    onchange={(e) => onchange?.((e.currentTarget as HTMLSelectElement).value)}
    class="w-full min-h-[44px] px-gutter-lg rounded-md bg-surface-subtle border text-body-md text-on-surface focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary {error ? 'border-error' : 'border-outline-strong'}"
  >
    {#each options as opt}
      <option value={opt.value}>{opt.label}</option>
    {/each}
  </select>
  {#if error}
    <p class="text-[12px] font-medium text-semantic-danger">{error}</p>
  {/if}
</div>
