import { CTA } from "@/features/marketing/components/cta";
import { Features } from "@/features/marketing/components/features";
import { MarketingFooter } from "@/features/marketing/components/footer";
import { Hero } from "@/features/marketing/components/hero";
import { HowItWorks } from "@/features/marketing/components/how-it-works";
import { MarketingNav } from "@/features/marketing/components/marketing-nav";
import { TemplateShowcase } from "@/features/marketing/components/template-showcase";

export default function HomePage() {
  return (
    <div className="flex min-h-svh flex-col">
      <MarketingNav />
      <main className="flex-1">
        <Hero />
        <Features />
        <HowItWorks />
        <TemplateShowcase />
        <CTA />
      </main>
      <MarketingFooter />
    </div>
  );
}
