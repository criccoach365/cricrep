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
- Payment flow (coaches paid by platform)
- Session management (upcoming & history)
- User profile with stats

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

### Screens
- `app/(tabs)/index.tsx` — Discover coaches (search, filters, coach cards)
- `app/(tabs)/sessions.tsx` — My sessions (upcoming + history)
- `app/(tabs)/profile.tsx` — User profile + settings
- `app/coach/[id].tsx` — Coach detail page
- `app/book/[id].tsx` — Session booking flow

### Data
- Mock data in `contexts/AppContext.tsx`
- Persisted in AsyncStorage (sessions, favorites)

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references. This means:

- **Always typecheck from the root** — run `pnpm run typecheck` (which runs `tsc --build --emitDeclarationOnly`). This builds the full dependency graph so that cross-package imports resolve correctly. Running `tsc` inside a single package will fail if its dependencies haven't been built yet.
- **`emitDeclarationOnly`** — we only emit `.d.ts` files during typecheck; actual JS bundling is handled by esbuild/tsx/vite...etc, not `tsc`.
- **Project references** — when package A depends on package B, A's `tsconfig.json` must list B in its `references` array. `tsc --build` uses this to determine build order and skip up-to-date packages.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages that define it
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references
