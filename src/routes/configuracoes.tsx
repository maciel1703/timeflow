import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { setState, useStore, type Settings } from "@/lib/store";
import { btnGhost, field, PageHeader, Panel } from "@/components/ui-kit";
import { Switch } from "@/components/ui/switch";

export const Route = createFileRoute("/configuracoes")({
  head: () => ({ meta: [{ title: "Configurações — TIMEFLOW" }, { name: "description", content: "Personalize nome, Pomodoro, tema e preferências de agenda." }, { property: "og:title", content: "Configurações — TIMEFLOW" }, { property: "og:description", content: "Personalize nome, Pomodoro, tema e preferências de agenda." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const s = useStore((x) => x.settings);
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) => setState((x) => ({ ...x, settings: { ...x.settings, [k]: v } }));
  const num = (k: "focus" | "short" | "long" | "dayStart" | "dayEnd", label: string, min: number, max: number) => (
    <label className="space-y-1 text-sm"><span className="text-muted-foreground">{label}</span>
      <input type="number" min={min} max={max} className={field} value={s[k]} onChange={(e) => { const v = Math.min(max, Math.max(min, Number(e.target.value) || min)); set(k, v); }} />
    </label>
  );
  return (
    <div className="max-w-3xl space-y-6">
      <PageHeader title="Configurações" subtitle="Tudo fica salvo neste navegador." />
      <Panel title="Perfil"><label className="space-y-1 text-sm"><span className="text-muted-foreground">Seu nome</span><input className={field} value={s.name} placeholder="Como quer ser chamado?" onChange={(e) => set("name", e.target.value)} /></label></Panel>
      <Panel title="Pomodoro (minutos)"><div className="grid gap-4 sm:grid-cols-3">{num("focus", "Foco", 1, 120)}{num("short", "Pausa curta", 1, 60)}{num("long", "Pausa longa", 1, 90)}</div></Panel>
      <Panel title="Planejamento"><div className="grid gap-4 sm:grid-cols-2">{num("dayStart", "Agenda começa às (h)", 0, 22)}{num("dayEnd", "Agenda termina às (h)", 2, 24)}</div></Panel>
      <Panel title="Preferências">
        <div className="space-y-4">
          <div className="flex items-center justify-between"><div><p className="font-medium">Notificações</p><p className="text-sm text-muted-foreground">Aviso ao terminar uma sessão de foco.</p></div><Switch checked={s.notify} onCheckedChange={(v) => set("notify", v)} /></div>
          <div className="flex items-center justify-between"><div><p className="font-medium">Tema claro</p><p className="text-sm text-muted-foreground">O escuro é o padrão.</p></div><Switch checked={s.theme === "claro"} onCheckedChange={(v) => set("theme", v ? "claro" : "escuro")} /></div>
        </div>
      </Panel>
      <Panel title="Dados">
        <div className="flex flex-wrap gap-2">
          <button className={btnGhost} onClick={() => { const blob = new Blob([localStorage.getItem("timeflow:v1") ?? "{}"], { type: "application/json" }); const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "timeflow-backup.json"; a.click(); }}>Exportar backup</button>
          <label className={btnGhost + " cursor-pointer"}>Importar backup<input type="file" accept="application/json" className="hidden" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; try { const d = JSON.parse(await f.text()); setState((x) => ({ ...x, ...d, settings: { ...x.settings, ...d.settings } })); toast.success("Backup importado."); } catch { toast.error("Arquivo inválido."); } }} /></label>
          <button className={btnGhost + " text-destructive"} onClick={() => { if (confirm("Apagar todos os dados?")) setState((x) => ({ ...x, tasks: [], blocks: [], sessions: [], habits: [] })); }}>Apagar dados</button>
        </div>
      </Panel>
    </div>
  );
}
