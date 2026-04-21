import { NavLink, Outlet } from "react-router-dom";
import { Calendar, BarChart3, Database, Mountain } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { to: "/", label: "Kalender", icon: Calendar, end: true },
  { to: "/ringkasan", label: "Ringkasan Bulanan", icon: BarChart3 },
  { to: "/backup", label: "Backup Data", icon: Database },
];

export default function Layout() {
  return (
    <div className="min-h-screen overflow-x-hidden bg-[radial-gradient(circle_at_top_left,hsl(var(--secondary))_0,hsl(var(--background))_34rem)]">
      <header className="sticky top-0 z-40 border-b bg-background/86 backdrop-blur-xl shadow-[0_1px_0_hsl(var(--border))]">
        <div
          data-testid="app-shell-header"
          className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8"
        >
          <NavLink to="/" className="group flex min-w-0 items-center gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground shadow-[var(--shadow-soft)] transition-transform duration-200 ease-out group-active:translate-y-px">
              <Mountain className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-base font-semibold leading-tight tracking-tight">
                Open Trip Finance
              </h1>
              <p className="truncate text-xs leading-5 text-muted-foreground">
                Catat keuangan tiap petualangan
              </p>
            </div>
          </NavLink>
          <nav
            aria-label="Navigasi utama"
            className="flex w-full max-w-full gap-1 overflow-x-auto rounded-full border bg-card/80 p-1 shadow-[var(--shadow-soft)] lg:w-auto"
          >
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    "flex min-h-9 items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-all duration-200 ease-out active:translate-y-px",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-[var(--shadow-soft)]"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )
                }
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 md:py-8 lg:px-8">
        <Outlet />
      </main>
      <footer className="mx-auto w-full max-w-7xl px-4 pb-8 pt-2 text-center text-xs text-muted-foreground sm:px-6 lg:px-8">
        Data tersimpan lokal di browser Anda • Jangan lupa backup berkala
      </footer>
    </div>
  );
}
