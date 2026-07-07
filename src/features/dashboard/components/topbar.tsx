import { Logo } from "@/components/shared/logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { CreateProjectDialog } from "@/features/projects/components/create-project-dialog";
import type { SessionUser } from "@/features/auth/queries";
import { CommandMenuButton } from "./command-menu-button";
import { MobileSidebar } from "./mobile-sidebar";
import { UserMenu } from "./user-menu";

export function Topbar({ user }: { user: SessionUser }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b bg-background/80 px-4 backdrop-blur-xl lg:px-8">
      <MobileSidebar />
      <div className="lg:hidden">
        <Logo showWordmark={false} />
      </div>
      <div className="hidden flex-1 md:block">
        <CommandMenuButton />
      </div>
      <div className="ml-auto flex items-center gap-2">
        <div className="md:hidden">
          <CommandMenuButton />
        </div>
        <CreateProjectDialog />
        <ThemeToggle />
        <UserMenu user={user} />
      </div>
    </header>
  );
}
