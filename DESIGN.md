# SkillSphere — Design System (`DESIGN.md`)

> **Source of Truth:** Google Stitch Project `SkillSphere Learning Platform Landing Page` (`projects/2672852758246868524`, Design System node `node_1484879078839280715`)  
> **Scope:** Extracted directly from the Stitch Tailwind configuration, CSS rules, and approved screen HTML (`Landing Page`, `Dashboard`, `Login`, and all 25 project screens).  
> **Product Tagline:** *Learn. Teach. Exchange. Grow.*

---

## 1. Color Palette & Design Tokens

Stitch replaces the earlier purple/aurora palette with a high-contrast **Crisp Bento & Cobalt** system: clean `#F6F7FB` canvas, `#FFFFFF` cards with `#E5E7EB` / `#111827` borders, vibrant `#2563EB` primary actions, and energetic accent tokens (`lime`, `coral`, and `bento-*` pastels).

### Brand & Accent Colors
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `primary` | `#2563EB` | Primary CTAs, active icons, progress bars, links |
| `primary-hover` | `#1D4ED8` | Hover state for primary buttons |
| `primary-container` | `#EFF6FF` | Active sidebar item background, subtle badges, selection |
| `on-primary` | `#FFFFFF` | Text/icons on `primary` |
| `on-primary-container` | `#1E3A8A` | Text/icons on `primary-container` |
| `secondary` | `#D93F1E` | Secondary accent |
| `on-secondary` | `#060606` | Text on `secondary` |
| `coral` | `#FF5A36` | High-energy icon badges & highlight accents |
| `on-coral` | `#111827` | Text/icons on `coral` |
| `coral-container` | `#FFEDE9` | Bento KPI card fill (e.g., Completed Sessions) |
| `on-coral-container` | `#8C1900` | Text on `coral-container` |
| `lime` | `#BDF531` | High-visibility action CTA (`Complete Your Profile`) & icon badges |
| `on-lime` | `#111827` | Text/icons on `lime` |
| `lime-container` | `#ECFCCB` | Bento KPI card fill (e.g., Learning Hours) |
| `on-lime-container` | `#263500` | Text on `lime-container` |

### Bento Surface Pastels
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `bento-sky` | `#DCF0FF` | Bento metric card (e.g., Enrolled Courses) |
| `bento-lavender` | `#EAE6FF` | Bento metric card (e.g., Active Skill Exchanges) |
| `bento-pink` | `#FCE7F3` | Highlight bento card |
| `bento-cream` | `#FEF3C7` | Highlight bento card |

### Neutrals, Surfaces & Dark Player Tokens
| Token | Hex | Usage |
| :--- | :--- | :--- |
| `surface-canvas` | `#F6F7FB` | Page background canvas |
| `surface` | `#FFFFFF` | Primary cards, sidebar, topbar, modals |
| `surface-subtle` | `#F1F3F9` | Nested cards, inputs, search bars, hover rows |
| `on-surface` | `#111827` | Primary headings and body text |
| `on-surface-variant` | `#4B5563` | Secondary descriptions and inactive nav labels |
| `on-surface-muted` | `#525866` | Captions, timestamps, placeholders |
| `outline` | `#E5E7EB` | Default 1px card, header, and divider borders |
| `outline-strong` | `#111827` | High-contrast button borders and auth input borders |
| `ink-950` | `#111827` | Dark ink / high-contrast surface |
| `ink-800` | `#1F2937` | Secondary dark surface |
| `player-bg` | `#111827` | Course Learning video player background |
| `player-surface` | `#1F2937` | Course Learning player control surface |
| `on-player` | `#F8FAFC` | Text/icons inside dark video player |

### Semantic Status Colors
| Token | Base | Container | On-Container |
| :--- | :--- | :--- | :--- |
| `success` | `#0E5C45` | `#E6F7F1` | `#0E5C45` |
| `warning` | `#B7791F` | `#FEF5E7` | `#7A4F10` |
| `error` | `#C24155` | `#FDECEF` | `#8A2435` |
| `info` | `#2563EB` | `#DBEAFE` | `#1E3A8A` |

