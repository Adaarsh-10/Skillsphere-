<script lang="ts">
  import { scale } from 'svelte/transition';
  import type { FocusedField, LoginState } from './CharacterStage.svelte';

  interface Props {
    email: string;
    password: string;
    rememberMe: boolean;
    showPassword: boolean;
    loginState: LoginState;
    loading: boolean;
    authenticated: boolean;
    errorMessage: string;
    shakeKey: number;
    onEmailInput: (value: string) => void;
    onPasswordInput: (value: string) => void;
    onToggleRemember: (checked: boolean) => void;
    onToggleShowPassword: () => void;
    onFocusChange: (field: FocusedField) => void;
    onSubmit: () => void;
    onGoogleLogin: () => void;
    onForgotPassword: () => void;
    onSignUp: () => void;
    onContinueToApp: () => void;
    onResetDemo: () => void;
    onQuickLogin: (demoEmail: string, demoPassword: string) => void;
  }

  let {
    email,
    password,
    rememberMe,
    showPassword,
    loginState,
    loading,
    authenticated,
    errorMessage,
    shakeKey,
    onEmailInput,
    onPasswordInput,
    onToggleRemember,
    onToggleShowPassword,
    onFocusChange,
    onSubmit,
    onGoogleLogin,
    onForgotPassword,
    onSignUp,
    onContinueToApp,
    onResetDemo,
    onQuickLogin
  }: Props = $props();

  let markLogoFailed = $state(false);

  function handleFormSubmit(e: SubmitEvent) {
    e.preventDefault();
    onSubmit();
  }
</script>

