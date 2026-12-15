# SkillSphere — Stitch Screen to Application Route Mapping

> **Source Project:** `SkillSphere Learning Platform Landing Page` (`projects/2672852758246868524`)  
> **Total Stitch Screens:** 25 (`DESKTOP`, `DESIGN`)  
> **Total Existing App Routes:** 26 (25 direct Stitch counterparts + `/settings` sharing the workspace/profile design system)

---

## Complete Screen Mapping

| # | Stitch Screen Title | Stitch Screen ID | Stitch Size | Existing Route | Existing Svelte Page (`frontend/src/routes/...`) |
| :-: | :--- | :--- | :--- | :--- | :--- |
| 1 | **SkillSphere Landing Page** | `node_1503376439183456810` | `1280×3359` | `/` | `public/LandingPage.svelte` |
| 2 | **SkillSphere Registration** | `node_9346798481082884832` | `1280×1024` | `/signup` | `auth/SignUpPage.svelte` |
| 3 | **SkillSphere Login** | `node_17720298174768049080` | `1280×1024` | `/login` | `auth/LoginPage.svelte` |
| 4 | **SkillSphere Password Recovery** | `node_13128609821411932866` | `1280×1024` | `/forgot-password` | `auth/ForgotPasswordPage.svelte` |
| 5 | **SkillSphere Onboarding Wizard** | `node_12342291633819114436` | `1280×1024` | `/onboarding` | `auth/OnboardingPage.svelte` |
| 6 | **SkillSphere Dashboard** | `node_5302183820875045301` | `1280×1379` | `/dashboard` | `dashboard/DashboardPage.svelte` |
| 7 | **SkillSphere User Profile** | `node_12391098752667707308` | `1280×1377` | `/profile` | `profile/MyProfilePage.svelte` |
| 8 | **SkillSphere Skill Management** | `node_3682234251263490489` | `1280×1025` | `/skills` | `exchange/SkillManagementPage.svelte` |
| 9 | **SkillSphere Find Skill Partners** | `node_18137495569948140512` | `1280×1359` | `/partners` | `exchange/FindPartnersPage.svelte` |
| 10 | **SkillSphere Mentor Profile** | `node_16941034146299990734` | `1280×1568` | `/partners/:username` | `exchange/PartnerProfilePage.svelte` |
| 11 | **SkillSphere Exchange Requests** | `node_5762585935459127598` | `1280×1024` | `/requests` | `exchange/ExchangeRequestsPage.svelte` |
| 12 | **SkillSphere Session Management** | `node_10628340182306999563` | `1280×1024` | `/sessions` | `exchange/SessionsPage.svelte` |
| 13 | **SkillSphere Academy Marketplace** | `node_14069750174591601515` | `1280×1721` | `/academy` | `academy/MarketplacePage.svelte` |
| 14 | **SkillSphere Course Details** | `node_1251352167022026975` | `1280×1949` | `/academy/courses/:slug` | `academy/CourseDetailsPage.svelte` |
| 15 | **SkillSphere Course Learning** | `node_6633171351240828979` | `1280×1024` | `/academy/learn/:slug` | `academy/CourseLearningPage.svelte` |
| 16 | **SkillSphere My Learning** | `node_3997524538007203795` | `1280×1092` | `/my-learning` | `academy/MyLearningPage.svelte` |
| 17 | **SkillSphere Course Creator Studio** | `node_12869392013240505506` | `1280×1141` | `/creator/courses` | `academy/CreatorStudioPage.svelte` |
| 18 | **SkillSphere Academy Checkout** | `node_149529597320053318` | `1280×1024` | `/checkout/:courseId` | `academy/CheckoutPage.svelte` |
| 19 | **SkillSphere Learning Communities** | `node_5393642632285008286` | `1280×1196` | `/communities` | `communities/CommunityDiscoveryPage.svelte` |
| 20 | **SkillSphere Community Details** | `node_8108735933367116611` | `1280×1631` | `/communities/:slug` | `communities/CommunityDetailsPage.svelte` |
| 21 | **SkillSphere Messages** | `node_14015011666671713097` | `1280×1024` | `/messages` & `/messages/:conversationId` | `communication/MessagesPage.svelte` |
| 22 | **SkillSphere Notifications** | `node_367340560271293957` | `1280×1185` | `/notifications` | `communication/NotificationsPage.svelte` |
| 23 | **SkillSphere Admin Dashboard** | `node_547525684447256746` | `1280×1313` | `/admin` | `admin/AdminDashboardPage.svelte` |
| 24 | **SkillSphere User Management & Moderation** | `node_2536692290792238352` | `1280×1024` | `/admin/moderation` | `admin/ModerationPage.svelte` |
| 25 | **SkillSphere Transactions & Payments** | `node_11334081363098081433` | `1280×1324` | `/admin/transactions` | `admin/TransactionsPage.svelte` |

---

## Existing Route Without a Standalone Stitch Screen

| Existing Route | Existing Svelte Page | Notes |
| :--- | :--- | :--- |
| `/settings` | `profile/SettingsPage.svelte` | Linked in the Stitch Dashboard sidebar (`#settings`). Does not have a separate Stitch canvas screen; will be styled using the Stitch `DESIGN.md` tokens, `AppShell`, and `User Profile` form/card patterns without inventing new features. |

---

## Canvas Design System Reference
- **Design System Node:** `SkillSphere - Design System` (`node_1484879078839280715`, `960×1440`, `DESIGN_SYSTEM_INSTANCE`)
- **Extracted Specification:** See [DESIGN.md](file:///e:/S6%20MP/skillsphere%20%20MP/DESIGN.md)
