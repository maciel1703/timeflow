import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Flame, Plus, Trash2 } from "lucide-react";
import { habitStreak, setState, todayISO, uid, useStore, weekDays } from "@/lib/store";
import { btn, Empty, field, PageHeader, Panel } from "@/components/ui-kit";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/habitos")({
  head: () => ({ meta: [{ title: "Hábitos — TIMEFLOW" }, { name: "description", content: "Acompanhe hábitos, sequências e consistência semanal." }, { property: "og:title", content: "Hábitos — TIMEFLOW" }, { property: "og:description", content: "Acompanhe hábitos, sequências e consistência semanal." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: Habits,
});

const names = ["S", "T", "Q", "Q", "S", "S", "D"];

function Habits() {
  const habits = useStore((s) => s.habits);
  const [name, setName] = useState("");
  const [target, setTarget] = useState(7);
  const week = weekDays();
  const today = todayISO();
  const toggle = (id: string, d: string) => setState((s) => ({ ...s, habits: s.habits.map((h) => h.id === id ? { ...h, log: h.log.includes(d) ? h.log.filter((x) => x !== d) : [...h.log, d] } : h) }));

  return (
    <div>
      <PageHeader title="Hábitos" subtitle="Consistência vence intensidade." />
      <Panel className="mb-6">
        <form className="flex flex-col gap-3 sm:flex-row" onSubmit={(e) => { e.preventDefault(); if (!name.trim()) return; setState((s) => ({ ...s, habits: [...s.habits, { id: uid(), name: name.trim(), target, log: [] }] })); setName(""); }}>
          <input className={field} placeholder="Novo hábito (ex.: Ler 20 páginas)" value={name} onChange={(e) => setName(e.target.value)} required />
          <select className={cn(field, "sm:w-56")} value={target} onChange={(e) => setTarget(Number(e.target.value))}>
            {[7, 6, 5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n === 7 ? "Todos os dias" : `${n}x por semana`}</option>)}
          </select>
          <button className={btn}><Plus className="h-4 w-4" />Criar</button>
        </form>
      </Panel>
      {habits.length === 0 ? <Empty>Crie seu primeiro hábito acima.</Empty> : (
        <div className="grid gap-4 md:grid-cols-2">{habits.map((h) => {
          const done = week.filter((d) => h.log.includes(d)).length;
          const pct = Math.min(100, Math.round((done / h.target) * 100));
          return (
            <Panel key={h.id} title={h.name} action={<button aria-label="Excluir hábito" className="rounded-lg p-2 text-destructive hover:bg-accent" onClick={() => setState((s) => ({ ...s, habits: s.habits.filter((x) => x.id !== h.id) }))}><Trash2 className="h-4 w-4" /></button>}>
              <div className="mb-4 flex items-center gap-4 text-sm">
                <span className="flex items-center gap-1.5 font-semibold text-warning"><Flame className="h-4 w-4" />{habitStreak(h)} dias seguidos</span>
                <span className="text-muted-foreground">Meta: {h.target === 7 ? "diário" : `${h.target}x/semana`}</span>
              </div>
              <div className="grid grid-cols-7 gap-2">
                {week.map((d, i) => { const ok = h.log.includes(d); const future = d > today; return (
                  <button key={d} disabled={future} onClick={() => toggle(h.id, d)} className={cn("flex aspect-square flex-col items-center justify-center rounded-xl text-xs transition", ok ? "bg-block-strong text-primary-foreground shadow-glow" : "stripes border", d === today && !ok && "ring-1 ring-primary", future && "opacity-40")}>
                    <span>{names[i]}</span><span className="font-semibold">{d.slice(8)}</span>
                  </button>); })}
              </div>
              <div className="mt-4 flex items-center gap-3 text-sm"><div className="h-2 flex-1 overflow-hidden rounded-full bg-muted"><div className="h-full bg-brand transition-all" style={{ width: `${pct}%` }} /></div><span className="w-24 text-right text-muted-foreground">{done}/{h.target} na semana</span></div>
            </Panel>
          );
        })}</div>
      )}
    </div>
  );
}
