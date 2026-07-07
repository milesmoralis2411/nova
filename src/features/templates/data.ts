/**
 * Prebuilt template catalog. Phase 1 exposes the catalog + metadata; the actual
 * code generation from a template is wired up in later phases.
 */

export interface Template {
  id: string;
  name: string;
  category: string;
  description: string;
  /** A representative starter prompt used to seed generation. */
  prompt: string;
  /** Tailwind gradient classes for the template's cover art. */
  gradient: string;
  tags: string[];
  featured?: boolean;
}

export const TEMPLATES: Template[] = [
  {
    id: "landing-page",
    name: "Landing Page",
    category: "Marketing",
    description: "A conversion-focused hero, features, pricing and CTA.",
    prompt: "Create a modern SaaS landing page with a hero, features grid, pricing and footer.",
    gradient: "from-violet-500 to-indigo-500",
    tags: ["Hero", "Pricing", "CTA"],
    featured: true,
  },
  {
    id: "portfolio",
    name: "Portfolio",
    category: "Personal",
    description: "A minimal, elegant showcase for your best work.",
    prompt: "Create a minimal personal portfolio with a projects grid and about section.",
    gradient: "from-rose-500 to-orange-400",
    tags: ["Gallery", "About", "Contact"],
    featured: true,
  },
  {
    id: "dashboard",
    name: "Dashboard",
    category: "Application",
    description: "An analytics dashboard with sidebar, charts and tables.",
    prompt: "Create an analytics dashboard with a sidebar, KPI cards, charts and a data table.",
    gradient: "from-sky-500 to-cyan-400",
    tags: ["Sidebar", "Charts", "Tables"],
    featured: true,
  },
  {
    id: "agency",
    name: "Agency",
    category: "Marketing",
    description: "A bold agency site with services and case studies.",
    prompt: "Create a creative agency website with services, case studies and a contact form.",
    gradient: "from-fuchsia-500 to-purple-500",
    tags: ["Services", "Cases", "Team"],
  },
  {
    id: "saas",
    name: "SaaS",
    category: "Marketing",
    description: "A full product marketing site with feature deep-dives.",
    prompt: "Create a SaaS product website with feature sections, testimonials and pricing tiers.",
    gradient: "from-emerald-500 to-teal-500",
    tags: ["Features", "Testimonials", "Pricing"],
  },
  {
    id: "restaurant",
    name: "Restaurant",
    category: "Local Business",
    description: "An appetizing site with menu, gallery and reservations.",
    prompt: "Create a restaurant website with a menu, photo gallery and reservation section.",
    gradient: "from-amber-500 to-red-500",
    tags: ["Menu", "Gallery", "Booking"],
  },
  {
    id: "startup",
    name: "Startup",
    category: "Marketing",
    description: "A punchy startup launch page with waitlist.",
    prompt: "Create a startup launch page with a bold hero, benefits and an email waitlist.",
    gradient: "from-blue-500 to-violet-500",
    tags: ["Waitlist", "Benefits", "FAQ"],
  },
  {
    id: "blog",
    name: "Blog",
    category: "Content",
    description: "A clean, readable blog with featured posts.",
    prompt: "Create a blog homepage with a featured post, article grid and newsletter signup.",
    gradient: "from-slate-500 to-zinc-600",
    tags: ["Articles", "Featured", "Newsletter"],
  },
  {
    id: "ecommerce",
    name: "Ecommerce",
    category: "Store",
    description: "A storefront with product grid and cart.",
    prompt: "Create an ecommerce storefront with a product grid, filters and a cart drawer.",
    gradient: "from-pink-500 to-rose-500",
    tags: ["Products", "Cart", "Checkout"],
  },
];

export const FEATURED_TEMPLATES = TEMPLATES.filter((t) => t.featured);

export function getTemplate(id: string): Template | undefined {
  return TEMPLATES.find((t) => t.id === id);
}
