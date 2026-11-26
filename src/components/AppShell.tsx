import { Link, Outlet } from "@tanstack/react-router";
import { LayoutGrid, ListChecks, CalendarDays, Timer, Flame, BarChart3, Settings, Hourglass } from "lucide-react";

const nav = [
  { to: "/", label: "Visão geral", icon: LayoutGrid },
  { to: "/tarefas", label: "Minhas tarefas", icon: ListChecks },
  { to: "/planejamento", label: "Planejamento", icon: CalendarDays },
  { to: "/foco", label: "Modo foco", icon: Timer },
  { to: "/habitos", label: "Hábitos", icon: Flame },
  { to: "/relatorios", label: "Relatórios", icon: BarChart3 },
  { to: "/configuracoes", label: "Configurações", icon: Settings },
] as const;

export function AppShell() {
  return (
    <div className="flex min-h-screen w-full">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r bg-sidebar p-4 md:flex">
        <Link to="/" className="mb-8 flex items-center gap-3 px-2">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand shadow-glow"><Hourglass className="h-5 w-5 text-primary-foreground" /></span>
          <span>
            <span className="block text-lg font-bold tracking-wider">TIMEFLOW</span>
            <span className="block text-xs text-muted-foreground">Assuma o controle do seu tempo.</span>
          </span>
        </Link>
        <nav className="flex flex-col gap-1">
          {nav.map((n) => (
            <Link key={n.to} to={n.to} activeOptions={{ exact: true }}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-sidebar-foreground transition hover:bg-sidebar-accent"
              activeProps={{ className: "bg-sidebar-accent font-medium text-sidebar-accent-foreground ring-1 ring-primary/40" }}>
              <n.icon className="h-4 w-4" />{n.label}
            </Link>
          ))}
        </nav>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <main className="flex-1 px-4 pb-28 pt-6 md:px-8 md:pb-10">
          <Outlet />
        </main>
        <footer className="border-t px-4 py-6 pb-24 text-center text-sm text-muted-foreground md:px-8 md:pb-6">
          © {new Date().getFullYear()} TIMEFLOW · Desenvolvido por <span className="font-semibold text-brand">Syntax AI</span>
        </footer>
      </div>
      <nav className="fixed inset-x-0 bottom-0 z-40 flex justify-around border-t bg-sidebar/95 py-2 backdrop-blur md:hidden">
        {nav.map((n) => (
          <Link key={n.to} to={n.to} activeOptions={{ exact: true }} aria-label={n.label}
            className="rounded-xl p-2.5 text-muted-foreground" activeProps={{ className: "bg-sidebar-accent text-primary" }}>
            <n.icon className="h-5 w-5" />
          </Link>
        ))}
      </nav>
    </div>
  );
}
