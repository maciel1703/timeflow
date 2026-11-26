import { describe, expect, it } from "vitest";
import { habitStreak, hasConflict, isOverdue, type Task } from "./store";

const t = (p: Partial<Task>): Task => ({ id: "1", title: "x", desc: "", date: "2026-01-01", time: "10:00", priority: "media", category: "", done: false, ...p });

describe("regras", () => {
  it("tarefa vencida e não concluída é atrasada", () => {
    expect(isOverdue(t({}), new Date("2026-01-02T00:00"))).toBe(true);
    expect(isOverdue(t({ done: true }), new Date("2026-01-02T00:00"))).toBe(false);
  });
  it("detecta conflito de horário no mesmo dia", () => {
    const a = { id: "a", title: "", date: "2026-01-01", start: "09:00", end: "10:00" };
    expect(hasConflict(a, [a, { ...a, id: "b", start: "09:30", end: "11:00" }])).toBe(true);
    expect(hasConflict(a, [a, { ...a, id: "b", start: "10:00", end: "11:00" }])).toBe(false);
  });
  it("sequência conta dias consecutivos", () => {
    expect(habitStreak({ id: "h", name: "", target: 7, log: ["2026-01-03", "2026-01-02", "2026-01-01"] }, "2026-01-03")).toBe(3);
  });
});
