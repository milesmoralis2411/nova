# Architecture

Nova is built on a **feature-first** architecture: each product capability owns its UI, server actions, queries, schemas, and types. Cross-cutting primitives (design system, Supabase clients, utilities) live in shared folders. This keeps features isolated and independently evolvable as the product grows through the phased roadmap.

## Directory layout

```
src/
├── app/                          # Next.js App Router
│   ├── layout.tsx                # Root layout: fonts, metadata, providers
│   ├── globals.css               # Tailwind layers + design tokens (HSL vars)
│   ├── page.tsx                  # Marketing landing page
│   ├── not-found.tsx
│   ├── (auth)/                   # Route group with the split-screen auth layout
│   │   ├── login, signup, forgot-password, reset-password
│   ├── auth/callback/route.ts    # OAuth / email code exchange → session cookie
│   └── dashboard/                # Protected app shell
│       ├── layout.tsx            # Sidebar + topbar
│       ├── page.tsx              # Overview
│       ├── projects, templates, activity, usage, deployments, settings, profile
│       ├── loading.tsx / error.tsx
│
├── components/
│   ├── ui/                       # shadcn/ui primitives (Radix-based)
│   ├── providers/                # Theme, TanStack Query, Tooltip, Toaster
│   └── shared/                   # Logo, ThemeToggle, etc.
│
├── features/                     # Feature-first modules
│   ├── auth/                     # schemas · actions · queries · components
│   ├── dashboard/                # shell: sidebar, topbar, user menu, nav config
│   ├── projects/                 # actions · queries · schemas · types · components
│   ├── chat/                     # generation hook · chat panel · markdown · composer
│   ├── workspace/                # builder: queries · service · files context · actions
│   │                             #   components/{editor (Monaco), preview (Sandpack), explorer}
│   ├── templates/                # data + card + one-click generate
│   ├── usage/                    # service · queries · meter · constants
│   ├── activity/                 # service · queries · item
│   ├── settings/                 # actions + cards
│   └── marketing/                # landing sections
│
├── lib/ai/                       # provider selection · prompts · gen schema · offline mock
│
├── lib/
│   ├── supabase/                 # client (browser) · server · middleware helper
│   ├── constants.ts              # APP_*, ROUTES, SITE_URL
│   └── utils.ts                  # cn(), date/format helpers
│
├── types/
│   └── database.ts               # Hand-maintained mirror of the SQL schema
│
└── middleware.ts                 # Session refresh + route protection
```

## Layering & data flow

```
Server Component (page)  ──►  feature/queries.ts  ──►  supabase/server client  ──►  Postgres (RLS)
        │
        ▼
Client Component  ──►  feature/actions.ts (Server Action, "use server")  ──►  supabase/server client
        │                         │
        │                         └─►  revalidatePath() to refresh RSC data
        ▼
TanStack Query (client cache for interactive lists)
```

- **Reads** happen in Server Components via `features/*/queries.ts`, which use the request-scoped server client. `getCurrentUser()` is wrapped in React `cache()` so multiple components share one round-trip.
- **Writes** happen through Server Actions in `features/*/actions.ts`. Every action re-validates input with Zod, re-checks the user with `requireUser()`, performs the mutation, logs activity, and calls `revalidatePath()`.
- **Authorization** is enforced twice: in the app (owner checks + middleware) and in the database (Row Level Security). RLS is the source of truth.

## The three Supabase clients

| File                       | Runtime            | Used by                                   |
| -------------------------- | ------------------ | ----------------------------------------- |
| `lib/supabase/client.ts`   | Browser            | Client Components (OAuth start, realtime) |
| `lib/supabase/server.ts`   | Server (RSC/action)| Server Components, actions, route handlers|
| `lib/supabase/middleware.ts` | Edge middleware  | Session refresh + redirects               |

All three are generically typed with `Database` from `types/database.ts`, so queries, inserts, and updates are fully type-checked end-to-end.

> **Version note:** `@supabase/ssr` must stay aligned with `@supabase/supabase-js` (ssr ≥ 0.12 for supabase-js ≥ 2.108). A mismatch silently collapses table types to `never`.

## Data model

| Table            | Purpose                                              | Key columns                                             |
| ---------------- | ---------------------------------------------------- | ------------------------------------------------------- |
| `profiles`         | 1:1 with `auth.users`, auto-created via trigger    | `id`, `email`, `full_name`, `avatar_url`                |
| `projects`         | A user's generated sites                           | `owner_id`, `name`, `slug`, `status`, `is_favorite`, `is_archived` |
| `usage_counters`   | One row per user per month                         | `owner_id`, `period_start`, `ai_messages`, `tokens_used`|
| `activity_log`     | Append-only audit feed for the dashboard           | `owner_id`, `project_id`, `type`, `message`             |
| `project_files`    | Current file tree — one row per path               | `project_id`, `path` (unique), `content`, `language`    |
| `project_versions` | Immutable snapshot after each generation           | `project_id`, `version`, `summary`, `snapshot` (jsonb)  |
| `messages`         | Chat history per project                           | `project_id`, `role`, `content`, `version_id`           |

