import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { setState, todayISO, uid, useStore } from "@/lib/store";
import { btnGhost, Empty, PageHeader, Panel, Stat } from "@/components/ui-kit";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/foco")({
  head: () => ({ meta: [{ title: "Modo foco — TIMEFLOW" }, { name: "description", content: "Cronômetro Pomodoro com sessões de concentração e histórico." }, { property: "og:title", content: "Modo foco — TIMEFLOW" }, { property: "og:description", content: "Cronômetro Pomodoro com sessões de concentração e histórico." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: Focus,
});

type Kind = "foco" | "curta" | "longa";
const labels: Record<Kind, string> = { foco: "Foco", curta: "Pausa curta", longa: "Pausa longa" };
const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

function Focus() {
  const { settings, sessions } = useStore((s) => s);
  const [kind, setKind] = useState<Kind>("foco");
  const dur = (k: Kind) => (k === "foco" ? settings.focus : k === "curta" ? settings.short : settings.long) * 60;
  const [left, setLeft] = useState(dur("foco"));
  const [running, setRunning] = useState(false);
  const endAt = useRef(0);

  useEffect(() => { if (!running) setLeft(dur(kind)); }, [settings.focus, settings.short, settings.long]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const r = Math.max(0, Math.round((endAt.current - Date.now()) / 1000));
      setLeft(r);
      if (r === 0) {
        setRunning(false);
        setState((s) => ({ ...s, sessions: [{ id: uid(), kind, minutes: Math.round(dur(kind) / 60), at: new Date().toISOString() }, ...s.sessions] }));
        toast.success(kind === "foco" ? "Sessão de foco concluída! Hora de uma pausa." : "Pausa encerrada. Bora focar!");
        if (settings.notify && "Notification" in window && Notification.permission === "granted") new Notification("TIMEFLOW", { body: `${labels[kind]} concluída` });
        const focusToday = sessions.filter((x) => x.kind === "foco" && x.at.startsWith(todayISO())).length + (kind === "foco" ? 1 : 0);
        const next: Kind = kind === "foco" ? (focusToday % 4 === 0 ? "longa" : "curta") : "foco";
        setKind(next); setLeft(dur(next));
      }
    }, 250);
    return () => clearInterval(id);
  }, [running]); // eslint-disable-line react-hooks/exhaustive-deps

  const start = () => {
    if (settings.notify && "Notification" in window && Notification.permission === "default") void Notification.requestPermission();
    endAt.current = Date.now() + left * 1000; setRunning(true);
  };
  const pick = (k: Kind) => { setRunning(false); setKind(k); setLeft(dur(k)); };
  const total = dur(kind);
  const pct = 1 - left / total;
  const R = 120, C = 2 * Math.PI * R;
  const today = sessions.filter((x) => x.at.startsWith(todayISO()) && x.kind === "foco");

  return (
    <div>
      <PageHeader title="Modo foco" subtitle="Uma coisa de cada vez." />
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Panel className="flex flex-col items-center py-10">
          <div className="mb-8 flex rounded-xl border bg-secondary p-1 text-sm">
            {(Object.keys(labels) as Kind[]).map((k) => <button key={k} onClick={() => pick(k)} className={cn("rounded-lg px-4 py-1.5", kind === k && "bg-block-strong text-primary-foreground")}>{labels[k]}</button>)}
          </div>
          <div className="relative grid place-items-center">
            <svg width="280" height="280" className="-rotate-90">
              <circle cx="140" cy="140" r={R} fill="none" stroke="var(--muted)" strokeWidth="12" />
              <circle cx="140" cy="140" r={R} fill="none" stroke="var(--primary)" strokeWidth="12" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - pct)} className="transition-[stroke-dashoffset] duration-300" />
            </svg>
            <div className="absolute text-center">
              <p className="font-mono text-6xl font-bold tracking-tight">{fmt(left)}</p>
              <p className="mt-1 text-sm text-muted-foreground">{labels[kind]}</p>
            </div>
          </div>
          <div className="mt-8 flex items-center gap-4">
            <button onClick={() => { setRunning(false); setLeft(total); }} className={btnGhost} aria-label="Reiniciar"><RotateCcw className="h-5 w-5" /></button>
            <button onClick={running ? () => setRunning(false) : start} aria-label={running ? "Pausar" : "Iniciar"} className="grid h-20 w-20 place-items-center rounded-full bg-block-strong text-primary-foreground shadow-glow transition hover:scale-105">
              {running ? <Pause className="h-8 w-8" /> : <Play className="ml-1 h-8 w-8" />}
            </button>
          </div>
        </Panel>
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <Stat label="Sessões hoje" value={today.length} />
            <Stat label="Minutos hoje" value={today.reduce((a, x) => a + x.minutes, 0)} />
          </div>
          <Panel title="Histórico">
            {sessions.length ? <ul className="max-h-96 space-y-2 overflow-auto">{sessions.slice(0, 30).map((x) => (
              <li key={x.id} className="flex justify-between rounded-xl bg-block px-3 py-2 text-sm"><span>{labels[x.kind]} · {x.minutes} min</span><span className="text-muted-foreground">{new Date(x.at).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</span></li>
            ))}</ul> : <Empty>Conclua uma sessão para vê-la aqui.</Empty>}
          </Panel>
        </div>
      </div>
    </div>
  );
}
