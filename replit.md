# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   ├── api-server/         # Express API server
│   └── mobile/             # CricCoach Expo app
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts (single workspace package)
│   └── src/                # Individual .ts scripts, run via `pnpm --filter @workspace/scripts run <script>`
├── pnpm-workspace.yaml     # pnpm workspace (artifacts/*, lib/*, lib/integrations/*, scripts)
├── tsconfig.base.json      # Shared TS options (composite, bundler resolution, es2022)
├── tsconfig.json           # Root TS project references
└── package.json            # Root package with hoisted devDeps
```

## CricCoach App (`artifacts/mobile`)

An Uber-like cricket coaching marketplace app for India and Australia.

### Features
- Browse 8 highly-rated cricket coaches in India and Australia
- Search by name/location, filter by country and specialty
- Coach profile pages with bio, certifications, reviews
- Session booking with date/time/location selection
- Tier-based surge pricing engine (4 tiers, surge multipliers, add-ons)
- Instant Book (auto-assign highest-tier available coach)
- Session management (upcoming & history)
- User profile with complete editing
- Authentication (sign up, sign in, sign out with AsyncStorage)
- Coach onboarding wizard (8-step application)
- Admin dashboard (review, approve with tier, reject, request changes)

### Tech Stack
- **Framework**: Expo SDK 54 + Expo Router (file-based)
- **State**: React Context + AsyncStorage
- **UI**: React Native StyleSheet, react-native-reanimated, expo-haptics
- **Icons**: @expo/vector-icons (Ionicons, MaterialCommunityIcons)
- **Font**: Inter (all weights)
- **Tabs**: NativeTabs with liquid glass on iOS 26+, classic BlurView tabs as fallback

### Colors
- Primary: Forest Green `#1A6B3C`
- Gold: `#D4A017`
- Navy: `#0D1B2A`
- Tier 1: Gray `#64748B`, Tier 2: Blue `#0284C7`, Tier 3: Green `#1A6B3C`, Tier 4: Gold `#D4A017`

### Auth System
- **AuthContext** (`contexts/AuthContext.tsx`) - manages user auth state
- AsyncStorage keys: `auth_session` (current session), `auth_users` (registered users)
- Demo account seeded: email `alex@example.com`, password `demo123`
- Sign up creates user → auto sign in → redirect to main app
- Sign out clears session → redirect to welcome screen
- UserProfile type: id, name, email, phone, avatar, country, city, dateOfBirth, gender, bio, memberSince, preferredLocation, notificationsEnabled, language

### Screens
- `app/(auth)/welcome.tsx` — Welcome/landing screen with CTA buttons
- `app/(auth)/sign-in.tsx` — Sign in with email/password + demo access
- `app/(auth)/sign-up.tsx` — Create account (name, email, phone, country, city, password)
- `app/(tabs)/index.tsx` — Discover coaches (search, filters, coach cards)
- `app/(tabs)/sessions.tsx` — My sessions (upcoming + history)
- `app/(tabs)/profile.tsx` — User profile + settings + admin/coach entry points
- `app/coach/[id].tsx` — Coach detail page
- `app/book/[id].tsx` — Session booking flow
- `app/edit-profile.tsx` — Full profile editing (personal info, location, preferences)
- `app/coach-onboarding/index.tsx` — 8-step coach application wizard
- `app/admin/index.tsx` — Admin dashboard (pending queue, filter tabs, stats)
- `app/admin/review/[id].tsx` — Review coach application (approve/reject/request changes)

### Contexts
- **AuthContext** — authentication (sign up, sign in, sign out, profile updates)
- **AppContext** — coaches, sessions, favorites, country selection, instant book
- **OnboardingContext** — coach applications, admin actions (approve/reject/request changes)

### Data
- Mock coaches in `contexts/AppContext.tsx` (8 coaches, India + Australia)
- Mock pending applications in `contexts/OnboardingContext.tsx` (3 applications)
- Persisted in AsyncStorage: `auth_session`, `auth_users`, `sessions_v2`, `favorites`, `myCoachApplication`

### Pricing Engine (`utils/pricing.ts`)
- 4 Tiers: T1 ₹500/A$30, T2 ₹1500/A$60, T3 ₹3000/A$130, T4 ₹8000/A$250
- Surge: peak hours +20%, weekends +10%, metro city +20-25%, high demand 1.5×, low demand 0.85×, 4.8+ rating +10%
- Add-ons: Video ₹500/A$20, Bowling Machine ₹300/A$10, Fitness ₹400/A$15
- 20% platform commission; coach receives 80%

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references. This means:

- **Always typecheck from the root** — run `pnpm run typecheck` (which runs `tsc --build --emitDeclarationOnly`). This builds the full dependency graph so that cross-package imports resolve correctly. Running `tsc` inside a single package will fail if its dependencies haven't been built yet.
- **`emitDeclarationOnly`** — we only emit `.d.ts` files during typecheck; actual JS bundling is handled by esbuild/tsx/vite...etc, not `tsc`.
- **Project references** — when package A depends on package B, A's `tsconfig.json` must list B in its `references` array. `tsc --build` uses this to determine build order and skip up-to-date packages.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages that define it
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references
