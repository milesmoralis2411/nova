import type { Metadata } from "next";

import { PageHeader } from "@/features/dashboard/components/page-header";
import { TemplateCard } from "@/features/templates/components/template-card";
import { TEMPLATES } from "@/features/templates/data";

export const metadata: Metadata = { title: "Templates" };

export default function TemplatesPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Templates"
        description="Start from a production-ready design and make it yours."
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {TEMPLATES.map((template) => (
          <TemplateCard key={template.id} template={template} />
        ))}
      </div>
    </div>
  );
}
