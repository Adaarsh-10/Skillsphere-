<script lang="ts">
  import LogoMark from '../../lib/components/ui/LogoMark.svelte';
  import Input from '../../lib/components/ui/Input.svelte';
  import Button from '../../lib/components/ui/Button.svelte';
  import { supabase } from '../../lib/services/supabase';
  import { router } from '../../lib/stores/router.svelte';

  let email = $state('');
  let loading = $state(false);
  let sent = $state(false);
  let errorMsg = $state('');

  async function handleReset(e: SubmitEvent) {
    e.preventDefault();
    errorMsg = '';
    loading = true;
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/login`
    });
    loading = false;

    if (error) {
      errorMsg = error.message;
      return;
    }
    sent = true;
  }
</script>

<div class="min-h-screen bg-surface-canvas flex flex-col items-center justify-center p-gutter-xl">
  <div class="mb-gutter-xl">
    <a
      href="/"
      onclick={(e) => {
        e.preventDefault();
        router.navigate('/');
      }}
      class="inline-flex items-center gap-gutter-sm"
    >
      <LogoMark size={32} className="text-primary" maskId="ss-mask-reset" />
      <span class="font-headline text-title-md text-on-surface">SkillSphere</span>
    </a>
  </div>

  <div class="w-full max-w-[480px] bg-surface border border-outline rounded-xl p-gutter-xl md:p-section-sm shadow-sm">
    {#if sent}
      <div class="text-center flex flex-col items-center gap-gutter-md">
        <div class="w-12 h-12 rounded-full bg-success-container text-on-success-container flex items-center justify-center">
          <span class="material-symbols-outlined text-[26px]">mark_email_read</span>
        </div>
        <h1 class="font-headline text-headline-md text-on-surface">Check your inbox</h1>
        <p class="font-body text-body-md text-on-surface-variant">
          We sent a password reset link to <strong class="text-on-surface">{email}</strong>.
        </p>
        <Button variant="primary" fullWidth className="mt-gutter-sm" onclick={() => router.navigate('/login')}>
          Back to Login
        </Button>
      </div>
    {:else}
      <h1 class="font-headline text-headline-md text-on-surface">Reset your password</h1>
      <p class="font-body text-body-md text-on-surface-variant mt-gutter-xs mb-gutter-xl">
        Enter the email associated with your SkillSphere account and we will send a recovery link.
      </p>

      {#if errorMsg}
        <div role="alert" class="mb-gutter-lg p-gutter-md rounded-md bg-error-container border border-error/30 text-on-error-container font-label text-label-md">
          {errorMsg}
        </div>
      {/if}

      <form onsubmit={handleReset} class="flex flex-col gap-gutter-lg">
        <Input id="reset-email" label="Email address" type="email" bind:value={email} placeholder="you@example.com" required />
        <Button type="submit" fullWidth {loading}>Send Reset Link</Button>
      </form>

      <button
        type="button"
        onclick={() => router.navigate('/login')}
        class="mt-gutter-xl w-full text-center font-label text-label-md text-on-surface-variant hover:text-primary"
      >
        ← Back to login
      </button>
    {/if}
  </div>
</div>
