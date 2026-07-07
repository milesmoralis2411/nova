import Link from "next/link";
import { ArrowLeft, Code2, Palette, Zap } from "lucide-react";

import { Logo } from "@/components/shared/logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { APP_NAME, ROUTES } from "@/lib/constants";

const HIGHLIGHTS = [
  { icon: Zap, title: "Ship in seconds", body: "Describe it once — get a full responsive app." },
  { icon: Code2, title: "Real, editable code", body: "Clean React + Tailwind you actually own." },
  { icon: Palette, title: "On-brand by default", body: "An AI design system tuned to your idea." },
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-svh lg:grid-cols-2">
      {/* Brand / marketing panel */}
      <aside className="relative hidden overflow-hidden bg-zinc-950 lg:flex lg:flex-col lg:justify-between">
        <div
          aria-hidden
          className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 animate-aurora-drift rounded-full bg-primary/40 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-32 -right-16 h-96 w-96 animate-aurora-drift rounded-full bg-indigo-500/30 blur-3xl [animation-delay:-6s]"
        />
        <div className="relative z-10 p-10">
          <Logo href={ROUTES.home} className="text-white" />
        </div>

        <div className="relative z-10 space-y-8 p-10 text-white">
          <blockquote className="max-w-md text-2xl font-medium leading-snug tracking-tight">
            “{APP_NAME} turns a sentence into a shipped website. It feels less like coding and more
            like directing.”
          </blockquote>
          <ul className="grid gap-4">
            {HIGHLIGHTS.map(({ icon: Icon, title, body }) => (
              <li key={title} className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 backdrop-blur">
                  <Icon className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold">{title}</p>
                  <p className="text-sm text-white/60">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="relative z-10 p-10 text-xs text-white/40">
          © {new Date().getFullYear()} {APP_NAME}. All rights reserved.
        </div>
      </aside>

      {/* Form panel */}
      <main className="relative flex flex-col">
        <div className="flex items-center justify-between p-6">
          <Link
            href={ROUTES.home}
            className="flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back home
          </Link>
          <div className="flex items-center gap-2">
            <span className="lg:hidden">
              <Logo showWordmark={false} />
            </span>
            <ThemeToggle />
          </div>
        </div>
        <div className="flex flex-1 items-center justify-center px-6 pb-16">
          <div className="w-full max-w-sm animate-fade-in">{children}</div>
        </div>
      </main>
    </div>
  );
}
