import { NavLink, Outlet } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { routes } from "@/routes";
import { cn } from "@/lib/utils";

const navItems = [
  { to: routes.home, label: "Lab" },
  { to: routes.guideTaproot, label: "Taproot guide" },
  { to: routes.guideDescriptors, label: "Descriptors guide" },
] as const;

export function AppLayout() {
  return (
    <div className="mx-auto flex min-h-dvh w-full min-w-0 max-w-3xl flex-col overflow-x-clip px-4 py-6">
      <header className="border-border mb-8 flex flex-col gap-4 border-b pb-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm font-semibold tracking-tight">Taproot lab</p>
        <nav aria-label="Main" className="flex flex-wrap gap-2">
          {navItems.map((item) => (
            <Button key={item.to} variant="ghost" size="sm" asChild>
              <NavLink
                to={item.to}
                className={({ isActive }) =>
                  cn(isActive && "bg-muted text-foreground font-medium")
                }
              >
                {item.label}
              </NavLink>
            </Button>
          ))}
        </nav>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="text-muted-foreground mt-12 border-t pt-4 text-xs">
        Learning tool only — not for real funds.
      </footer>
    </div>
  );
}