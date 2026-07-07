"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

import { ROUTES } from "@/lib/constants";
import { TEMPLATES } from "@/features/templates/data";

export function TemplateShowcase() {
  return (
    <section id="templates" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-24">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Start from a template
        </h2>
        <p className="mt-4 text-muted-foreground">
          Nine production-ready starting points — or describe your own from scratch.
        </p>
      </div>

      <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {TEMPLATES.map((template, i) => (
          <motion.div
            key={template.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.4, delay: (i % 3) * 0.05 }}
          >
            <Link
              href={ROUTES.signup}
              className="group block overflow-hidden rounded-2xl border bg-card transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/5"
            >
              <div
                className={`relative flex h-36 items-center justify-center bg-gradient-to-br ${template.gradient}`}
              >
                <span className="text-lg font-semibold text-white/90">{template.name}</span>
                <ArrowUpRight className="absolute right-3 top-3 h-4 w-4 text-white/70 opacity-0 transition-opacity group-hover:opacity-100" />
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium">{template.name}</h3>
                  <span className="text-xs text-muted-foreground">{template.category}</span>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{template.description}</p>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
