"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CornerDownLeft, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";

const SAMPLE_PROMPTS = [
  "A SaaS landing page for an AI resume builder",
  "A minimal photography portfolio with a dark theme",
  "An analytics dashboard with charts and a sidebar",
];

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: 0.1 * i, ease: "easeOut" },
  }),
};

export function Hero() {
  return (
    <section className="relative flex flex-col items-center px-4 pb-24 pt-40 text-center">
      {/* Ambient background */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/2 top-0 h-[42rem] w-[42rem] -translate-x-1/2 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,hsl(var(--background))_70%)]" />
      </div>

      <motion.div
        custom={0}
        initial="hidden"
        animate="show"
        variants={fadeUp}
        className="glass mb-6 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm"
      >
        <Sparkles className="h-3.5 w-3.5 text-primary" />
        <span className="text-muted-foreground">Powered by Gemini 2.5 Pro &amp; Claude</span>
      </motion.div>

      <motion.h1
        custom={1}
        initial="hidden"
        animate="show"
        variants={fadeUp}
        className="max-w-3xl text-balance text-5xl font-semibold tracking-tight sm:text-6xl md:text-7xl"
      >
        Build websites by <span className="text-gradient">describing them</span>
      </motion.h1>

      <motion.p
        custom={2}
        initial="hidden"
        animate="show"
        variants={fadeUp}
        className="mt-6 max-w-xl text-balance text-lg text-muted-foreground"
      >
        Nova turns plain English into a complete, responsive React app — with live preview, real
        code you own, and a chat to refine every detail.
      </motion.p>

      {/* Prompt mock */}
      <motion.div
        custom={3}
        initial="hidden"
        animate="show"
        variants={fadeUp}
        className="glass mt-10 w-full max-w-xl rounded-2xl p-2 shadow-2xl shadow-primary/10"
      >
        <div className="flex items-center gap-3 rounded-xl bg-background/60 px-4 py-3 text-left">
          <Sparkles className="h-5 w-5 shrink-0 text-primary" />
          <span className="flex-1 truncate text-sm text-muted-foreground">
            Create a SaaS landing page for an AI resume builder…
          </span>
          <Button asChild size="sm" variant="gradient" className="shrink-0">
            <Link href={ROUTES.signup}>
              Generate
              <CornerDownLeft className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
        <div className="flex flex-wrap gap-2 px-2 pb-1 pt-3">
          {SAMPLE_PROMPTS.map((prompt) => (
            <span
              key={prompt}
              className="rounded-full border bg-background/40 px-3 py-1 text-xs text-muted-foreground"
            >
              {prompt}
            </span>
          ))}
        </div>
      </motion.div>

      <motion.div
        custom={4}
        initial="hidden"
        animate="show"
        variants={fadeUp}
        className="mt-8 flex flex-col items-center gap-3 sm:flex-row"
      >
        <Button asChild size="lg" variant="gradient">
          <Link href={ROUTES.signup}>
            Start building free
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href={ROUTES.login}>Sign in</Link>
        </Button>
      </motion.div>
    </section>
  );
}