Enums: `project_status`, `project_visibility`, `deployment_status`, `message_role`, `message_status`. A `set_updated_at()` trigger maintains `updated_at`; `handle_new_user()` creates a profile on sign-up. Future tables (`deployments`) land in Phase 4.

## AI code generation (Phase 2)

```
Composer ─► useGeneration (experimental_useObject)
             │  POST /api/projects/[id]/generate  { prompt }
             ▼
        streamObject({ model, schema: generationSchema, system, prompt })
             │  ← deep-partial GenerationResult streams to the client (live file progress)
             ▼ onFinish (server)
        applyGeneration(): upsert/delete project_files · write project_versions
                           snapshot · insert user+assistant messages · bump usage
```

- **Contract.** The model must return `{ summary, files: [{ path, action, content, language }] }` (`lib/ai/schema.ts`). On the first turn it scaffolds a full app; on edits it returns **only** changed files, so unaffected files are preserved — the "detect which files need changes" requirement.
- **Providers.** `lib/ai/provider.ts` selects Gemini → Claude from env keys. `lib/ai/mock.ts` is a deterministic fallback used when no key is set, streamed and persisted through the exact same path so behaviour is identical offline.
- **Streaming UX.** The client renders the deep-partial object as a live "writing files…" view, then `router.refresh()` swaps in the persisted messages/files once `applyGeneration` commits.

## Workspace IDE (Phase 3)

The `/workspace/[id]` route is a full-screen builder split into **Chat ▏ Builder**. The Builder panel toggles between **Preview** and **Code**, both driven by one source of truth:

```
WorkspaceFilesProvider (editable file state: content, dirty, open tabs, active)
   ├─ FileExplorer   — tree, search, create/rename/delete (server actions + RLS)
   ├─ EditorPanel    — Monaco (multi-tab, unsaved dots, Ctrl+S save, format)
   └─ PreviewPanel   — Sandpack (device frames, refresh, debounced live reload)
```

- **Single files context** (`hooks/use-workspace-files.tsx`) keeps the explorer, editor, and preview in sync. It seeds from the server tree and **re-syncs** when `serverSignature` changes after a generation, preserving open tabs where possible.
- **Monaco & Sandpack are loaded via `next/dynamic({ ssr: false })`** so they never run on the server and stay out of the initial workspace bundle (code-split on demand).
- **Sandpack** uses the `react-ts` template; `lib/sandpack.ts` injects a `/public/index.html` shell that loads **Tailwind via CDN** plus a React entry, and a placeholder `App` when the project is empty. Preview input is **debounced** (600 ms) to avoid recompiling on every keystroke.
- **File mutations** go through `features/workspace/actions.ts` (`create`/`rename`/`delete`/`updateFileContent`), each re-validated with Zod and owner-scoped; the context updates optimistically so the editor never loses focus.

> **React 19 peers.** Monaco and Sandpack still declare React 16–18 peers. `.npmrc` sets `legacy-peer-deps=true` so `npm install` / `npm ci` (incl. Vercel) resolve cleanly.

## Version history & export (Phase 4)

- **Snapshots.** `applyGeneration` writes a `project_versions` row with a full jsonb snapshot on every turn. `version-actions.ts` adds `restoreVersion` (replaces the file tree with a snapshot and records the restore as a *new* version, so nothing is lost) and `deleteVersion`.
- **Diffing.** `VersionHistory` lists versions; `VersionDiffDialog` renders a side-by-side Monaco `DiffEditor` (dynamically imported) between a snapshot and the current tree, flagging added / removed / changed files.
- **Export.** `lib/export/zip.ts` builds a runnable ZIP (JSZip is `import()`-ed on demand) or serializes all source to the clipboard. `WorkspaceActions` (in the workspace topbar, inside the files provider) hosts History + Export.

## Command palette & performance (Phase 5)

- **Command palette.** `CommandPalette` (cmdk) mounts once in the dashboard layout; `⌘K` / `Ctrl+K` or `openCommandPalette()` (via a custom event from the topbar search button) opens it for navigation, new project, theme, and sign-out.
- **Code-splitting.** Monaco, Sandpack, the diff editor, and JSZip are all loaded on demand (`next/dynamic({ ssr: false })` or dynamic `import()`), keeping them out of initial bundles.
- **Testing.** Vitest covers the pure core — the generator contract, generation schema, Sandpack file builder, export serializer, and utilities (`npm run test`).

## Design system

- Tokens are HSL CSS variables in `globals.css` for both light and `.dark` themes; Tailwind maps them to semantic colors (`bg-primary`, `text-muted-foreground`, …).
- Primitives in `components/ui` are Radix-backed and styled with `class-variance-authority`.
- Utility classes `.glass`, `.text-gradient`, and keyframes (`aurora-drift`, `shimmer`, `fade-in`) provide the premium look.

## Conventions

- **Strict TypeScript.** No `any`; `noUncheckedIndexedAccess` is on.
- **Server Actions return typed results** (`{ ok, error }` / `ActionState`) rather than throwing across the boundary.
- **Zod schemas** live in `features/*/schemas.ts` and are shared by forms and actions.
- **Path alias** `@/*` → `src/*`.
- **Formatting** via Prettier (+ Tailwind class sorting); linting via `eslint-config-next`.
