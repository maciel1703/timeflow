import { useState } from "react";
import { setState, todayISO, uid, type Priority, type Task } from "@/lib/store";
import { btn, btnGhost, field } from "./ui-kit";

export function TaskForm({ task, onDone }: { task?: Task; onDone: () => void }) {
  const [f, setF] = useState<Task>(task ?? { id: uid(), title: "", desc: "", date: todayISO(), time: "", priority: "media", category: "", done: false });
  const set = <K extends keyof Task>(k: K, v: Task[K]) => setF((p) => ({ ...p, [k]: v }));
  return (
    <form className="grid gap-3 sm:grid-cols-2" onSubmit={(e) => {
      e.preventDefault();
      if (!f.title.trim()) return;
      setState((s) => ({ ...s, tasks: task ? s.tasks.map((t) => (t.id === f.id ? f : t)) : [f, ...s.tasks] }));
      onDone();
    }}>
      <input className={`${field} sm:col-span-2`} placeholder="Título da tarefa" value={f.title} onChange={(e) => set("title", e.target.value)} autoFocus required />
      <textarea className={`${field} sm:col-span-2`} rows={2} placeholder="Descrição (opcional)" value={f.desc} onChange={(e) => set("desc", e.target.value)} />
      <input type="date" className={field} value={f.date} onChange={(e) => set("date", e.target.value)} />
      <input type="time" className={field} value={f.time} onChange={(e) => set("time", e.target.value)} />
      <select className={field} value={f.priority} onChange={(e) => set("priority", e.target.value as Priority)}>
        <option value="baixa">Prioridade baixa</option><option value="media">Prioridade média</option><option value="alta">Prioridade alta</option>
      </select>
      <input className={field} placeholder="Categoria (ex.: Trabalho)" value={f.category} onChange={(e) => set("category", e.target.value)} />
      <div className="flex justify-end gap-2 sm:col-span-2">
        <button type="button" className={btnGhost} onClick={onDone}>Cancelar</button>
        <button className={btn}>{task ? "Salvar" : "Adicionar"}</button>
      </div>
    </form>
  );
}