<div class="bg-[#FFFFFF] p-8 sm:p-12 flex flex-col justify-center min-h-[540px]">
  {#if authenticated}
    <div
      in:scale={{ start: 0.94, duration: 280 }}
      class="w-full max-w-[380px] mx-auto flex flex-col items-center text-center gap-6 py-6"
    >
      {#if !markLogoFailed}
        <img
          src="/logos/logo-mark.png"
          alt="SkillSphere"
          class="w-14 h-14 object-contain"
          onerror={() => (markLogoFailed = true)}
        />
      {:else}
        <div class="w-16 h-16 rounded-full bg-[#111111] text-white flex items-center justify-center shadow-sm">
          <svg viewBox="0 0 24 24" class="w-8 h-8" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
      {/if}

      <div class="flex flex-col gap-2">
        <h1 class="text-3xl font-bold tracking-tight text-[#111111]">Welcome back!</h1>
        <p class="text-sm text-[#777777]">
          Signed in as <span class="font-medium text-[#111111]">{email}</span>
        </p>
      </div>

      <div class="w-full flex flex-col gap-3 pt-2">
        <button
          type="button"
          onclick={onContinueToApp}
          class="w-full h-12 rounded-full bg-[#111111] text-white text-sm font-semibold hover:bg-neutral-800 active:scale-[0.99] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2"
        >
          Continue to Dashboard
        </button>
        <button
          type="button"
          onclick={onResetDemo}
          class="w-full h-11 rounded-full bg-[#F5F5F7] text-[#111111] text-sm font-medium hover:bg-neutral-200/80 transition-colors"
        >
          Sign in with another account
        </button>
      </div>
    </div>
  {:else}
    <div class="w-full max-w-[380px] mx-auto flex flex-col gap-8">
      <!-- Header -->
      <header class="flex flex-col gap-5">
        <!-- Small Brand Logo above Welcome back! -->
        <div class="flex items-center">
          {#if !markLogoFailed}
            <img
              src="/logos/logo-mark.png"
              alt="SkillSphere"
              class="w-11 h-11 object-contain"
              onerror={() => (markLogoFailed = true)}
            />
          {:else}
            <div class="w-10 h-10 rounded-xl bg-[#111111] text-white flex items-center justify-center" aria-hidden="true">
              <svg viewBox="0 0 24 24" class="w-5 h-5" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="3.5" y="3.5" width="7" height="7" rx="1.5" fill="currentColor" />
                <circle cx="17" cy="7" r="3.5" fill="currentColor" />
                <path d="M3.5 13.5h7v7h-7v-7Z" fill="currentColor" opacity="0.55" />
                <path d="M13.5 13.5h7a3.5 3.5 0 0 1-7 0Z" fill="currentColor" />
              </svg>
            </div>
          {/if}
        </div>

        <div class="flex flex-col gap-1.5">
          <h1 class="text-3xl font-bold tracking-tight text-[#111111]">Welcome back!</h1>
          <p class="text-sm text-[#777777]">Please enter your details</p>
        </div>
      </header>

      <!-- Form -->
      <form onsubmit={handleFormSubmit} class="flex flex-col gap-6" novalidate>
        <!-- Email Field -->
        <div class="flex flex-col gap-1.5">
          <label for="login-email" class="text-xs font-medium text-[#111111]">Email or Username</label>
          <input
            id="login-email"
            type="text"
            autocomplete="username"
            value={email}
            oninput={(e) => onEmailInput(e.currentTarget.value)}
            onfocus={() => onFocusChange('email')}
            onblur={() => onFocusChange(null)}
            placeholder="maya@skillsphere.dev"
            required
            class="w-full py-2.5 px-0 bg-transparent border-0 border-b-[1.5px] border-neutral-200 focus:border-neutral-900 focus:ring-0 rounded-none outline-none text-sm text-[#111111] placeholder:text-neutral-400 transition-colors"
          />
        </div>

        <!-- Password Field with Shake & Privacy Toggle -->
        {#key shakeKey}
          <div class="flex flex-col gap-1.5 {loginState === 'error' ? 'login-field-shake' : ''}">
            <label for="login-password" class="text-xs font-medium text-[#111111]">Password</label>
            <div class="relative flex items-center">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                autocomplete="current-password"
                value={password}
                oninput={(e) => onPasswordInput(e.currentTarget.value)}
                onfocus={() => onFocusChange('password')}
                onblur={() => onFocusChange(null)}
                placeholder="••••••••"
                required
                aria-invalid={loginState === 'error'}
                class="w-full py-2.5 pr-10 pl-0 bg-transparent border-0 border-b-[1.5px] rounded-none focus:ring-0 outline-none text-sm text-[#111111] placeholder:text-neutral-400 transition-colors {loginState === 'error' ? 'border-[#EF4444] focus:border-[#EF4444]' : 'border-neutral-200 focus:border-neutral-900'}"
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                onclick={onToggleShowPassword}
                class="absolute right-0 p-1.5 text-neutral-500 hover:text-[#111111] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] rounded-md"
              >
                {#if showPassword}
                  <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                    <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                {:else}
                  <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                {/if}
              </button>
            </div>

            {#if loginState === 'error' && errorMessage}
              <p role="alert" class="text-xs font-medium text-[#EF4444] pt-0.5">
                {errorMessage}
              </p>
            {/if}
          </div>
        {/key}

        <!-- Controls Row -->
        <div class="flex items-center justify-between gap-4 pt-1">
          <label class="inline-flex items-center gap-2.5 cursor-pointer select-none">
            <span class="relative inline-flex items-center justify-center w-4 h-4">
              <input
                type="checkbox"
                checked={rememberMe}
                onchange={(e) => onToggleRemember(e.currentTarget.checked)}
                class="peer sr-only"
              />
              <span
                class="w-4 h-4 rounded-[4px] border border-neutral-300 bg-white peer-checked:bg-[#111111] peer-checked:border-[#111111] peer-focus-visible:ring-2 peer-focus-visible:ring-[#111111] peer-focus-visible:ring-offset-1 transition-colors flex items-center justify-center"
              >
                {#if rememberMe}
                  <svg viewBox="0 0 16 16" class="w-3 h-3 text-white" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <polyline points="3.5 8.5 6.5 11.5 12.5 4.5" />
                  </svg>
                {/if}
              </span>
            </span>
            <span class="text-xs font-medium text-[#111111]">Remember me</span>
          </label>

          <a
            href="/forgot-password"
            onclick={(e) => {
              e.preventDefault();
              onForgotPassword();
            }}
            class="text-xs font-medium text-[#777777] hover:text-[#111111] transition-colors"
          >
            Forgot password?
          </a>
        </div>

        <!-- Action Buttons -->
        <div class="flex flex-col gap-3 pt-2">
          <button
            type="submit"
            disabled={loading}
            class="w-full h-12 rounded-full bg-[#111111] text-white text-sm font-semibold hover:bg-neutral-800 active:scale-[0.99] disabled:opacity-80 transition-all inline-flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2"
          >
            {#if loading}
              <svg class="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" />
                <path class="opacity-90" fill="currentColor" d="M4 12a8 8 0 018-8v3a5 5 0 00-5 5H4z" />
              </svg>
              <span>Logging in...</span>
            {:else if loginState === 'success'}
              <svg viewBox="0 0 24 24" class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              <span>Signed in</span>
            {:else}
              <span>Log In</span>
            {/if}
          </button>

          <button
            type="button"
            onclick={onGoogleLogin}
            class="w-full h-12 rounded-full bg-[#F5F5F7] text-[#111111] text-sm font-medium hover:bg-neutral-200/80 active:scale-[0.99] transition-all inline-flex items-center justify-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111] focus-visible:ring-offset-2"
          >
            <svg viewBox="0 0 24 24" class="w-4 h-4 shrink-0" aria-hidden="true">
              <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65Z" />
              <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3a7.17 7.17 0 0 1-10.67-3.77H1.4v3.09A12 12 0 0 0 12 24Z" />
              <path fill="#FBBC05" d="M5.39 14.32a7.2 7.2 0 0 1 0-4.64V6.59H1.4a12 12 0 0 0 0 10.82l3.99-3.09Z" />
              <path fill="#EA4335" d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.4 6.59l3.99 3.09A7.17 7.17 0 0 1 12 4.75Z" />
            </svg>
            <span>Log in with Google</span>
          </button>
        </div>
      </form>

      <!-- Quick Demo Sign-In -->
      <div class="pt-4 border-t border-neutral-200/80">
        <p class="text-[11px] font-medium uppercase tracking-wider text-[#777777] mb-2.5">Quick Demo Sign-In</p>
        <div class="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={loading}
            onclick={() => onQuickLogin('maya@skillsphere.dev', 'SkillSphere2026!')}
            class="h-10 px-3 rounded-full border border-neutral-200 bg-[#F5F5F7] hover:bg-neutral-200/80 text-xs font-medium text-[#111111] transition-colors disabled:opacity-60"
          >
            User (Maya Lin)
          </button>
          <button
            type="button"
            disabled={loading}
            onclick={() => onQuickLogin('admin@skillsphere.dev', 'SkillSphere2026!')}
            class="h-10 px-3 rounded-full border border-neutral-200 bg-[#F5F5F7] hover:bg-neutral-200/80 text-xs font-medium text-[#111111] transition-colors disabled:opacity-60"
          >
            Admin Console
          </button>
        </div>
      </div>

      <!-- Footer -->
      <p class="text-center text-xs text-[#777777]">
        Don't have an account?
        <a
          href="/signup"
          onclick={(e) => {
            e.preventDefault();
            onSignUp();
          }}
          class="font-semibold text-[#111111] hover:underline ml-1"
        >
          Sign Up
        </a>
      </p>
    </div>
  {/if}
</div>

<style>
  .login-field-shake {
    animation: login-shake 0.4s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
  }

  @keyframes login-shake {
    10%,
    90% {
      transform: translate3d(-2px, 0, 0);
    }
    20%,
    80% {
      transform: translate3d(4px, 0, 0);
    }
    30%,
    50%,
    70% {
      transform: translate3d(-6px, 0, 0);
    }
    40%,
    60% {
      transform: translate3d(6px, 0, 0);
    }
  }
</style>
