import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { CheckCircle2, Circle, Pencil, Plus, Trash2 } from "lucide-react";
import { isOverdue, setState, useStore, type Task } from "@/lib/store";
import { btn, Empty, field, PageHeader, Panel, PriorityDot } from "@/components/ui-kit";
import { TaskForm } from "@/components/TaskForm";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/tarefas")({
  head: () => ({ meta: [{ title: "Minhas tarefas — TIMEFLOW" }, { name: "description", content: "Crie, organize e filtre suas tarefas por prioridade e categoria." }, { property: "og:title", content: "Minhas tarefas — TIMEFLOW" }, { property: "og:description", content: "Crie, organize e filtre suas tarefas por prioridade e categoria." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: Tasks,
});

function Tasks() {
  const tasks = useStore((s) => s.tasks);
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [status, setStatus] = useState("todas");
  const [prio, setPrio] = useState("todas");
  const [cat, setCat] = useState("todas");
  const cats = [...new Set(tasks.map((t) => t.category).filter(Boolean))];
  const st = (t: Task) => (t.done ? "concluida" : isOverdue(t) ? "atrasada" : "pendente");
  const list = tasks.filter((t) => (status === "todas" || st(t) === status) && (prio === "todas" || t.priority === prio) && (cat === "todas" || t.category === cat))
    .sort((a, b) => Number(a.done) - Number(b.done) || (a.date + a.time).localeCompare(b.date + b.time));
  const toggle = (id: string) => setState((s) => ({ ...s, tasks: s.tasks.map((t) => (t.id === id ? { ...t, done: !t.done, doneAt: !t.done ? new Date().toISOString() : undefined } : t)) }));

  return (
    <div>
      <PageHeader title="Minhas tarefas" subtitle={`${tasks.filter((t) => !t.done).length} pendentes · ${tasks.filter((t) => t.done).length} concluídas`}
        action={<button className={btn} onClick={() => setAdding(true)}><Plus className="h-4 w-4" />Nova tarefa</button>} />
      {adding && <Panel title="Nova tarefa" className="mb-6"><TaskForm onDone={() => setAdding(false)} /></Panel>}
      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <select className={field} value={status} onChange={(e) => setStatus(e.target.value)}><option value="todas">Todos os status</option><option value="pendente">Pendentes</option><option value="atrasada">Atrasadas</option><option value="concluida">Concluídas</option></select>
        <select className={field} value={prio} onChange={(e) => setPrio(e.target.value)}><option value="todas">Todas as prioridades</option><option value="alta">Alta</option><option value="media">Média</option><option value="baixa">Baixa</option></select>
        <select className={field} value={cat} onChange={(e) => setCat(e.target.value)}><option value="todas">Todas as categorias</option>{cats.map((c) => <option key={c}>{c}</option>)}</select>
      </div>
      {list.length === 0 ? <Empty>Nenhuma tarefa encontrada.</Empty> : (
        <ul className="space-y-2">{list.map((t) => editing === t.id ? (
          <li key={t.id}><Panel><TaskForm task={t} onDone={() => setEditing(null)} /></Panel></li>
        ) : (
          <li key={t.id} className={cn("animate-rise flex items-start gap-3 rounded-2xl border p-4", t.done ? "bg-muted opacity-70" : st(t) === "atrasada" ? "border-destructive/50 bg-destructive/10" : "bg-block")}>
            <button onClick={() => toggle(t.id)} aria-label="Alternar conclusão" className="mt-0.5">{t.done ? <CheckCircle2 className="h-5 w-5 text-success" /> : <Circle className="h-5 w-5 text-muted-foreground" />}</button>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <PriorityDot p={t.priority} />
                {st(t) === "atrasada" && <span className="text-xs font-medium text-destructive">Atrasada</span>}
                {t.category && <span className="rounded-full bg-accent px-2 py-0.5 text-xs">{t.category}</span>}
              </div>
              <p className={cn("mt-1 font-medium", t.done && "line-through")}>{t.title}</p>
              {t.desc && <p className="text-sm text-muted-foreground">{t.desc}</p>}
              {t.date && <p className="mt-1 text-xs text-muted-foreground">{new Date(`${t.date}T12:00`).toLocaleDateString("pt-BR")}{t.time && ` · ${t.time}`}</p>}
            </div>
            <button onClick={() => setEditing(t.id)} aria-label="Editar" className="rounded-lg p-2 hover:bg-accent"><Pencil className="h-4 w-4" /></button>
            <button onClick={() => setState((s) => ({ ...s, tasks: s.tasks.filter((x) => x.id !== t.id) }))} aria-label="Excluir" className="rounded-lg p-2 text-destructive hover:bg-accent"><Trash2 className="h-4 w-4" /></button>
          </li>
        ))}</ul>
      )}
    </div>
  );
}