### Auth Brand Panel Gradients & Glass
Used on split-screen auth layouts (`Login`, `Registration`, `Password Recovery`):
- `.brand-purple-gradient`: `radial-gradient(ellipse at 18% 15%, rgba(77, 215, 232, 0.18), transparent 45%), radial-gradient(ellipse at 85% 85%, rgba(91, 75, 219, 0.35), transparent 50%), linear-gradient(145deg, #1E3A8A 0%, #1D4ED8 55%, #2563EB 100%)`
- `.glass-brand-card`: `background: rgba(25, 18, 82, 0.48); border: 1px solid rgba(255, 255, 255, 0.22); backdrop-filter: blur(14px);`

---

## 2. Typography System

- **Font Family**: `"Inter", sans-serif` across all semantic font roles (`display`, `headline`, `title`, `body`, `label`), loaded at weights `400`, `500`, `600`, `700`, `800`.
- **Iconography**: `Material Symbols Outlined` (`wght,FILL@100..700,0..1`, `display=block`), with active navigation icons using `font-variation-settings: 'FILL' 1;`.
- **Numeric Alignment**: `tabular-nums` applied to all KPI metrics, match percentages, timestamps, and progress counters.

---

## 3. Font Sizes & Font Weights

| Token | Font Size | Line Height | Letter Spacing | Font Weight |
| :--- | :--- | :--- | :--- | :--- |
| `display-lg` | `56px` | `64px` | `-1.8px` | `700` |
| `display-lg-mobile` | `32px` | `38px` | `-0.9px` | `700` |
| `headline-lg` | `28px` | `36px` | `-0.5px` | `700` |
| `headline-lg-mobile` | `24px` | `32px` | `-0.4px` | `700` |
| `headline-md` | `24px` | `32px` | `-0.4px` | `700` |
| `headline-sm` | `18px` | `26px` | `-0.2px` | `700` |
| `title-md` | `16px` | `24px` | `-0.1px` | `600` |
| `body-lg` | `16px` | `24px` | `0px` | `400` |
| `body-md` | `14px` | `20px` | `0px` | `400` |
| `label-lg` | `14px` | `20px` | `0px` | `600` |
| `label-md` | `13px` | `18px` | `0px` | `600` |
| `label-sm` | `12px` | `16px` | `0.1px` | `500` |

---

## 4. Spacing & Layout Rules

### Spacing Tokens
| Token | Value | Token | Value |
| :--- | :--- | :--- | :--- |
| `gutter-xs` | `4px` | `section-sm` | `32px` |
| `gutter-sm` | `8px` | `section-md` | `48px` |
| `gutter-md` | `12px` | `section-lg` | `64px` |
| `gutter-lg` | `16px` | `section-xl` | `80px` |
| `gutter-xl` | `24px` | | |

### Container & Grid Rules
- **Max Container Width**: `max-w-7xl mx-auto` (`1280px`) with `px-gutter-lg md:px-gutter-xl` (app workspace) or `px-gutter-lg md:px-section-md` (public landing).
- **Dashboard Content Grid**: `grid-cols-1 xl:grid-cols-12 gap-gutter-xl` with `xl:col-span-8` primary column (recommendations, continue learning) and `xl:col-span-4` secondary column (upcoming sessions, community activity).
- **KPI Row**: `grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-lg items-stretch`.
- **Auth Split Layout**: `grid-cols-1 lg:grid-cols-12` (`lg:col-span-5` brand panel + `lg:col-span-7` centered `max-w-[480px]` form card).

---

## 5. Border Radius & Card Styles

### Border Radius Tokens
- `sm`: `8px` (badges, dropdown items, icon containers)
- `DEFAULT` / `md`: `12px` (buttons, inputs, nested cards, nav items)
- `lg`: `16px` (elevated feature cards, dropdowns)
- `xl`: `20px` (section containers, bento KPI cards, auth card, hero media)
- `full`: `9999px` (pill CTAs, search bar, avatars, status pills)

