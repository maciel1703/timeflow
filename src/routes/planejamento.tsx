import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AlertTriangle, ChevronLeft, ChevronRight, Plus, Trash2 } from "lucide-react";
import { hasConflict, setState, todayISO, toMin, uid, useStore, weekDays, type Block } from "@/lib/store";
import { btn, btnGhost, field, PageHeader, Panel } from "@/components/ui-kit";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/planejamento")({
  head: () => ({ meta: [{ title: "Planejamento — TIMEFLOW" }, { name: "description", content: "Agenda diária e semanal com blocos de tempo e alerta de conflitos." }, { property: "og:title", content: "Planejamento — TIMEFLOW" }, { property: "og:description", content: "Agenda diária e semanal com blocos de tempo e alerta de conflitos." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: Planner,
});

const HOUR = 56;
const names = ["SEG", "TER", "QUA", "QUI", "SEX", "SÁB", "DOM"];

function Planner() {
  const { blocks, tasks, settings } = useStore((s) => s);
  const [offset, setOffset] = useState(0);
  const [view, setView] = useState<"semana" | "dia">("semana");
  const [day, setDay] = useState(todayISO());
  const [f, setF] = useState({ title: "", date: todayISO(), start: "09:00", end: "10:00" });
  const base = new Date(); base.setDate(base.getDate() + offset * 7);
  const days = view === "semana" ? weekDays(base) : [day];
  const hours = Array.from({ length: settings.dayEnd - settings.dayStart }, (_, i) => settings.dayStart + i);
  const today = todayISO();
  const conflicts = blocks.filter((b) => hasConflict(b, blocks));
  const add = (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.title.trim() || toMin(f.end) <= toMin(f.start)) return;
    setState((s) => ({ ...s, blocks: [...s.blocks, { id: uid(), ...f }] }));
    setF({ ...f, title: "" });
  };
  const pending = tasks.filter((t) => !t.done);

  return (
    <div>
      <PageHeader title="Planejamento" subtitle="Organize sua semana em blocos de tempo." action={
        <div className="flex rounded-xl border bg-secondary p-1 text-sm">
          {(["dia", "semana"] as const).map((v) => <button key={v} onClick={() => setView(v)} className={cn("rounded-lg px-4 py-1.5 capitalize", view === v && "bg-block-strong text-primary-foreground")}>{v}</button>)}
        </div>} />
      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <Panel title={view === "semana" ? `Semana de ${new Date(`${days[0]}T12:00`).toLocaleDateString("pt-BR")}` : new Date(`${day}T12:00`).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })}
          action={view === "semana" ? <div className="flex gap-1"><button className={btnGhost} onClick={() => setOffset(offset - 1)} aria-label="Semana anterior"><ChevronLeft className="h-4 w-4" /></button><button className={btnGhost} onClick={() => setOffset(0)}>Hoje</button><button className={btnGhost} onClick={() => setOffset(offset + 1)} aria-label="Próxima semana"><ChevronRight className="h-4 w-4" /></button></div>
            : <input type="date" className={cn(field, "w-auto")} value={day} onChange={(e) => setDay(e.target.value)} />}>
          <div className="overflow-x-auto">
            <div className="grid min-w-[640px]" style={{ gridTemplateColumns: `56px repeat(${days.length}, 1fr)` }}>
              <div />
              {days.map((d) => <div key={d} className={cn("border-b px-2 pb-2 text-xs font-medium", d === today && "text-primary")}>{view === "semana" ? names[weekDays(new Date(`${d}T12:00`)).indexOf(d)] : ""} {d.slice(8)}</div>)}
              <div className="relative">{hours.map((h) => <div key={h} style={{ height: HOUR }} className="pr-2 pt-1 text-right text-xs text-muted-foreground">{String(h).padStart(2, "0")}:00</div>)}</div>
              {days.map((d) => (
                <div key={d} className="stripes relative border-l" style={{ height: hours.length * HOUR }}>
                  {hours.map((h) => <div key={h} className="border-b border-dashed" style={{ height: HOUR }} />)}
                  {blocks.filter((b) => b.date === d).map((b: Block) => {
                    const top = ((toMin(b.start) - settings.dayStart * 60) / 60) * HOUR;
                    const height = Math.max(((toMin(b.end) - toMin(b.start)) / 60) * HOUR - 4, 22);
                    const bad = hasConflict(b, blocks);
                    return (
                      <div key={b.id} className={cn("group absolute inset-x-1 overflow-hidden rounded-xl p-2 text-xs", bad ? "bg-destructive/25 ring-1 ring-destructive" : "bg-block")} style={{ top: top + 2, height }}>
                        <p className="truncate font-semibold">{b.title}</p>
                        <p className="text-muted-foreground">{b.start}–{b.end}</p>
                        <button onClick={() => setState((s) => ({ ...s, blocks: s.blocks.filter((x) => x.id !== b.id) }))} aria-label="Remover bloco" className="absolute right-1 top-1 hidden rounded p-1 hover:bg-accent group-hover:block"><Trash2 className="h-3.5 w-3.5" /></button>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </Panel>
        <div className="space-y-6">
          <Panel title="Novo bloco de tempo">
            <form onSubmit={add} className="space-y-3">
              <input className={field} placeholder="Atividade" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} list="task-titles" required />
              <datalist id="task-titles">{pending.map((t) => <option key={t.id} value={t.title} />)}</datalist>
              <input type="date" className={field} value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} />
              <div className="grid grid-cols-2 gap-2">
                <input type="time" className={field} value={f.start} onChange={(e) => setF({ ...f, start: e.target.value })} />
                <input type="time" className={field} value={f.end} onChange={(e) => setF({ ...f, end: e.target.value })} />
              </div>
              {toMin(f.end) <= toMin(f.start) && <p className="text-xs text-destructive">O fim deve ser depois do início.</p>}
              <button className={cn(btn, "w-full")}><Plus className="h-4 w-4" />Adicionar à agenda</button>
            </form>
            <p className="mt-3 text-xs text-muted-foreground">Dica: comece a digitar para escolher uma tarefa pendente.</p>
          </Panel>
          {conflicts.length > 0 && (
            <Panel title={<span className="flex items-center gap-2 text-destructive"><AlertTriangle className="h-5 w-5" />Conflitos</span>}>
              <ul className="space-y-1 text-sm">{conflicts.map((b) => <li key={b.id}>{b.title} · {new Date(`${b.date}T12:00`).toLocaleDateString("pt-BR")} {b.start}–{b.end}</li>)}</ul>
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
}
