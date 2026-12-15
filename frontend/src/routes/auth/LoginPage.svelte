<script lang="ts">
  import { onDestroy } from 'svelte';
  import CharacterStage, {
    type FocusedField,
    type LoginState
  } from '../../lib/components/auth/CharacterStage.svelte';
  import LoginForm from '../../lib/components/auth/LoginForm.svelte';
  import { apiRequest } from '../../lib/services/apiClient';
  import { supabase } from '../../lib/services/supabase';
  import { auth } from '../../lib/stores/auth.svelte';
  import { router } from '../../lib/stores/router.svelte';
  import { toast } from '../../lib/stores/toast.svelte';

  let email = $state('');
  let password = $state('');
  let rememberMe = $state(true);
  let showPassword = $state(false);
  let loginState = $state<LoginState>('idle');
  let focusedField = $state<FocusedField>(null);
  let loading = $state(false);
  let authenticated = $state(false);
  let errorMessage = $state('');
  let shakeKey = $state(0);
  let mousePos = $state({ x: 0, y: 0 });

  let timers: ReturnType<typeof setTimeout>[] = [];

  onDestroy(() => {
    for (const t of timers) clearTimeout(t);
    timers = [];
  });

  function handleMouseMove(e: MouseEvent) {
    mousePos = { x: e.clientX, y: e.clientY };
  }

  function clearErrorIfNeeded() {
    if (loginState === 'error') {
      loginState = 'idle';
      errorMessage = '';
    }
  }

  function triggerError(msg = 'Invalid email or password. Please try again.') {
    loading = false;
    loginState = 'error';
    errorMessage = msg;
    shakeKey += 1;
  }

  function triggerDemoSuccess() {
    loading = true;
    const t1 = setTimeout(() => {
      loading = false;
      loginState = 'success';
      const t2 = setTimeout(() => {
        authenticated = true;
      }, 450);
      timers.push(t2);
    }, 300);
    timers.push(t1);
  }

  async function signInWithCredentials(idInput: string, passInput: string) {
    const cleanEmail = idInput.trim();
    if (!cleanEmail || !passInput) {
      triggerError('Please enter both your email/username and password.');
      return;
    }

    // Interactive offline demo credentials
    if (cleanEmail.toLowerCase() === 'demo@example.com') {
      if (passInput === 'password123') {
        triggerDemoSuccess();
      } else {
        triggerError('Incorrect password. Try "password123" for demo@example.com.');
      }
      return;
    }

    // SkillSphere Supabase + username resolution authentication
    loading = true;
    loginState = 'idle';
    errorMessage = '';
    try {
      let emailToUse = cleanEmail;
      if (!emailToUse.includes('@')) {
        const res = await apiRequest<{ email: string }>('/auth/resolve-identifier', {
          method: 'POST',
          body: JSON.stringify({ identifier: emailToUse }),
          skipAuth: true
        });
        emailToUse = res.email;
      }

      const { error } = await supabase.auth.signInWithPassword({
        email: emailToUse,
        password: passInput
      });

      if (error) {
        triggerError('Invalid email/username or password. Please try again.');
        return;
      }

      await auth.loadMe();
      toast.push(`Welcome back${auth.profile ? `, ${auth.profile.fullName}` : ''}!`, 'success');
      loading = false;
      loginState = 'success';

      const t = setTimeout(() => {
        if (auth.profile && !auth.profile.onboardingCompleted) {
          router.navigate('/onboarding');
        } else if (auth.profile?.capabilities.isAdmin) {
          router.navigate('/admin');
        } else {
          router.navigate('/dashboard');
        }
      }, 450);
      timers.push(t);
    } catch (err: any) {
      triggerError(err?.message || 'Unable to sign in right now.');
    }
  }

  async function handleSubmit() {
    await signInWithCredentials(email, password);
  }

  async function handleQuickLogin(demoEmail: string, demoPassword: string) {
    email = demoEmail;
    password = demoPassword;
    loginState = 'idle';
    errorMessage = '';
    await signInWithCredentials(demoEmail, demoPassword);
  }

  async function handleGoogleLogin() {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/dashboard`
        }
      });
      if (error) {
        toast.push(error.message || 'Google sign-in is not configured in this environment.', 'info');
      }
    } catch {
      toast.push('Google sign-in is unavailable right now.', 'info');
    }
  }

  function handleContinueToApp() {
    if (auth.profile && !auth.profile.onboardingCompleted) {
      router.navigate('/onboarding');
    } else if (auth.profile?.capabilities.isAdmin) {
      router.navigate('/admin');
    } else if (auth.session) {
      router.navigate('/dashboard');
    } else {
      router.navigate('/');
    }
  }

  function handleResetDemo() {
    authenticated = false;
    loginState = 'idle';
    errorMessage = '';
    password = '';
    showPassword = false;
  }
</script>

<svelte:window onmousemove={handleMouseMove} />

<div class="min-h-screen bg-[#ECEEF2] flex items-center justify-center p-4 sm:p-6 lg:p-10">
  <div
    class="w-full max-w-[1040px] rounded-3xl bg-white shadow-[0_24px_60px_-15px_rgba(17,17,17,0.12)] overflow-hidden grid grid-cols-1 lg:grid-cols-2"
  >
    <!-- Left Panel: Interactive SVG Geometric Characters Stage -->
    <CharacterStage
      {mousePos}
      {showPassword}
      {loginState}
      {focusedField}
      onLogoClick={() => router.navigate('/')}
    />

    <!-- Right Panel: Minimalist Authentication Form -->
    <LoginForm
      {email}
      {password}
      {rememberMe}
      {showPassword}
      {loginState}
      {loading}
      {authenticated}
      {errorMessage}
      {shakeKey}
      onEmailInput={(val) => {
        email = val;
        clearErrorIfNeeded();
      }}
      onPasswordInput={(val) => {
        password = val;
        clearErrorIfNeeded();
      }}
      onToggleRemember={(checked) => (rememberMe = checked)}
      onToggleShowPassword={() => (showPassword = !showPassword)}
      onFocusChange={(field) => (focusedField = field)}
      onSubmit={handleSubmit}
      onGoogleLogin={handleGoogleLogin}
      onForgotPassword={() => router.navigate('/forgot-password')}
      onSignUp={() => router.navigate('/signup')}
      onContinueToApp={handleContinueToApp}
      onResetDemo={handleResetDemo}
      onQuickLogin={handleQuickLogin}
    />
  </div>
</div>
