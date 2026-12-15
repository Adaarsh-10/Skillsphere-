<script lang="ts">
  import { onMount } from 'svelte';
  import ToastHost from './lib/components/ui/ToastHost.svelte';
  import { auth } from './lib/stores/auth.svelte';
  import { router } from './lib/stores/router.svelte';

  import LandingPage from './routes/public/LandingPage.svelte';
  import SignUpPage from './routes/auth/SignUpPage.svelte';
  import LoginPage from './routes/auth/LoginPage.svelte';
  import ForgotPasswordPage from './routes/auth/ForgotPasswordPage.svelte';
  import OnboardingPage from './routes/auth/OnboardingPage.svelte';
  import DashboardPage from './routes/dashboard/DashboardPage.svelte';
  import MyProfilePage from './routes/profile/MyProfilePage.svelte';
  import SettingsPage from './routes/profile/SettingsPage.svelte';
  import SkillManagementPage from './routes/exchange/SkillManagementPage.svelte';
  import FindPartnersPage from './routes/exchange/FindPartnersPage.svelte';
  import PartnerProfilePage from './routes/exchange/PartnerProfilePage.svelte';
  import ExchangeRequestsPage from './routes/exchange/ExchangeRequestsPage.svelte';
  import SessionsPage from './routes/exchange/SessionsPage.svelte';
  import MarketplacePage from './routes/academy/MarketplacePage.svelte';
  import CourseDetailsPage from './routes/academy/CourseDetailsPage.svelte';
  import CourseLearningPage from './routes/academy/CourseLearningPage.svelte';
  import MyLearningPage from './routes/academy/MyLearningPage.svelte';
  import CreatorStudioPage from './routes/academy/CreatorStudioPage.svelte';
  import CheckoutPage from './routes/academy/CheckoutPage.svelte';
  import CommunityDiscoveryPage from './routes/communities/CommunityDiscoveryPage.svelte';
  import CommunityDetailsPage from './routes/communities/CommunityDetailsPage.svelte';
  import MessagesPage from './routes/communication/MessagesPage.svelte';
  import NotificationsPage from './routes/communication/NotificationsPage.svelte';
  import AdminDashboardPage from './routes/admin/AdminDashboardPage.svelte';
  import ModerationPage from './routes/admin/ModerationPage.svelte';
  import TransactionsPage from './routes/admin/TransactionsPage.svelte';

  onMount(() => {
    auth.init();
  });

  const PUBLIC_PATHS = new Set(['/', '/signup', '/login', '/forgot-password']);

  $effect(() => {
    if (!auth.initialized || auth.loading) return;
    const isPublic = PUBLIC_PATHS.has(router.path);
    if (!auth.session && !isPublic) {
      router.navigate('/login', true);
    } else if (auth.session && router.path.startsWith('/admin') && !auth.profile?.capabilities.isAdmin) {
      router.navigate('/dashboard', true);
    }
  });

  const partnerParams = $derived(router.matches('/partners/:username'));
  const courseDetailParams = $derived(router.matches('/academy/courses/:slug'));
  const courseLearnParams = $derived(router.matches('/academy/learn/:slug'));
  const checkoutParams = $derived(router.matches('/checkout/:courseId'));
  const communityParams = $derived(router.matches('/communities/:slug'));
  const messageParams = $derived(router.matches('/messages/:conversationId'));
</script>

<ToastHost />

{#if auth.loading && !PUBLIC_PATHS.has(router.path)}
  <div class="min-h-screen aurora-canvas flex items-center justify-center">
    <div class="w-10 h-10 border-4 border-brand-primary border-t-transparent rounded-full animate-spin"></div>
  </div>
{:else if router.path === '/'}
  <LandingPage />
{:else if router.path === '/signup'}
  <SignUpPage />
{:else if router.path === '/login'}
  <LoginPage />
{:else if router.path === '/forgot-password'}
  <ForgotPasswordPage />
{:else if router.path === '/onboarding'}
  <OnboardingPage />
{:else if router.path === '/dashboard'}
  <DashboardPage />
{:else if router.path === '/profile'}
  <MyProfilePage />
{:else if router.path === '/settings'}
  <SettingsPage />
{:else if router.path === '/skills'}
  <SkillManagementPage />
{:else if router.path === '/partners'}
  <FindPartnersPage />
{:else if partnerParams}
  <PartnerProfilePage username={partnerParams.username} />
{:else if router.path === '/requests'}
  <ExchangeRequestsPage />
{:else if router.path === '/sessions'}
  <SessionsPage />
{:else if router.path === '/academy'}
  <MarketplacePage />
{:else if courseDetailParams}
  <CourseDetailsPage slug={courseDetailParams.slug} />
{:else if courseLearnParams}
  <CourseLearningPage slug={courseLearnParams.slug} />
{:else if router.path === '/my-learning'}
  <MyLearningPage />
{:else if router.path === '/creator/courses' || router.path.startsWith('/creator/courses/')}
  <CreatorStudioPage />
{:else if checkoutParams}
  <CheckoutPage courseId={checkoutParams.courseId} />
{:else if router.path === '/communities'}
  <CommunityDiscoveryPage />
{:else if communityParams}
  <CommunityDetailsPage slug={communityParams.slug} />
{:else if router.path === '/messages'}
  <MessagesPage />
{:else if messageParams}
  <MessagesPage conversationId={messageParams.conversationId} />
{:else if router.path === '/notifications'}
  <NotificationsPage />
{:else if router.path === '/admin'}
  <AdminDashboardPage />
{:else if router.path === '/admin/moderation'}
  <ModerationPage />
{:else if router.path === '/admin/transactions'}
  <TransactionsPage />
{:else}
  <LandingPage />
{/if}
