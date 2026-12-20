import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Check, X } from "lucide-react";
import {
addDays, daysBetween, fmtDate, habitStreak, inr, KIND_COLORS, MOOD_LABELS,
nextBirthday, todayKey, uid, type Kind,
} from "./state";
import { Bar, btnCls, ghostBtn, inputCls, type ScreenProps } from "./ui";

export function ScreenHeader({ eyebrow, headline, sub, children }: { eyebrow: string; headline: string; sub: string; children?: ReactNode }) {
  return (
    <div className="anim-pop px-1 pt-1">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="font-display mt-1 text-[28px] font-semibold leading-[1.12] text-[var(--text)] sm:text-4xl">{headline}</h1>
      <p className="mt-1.5 max-w-xl text-[15px] leading-snug text-[var(--dim)]">{sub}</p>
      {children}
    </div>
  );
}

export function Segmented<T extends string>({ options, value, onChange, label }: {
  options: { id: T; label: string }[]; value: T; onChange: (v: T) => void; label: string;
}) {
  return (
    <div className="no-scrollbar mt-3 flex max-w-full gap-1 overflow-x-auto rounded-full bg-[var(--surface2)] p-1 sm:inline-flex" role="tablist" aria-label={label}>
      {options.map((o) => (
        <button key={o.id} type="button" role="tab" aria-selected={value === o.id} onClick={() => onChange(o.id)}
          className={`min-h-9 shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-semibold transition active:scale-95 ${value === o.id ? "bg-[var(--text)] text-[var(--bg)]" : "text-[var(--dim)]"}`}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function CountUp({ value, format }: { value: number; format?: (n: number) => string }) {
  const [shown, setShown] = useState(0);
  const ref = useRef<number>(0);
  useEffect(() => {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) { setShown(value); return; }
    const start = performance.now();
    const from = ref.current;
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / 700);
      const v = Math.round(from + (value - from) * (1 - Math.pow(1 - p, 3)));
      ref.current = v; setShown(v);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <>{format ? format(shown) : shown.toLocaleString("en-IN")}</>;
}

export function KindChip({ kind, count, active, onClick }: { kind: Kind; count?: number; active?: boolean; onClick?: () => void }) {
  const c = KIND_COLORS[kind];
  const inner = (
    <>
      <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: c }} aria-hidden />
      {kind}{count !== undefined && <span className="opacity-70">{count}</span>}
    </>
  );
  const cls = "inline-flex min-h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] font-semibold transition active:scale-95";
  const style = { background: `color-mix(in srgb, ${c} ${active === false ? 7 : 16}%, var(--surface))`, color: "var(--text)", opacity: active === false ? 0.55 : 1 };
  return onClick
    ? <button type="button" aria-pressed={active} aria-label={`Toggle ${kind} on calendar`} onClick={onClick} className={cls} style={style}>{inner}</button>
    : <span className={cls} style={style}>{inner}</span>;
}

export interface ComingItem { id: string; label: string; date: string; time: string; kind: Kind; tab: string; rel: string }

export function comingUp(s: ScreenProps["s"], limit = 8): ComingItem[] {
  const t = todayKey();
  const out: ComingItem[] = [];
  const rel = (d: string) => { const n = daysBetween(t, d); return n === 0 ? "today" : n === 1 ? "tomorrow" : n < 0 ? `${-n}d ago` : `in ${n}d`; };
  for (const e of s.events.filter((x) => x.date >= t)) out.push({ id: e.id, label: e.title, date: e.date, time: e.time, kind: e.kind ?? "Work", tab: "calendar", rel: rel(e.date) });
  for (const x of s.tasks.filter((y) => !y.done && y.date >= t)) out.push({ id: x.id, label: x.title, date: x.date, time: "", kind: x.kind ?? "Me", tab: "today", rel: rel(x.date) });
  for (const b of s.bills.filter((x) => !x.paid)) out.push({ id: b.id, label: `${b.name} · ${inr(b.amount)}`, date: b.due, time: "", kind: "Money", tab: "money", rel: rel(b.due) });
  for (const tr of s.trips.filter((x) => x.date >= t)) out.push({ id: tr.id, label: `Trip to ${tr.place}`, date: tr.date, time: "", kind: "Trips", tab: "plans", rel: rel(tr.date) });
  for (const b of s.birthdays) { const nb = nextBirthday(b); out.push({ id: b.id, label: `${b.name}'s birthday`, date: nb.date, time: "", kind: "Family", tab: "family", rel: rel(nb.date) }); }
  for (const n of s.dayNotes.filter((x) => x.date >= t && x.time)) out.push({ id: n.id, label: n.text, date: n.date, time: n.time, kind: "Me", tab: "today", rel: rel(n.date) });
  return out.sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time)).slice(0, limit);
}

// ---- Weekly review wizard (shared by Calendar + Plans) ----
export function ReviewWizard({ s, update, toast, onClose }: ScreenProps & { onClose: () => void }) {
  const t = todayKey();
  const [step, setStep] = useState(0);
  const days = Array.from({ length: 7 }, (_, i) => addDays(t, i - 6));
  const stats = {
    tasks: s.tasks.filter((x) => x.done && x.date >= days[0]!).length,
    focus: s.focusSessions.filter((f) => f.date >= days[0]!).reduce((a, f) => a + f.minutes, 0),
    pages: days.reduce((a, d) => a + (s.readingLog[d] ?? 0), 0),
    steps: Math.round(days.reduce((a, d) => a + (s.steps[d] ?? 0), 0) / 7),
    spent: s.expenses.filter((e) => e.date >= days[0]!).reduce((a, e) => a + e.amount, 0),
    water: (days.reduce((a, d) => a + (s.water[d] ?? 0), 0) / 7).toFixed(1),
  };
  const bestDay = days.map((d) => ({ d, v: s.moods[d] ?? 0 })).sort((a, b) => b.v - a.v)[0];
  const titles = ["Your week in numbers", "Habits, honestly", "Highlights", "Goals check-in", "Plan next week"];
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[2px] sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label="Weekly review">
      <div className="anim-sheet max-h-[90dvh] w-full max-w-lg overflow-y-auto overflow-x-hidden rounded-t-3xl bg-[var(--surface)] pb-safe sm:rounded-3xl">
        <div className="p-4 sm:p-5" style={{ background: "linear-gradient(160deg,#23594f,#1d4f47)" }}>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="eyebrow" style={{ color: "rgba(255,255,255,.75)" }}>Weekly review · step {step + 1} of 5</p>
              <h2 className="font-display mt-1 text-2xl font-semibold leading-tight text-white">{titles[step]}</h2>
            </div>
            <button type="button" aria-label="Close weekly review" onClick={onClose} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15 text-white"><X size={18} /></button>
          </div>
          <div className="mt-3 flex gap-1.5" aria-hidden>
            {[0, 1, 2, 3, 4].map((i) => <span key={i} className="h-1.5 flex-1 rounded-full" style={{ background: i <= step ? "#fff" : "rgba(255,255,255,.3)" }} />)}
          </div>
        </div>
        <div className="p-4 sm:p-5">
          {step === 0 && (
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {[[`${stats.tasks}`, "tasks finished"], [`${stats.focus}m`, "focused"], [`${stats.pages}`, "pages read"],
                [stats.steps.toLocaleString("en-IN"), "avg steps"], [inr(stats.spent), "spent"], [`${stats.water}`, "avg glasses"]]
                .map(([v, l]) => (
                  <div key={l} className="rounded-2xl bg-[var(--surface2)] p-3 text-center">
                    <p className="font-display break-words text-xl font-bold text-[var(--text)]">{v}</p>
                    <p className="text-xs text-[var(--dim)]">{l}</p>
                  </div>
                ))}
            </div>
          )}
          {step === 1 && (
            <ul className="space-y-3">
              {s.habits.map((h) => {
                const done = days.filter((d) => h.log[d]).length;
                return (
                  <li key={h.id}>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="min-w-0 break-words font-semibold text-[var(--text)]">{h.name}</span>
                      <span className="shrink-0 text-sm text-[var(--dim)]">{done}/7 · {habitStreak(h)}d streak</span>
                    </div>
                    <div className="mt-1"><Bar value={done} max={7} color={h.color} height={8} /></div>
                  </li>
                );
              })}
            </ul>
          )}
          {step === 2 && (
            <div className="space-y-3">
              <p className="text-base leading-snug text-[var(--text)]">
                Best day: <strong>{bestDay && bestDay.v ? `${fmtDate(bestDay.d)} (${MOOD_LABELS[bestDay.v]?.toLowerCase()})` : "not logged yet"}</strong>.
                Longest streak: <strong>{Math.max(0, ...s.habits.map(habitStreak))} days</strong>.
                Wins: <strong>{stats.tasks} tasks</strong> and <strong>{stats.pages} pages</strong> this week.
              </p>
              <label className="block text-sm font-semibold text-[var(--dim)]">
                One line to remember this week by
                <textarea aria-label="Weekly reflection" rows={3} value={s.reflection} placeholder="What actually mattered?"
                  onChange={(e) => update((d) => { d.reflection = e.target.value; })} className={`${inputCls} mt-1.5 resize-y`} />
              </label>
            </div>
          )}
          {step === 3 && (
            <ul className="space-y-3">
              {s.goals.map((g) => {
                const pct = g.target > 0 ? Math.round((g.current / g.target) * 100) : 0;
                return (
                  <li key={g.id}>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="min-w-0 break-words font-semibold text-[var(--text)]">{g.title}</span>
                      <span className="shrink-0 text-sm text-[var(--dim)]">{pct}%</span>
                    </div>
                    <div className="mt-1"><Bar value={g.current} max={g.target} color={g.color} height={8} /></div>
                    <p className="mt-0.5 text-sm text-[var(--dim)]">Next: {(g.milestones ?? []).find((m) => !m.done)?.label ?? "all milestones done"}</p>
                  </li>
                );
              })}
            </ul>
          )}
          {step === 4 && (
            <div>
              <p className="mb-2 text-base text-[var(--text)]">Three intentions for next week — small enough to actually happen.</p>
              {s.intentions.map((it) => (
                <div key={it.id} className="flex items-center gap-2.5 py-1.5">
                  <button type="button" role="checkbox" aria-checked={it.done} aria-label={it.label}
                    onClick={() => update((d) => { const x = d.intentions.find((y) => y.id === it.id); if (x) x.done = !x.done; })}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 transition active:scale-90"
                    style={{ borderColor: "var(--accent)", background: it.done ? "var(--accent)" : "transparent", color: "var(--on-accent)" }}>
                    {it.done && <Check size={14} strokeWidth={3.5} />}
                  </button>
                  <input aria-label={`Intention: ${it.label}`} value={it.label}
                    onChange={(e) => update((d) => { const x = d.intentions.find((y) => y.id === it.id); if (x) x.label = e.target.value; })}
                    className={`${inputCls} min-w-0 flex-1 ${it.done ? "line-through opacity-60" : ""}`} />
                  <button type="button" aria-label={`Delete intention ${it.label}`} className="flex h-9 w-9 shrink-0 items-center justify-center text-[var(--dim)]"
                    onClick={() => update((d) => { d.intentions = d.intentions.filter((x) => x.id !== it.id); })}><X size={15} /></button>
                </div>
              ))}
              <form className="mt-2 flex gap-2" onSubmit={(e) => {
                e.preventDefault();
                const input = e.currentTarget.elements.namedItem("intent") as HTMLInputElement;
                if (!input.value.trim()) return;
                update((d) => { d.intentions.push({ id: uid(), label: input.value.trim(), done: false }); });
                input.value = "";
              }}>
                <input name="intent" aria-label="New intention" placeholder="Add an intention…" className={`${inputCls} min-w-0 flex-1`} />
                <button type="submit" className={btnCls}>Add</button>
              </form>
            </div>
          )}
          <div className="mt-5 flex items-center justify-between gap-2">
            <button type="button" className={ghostBtn} disabled={step === 0} onClick={() => setStep(step - 1)}><ArrowLeft size={15} /> Back</button>
            {step < 4
              ? <button type="button" className={btnCls} onClick={() => setStep(step + 1)}>Next <ArrowRight size={15} /></button>
              : <button type="button" className={btnCls} onClick={() => { onClose(); toast("Week reviewed — intentions saved"); }}><Check size={15} /> Finish review</button>}
          </div>
        </div>
      </div>
    </div>
  );
}
