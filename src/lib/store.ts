import { useSyncExternalStore } from "react";

export type Priority = "baixa" | "media" | "alta";
export interface Task { id: string; title: string; desc: string; date: string; time: string; priority: Priority; category: string; done: boolean; doneAt?: string | undefined }
export interface Block { id: string; title: string; date: string; start: string; end: string }
export interface Session { id: string; kind: "foco" | "curta" | "longa"; minutes: number; at: string }
export interface Habit { id: string; name: string; target: number; log: string[] }
export interface Settings { name: string; focus: number; short: number; long: number; notify: boolean; theme: "escuro" | "claro"; dayStart: number; dayEnd: number }
export interface State { tasks: Task[]; blocks: Block[]; sessions: Session[]; habits: Habit[]; settings: Settings }

const KEY = "timeflow:v1";
export const todayISO = (d = new Date()) => {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return z.toISOString().slice(0, 10);
};
export const uid = () => Math.random().toString(36).slice(2, 10);

const defaults: State = {
  tasks: [],
  blocks: [],
  sessions: [],
  habits: [],
  settings: { name: "", focus: 25, short: 5, long: 15, notify: true, theme: "escuro", dayStart: 7, dayEnd: 21 },
};

let state: State = defaults;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const p = JSON.parse(raw) as Partial<State>;
      state = { ...defaults, ...p, settings: { ...defaults.settings, ...p.settings } };
    }
  } catch { /* ignore corrupt storage */ }
  applyTheme();
}
function applyTheme() {
  if (typeof document !== "undefined") document.documentElement.classList.toggle("light", state.settings.theme === "claro");
}

export function setState(fn: (s: State) => State) {
  load();
  state = fn(state);
  localStorage.setItem(KEY, JSON.stringify(state));
  applyTheme();
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  if (!loaded) { load(); queueMicrotask(() => listeners.forEach((x) => x())); }
  return () => listeners.delete(l);
}

export function useStore<T>(sel: (s: State) => T): T {
  return useSyncExternalStore(subscribe, () => sel(state), () => sel(defaults));
}

export function isOverdue(t: Task, now = new Date()) {
  if (t.done || !t.date) return false;
  const due = new Date(`${t.date}T${t.time || "23:59"}`);
  return due < now;
}

export function habitStreak(h: Habit, today = todayISO()) {
  const set = new Set(h.log);
  let n = 0;
  const d = new Date(`${today}T12:00`);
  if (!set.has(today)) d.setDate(d.getDate() - 1);
  while (set.has(todayISO(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

export function weekDays(base = new Date()) {
  const d = new Date(base); d.setHours(12, 0, 0, 0);
  const dow = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - dow);
  return Array.from({ length: 7 }, (_, i) => { const x = new Date(d); x.setDate(d.getDate() + i); return todayISO(x); });
}

export const toMin = (t: string) => { const [h = 0, m = 0] = t.split(":").map(Number); return h * 60 + m; };
export function hasConflict(b: Block, all: Block[]) {
  return all.some((o) => o.id !== b.id && o.date === b.date && toMin(b.start) < toMin(o.end) && toMin(o.start) < toMin(b.end));
}