### Card Archetypes
1. **Section Container Card**: `bg-surface border border-outline rounded-xl p-gutter-xl shadow-sm`
2. **Nested / Elevated Item Card**: `bg-surface-subtle border border-outline rounded-lg p-gutter-lg`
3. **Bento Metric Card**: `bg-bento-lavender` / `bg-bento-sky` / `bg-coral-container` / `bg-lime-container` + `border border-outline rounded-xl p-gutter-lg` with white or accent icon badge (`w-9 h-9 rounded-md`) and pill trend chip (`bg-surface rounded-full`).
4. **Course / Media Card**: `border border-outline rounded-lg overflow-hidden bg-surface-subtle` with `h-36` top thumbnail image.

---

## 6. Sidebar & Navigation Design

### Authenticated Workspace (`AppShell`)
- **Left Sidebar (`#app-sidebar`)**:
  - Width `w-64` (`256px`), `bg-surface border-r border-outline p-gutter-lg`, fixed off-canvas on mobile (`-translate-x-full lg:translate-x-0`) with `#sidebar-backdrop` (`bg-on-surface/40`), static full-height on `lg+`.
  - Brand header with `32×32` `LogoMark` (`text-primary`) + `SkillSphere` (`font-headline text-title-md`).
  - Nav items: `min-h-[40px] px-gutter-md rounded-md font-label text-label-md`.
    - Active: `bg-primary-container text-on-primary-container` + filled icon (`text-primary`, `'FILL' 1`).
    - Inactive: `text-on-surface-variant hover:bg-surface-subtle hover:text-on-surface`.
    - Badges: `px-gutter-sm py-gutter-xs rounded-full bg-primary-container text-on-primary-container text-label-sm tabular-nums`.
  - Bottom Logout link: `border-t border-outline`, `hover:bg-error-container hover:text-on-error-container`.
- **Topbar**:
  - `sticky top-0 z-20 bg-surface border-b border-outline px-gutter-lg md:px-gutter-xl py-gutter-md`.
  - Left: Mobile menu button (`lg:hidden`) + rounded-full search input (`min-h-[40px] pl-10 rounded-full bg-surface-subtle border border-outline`).
  - Right: `40×40` circular icon buttons (`rounded-full border border-outline bg-surface`) for Notifications (blue unread dot) and Messages (green unread dot), plus pill Profile Dropdown (`Maya Lin` + avatar + `expand_more`).

### Public Header (`PublicNavbar`)
- `sticky top-0 z-40 bg-surface-canvas/95 border-b border-outline`, `h-[88px]`, `max-w-7xl mx-auto`.
- Centered nav links (`Home`, `Skill Exchange`, `Academy`, `Communities`, `About`) + pill `Login` (secondary) and `Get Started` (primary) buttons.

---

## 7. Buttons, Inputs & Reusable UI Patterns

### Buttons & Transitions
- **Timing**: `200ms` (`state-change`), `220ms` (`card-hover`), `250ms` (`surface-enter`) with `cubic-bezier(0.16, 1, 0.3, 1)`.
- **Primary Button**: `min-h-[44px]` (or `56px` hero / `36px`–`40px` compact card), `bg-primary text-on-primary hover:bg-primary-hover`, `rounded-full` (public) or `rounded-md` (workspace), `border border-outline-strong` on public CTAs, `active:scale-[0.98]`.
- **Secondary Button**: `bg-surface` or `bg-transparent text-on-surface border border-outline-strong hover:bg-surface-subtle`.
- **Compound Arrow CTA (`button-with-icon`)**: `rounded-full bg-primary text-on-primary pl-gutter-xl pr-gutter-xs min-h-[56px]` with inner `w-11 h-11 rounded-full bg-surface text-on-surface` containing `arrow_outward` that rotates `45deg` on hover.
- **Lime Accent CTA**: `bg-lime hover:bg-lime-container text-on-lime rounded-md font-label text-label-md`.

