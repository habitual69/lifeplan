import { Fragment, useMemo, useState } from "react";
import { CalendarDays, Check, ChevronLeft, ChevronRight, GripVertical, Plus, Sparkles, Trash2 } from "lucide-react";
import {
addDays, daysBetween, fmtDate, inr, KINDS, KIND_COLORS, nextBirthday, todayKey, uid, type Kind,
} from "./state";
import { btnCls, Card, ghostBtn, inputCls, SectionTitle, type ScreenProps } from "./ui";
import { comingUp, KindChip, ReviewWizard, ScreenHeader } from "./extras";
import { fmtTime } from "./today";

interface CalItem { id: string; label: string; kind: Kind; source: string; tab: string; time: string; done?: boolean; toggle?: () => void }

export function CalendarScreen(props: ScreenProps) {
  const { s, update, go, toast } = props;
  const t = todayKey();
  const [cursor, setCursor] = useState(() => { const d = new Date(); return { y: d.getFullYear(), m: d.getMonth() }; });
  const [mode, setMode] = useState<"month" | "week">("month");
  const [selected, setSelected] = useState(t);
  const [filters, setFilters] = useState<Record<Kind, boolean>>({ Work: true, Me: true, Family: true, Health: true, Money: true, Trips: true });
  const [showReview, setShowReview] = useState(false);
  const [formKind, setFormKind] = useState<"event" | "task">("event");
  const [title, setTitle] = useState("");
  const [kind, setKind] = useState<Kind>("Work");
  const [start, setStart] = useState("10:00");
  const [dragId, setDragId] = useState<string | null>(null);

  const itemsFor = (key: string): CalItem[] => {
    const out: CalItem[] = [];
    for (const e of s.events.filter((x) => x.date === key))
      out.push({ id: e.id, label: e.title, kind: e.kind ?? "Work", source: "Event", tab: "calendar", time: e.time });
    for (const x of s.tasks.filter((y) => y.date === key))
      out.push({ id: x.id, label: x.title, kind: x.kind ?? "Me", source: "Task", tab: "today", time: "", done: x.done,
        toggle: () => update((d) => { const y = d.tasks.find((z) => z.id === x.id); if (y) y.done = !y.done; }) });
    for (const b of s.bills.filter((x) => !x.paid && x.due === key))
      out.push({ id: b.id, label: `${b.name} ${inr(b.amount)} due`, kind: "Money", source: b.kind === "subscription" ? "Subscription" : "Bill", tab: "money", time: "" });
    for (const tr of s.trips.filter((x) => x.date === key))
      out.push({ id: tr.id, label: `Trip: ${tr.place}`, kind: "Trips", source: "Trip", tab: "plans", time: "" });
    const d = new Date(`${key}T00:00:00`);
    for (const b of s.birthdays.filter((x) => x.month === d.getMonth() + 1 && x.day === d.getDate()))
      out.push({ id: b.id, label: `${b.name}'s birthday`, kind: "Family", source: "Birthday", tab: "family", time: "" });
    for (const g of s.goals.filter((x) => x.deadline === key))
      out.push({ id: g.id, label: `Goal deadline: ${g.title}`, kind: g.category ?? "Me", source: "Goal", tab: "plans", time: "" });
    return out.filter((i) => filters[i.kind]).sort((a, b) => a.time.localeCompare(b.time));
  };

  const monthKeys = useMemo(() => {
    const n = new Date(cursor.y, cursor.m + 1, 0).getDate();
    return Array.from({ length: n }, (_, i) => `${cursor.y}-${String(cursor.m + 1).padStart(2, "0")}-${String(i + 1).padStart(2, "0")}`);
  }, [cursor]);
  const kindCounts = KINDS.map((k) => ({ k, n: monthKeys.reduce((a, key) => a + itemsFor(key).filter((i) => i.kind === k).length, 0) }));

  const days = useMemo(() => {
    if (mode === "week") {
      const base = new Date(`${selected}T00:00:00`);
      const monday = new Date(base);
      monday.setDate(base.getDate() - ((base.getDay() + 6) % 7));
      return Array.from({ length: 7 }, (_, i) => { const d = new Date(monday); d.setDate(monday.getDate() + i); return d; });
    }
    const first = new Date(cursor.y, cursor.m, 1);
    const startD = new Date(first);
    startD.setDate(1 - ((first.getDay() + 6) % 7));
    return Array.from({ length: 42 }, (_, i) => { const d = new Date(startD); d.setDate(startD.getDate() + i); return d; });
  }, [cursor, mode, selected]);

  const keyOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const selItems = itemsFor(selected);
  const selEvents = s.events.filter((e) => e.date === selected);
  const bookedMins = selEvents.reduce((a, e) => a + (e.dur ?? 60), 0);
  const tray = [
    ...s.tasks.filter((x) => !x.done && x.date > t).map((x) => ({ id: x.id, label: x.title, kind: x.kind ?? ("Me" as Kind), type: "task" as const })),
    ...s.goals.flatMap((g) => (g.milestones ?? []).filter((m) => !m.done).slice(0, 1).map((m) => ({ id: `${g.id}:${m.id}`, label: `${g.title} — ${m.label}`, kind: g.category ?? ("Me" as Kind), type: "goal" as const }))),
  ].slice(0, 10);

  const glance = useMemo(() => {
    const counts = monthKeys.map((key) => ({ key, n: itemsFor(key).length }));
    const busiest = [...counts].sort((a, b) => b.n - a.n)[0];
    const freeEvenings = monthKeys.filter((key) => !s.events.some((e) => e.date === key && e.time >= "18:00")).length;
    return { total: counts.reduce((a, c) => a + c.n, 0), busiest, freeEvenings };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [monthKeys, s, filters]);

  const shift = (dir: number) => {
    if (mode === "week") setSelected(addDays(selected, dir * 7));
    else setCursor((c) => { const d = new Date(c.y, c.m + dir, 1); return { y: d.getFullYear(), m: d.getMonth() }; });
  };

  const dropTaskOn = (date: string, id: string) => {
    const [goalId, milestoneId] = id.split(":");
    if (milestoneId) {
      const g = s.goals.find((x) => x.id === goalId);
      const m = g?.milestones?.find((x) => x.id === milestoneId);
      if (g && m) update((d) => { d.tasks.push({ id: uid(), title: `${g.title} — ${m.label}`, done: false, priority: false, date, note: "", subtasks: [], kind: g.category ?? "Me" }); });
      toast(`Scheduled for ${fmtDate(date)}`);
    } else {
      update((d) => { const x = d.tasks.find((y) => y.id === id); if (x) x.date = date; });
      toast(`Moved to ${fmtDate(date)}`);
    }
    setDragId(null);
  };

  const weekDays = useMemo(() => {
    const base = new Date(`${selected}T00:00:00`);
    const monday = new Date(base);
    monday.setDate(base.getDate() - ((base.getDay() + 6) % 7));
    return Array.from({ length: 7 }, (_, i) => keyOf(new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);
  const hours = Array.from({ length: 16 }, (_, i) => i + 7);
  const nowMins = new Date().getHours() * 60 + new Date().getMinutes();

  return (
    <div className="space-y-4">
      <ScreenHeader eyebrow="Calendar" headline="The month, at a glance." sub="Everything from every module lands here — tasks, bills, trips, birthdays and goals.">
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <div className="flex shrink-0 rounded-full bg-[var(--surface2)] p-1" role="tablist" aria-label="Calendar view">
            {(["month", "week"] as const).map((m) => (
              <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => setMode(m)}
                className={`min-h-9 whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-semibold capitalize ${mode === m ? "bg-[var(--text)] text-[var(--bg)]" : "text-[var(--dim)]"}`}>{m}</button>
            ))}
          </div>
          <button type="button" className={ghostBtn} onClick={() => { setSelected(t); const d = new Date(); setCursor({ y: d.getFullYear(), m: d.getMonth() }); }}>Today</button>
          <button type="button" className={btnCls} onClick={() => setShowReview(true)}><Sparkles size={15} /> Weekly review</button>
        </div>
      </ScreenHeader>

      <Card>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display flex min-w-0 items-center gap-2 text-xl font-bold leading-tight text-[var(--text)] sm:text-2xl [&>svg]:shrink-0">
            <CalendarDays size={22} className="text-[var(--accent)]" />
            {mode === "month" ? new Date(cursor.y, cursor.m, 1).toLocaleDateString("en-IN", { month: "long", year: "numeric" }) : `Week of ${fmtDate(weekDays[0] ?? t)}`}
          </h2>
          <div className="flex items-center gap-1.5">
            <button type="button" aria-label="Previous" onClick={() => shift(-1)} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--surface2)] text-[var(--text)]"><ChevronLeft size={18} /></button>
            <button type="button" aria-label="Next" onClick={() => shift(1)} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--surface2)] text-[var(--text)]"><ChevronRight size={18} /></button>
          </div>
        </div>
        <div className="no-scrollbar -mx-1 mb-3 flex gap-1.5 overflow-x-auto px-1 pb-1" role="group" aria-label="Category filters">
          {kindCounts.map(({ k, n }) => (
            <KindChip key={k} kind={k} count={n} active={filters[k]} onClick={() => setFilters((f) => ({ ...f, [k]: !f[k] }))} />
          ))}
        </div>

        <div className="mb-3 rounded-2xl border border-dashed border-[var(--border)] p-2.5">
          <p className="eyebrow mb-2">To schedule — drag onto a day, or tap to add to {fmtDate(selected)}</p>
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
            {tray.map((item) => (
              <button key={item.id} type="button" draggable aria-label={`Schedule ${item.label} on ${fmtDate(selected)}`}
                onDragStart={() => setDragId(item.id)} onClick={() => dropTaskOn(selected, item.id)}
                className="inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-sm font-medium text-[var(--text)] transition active:scale-95 [&>svg]:shrink-0"
                style={{ background: `color-mix(in srgb, ${KIND_COLORS[item.kind]} 14%, var(--surface))` }}>
                <GripVertical size={14} className="text-[var(--dim)]" /> {item.label}
              </button>
            ))}
            {tray.length === 0 && <p className="text-sm text-[var(--dim)]">Nothing waiting to be scheduled.</p>}
          </div>
        </div>

        {mode === "month" ? (
          <>
            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-[var(--dim)] sm:text-xs">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <div key={d} className="py-1">{d}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {days.map((d) => {
                const k = keyOf(d);
                const items = itemsFor(k);
                const inMonth = d.getMonth() === cursor.m;
                const isSel = k === selected;
                return (
                  <button key={k} type="button" aria-label={`${fmtDate(k)}${items.length ? `, ${items.length} items` : ""}`} aria-pressed={isSel}
                    onClick={() => setSelected(k)}
                    onDoubleClick={() => { setSelected(k); setFormKind("event"); document.getElementById("cal-add-title")?.focus(); }}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => { if (dragId) dropTaskOn(k, dragId); }}
                    className={`flex min-h-[52px] min-w-0 flex-col items-stretch gap-0.5 rounded-xl p-1 text-left transition sm:min-h-[84px] sm:p-1.5 ${isSel ? "bg-[var(--accent)] text-[var(--on-accent)]" : k === t ? "bg-[var(--surface2)] ring-2 ring-[var(--accent)]" : "hover:bg-[var(--surface2)]"} ${inMonth ? "" : "opacity-40"}`}>
                    <span className={`text-xs font-bold sm:text-sm ${isSel ? "" : "text-[var(--text)]"}`}>{d.getDate()}</span>
                    {items.slice(0, 3).map((i) => (
                      <span key={i.id + i.source} draggable={i.source === "Event"} onDragStart={(e) => { e.stopPropagation(); setDragId(`event:${i.id}`); }}
                        className="hidden truncate rounded px-1 text-[10px] font-semibold leading-4 text-white sm:block" style={{ background: KIND_COLORS[i.kind] }}>{i.label}</span>
                    ))}
                    {items.length > 0 && (
                      <span className="mt-auto flex flex-wrap gap-0.5 pt-0.5 sm:hidden">
                        {items.slice(0, 4).map((i) => <span key={i.id + i.source} className="h-1.5 w-1.5 rounded-full" style={{ background: KIND_COLORS[i.kind] }} />)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <div className="overflow-x-auto pb-1">
            <div className="min-w-[640px]">
              <div className="grid" style={{ gridTemplateColumns: `44px repeat(7, 1fr)` }}>
                <div />
                {weekDays.map((k) => (
                  <button key={k} type="button" onClick={() => setSelected(k)} aria-label={`Select ${fmtDate(k)}`}
                    className={`rounded-lg px-1 py-1.5 text-center text-xs font-bold ${k === selected ? "bg-[var(--accent)] text-[var(--on-accent)]" : "text-[var(--text)]"}`}>
                    {fmtDate(k)}
                  </button>
                ))}
                <div className="py-1 text-right text-[10px] font-semibold text-[var(--dim)]">All day</div>
                {weekDays.map((k) => (
                  <div key={`all-${k}`} className="space-y-1 border-l border-[var(--border)] p-1">
                    {itemsFor(k).filter((i) => !i.time).slice(0, 3).map((i) => (
                      <div key={i.id + i.source} className="flex items-center gap-1 rounded-md px-1.5 py-1 text-[11px] font-medium leading-tight text-white" style={{ background: KIND_COLORS[i.kind] }}>
                        {i.toggle && (
                          <button type="button" role="checkbox" aria-checked={!!i.done} aria-label={i.label} onClick={i.toggle}
                            className="flex h-4 w-4 shrink-0 items-center justify-center rounded border border-white/70">{i.done && <Check size={10} strokeWidth={4} />}</button>
                        )}
                        <span className={`min-w-0 truncate ${i.done ? "line-through" : ""}`}>{i.label}</span>
                      </div>
                    ))}
                  </div>
                ))}
                {hours.map((h) => (
                  <Fragment key={h}>
                    <div key={`h-${h}`} className="py-0.5 pr-1.5 text-right text-[10px] font-medium text-[var(--dim)]">{String(h).padStart(2, "0")}:00</div>
                    {weekDays.map((k) => {
                      const evs = s.events.filter((e) => e.date === k && Math.floor(Number(e.time.split(":")[0] ?? 0)) === h && filters[e.kind ?? "Work"]);
                      const isNow = k === t && Math.floor(nowMins / 60) === h;
                      return (
                        <div key={`${k}-${h}`} className="relative min-h-[38px] border-l border-t border-[var(--border)] p-0.5"
                          onDragOver={(e) => e.preventDefault()}
                          onDrop={() => {
                            if (dragId?.startsWith("event:")) {
                              const id = dragId.slice(6);
                              update((d) => { const x = d.events.find((y) => y.id === id); if (x) { x.date = k; x.time = `${String(h).padStart(2, "0")}:00`; } });
                              toast(`Moved to ${fmtDate(k)} ${String(h).padStart(2, "0")}:00`);
                              setDragId(null);
                            } else if (dragId) dropTaskOn(k, dragId);
                          }}>
                          {isNow && <div className="absolute inset-x-0 top-1/2 z-10 h-0.5 bg-[var(--coral)]" aria-hidden />}
                          {evs.map((e) => (
                            <div key={e.id} draggable onDragStart={() => setDragId(`event:${e.id}`)}
                              className="rounded-md px-1.5 py-1 text-[11px] font-semibold leading-tight text-white"
                              style={{ background: KIND_COLORS[e.kind ?? "Work"], minHeight: Math.max(30, ((e.dur ?? 60) / 60) * 38) }}>
                              <span className="block truncate">{e.title}</span>
                              <span className="block text-[10px] font-medium opacity-90">{e.time} · {e.dur ?? 60}m</span>
                              <span className="mt-0.5 flex gap-1">
                                <button type="button" aria-label={`Shorten ${e.title}`} className="rounded bg-white/25 px-1.5 py-0.5 text-[10px] font-bold"
                                  onClick={() => update((d) => { const x = d.events.find((y) => y.id === e.id); if (x) x.dur = Math.max(15, (x.dur ?? 60) - 15); })}>−15m</button>
                                <button type="button" aria-label={`Lengthen ${e.title}`} className="rounded bg-white/25 px-1.5 py-0.5 text-[10px] font-bold"
                                  onClick={() => update((d) => { const x = d.events.find((y) => y.id === e.id); if (x) x.dur = Math.min(480, (x.dur ?? 60) + 15); })}>+15m</button>
                              </span>
                            </div>
                          ))}
                          {evs.length === 0 && (
                            <button type="button" aria-label={`Add event ${fmtDate(k)} at ${h}:00`} className="h-full min-h-[34px] w-full rounded-md text-[var(--dim)] opacity-0 transition hover:bg-[var(--surface2)] hover:opacity-100"
                              onClick={() => { setSelected(k); setStart(`${String(h).padStart(2, "0")}:00`); setFormKind("event"); document.getElementById("cal-add-title")?.focus(); }}>
                              <Plus size={14} className="mx-auto" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </Fragment>
                ))}
              </div>
            </div>
          </div>
        )}
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <SectionTitle title={fmtDate(selected)} action={<span className="text-sm text-[var(--dim)]">{selItems.length} things · {Math.round(bookedMins / 6) / 10}h booked</span>} />
          <h3 className="eyebrow mb-1">Schedule</h3>
          {selItems.filter((i) => i.time).length === 0 && <p className="py-1 text-sm text-[var(--dim)]">No timed events.</p>}
          <ul className="divide-y divide-[var(--border)]">
            {selItems.filter((i) => i.time).map((i) => (
              <li key={i.id + i.source} className="flex items-center gap-2.5 py-2.5">
                <span className="w-12 shrink-0 whitespace-nowrap text-sm font-bold text-[var(--text)]">{i.time}</span>
                <span className="h-8 w-1.5 shrink-0 rounded-full" style={{ background: KIND_COLORS[i.kind] }} aria-hidden />
                <span className="min-w-0 flex-1 break-words text-base leading-snug text-[var(--text)]">{i.label}</span>
                <button type="button" className="shrink-0 whitespace-nowrap text-sm font-semibold text-[var(--accent)]" onClick={() => go(i.tab)}>{i.source} →</button>
              </li>
            ))}
          </ul>
          <h3 className="eyebrow mb-1 mt-4">To-do · {selItems.filter((i) => !i.time && !i.done).length} left</h3>
          {selItems.filter((i) => !i.time).length === 0 && <p className="py-1 text-sm text-[var(--dim)]">Nothing due. Add something below.</p>}
          <ul className="divide-y divide-[var(--border)]">
            {selItems.filter((i) => !i.time).map((i) => (
              <li key={i.id + i.source} className="flex items-center gap-2.5 py-2">
                {i.toggle ? (
                  <button type="button" role="checkbox" aria-checked={!!i.done} aria-label={i.label} onClick={i.toggle}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 transition active:scale-90"
                    style={{ borderColor: KIND_COLORS[i.kind], background: i.done ? KIND_COLORS[i.kind] : "transparent", color: "#fff" }}>
                    {i.done && <Check size={14} strokeWidth={3.5} />}
                  </button>
                ) : <span className="h-3 w-3 shrink-0 rounded" style={{ background: KIND_COLORS[i.kind] }} aria-hidden />}
                <span className={`min-w-0 flex-1 break-words text-base leading-snug ${i.done ? "text-[var(--dim)] line-through" : "text-[var(--text)]"}`}>{i.label}</span>
                <button type="button" className="shrink-0 whitespace-nowrap text-sm font-semibold text-[var(--accent)]" onClick={() => go(i.tab)}>{i.source} →</button>
              </li>
            ))}
          </ul>
          {selEvents.length > 0 && (
            <div className="mt-3 space-y-2">
              <p className="text-sm font-semibold text-[var(--dim)]">Move or delete events</p>
              {selEvents.map((e) => (
                <div key={e.id} className="flex flex-wrap items-center gap-2">
                  <span className="min-w-0 flex-1 basis-full break-words text-base leading-snug text-[var(--text)] sm:basis-auto">{e.time} · {e.title}</span>
                  <input aria-label={`Move ${e.title} to date`} type="date" value={e.date}
                    onChange={(ev) => { if (ev.target.value) { update((d) => { const x = d.events.find((y) => y.id === e.id); if (x) x.date = ev.target.value; }); toast(`Moved to ${fmtDate(ev.target.value)}`); } }}
                    className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2 py-2 text-[var(--text)] sm:flex-none" />
                  <button type="button" aria-label={`Delete event ${e.title}`} className="flex h-10 w-10 shrink-0 items-center justify-center text-[var(--dim)] hover:text-[var(--coral)]"
                    onClick={() => update((d) => { d.events = d.events.filter((x) => x.id !== e.id); })}><Trash2 size={16} /></button>
                </div>
              ))}
            </div>
          )}
          <form className="mt-4 space-y-2.5" onSubmit={(e) => {
            e.preventDefault();
            if (!title.trim()) return;
            if (formKind === "event") {
              update((d) => { d.events.push({ id: uid(), title: title.trim(), date: selected, time: start === "all" ? "09:00" : start, kind, place: "", dur: 60 }); });
              toast(`Event added on ${fmtDate(selected)}`);
            } else {
              update((d) => { d.tasks.push({ id: uid(), title: title.trim(), done: false, priority: false, date: selected, note: "", subtasks: [], kind }); });
              toast(`Task added on ${fmtDate(selected)}`);
            }
            setTitle("");
          }}>
            <div className="flex rounded-full bg-[var(--surface2)] p-1" role="tablist" aria-label="Add type">
              {(["event", "task"] as const).map((k) => (
                <button key={k} type="button" role="tab" aria-selected={formKind === k} onClick={() => setFormKind(k)}
                  className={`min-h-9 flex-1 whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-semibold capitalize ${formKind === k ? "bg-[var(--text)] text-[var(--bg)]" : "text-[var(--dim)]"}`}>{k}</button>
              ))}
            </div>
            <input id="cal-add-title" aria-label="New item title" value={title} onChange={(e) => setTitle(e.target.value)}
              placeholder={`Add to ${fmtDate(selected)}…`} className={inputCls} />
            <div className="flex flex-wrap gap-2">
              <select aria-label="Kind" value={kind} onChange={(e) => setKind(e.target.value as Kind)}
                className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2 py-2 text-[var(--text)]">
                {KINDS.map((k) => <option key={k}>{k}</option>)}
              </select>
              <select aria-label="Start time" value={start} onChange={(e) => setStart(e.target.value)}
                className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2 py-2 text-[var(--text)]">
                <option value="all">All day</option>
                {Array.from({ length: 35 }, (_, i) => 360 + i * 30).map((m) => {
                  const v = `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
                  return <option key={v} value={v}>{fmtTime(m)}</option>;
                })}
              </select>
              <button type="submit" className={btnCls} disabled={!title.trim()}><Plus size={16} /> Add</button>
            </div>
          </form>
        </Card>

        <div className="space-y-4">
          <Card>
            <SectionTitle title="Coming up" />
            <ul className="divide-y divide-[var(--border)]">
              {comingUp(s, 8).map((c) => (
                <li key={c.id + c.date + c.label}>
                  <button type="button" onClick={() => { setSelected(c.date); const d = new Date(`${c.date}T00:00:00`); setCursor({ y: d.getFullYear(), m: d.getMonth() }); }}
                    className="flex w-full items-center gap-3 py-2.5 text-left">
                    <span className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl text-white" style={{ background: KIND_COLORS[c.kind] }}>
                      <span className="text-[9px] font-bold uppercase leading-none">{new Date(`${c.date}T00:00:00`).toLocaleDateString("en-IN", { month: "short" })}</span>
                      <span className="font-display text-base font-bold leading-none">{new Date(`${c.date}T00:00:00`).getDate()}</span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold text-[var(--text)]">{c.label}</span>
                      <span className="block text-sm text-[var(--dim)]">{c.kind}{c.time ? ` · ${c.time}` : ""} · {c.rel}</span>
                    </span>
                  </button>
                </li>
              ))}
              {comingUp(s, 8).length === 0 && <li className="py-2 text-[var(--dim)]">Nothing on the horizon.</li>}
            </ul>
          </Card>
          <Card>
            <SectionTitle title="Month at a glance" />
            <div className="grid grid-cols-3 gap-2.5">
              {[[`${glance.total}`, "things scheduled"],
                [glance.busiest ? fmtDate(glance.busiest.key) : "—", `busiest day · ${glance.busiest?.n ?? 0} things`],
                [`${glance.freeEvenings}`, "free evenings"]]
                .map(([v, l]) => (
                  <div key={l} className="rounded-2xl bg-[var(--surface2)] p-3 text-center">
                    <p className="font-display break-words text-lg font-bold leading-tight text-[var(--text)] sm:text-xl">{v}</p>
                    <p className="text-[11px] leading-tight text-[var(--dim)] sm:text-xs">{l}</p>
                  </div>
                ))}
            </div>
            <p className="mt-3 text-sm leading-snug text-[var(--dim)]">
              Next birthday: {(() => { const b = [...s.birthdays].sort((a, b2) => nextBirthday(a).inDays - nextBirthday(b2).inDays)[0]; return b ? `${b.name} ${daysBetween(t, nextBirthday(b).date) === 0 ? "today" : `in ${nextBirthday(b).inDays}d`}` : "none saved"; })()}.
            </p>
          </Card>
        </div>
      </div>
      {showReview && <ReviewWizard {...props} onClose={() => setShowReview(false)} />}
    </div>
  );
}
