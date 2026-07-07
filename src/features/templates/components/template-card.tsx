import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Template } from "../data";
import { UseTemplateButton } from "./use-template-button";

export function TemplateCard({ template }: { template: Template }) {
  return (
    <Card className="group flex flex-col overflow-hidden transition-all hover:-translate-y-0.5 hover:shadow-lg">
      <div
        className={cn(
          "relative flex h-36 items-center justify-center bg-gradient-to-br",
          template.gradient,
        )}
      >
        <span className="text-lg font-semibold text-white/90">{template.name}</span>
        {template.featured && (
          <Badge className="absolute left-3 top-3 border-none bg-white/20 text-white backdrop-blur">
            Featured
          </Badge>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">{template.name}</h3>
          <span className="text-xs text-muted-foreground">{template.category}</span>
        </div>
        <p className="mt-1 flex-1 text-sm text-muted-foreground">{template.description}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {template.tags.map((tag) => (
            <Badge key={tag} variant="secondary" className="rounded-md">
              {tag}
            </Badge>
          ))}
        </div>
        <UseTemplateButton template={template} />
      </div>
    </Card>
  );
}
