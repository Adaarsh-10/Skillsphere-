<script lang="ts">
  import LogoMark from '../../lib/components/ui/LogoMark.svelte';
  import Input from '../../lib/components/ui/Input.svelte';
  import GlassCard from '../../lib/components/ui/GlassCard.svelte';
  import Stepper from '../../lib/components/ui/Stepper.svelte';
  import { supabase } from '../../lib/services/supabase';
  import { router } from '../../lib/stores/router.svelte';
  import { toast } from '../../lib/stores/toast.svelte';

  let fullName = $state('');
  let email = $state('');
  let username = $state('');
  let password = $state('');
  let confirmPassword = $state('');
  let acceptedTerms = $state(false);
  let loading = $state(false);
  let errorMsg = $state('');
  let step = $state(1);

  const steps = [
    { title: 'Identity' },
    { title: 'Security' },
    { title: 'Confirm' }
  ];

  async function handleStepNext(event: MouseEvent, currentStep: number) {
    errorMsg = '';
    if (currentStep === 1) {
      if (!fullName.trim() || !username.trim()) {
        event.preventDefault();
        errorMsg = 'Please enter both your full name and username.';
        return;
      }
    } else if (currentStep === 2) {
      if (!email.trim()) {
        event.preventDefault();
        errorMsg = 'Please enter a valid email address.';
        return;
      }
      if (password.length < 8) {
        event.preventDefault();
        errorMsg = 'Password must be at least 8 characters long.';
        return;
      }
      if (password !== confirmPassword) {
        event.preventDefault();
        errorMsg = 'Passwords do not match.';
        return;
      }
    } else if (currentStep === 3) {
      event.preventDefault();
      if (!acceptedTerms) {
        errorMsg = 'Please accept the Terms of Service and Privacy Policy.';
        return;
      }
      await submitSignUp();
    }
  }

  async function submitSignUp() {
    loading = true;
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          username: username.trim().toLowerCase()
        }
      }
    });
    loading = false;

    if (error) {
      errorMsg = error.message;
      return;
    }

    if (data.session) {
      toast.push('Account created!', 'success', 'Let us personalize your skills and goals.');
      router.navigate('/onboarding');
    } else {
      toast.push('Verify your email', 'info', 'We sent a confirmation link to activate your account.');
      router.navigate('/login');
    }
  }
</script>

