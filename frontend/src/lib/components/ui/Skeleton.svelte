<script lang="ts">
  interface Props {
    className?: string;
  }
  let { className = 'h-4 w-full' }: Props = $props();
</script>

<div class="animate-pulse rounded-sm bg-border/70 {className}" aria-hidden="true"></div>
