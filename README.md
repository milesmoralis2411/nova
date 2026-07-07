# Nova — AI Website Builder

**🔗 Live demo: [nova-lilac-two.vercel.app](https://nova-lilac-two.vercel.app)**

Nova turns plain-English descriptions into complete, responsive React apps — with a live preview, real editable code you own, and a chat to refine every detail. Inspired by **Lovable**, **Bolt**, and **v0**.

> **Status:** ✅ **All 5 phases complete.** Auth + dashboard, the AI builder (streaming code generation), a full IDE workspace (file explorer · Monaco · Sandpack live preview), version history with diffing & restore, one-click export, plus a command palette, keyboard shortcuts, and a unit-test suite.

---

## ✨ Features

**Versioning, export & polish (Phases 4–5)**

- **Version history** — every generation and restore is a snapshot. Compare any version against the current tree in a Monaco **diff viewer**, **restore** (itself reversible), or delete.
- **Export** — download a runnable **ZIP** (with `package.json` + README), copy the full source, or jump to Vercel. ZIP tooling is lazy-loaded.
- **Command palette** — `⌘K` / `Ctrl+K` for instant navigation, new project, theme switching, and sign-out.
- **Quality** — Vitest unit tests for the generator, schema, Sandpack builder, export, and utilities; loading skeletons; on-demand code-splitting for Monaco, Sandpack, and JSZip.

**IDE workspace (Phase 3)**

- **Live preview** — a Sandpack sandbox renders the generated React + Tailwind app in real time, with **desktop / tablet / mobile** device frames, refresh, and open-in-CodeSandbox. Edits reflect live (debounced).
- **Monaco editor** — the real VS Code engine: syntax highlighting, line numbers, multiple tabs with **unsaved-change indicators**, `Ctrl/Cmd+S` to save, and one-click format.
- **VS Code-style file explorer** — nested collapsible folders, type icons, fuzzy **search**, and create / rename / delete backed by server actions + RLS.
- **Shared state** — a single files context powers the explorer, editor, and preview, and re-syncs whenever the AI generates a new version.

**AI builder (Phase 2)**

- **Chat to build** — a Cursor-style chat with streaming responses, Markdown + syntax-highlighted code, copy, suggested prompts, stop, and full conversation history.
- **Structured code generation** — the model returns a typed set of file operations. The first turn scaffolds a complete React + Tailwind app; follow-up edits change **only** the affected files.
- **Live workspace** — a full-screen split view (Chat ▏ Code) with a VS Code-style file tree and highlighted code viewer. Preview slots in during Phase 3.
- **Persistence & versions** — every generation upserts `project_files`, writes an immutable `project_versions` snapshot, and records the chat turn.
- **Provider-agnostic** — Vercel AI SDK with Gemini 2.5 Pro (preferred) or Claude Sonnet. With **no** key set, a deterministic offline generator keeps the whole flow demoable.
- **Entry points** — describe-and-generate box on the dashboard, one-click template generation, and "Open in builder" from any project.

**Foundation (Phase 1)**

- **Authentication** — email/password, Google OAuth, forgot/reset password, protected routes, profile page (Supabase Auth + SSR middleware).
- **Dashboard** — Projects, Templates, Activity, Usage, Deployments, Settings in a responsive shell.
- **Project management** — create, rename, delete, duplicate, favorite, archive, search, sort — Postgres with Row Level Security.
- **Premium UI** — glassmorphism, aurora gradients, Framer Motion, skeletons, light/dark mode.
- **Production foundation** — strict TypeScript, feature-based architecture, ESLint + Prettier, Zod, TanStack Query.

## 🧱 Tech Stack

| Area        | Choice                                             |
| ----------- | -------------------------------------------------- |
| Framework   | Next.js 15 (App Router), React 19                  |
| Language    | TypeScript (strict, `noUncheckedIndexedAccess`)    |
| Styling     | TailwindCSS + shadcn/ui (Radix primitives)         |
| Motion      | Framer Motion                                      |
| Data / Auth | Supabase (PostgreSQL, Auth, RLS)                   |
| Server data | TanStack Query                                     |
| Validation  | Zod + React Hook Form                              |
| Deployment  | Vercel                                             |

## 🚀 Getting Started

### 1. Prerequisites

- Node.js **18.18+** (tested on Node 24)
- A free [Supabase](https://supabase.com) project

### 2. Install

```bash
npm install
```

### 3. Configure environment

```bash
cp .env.example .env.local
```

Fill in the values from **Supabase → Project Settings → API**:

```dotenv
NEXT_PUBLIC_SUPABASE_URL="https://<ref>.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="<anon-key>"
SUPABASE_SERVICE_ROLE_KEY="<service-role-key>"   # server only
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```

### 4. Apply the database schema

Either paste `supabase/migrations/0001_init.sql` into the **Supabase SQL Editor**, or use the CLI:

```bash
supabase link --project-ref <ref>
supabase db push
```

This runs both migrations, creating `profiles`, `projects`, `usage_counters`, `activity_log` (Phase 1) and `project_files`, `project_versions`, `messages` (Phase 2) — with enums, indexes, RLS policies, and an auth trigger that auto-creates a profile on sign-up.

> **AI keys are optional.** Without a provider key, Nova uses a built-in offline generator so you can try the full build → preview code → edit loop immediately. Add `GEMINI_API_KEY` or `ANTHROPIC_API_KEY` for real generation.

### 5. Enable Google OAuth (optional)

In **Supabase → Authentication → Providers → Google**, add your Google client ID/secret and set the redirect URL to:

```
https://<ref>.supabase.co/auth/v1/callback
```

### 6. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## 📜 Scripts

| Script                 | Description                              |
| ---------------------- | ---------------------------------------- |
| `npm run dev`          | Start the dev server                     |
| `npm run build`        | Production build                         |
| `npm run start`        | Serve the production build               |
| `npm run lint`         | ESLint                                   |
| `npm run typecheck`    | `tsc --noEmit` (strict)                  |
| `npm run test`         | Vitest unit tests                        |
| `npm run format`       | Prettier write                           |

## 📁 Project Structure

See [ARCHITECTURE.md](./ARCHITECTURE.md) for the full breakdown. In short:

```
src/
  app/            # App Router routes (marketing, (auth), dashboard) + route handlers
  components/     # Design system: ui/ (shadcn), providers/, shared/
  features/       # Feature-first modules: auth, dashboard, projects, templates,
                  # usage, activity, settings, marketing
  lib/            # supabase/ clients, utils, constants
  types/          # Shared + database types
  middleware.ts   # Auth session refresh + route protection
supabase/         # config.toml + SQL migrations
```

## 🔒 Security Notes

- Row Level Security is enabled on every table; users can only read/write their own rows.
- The service-role key is never imported into client code.
- `middleware.ts` refreshes the session and guards `/dashboard/**`.

## 🗺️ Roadmap

| Phase | Scope                                                    | Status         |
| ----- | -------------------------------------------------------- | -------------- |
| 1     | Setup · Auth · Dashboard                                 | ✅ Complete    |
| 2     | AI chat · Project creation · AI code generation          | ✅ Complete    |
| 3     | File explorer · Monaco editor · Sandpack live preview    | ✅ Complete    |
| 4     | AI editing · Version history · Export (ZIP / Vercel)     | ✅ Complete    |
| 5     | Polish · Command palette · Performance · Testing         | ✅ Complete    |

## 📄 Docs

- [ARCHITECTURE.md](./ARCHITECTURE.md) — architecture, data model, conventions
- [DEPLOYMENT.md](./DEPLOYMENT.md) — deploying to Vercel + Supabase

## License

Proprietary — all rights reserved.