<div class="min-h-screen grid grid-cols-1 lg:grid-cols-12">
  <!-- Left: Cobalt Gradient Brand Panel -->
  <aside class="lg:col-span-5 brand-purple-gradient text-on-primary p-gutter-xl md:p-section-md flex flex-col justify-between gap-section-sm">
    <div class="flex flex-col gap-gutter-sm">
      <a
        href="/"
        onclick={(e) => {
          e.preventDefault();
          router.navigate('/');
        }}
        class="inline-flex items-center gap-gutter-sm w-fit focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-primary rounded-sm"
      >
        <LogoMark size={36} className="text-on-primary" maskId="ss-mask-signup" />
        <span class="font-headline text-title-md text-on-primary">SkillSphere</span>
      </a>
      <p class="font-label text-label-md text-on-primary/90">Knowledge grows when shared</p>
    </div>

    <div class="flex flex-col gap-gutter-lg max-w-md my-auto py-gutter-md">
      <div class="flex flex-col gap-gutter-xs">
        <h1 class="font-headline text-headline-lg text-on-primary text-balance">
          One account. Learn, mentor, and create.
        </h1>
        <p class="font-body text-body-md text-on-primary/85 text-pretty">
          Never lock yourself into a single label. Trade skills with matched peers, take Academy courses, and publish your own curriculum whenever you are ready.
        </p>
      </div>

      <GlassCard tone="dark" padding="md" className="flex flex-col gap-gutter-md">
        <div class="flex items-center gap-gutter-md">
          <span class="material-symbols-outlined text-lime">verified</span>
          <span class="font-label text-label-md text-on-primary">Bidirectional Cosine Similarity partner matching</span>
        </div>
        <div class="flex items-center gap-gutter-md">
          <span class="material-symbols-outlined text-bento-sky">forum</span>
          <span class="font-label text-label-md text-on-primary">Real-time chat, workshops &amp; community threads</span>
        </div>
      </GlassCard>
    </div>

    <p class="font-label text-label-sm text-on-primary/70">Learn. Teach. Exchange. Grow.</p>
  </aside>

  <!-- Right: Stepper Registration Card -->
  <main class="lg:col-span-7 bg-surface-canvas flex items-center justify-center p-gutter-lg md:p-section-md">
    <div class="w-full max-w-[520px] bg-surface border border-outline rounded-xl p-gutter-xl md:p-section-sm shadow-sm flex flex-col gap-gutter-lg">
      <header class="flex flex-col gap-gutter-xs">
        <h2 class="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">Create your account</h2>
        <p class="font-body text-body-md text-on-surface-variant">Start exchanging skills in three quick steps.</p>
      </header>

      {#if errorMsg}
        <div role="alert" class="p-gutter-md rounded-md bg-error-container border border-error/30 text-on-error-container font-label text-label-md">
          {errorMsg}
        </div>
      {/if}

      <Stepper
        {steps}
        {step}
        onStepChange={(next) => (step = next)}
        onNextClick={handleStepNext}
        theme="light"
        accentColor="#2563EB"
        frame={false}
        linear={true}
        backButtonText="Back"
        nextButtonText="Continue"
        completeButtonText={loading ? 'Creating...' : 'Create Account'}
        nextDisabled={loading}
      >
        {#snippet children(activeStep)}
          {#if activeStep === 1}
            <div class="flex flex-col gap-gutter-md">
              <Input id="signup-name" label="Full name" bind:value={fullName} placeholder="Alex Morgan" required />
              <Input
                id="signup-username"
                label="Username"
                bind:value={username}
                placeholder="alexmorgan"
                helperText="Letters, numbers, and underscores only"
                required
              />
            </div>
          {:else if activeStep === 2}
            <div class="flex flex-col gap-gutter-md">
              <Input id="signup-email" label="Email address" type="email" bind:value={email} placeholder="alex@example.com" required />
              <Input id="signup-password" label="Password" type="password" bind:value={password} placeholder="At least 8 characters" required />
              <Input id="signup-confirm" label="Confirm password" type="password" bind:value={confirmPassword} placeholder="Re-enter your password" required />
            </div>
          {:else}
            <div class="flex flex-col gap-gutter-lg">
              <div class="rounded-lg bg-surface-subtle border border-outline p-gutter-lg flex flex-col gap-gutter-xs">
                <p class="font-label text-label-md text-on-surface">Account Summary</p>
                <p class="font-body text-body-md text-on-surface-variant">Name: <strong class="text-on-surface">{fullName}</strong></p>
                <p class="font-body text-body-md text-on-surface-variant">Username: <strong class="text-on-surface">@{username.toLowerCase()}</strong></p>
                <p class="font-body text-body-md text-on-surface-variant">Email: <strong class="text-on-surface">{email}</strong></p>
              </div>
              <label class="flex items-start gap-gutter-sm font-body text-label-sm text-on-surface-variant cursor-pointer">
                <input type="checkbox" bind:checked={acceptedTerms} class="mt-0.5 w-4 h-4 rounded-sm border-outline-strong text-primary focus:ring-primary" />
                <span>I agree to the SkillSphere Terms of Service and Privacy Policy.</span>
              </label>
            </div>
          {/if}
        {/snippet}
      </Stepper>

      <p class="text-center font-body text-label-md text-on-surface-variant">
        Already have an account?
        <a
          href="/login"
          onclick={(e) => {
            e.preventDefault();
            router.navigate('/login');
          }}
          class="font-label text-primary hover:underline ml-1"
        >
          Sign in
        </a>
      </p>
    </div>
  </main>
</div>
