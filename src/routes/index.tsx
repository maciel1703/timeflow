import { createFileRoute, Link } from "@tanstack/react-router";
import { Bar, BarChart, ResponsiveContainer, XAxis, Tooltip } from "recharts";
import { CheckCircle2, Circle } from "lucide-react";
import { isOverdue, setState, todayISO, useStore, weekDays } from "@/lib/store";
import { Empty, Panel, PriorityDot, Stat } from "@/components/ui-kit";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Visão geral — TIMEFLOW" }, { name: "description", content: "Resumo do seu dia: prioridades, progresso, agenda e hábitos." }, { property: "og:title", content: "Visão geral — TIMEFLOW" }, { property: "og:description", content: "Resumo do seu dia: prioridades, progresso, agenda e hábitos." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: Dashboard,
});

const rank = { alta: 0, media: 1, baixa: 2 };
const dayLabel = ["SEG", "TER", "QUA", "QUI", "SEX", "SÁB", "DOM"];

function Dashboard() {
  const s = useStore((x) => x);
  const today = todayISO();
  const todays = s.tasks.filter((t) => t.date === today);
  const done = todays.filter((t) => t.done).length;
  const pending = s.tasks.filter((t) => !t.done);
  const pct = todays.length ? Math.round((done / todays.length) * 100) : 0;
  const top = [...pending].sort((a, b) => rank[a.priority] - rank[b.priority] || (a.date + a.time).localeCompare(b.date + b.time)).slice(0, 3);
  const now = new Date().toTimeString().slice(0, 5);
  const upcoming = s.blocks.filter((b) => b.date > today || (b.date === today && b.end >= now)).sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start)).slice(0, 4);
  const focusMin = s.sessions.filter((x) => x.kind === "foco" && x.at.startsWith(today)).reduce((a, x) => a + x.minutes, 0);
  const week = weekDays().map((d, i) => ({ d: dayLabel[i], v: s.tasks.filter((t) => t.done && t.doneAt?.startsWith(d)).length }));
  const h = new Date().getHours();
  const greet = h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
  const toggle = (id: string) => setState((x) => ({ ...x, tasks: x.tasks.map((t) => (t.id === id ? { ...t, done: !t.done, doneAt: !t.done ? new Date().toISOString() : undefined } : t)) }));

  return (
    <div className="space-y-6">
      <div className="animate-rise">
        <p className="text-sm capitalize text-muted-foreground">{new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}</p>
        <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">{greet}{s.settings.name ? `, ${s.settings.name}` : ""}.</h1>
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Concluídas hoje" value={done} hint={`de ${todays.length} para hoje`} />
        <Stat label="Pendentes" value={pending.length} hint={`${pending.filter((t) => isOverdue(t)).length} atrasadas`} />
        <Stat label="Progresso do dia" value={<span className="text-brand">{pct}%</span>} />
        <Stat label="Foco hoje" value={`${focusMin} min`} hint={`${s.sessions.filter((x) => x.kind === "foco" && x.at.startsWith(today)).length} sessões`} />
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Prioridades de hoje" className="lg:col-span-2" action={<Link to="/tarefas" className="text-sm text-primary">Ver tarefas</Link>}>
          {top.length ? (
            <ul className="space-y-2">
              {top.map((t, i) => (
                <li key={t.id} className="flex items-center gap-3 rounded-xl bg-block p-3">
                  <span className="font-mono text-xl font-bold text-primary">{i + 1}</span>
                  <button onClick={() => toggle(t.id)} aria-label="Concluir"><Circle className="h-5 w-5 text-muted-foreground" /></button>
                  <div className="min-w-0 flex-1"><p className="truncate font-medium">{t.title}</p><PriorityDot p={t.priority} /></div>
                  {isOverdue(t) && <span className="text-xs text-destructive">Atrasada</span>}
                </li>
              ))}
            </ul>
          ) : <Empty>Nenhuma tarefa pendente. <Link to="/tarefas" className="text-primary">Crie a primeira</Link>.</Empty>}
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full bg-brand transition-all" style={{ width: `${pct}%` }} /></div>
        </Panel>
        <Panel title="Próximos compromissos" action={<Link to="/planejamento" className="text-sm text-primary">Agenda</Link>}>
          {upcoming.length ? (
            <ul className="space-y-2">{upcoming.map((b) => (
              <li key={b.id} className="rounded-xl border-l-4 border-primary bg-block p-3">
                <p className="font-medium">{b.title}</p>
                <p className="text-xs text-muted-foreground">{b.date === today ? "Hoje" : new Date(`${b.date}T12:00`).toLocaleDateString("pt-BR")} · {b.start}–{b.end}</p>
              </li>))}</ul>
          ) : <Empty>Sem compromissos agendados.</Empty>}
        </Panel>
        <Panel title="Produtividade semanal" className="lg:col-span-2">
          <div className="h-56">
            <ResponsiveContainer><BarChart data={week}>
              <XAxis dataKey="d" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip cursor={{ fill: "var(--accent)" }} contentStyle={{ background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12 }} formatter={(v) => [v, "Concluídas"]} />
              <Bar dataKey="v" fill="var(--block-strong)" radius={[10, 10, 10, 10]} />
            </BarChart></ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="Hábitos do dia" action={<Link to="/habitos" className="text-sm text-primary">Gerenciar</Link>}>
          {s.habits.length ? (
            <ul className="space-y-2">{s.habits.map((h) => { const ok = h.log.includes(today); return (
              <li key={h.id}><button className="flex w-full items-center gap-3 rounded-xl bg-block p-3 text-left" onClick={() => setState((x) => ({ ...x, habits: x.habits.map((y) => y.id === h.id ? { ...y, log: ok ? y.log.filter((d) => d !== today) : [...y.log, today] } : y) }))}>
                {ok ? <CheckCircle2 className="h-5 w-5 text-success" /> : <Circle className="h-5 w-5 text-muted-foreground" />}<span className={ok ? "line-through opacity-70" : ""}>{h.name}</span>
              </button></li>); })}</ul>
          ) : <Empty>Nenhum hábito criado.</Empty>}
        </Panel>
      </div>
    </div>
  );
}
