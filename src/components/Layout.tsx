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
    <div className="min-h-screen bg-gradient-to-b from-secondary/40 to-background">
      <header className="border-b bg-card/80 backdrop-blur sticky top-0 z-40">
        <div className="container flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 py-4">
          <NavLink to="/" className="flex items-center gap-2">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary to-primary/70 grid place-items-center text-primary-foreground shadow-[var(--shadow-soft)]">
              <Mountain className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight">Open Trip Finance</h1>
              <p className="text-xs text-muted-foreground leading-tight">Catat keuangan tiap petualangan</p>
            </div>
          </NavLink>
          <nav className="flex gap-1 bg-muted/60 p-1 rounded-lg overflow-x-auto">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap",
                    isActive
                      ? "bg-card text-primary shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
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
      <main className="container py-6 md:py-8">
        <Outlet />
      </main>
      <footer className="container py-6 text-center text-xs text-muted-foreground">
        Data tersimpan lokal di browser Anda • Jangan lupa backup berkala
      </footer>
    </div>
  );
}
