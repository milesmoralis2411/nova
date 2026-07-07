import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Logo } from "@/components/shared/logo";
import { ROUTES } from "@/lib/constants";

export default function NotFound() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 px-4 text-center">
      <Logo />
      <div className="space-y-2">
        <p className="text-6xl font-bold text-gradient">404</p>
        <h1 className="text-2xl font-semibold tracking-tight">Page not found</h1>
        <p className="max-w-sm text-muted-foreground">
          The page you&apos;re looking for doesn&apos;t exist or has moved.
        </p>
      </div>
      <div className="flex gap-2">
        <Button asChild variant="gradient">
          <Link href={ROUTES.dashboard}>Go to dashboard</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href={ROUTES.home}>Back home</Link>
        </Button>
      </div>
    </div>
  );
}
