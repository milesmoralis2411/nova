"use client";

import { motion } from "framer-motion";
import {
  Boxes,
  FileCode2,
  GitBranch,
  MessagesSquare,
  MonitorSmartphone,
  Palette,
  Rocket,
  Wand2,
} from "lucide-react";

const FEATURES = [
  {
    icon: MessagesSquare,
    title: "Chat to build",
    body: "Describe changes in plain English. Nova edits only the files that need to change.",
  },
  {
    icon: MonitorSmartphone,
    title: "Live preview",
    body: "See your site render instantly across desktop, tablet and mobile viewports.",
  },
  {
    icon: FileCode2,
    title: "Real code, yours",
    body: "Clean React + Tailwind in a proper file tree. Edit in a full Monaco editor.",
  },
  {
    icon: Palette,
    title: "AI design system",
    body: "Colors, typography, spacing and shadows generated to match your idea.",
  },
  {
    icon: GitBranch,
    title: "Version history",
    body: "Every AI edit is a version. Compare, restore, duplicate — never lose work.",
  },
  {
    icon: Boxes,
    title: "Component library",
    body: "Reuse navbars, heroes, pricing, FAQs and more across projects.",
  },
  {
    icon: Rocket,
    title: "One-click export",
    body: "Download a ZIP, copy the source, or ship straight to Vercel.",
  },
  {
    icon: Wand2,
    title: "Templates",
    body: "Start from Landing, Portfolio, Dashboard, SaaS, Agency and more.",
  },
];

export function Features() {
  return (
    <section id="features" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-24">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Everything you need to go from idea to live
        </h2>
        <p className="mt-4 text-muted-foreground">
          A premium builder experience — the speed of AI with the control of real code.
        </p>
      </div>

      <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map(({ icon: Icon, title, body }, i) => (
          <motion.div
            key={title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.4, delay: (i % 4) * 0.05 }}
            className="group relative overflow-hidden rounded-2xl border bg-card p-6 transition-colors hover:border-primary/40"
          >
            <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary transition-transform group-hover:scale-110">
              <Icon className="h-5 w-5" />
            </div>
            <h3 className="font-semibold">{title}</h3>
            <p className="mt-1.5 text-sm text-muted-foreground">{body}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
