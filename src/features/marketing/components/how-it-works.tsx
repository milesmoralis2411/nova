"use client";

import { motion } from "framer-motion";

const STEPS = [
  {
    step: "01",
    title: "Describe your idea",
    body: "Type what you want in plain English — a landing page, a dashboard, a portfolio.",
  },
  {
    step: "02",
    title: "Watch it generate",
    body: "Nova writes a full React + Tailwind project and renders it live as it streams.",
  },
  {
    step: "03",
    title: "Refine by chatting",
    body: "“Make the navbar transparent.” Only the affected files change — instantly.",
  },
  {
    step: "04",
    title: "Export & ship",
    body: "Download the code, copy components, or deploy to Vercel in one click.",
  },
];

export function HowItWorks() {
  return (
    <section id="how" className="scroll-mt-24 border-y bg-muted/30 py-24">
      <div className="mx-auto max-w-6xl px-4">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">How it works</h2>
          <p className="mt-4 text-muted-foreground">Four steps from a sentence to a shipped site.</p>
        </div>
        <div className="mt-14 grid gap-6 md:grid-cols-4">
          {STEPS.map(({ step, title, body }, i) => (
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="relative"
            >
              <span className="text-5xl font-bold text-primary/15">{step}</span>
              <h3 className="mt-2 font-semibold">{title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{body}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