### Inputs & Banners
- **Form Input**: `min-h-[44px] px-gutter-lg py-gutter-sm rounded-md bg-surface-subtle border border-outline-strong text-on-surface text-body-md focus:border-primary focus:bg-surface focus:ring-2 focus:ring-primary/20`.
- **Search Input**: `min-h-[40px] pl-10 rounded-full bg-surface-subtle border border-outline`.
- **Status Banners**: `rounded-md p-gutter-lg` with `bg-error-container border-error/30 text-on-error-container` or `bg-success-container border-success/30 text-on-success-container`.
- **Progress Bar**: `w-full h-2 bg-outline rounded-full overflow-hidden` with `bg-primary rounded-full` fill.

---

## 8. Page Layouts & Component Hierarchy

1. **Public Marketing (`LandingPage`)**: Sticky `PublicNavbar` → 12-col asymmetric 3-column Hero (`3 + 5 + 4` with portraits, `48.5K+` avatar stack, display headline, compound CTA, trust strip) → *How It Works* 3-card grid → *Platform Capabilities* → *Popular Skills* → *Testimonials* → Footer.
2. **Auth Split (`Login`, `Registration`, `Password Recovery`)**: `lg:col-span-5` gradient brand panel (logo, tagline, collaborative photo, glass workspace note) + `lg:col-span-7` centered `max-w-[480px]` form card.
3. **App Workspace (`Dashboard` & Member Pages)**: Left `256px` sidebar + sticky topbar + `max-w-7xl` main area with welcome header, 4-col Bento KPI grid, and `8/4` content split.
4. **Course Learning Player**: Uses dark player surface tokens (`player-bg` `#111827`, `player-surface` `#1F2937`, `on-player` `#F8FAFC`) for distraction-free video playback alongside curriculum sidebar.

---

## 9. Responsive Design Patterns

- **Breakpoints**: Tailwind defaults (`sm: 640px`, `md: 768px`, `lg: 1024px`, `xl: 1280px`).
- **Typography Scaling**: `text-display-lg-mobile md:text-display-lg` (`32px → 56px`), `text-headline-lg-mobile md:text-headline-lg` (`24px → 28px`).
- **Navigation Adaptation**:
  - Public header collapses nav links & action buttons below `md`/`lg` into `#mobile-menu-toggle` + `#mobile-menu` drawer.
  - Workspace sidebar slides off-canvas below `lg` (`-translate-x-full lg:translate-x-0`) with backdrop overlay and mobile hamburger trigger.
- **Grid Collapse**: Multi-column Bento KPIs (`1 → 2 → 4`), match cards (`1 → 3`), and `8/4` workspace splits (`1 → 12`) stack vertically on mobile.

---

## 10. Screen-to-Screen Navigation Structure

- **Public Entry (`/`)** → `Login (/login)` / `Get Started (/signup)` / `Go to Dashboard (/dashboard)`
- **Auth Flow**: `Login` ↔ `Registration` ↔ `Password Recovery` → `Onboarding Wizard (/onboarding)` → `Dashboard (/dashboard)`
- **Workspace Sidebar Hub** connects all core member areas:
  - `Overview (/dashboard)` → quick links to `Skill Exchange (/skills)`, `Find Mentors (/partners)`, `My Sessions (/sessions)`, `My Learning (/my-learning)`, `Communities (/communities)`
  - `Academy (/academy)` → `Course Details (/academy/courses/:slug)` → `Checkout (/checkout/:courseId)` or `Course Learning (/academy/learn/:slug)`
  - `Creator Studio (/creator/courses)`
  - `Messages (/messages)` & `Notifications (/notifications)` (also accessible from Topbar icon buttons)
  - `My Profile (/profile)` & `Settings (/settings)` (also accessible from Topbar profile dropdown)
- **Admin Console (`/admin`)**: Guarded admin shell linking `Admin Dashboard (/admin)`, `User Management & Moderation (/admin/moderation)`, and `Transactions & Payments (/admin/transactions)`, with `Back to App (/dashboard)`.
