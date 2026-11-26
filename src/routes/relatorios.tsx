import { createFileRoute } from "@tanstack/react-router";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { todayISO, useStore } from "@/lib/store";
import { PageHeader, Panel, Stat } from "@/components/ui-kit";

export const Route = createFileRoute("/relatorios")({
  head: () => ({ meta: [{ title: "Relatórios — TIMEFLOW" }, { name: "description", content: "Estatísticas de tarefas, foco e consistência de hábitos." }, { property: "og:title", content: "Relatórios — TIMEFLOW" }, { property: "og:description", content: "Estatísticas de tarefas, foco e consistência de hábitos." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: Reports,
});

const tip = { contentStyle: { background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12 }, cursor: { fill: "var(--accent)" } };
const axis = { stroke: "var(--muted-foreground)", fontSize: 12, tickLine: false, axisLine: false };

function lastDays(n: number) {
  return Array.from({ length: n }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (n - 1 - i)); return todayISO(d); });
}

function Reports() {
  const { tasks, sessions, habits } = useStore((s) => s);
  const days = lastDays(14);
  const lbl = (d: string) => `${d.slice(8)}/${d.slice(5, 7)}`;
  const daily = days.map((d) => ({
    d: lbl(d),
    tarefas: tasks.filter((t) => t.done && t.doneAt?.startsWith(d)).length,
    foco: sessions.filter((x) => x.kind === "foco" && x.at.startsWith(d)).reduce((a, x) => a + x.minutes, 0),
    sessoes: sessions.filter((x) => x.kind === "foco" && x.at.startsWith(d)).length,
  }));
  const weeks = Array.from({ length: 6 }, (_, i) => {
    const ds = lastDays(42).slice(i * 7, i * 7 + 7);
    return { s: `Sem ${lbl(ds[0] ?? "")}`, v: tasks.filter((t) => t.done && ds.some((d) => t.doneAt?.startsWith(d))).length };
  });
  const last7 = lastDays(7);
  const habitData = habits.map((h) => ({ n: h.name, v: Math.round((last7.filter((d) => h.log.includes(d)).length / Math.min(7, h.target)) * 100) }));
  const focusTotal = sessions.filter((x) => x.kind === "foco").reduce((a, x) => a + x.minutes, 0);
  const avgHabit = habitData.length ? Math.round(habitData.reduce((a, x) => a + Math.min(100, x.v), 0) / habitData.length) : 0;

  return (
    <div className="space-y-6">
      <PageHeader title="Relatórios" subtitle="Sua evolução em números." />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Tarefas concluídas" value={tasks.filter((t) => t.done).length} />
        <Stat label="Sessões de foco" value={sessions.filter((x) => x.kind === "foco").length} />
        <Stat label="Tempo concentrado" value={`${Math.floor(focusTotal / 60)}h ${focusTotal % 60}m`} />
        <Stat label="Consistência (7 dias)" value={<span className="text-brand">{avgHabit}%</span>} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Tarefas concluídas por dia"><div className="h-64"><ResponsiveContainer><BarChart data={daily}><CartesianGrid stroke="var(--border)" vertical={false} /><XAxis dataKey="d" {...axis} /><Tooltip {...tip} /><Bar dataKey="tarefas" name="Tarefas" fill="var(--block-strong)" radius={[8, 8, 0, 0]} /></BarChart></ResponsiveContainer></div></Panel>
        <Panel title="Evolução semanal"><div className="h-64"><ResponsiveContainer><AreaChart data={weeks}><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--violet)" stopOpacity={0.6} /><stop offset="100%" stopColor="var(--violet)" stopOpacity={0} /></linearGradient></defs><CartesianGrid stroke="var(--border)" vertical={false} /><XAxis dataKey="s" {...axis} /><Tooltip {...tip} /><Area dataKey="v" name="Concluídas" stroke="var(--violet)" fill="url(#g)" strokeWidth={2} /></AreaChart></ResponsiveContainer></div></Panel>
        <Panel title="Minutos de foco por dia"><div className="h-64"><ResponsiveContainer><AreaChart data={daily}><CartesianGrid stroke="var(--border)" vertical={false} /><XAxis dataKey="d" {...axis} /><Tooltip {...tip} /><Area dataKey="foco" name="Minutos" stroke="var(--primary)" fill="var(--primary)" fillOpacity={0.2} strokeWidth={2} /><Area dataKey="sessoes" name="Sessões" stroke="var(--success)" fill="none" strokeWidth={2} /></AreaChart></ResponsiveContainer></div></Panel>
        <Panel title="Consistência dos hábitos (7 dias)">
          {habitData.length ? <ul className="space-y-3">{habitData.map((h) => (
            <li key={h.n}><div className="mb-1 flex justify-between text-sm"><span>{h.n}</span><span className="text-muted-foreground">{Math.min(100, h.v)}%</span></div><div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full bg-brand" style={{ width: `${Math.min(100, h.v)}%` }} /></div></li>
          ))}</ul> : <p className="text-sm text-muted-foreground">Sem hábitos cadastrados.</p>}
        </Panel>
      </div>
    </div>
  );
}
