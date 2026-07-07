import type { FileContext } from "./prompts";
import type { GenerationResult } from "./schema";

/** Title-cases a short phrase pulled from the prompt. */
function deriveTitle(prompt: string): string {
  const cleaned = prompt
    .replace(/^(create|build|make|generate|design)\s+(a|an|the)?\s*/i, "")
    .replace(/[.!?].*$/, "")
    .trim();
  const words = cleaned.split(/\s+/).slice(0, 4).filter(Boolean);
  if (words.length === 0) return "Your Site";
  return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}

/**
 * Deterministic, offline generator used when no AI provider key is configured.
 * It produces a real, valid multi-file React + Tailwind app so the entire
 * pipeline (generate → persist → version → preview) is demoable without keys.
 */
export function mockGenerate(prompt: string, existing: FileContext[]): GenerationResult {
  const title = deriveTitle(prompt);
  const isEdit = existing.length > 0;

  if (isEdit) {
    // On an "edit", tweak only the hero so the "only changed files" flow shows.
    return {
      summary: `Updated the hero to reflect: “${prompt.trim()}”. Only Hero.tsx changed.`,
      files: [
        {
          path: "/components/Hero.tsx",
          action: "update",
          language: "tsx",
          content: heroSource(title, prompt.trim()),
        },
      ],
    };
  }

  return {
    summary: `Created a responsive landing page for “${title}” with a navbar, hero, feature grid, and footer. (Offline preview — add an AI key for full generation.)`,
    files: [
      { path: "/App.tsx", action: "create", language: "tsx", content: appSource() },
      { path: "/components/Navbar.tsx", action: "create", language: "tsx", content: navbarSource(title) },
      {
        path: "/components/Hero.tsx",
        action: "create",
        language: "tsx",
        content: heroSource(title, "Describe it. Ship it. Beautifully."),
      },
      { path: "/components/Features.tsx", action: "create", language: "tsx", content: featuresSource() },
      { path: "/components/Footer.tsx", action: "create", language: "tsx", content: footerSource(title) },
    ],
  };
}

function appSource(): string {
  return `import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Features from "./components/Features";
import Footer from "./components/Footer";

export default function App() {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Navbar />
      <main>
        <Hero />
        <Features />
      </main>
      <Footer />
    </div>
  );
}
`;
}

function navbarSource(title: string): string {
  return `import { Sparkles } from "lucide-react";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/80 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <a href="#" className="flex items-center gap-2 font-semibold">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <Sparkles className="h-4 w-4" />
          </span>
          ${title}
        </a>
        <div className="hidden items-center gap-6 text-sm text-slate-600 sm:flex">
          <a href="#features" className="hover:text-slate-900">Features</a>
          <a href="#" className="hover:text-slate-900">Pricing</a>
          <a href="#" className="rounded-lg bg-slate-900 px-4 py-2 font-medium text-white hover:bg-slate-700">
            Get started
          </a>
        </div>
      </nav>
    </header>
  );
}
`;
}

function heroSource(title: string, tagline: string): string {
  return `import { ArrowRight } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative overflow-hidden px-6 py-24 text-center">
      <div className="mx-auto max-w-3xl">
        <span className="inline-flex items-center rounded-full border border-slate-200 px-3 py-1 text-sm text-slate-600">
          Introducing ${title}
        </span>
        <h1 className="mt-6 text-5xl font-bold tracking-tight sm:text-6xl">
          ${tagline}
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lg text-slate-600">
          A beautiful, responsive experience generated for you. Refine it by chatting with Nova.
        </p>
        <div className="mt-8 flex items-center justify-center gap-3">
          <a href="#" className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 font-medium text-white hover:bg-indigo-500">
            Get started <ArrowRight className="h-4 w-4" />
          </a>
          <a href="#features" className="rounded-lg border border-slate-200 px-6 py-3 font-medium hover:bg-slate-50">
            Learn more
          </a>
        </div>
      </div>
    </section>
  );
}
`;
}

function featuresSource(): string {
  return `import { Zap, Shield, Layout } from "lucide-react";

const features = [
  { icon: Zap, title: "Fast", body: "Ship in seconds with instant previews." },
  { icon: Shield, title: "Reliable", body: "Clean, production-ready code you own." },
  { icon: Layout, title: "Responsive", body: "Looks great on every screen size." },
];

export default function Features() {
  return (
    <section id="features" className="bg-slate-50 px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <h2 className="text-center text-3xl font-bold tracking-tight">Everything you need</h2>
        <div className="mt-12 grid gap-6 sm:grid-cols-3">
          {features.map(({ icon: Icon, title, body }) => (
            <div key={title} className="rounded-2xl border border-slate-200 bg-white p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-slate-600">{body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
`;
}

function footerSource(title: string): string {
  return `export default function Footer() {
  return (
    <footer className="border-t border-slate-100 px-6 py-10 text-center text-sm text-slate-500">
      © {new Date().getFullYear()} ${title}. Built with Nova.
    </footer>
  );
}
`;
}
