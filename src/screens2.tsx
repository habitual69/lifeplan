import { useMemo, useState } from "react";
import {
BedDouble, Check, Droplets, Dumbbell, Flag, Footprints, Minus, PiggyBank, Plane, Plus,
Receipt, RotateCcw, Search, ShoppingCart, Sparkles, Timer, Trash2, TrendingUp, UtensilsCrossed, Wallet, X,
} from "lucide-react";
import { useEffect, useRef } from "react";
import { KindChip, ReviewWizard, ScreenHeader, Segmented } from "./extras";
import { KINDS, type Kind } from "./state";
import { Modal } from "./ui";
import {
addDays, CAT_COLORS, CATEGORIES, daysBetween, fmtDate, inr, todayKey, uid,
} from "./state";
import { Bar, btnCls, Card, CheckRow, ghostBtn, inputCls, SectionTitle, type ScreenProps } from "./ui";

// ---------------- Plans ----------------

function Mountain({ s }: ScreenProps) {
  const goals = s.goals;
  return (
    <div className="relative overflow-hidden rounded-2xl" style={{ background: "linear-gradient(180deg,var(--scene-a),var(--scene-b))" }}>
      <svg viewBox="0 0 640 300" className="block w-full" role="img" aria-label="Goals as flags up a mountain">
        <circle cx="560" cy="52" r="30" fill="#c9a24d" opacity="0.9" />
        <polygon points="40,300 250,70 460,300" fill="#7d8f83" />
        <polygon points="250,70 300,128 268,142 238,118 205,140" fill="#ffffff" opacity="0.95" />
        <polygon points="300,300 470,120 640,300" fill="#5f7268" />
        <polygon points="470,120 505,160 478,172 452,152 432,168" fill="#ffffff" opacity="0.9" />
        <polygon points="0,300 120,190 260,300" fill="#97a89a" />
        <path d="M70 292 Q 200 240 240 190 T 262 92" fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round" opacity="0.85" />
        {goals.map((g, i) => {
          const pct = Math.min(1, g.target > 0 ? g.current / g.target : 0);
          const x = 78 + i * 46 + pct * 130;
          const y = 288 - pct * 196;
          return (
            <g key={g.id} style={{ transition: "all .8s ease" }}>
              <line x1={x} y1={y} x2={x} y2={y - 26} stroke="#3c4a4d" strokeWidth="2.5" />
              <polygon points={`${x},${y - 26} ${x + 20},${y - 20} ${x},${y - 14}`} fill={g.color} />
              <circle cx={x} cy={y} r="4" fill="#fff" stroke={g.color} strokeWidth="2.5" />
            </g>
          );
        })}
      </svg>
      <p className="font-display absolute left-3 top-2.5 text-base font-extrabold leading-tight text-[var(--text)] sm:left-4 sm:top-3 sm:text-lg">Climb your goals</p>
      <p className="absolute left-3 top-8 max-w-[62%] text-xs leading-snug text-[var(--dim)] sm:left-4 sm:top-10 sm:text-sm">Every flag climbs as you log progress.</p>
    </div>
  );
}

export function PlansScreen(props: ScreenProps) {
  const { s, update, toast, go } = props;
  const t = todayKey();
  const [tab, setTab] = useState<"goals" | "trips" | "week" | "review">("goals");
  const [goalId, setGoalId] = useState<string | null>(null);
  const [showReview, setShowReview] = useState(false);
  const [evTitle, setEvTitle] = useState("");
  const [evDate, setEvDate] = useState(addDays(t, 7));
  const [flipped, setFlipped] = useState<string | null>(null);
  const [goalTitle, setGoalTitle] = useState("");
  const [goalTarget, setGoalTarget] = useState(10);
  const [goalUnit, setGoalUnit] = useState("");
  const [place, setPlace] = useState("");
  const [tripDate, setTripDate] = useState(addDays(t, 30));

  const week = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, i) => addDays(t, -i));
    const habitSlots = s.habits.length * 7;
    const habitDone = s.habits.reduce((a, h) => a + days.filter((d) => h.log[d]).length, 0);
    return {
      habitPct: habitSlots ? Math.round((habitDone / habitSlots) * 100) : 0,
      waterAvg: (days.reduce((a, d) => a + (s.water[d] ?? 0), 0) / 7).toFixed(1),
      stepsAvg: Math.round(days.reduce((a, d) => a + (s.steps[d] ?? 0), 0) / 7),
      pages: days.reduce((a, d) => a + (s.readingLog[d] ?? 0), 0),
      focus: s.focusSessions.filter((f) => f.date >= addDays(t, -6)).reduce((a, f) => a + f.minutes, 0),
      spent: s.expenses.filter((e) => e.date >= addDays(t, -6)).reduce((a, e) => a + e.amount, 0),
      tasksDone: s.tasks.filter((x) => x.done && x.date >= addDays(t, -6)).length,
    };
  }, [s, t]);

  const openGoal = s.goals.find((g) => g.id === goalId);
  return (
    <div className="space-y-4">
      <ScreenHeader eyebrow="Plans" headline="Goals, trips, and the week ahead." sub="Flags climb the mountain as you log progress; postcards flip to packing lists.">
        <Segmented label="Plans sections" value={tab} onChange={setTab} options={[
          { id: "goals", label: "Goals" }, { id: "trips", label: "Trips & events" },
          { id: "week", label: "This week" }, { id: "review", label: "Weekly review" },
        ]} />
      </ScreenHeader>
      {tab === "goals" && (
      <Card>
        <SectionTitle icon={<Flag size={20} className="text-[var(--accent)]" />} title="Yearly goals"
          action={<button type="button" className={btnCls} onClick={() => {
            const id = uid();
            update((d) => { d.goals.push({ id, title: "New goal", target: 10, current: 0, unit: "done", color: "#546a84", category: "Me", deadline: addDays(t, 90), notes: "", milestones: [{ id: uid(), label: "First step", done: false }] }); });
            setGoalId(id);
          }}><Plus size={15} /> New</button>} />
        <Mountain {...props} />
        <ul className="mt-4 space-y-3">
          {s.goals.map((g) => {
            const pct = g.target > 0 ? Math.min(100, Math.round((g.current / g.target) * 100)) : 0;
            const step = g.target >= 10000 ? 1000 : g.target >= 100 ? 5 : 1;
            return (
              <li key={g.id}>
                <div className="flex items-center gap-2">
                  <span className="h-3.5 w-3.5 shrink-0 rounded" style={{ background: g.color }} aria-hidden />
                  <div className="min-w-0 flex-1">
                    <button type="button" aria-label={`Open goal ${g.title}`} onClick={() => setGoalId(g.id)} className="block text-left">
                      <span className="block break-words font-semibold leading-snug text-[var(--text)]">{g.title}</span>
                      <span className="block text-sm leading-snug text-[var(--dim)]">
                        {g.unit === "₹" ? `${inr(g.current)} / ${inr(g.target)}` : `${g.current} / ${g.target} ${g.unit}`} · {pct}%
                        {g.category ? ` · ${g.category}` : ""}{g.deadline ? ` · by ${fmtDate(g.deadline)}` : ""}
                      </span>
                      <span className="block text-sm leading-snug text-[var(--dim)]">Next: {(g.milestones ?? []).find((m) => !m.done)?.label ?? "all milestones done"}</span>
                    </button>
                  </div>
                  <button type="button" aria-label={`Decrease ${g.title}`} className="flex h-10 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--surface2)] text-[var(--text)]"
                    onClick={() => update((d) => { const x = d.goals.find((y) => y.id === g.id); if (x) x.current = Math.max(0, x.current - step); })}><Minus size={15} /></button>
                  <button type="button" aria-label={`Log progress on ${g.title}`} className="flex h-10 w-9 shrink-0 items-center justify-center rounded-lg text-white" style={{ background: g.color }}
                    onClick={() => { update((d) => { const x = d.goals.find((y) => y.id === g.id); if (x) x.current = Math.min(x.target, x.current + step); }); toast(`Progress logged on ${g.title}`); }}><Plus size={15} /></button>
                  <button type="button" aria-label={`Delete goal ${g.title}`} className="flex h-10 w-9 shrink-0 items-center justify-center text-[var(--dim)]"
                    onClick={() => update((d) => { d.goals = d.goals.filter((x) => x.id !== g.id); })}><Trash2 size={15} /></button>
                </div>
                <div className="mt-1.5 pl-[22px] sm:pl-6"><Bar value={g.current} max={g.target} color={g.color} height={8} /></div>
              </li>
            );
          })}
        </ul>
        <form className="mt-4 flex flex-wrap gap-2" onSubmit={(e) => {
          e.preventDefault();
          if (!goalTitle.trim()) return;
          update((d) => { d.goals.push({ id: uid(), title: goalTitle.trim(), target: Math.max(1, goalTarget), current: 0, unit: goalUnit.trim() || "done", color: ["#546a84", "#2f7a6c", "#a85a3a", "#8f6b1f", "#4f738a"][d.goals.length % 5] ?? "#546a84" }); });
          setGoalTitle(""); setGoalUnit("");
        }}>
          <input aria-label="New goal" value={goalTitle} onChange={(e) => setGoalTitle(e.target.value)} placeholder="New goal…" className={`${inputCls} min-w-0 basis-full sm:basis-auto sm:flex-1`} />
          <input aria-label="Goal target" type="number" min={1} value={goalTarget} onChange={(e) => setGoalTarget(Number(e.target.value) || 1)} className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--text)] sm:w-24 sm:flex-none" />
          <input aria-label="Goal unit" value={goalUnit} onChange={(e) => setGoalUnit(e.target.value)} placeholder="unit" className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--text)] sm:w-24 sm:flex-none" />
          <button type="submit" className={btnCls}><Plus size={16} /> Goal</button>
        </form>
      </Card>
      )}
      {tab === "trips" && (<>
      <Card>
        <SectionTitle icon={<Plane size={20} className="text-[var(--tone-blue)]" />} title="Trips & events" action={<span className="text-sm leading-snug text-[var(--dim)]">Tap a postcard to flip it</span>} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...s.trips].sort((a, b) => a.date.localeCompare(b.date)).map((trip) => {
            const isFlipped = flipped === trip.id;
            const packed = trip.packing.filter((p) => p.done).length;
            return (
              <div key={trip.id} style={{ perspective: 900 }}>
                <div className="relative h-60 transition-transform duration-700 sm:h-64" style={{ transformStyle: "preserve-3d", transform: isFlipped ? "rotateY(180deg)" : "none" }}>
                  <button type="button" aria-label={`Flip ${trip.place} postcard to packing list`} onClick={() => setFlipped(trip.id)}
                    className="absolute inset-0 overflow-hidden rounded-3xl text-left text-white shadow-md"
                    style={{ backfaceVisibility: "hidden", background: `linear-gradient(160deg, hsl(${trip.hue} 24% 34%), hsl(${trip.hue} 22% 38%))` }}>
                    <svg viewBox="0 0 300 256" className="absolute inset-0 h-full w-full" aria-hidden>
                      <circle cx="238" cy="52" r="26" fill="#f2e3b3" opacity="0.95" />
                      <polygon points="0,256 90,140 190,256" fill="rgba(0,0,0,.14)" />
                      <polygon points="110,256 215,110 300,256" fill="rgba(0,0,0,.20)" />
                      <path d="M0 226 Q 75 206 150 226 T 300 226 V256 H0 Z" fill="rgba(255,255,255,.16)" />
                    </svg>
                    <span className="relative block p-4">
                      <span className="font-display block break-words text-2xl font-extrabold leading-tight sm:text-3xl">{trip.place}</span>
                      <span className="mt-1 block text-[13px] leading-snug text-white/90 sm:text-sm">{fmtDate(trip.date)}{trip.endDate ? ` – ${fmtDate(trip.endDate)}` : ""} · {daysBetween(t, trip.date) >= 0 ? `in ${daysBetween(t, trip.date)} days` : "done"}</span>
                      <span className="mt-2 block break-words text-sm italic leading-snug text-white/95 line-clamp-3 sm:text-base">“{trip.note}”</span>
                    </span>
                    <span className="absolute bottom-4 left-4 max-w-[calc(100%-2rem)] truncate rounded-full bg-black/25 px-3 py-1 text-xs font-semibold">Packed {packed}/{trip.packing.length} · tap to flip</span>
                  </button>
                  <div className="absolute inset-0 overflow-y-auto overflow-x-hidden rounded-3xl bg-[var(--surface2)] p-3.5 sm:p-4"
                    style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }} aria-hidden={!isFlipped}>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display min-w-0 truncate text-base font-bold text-[var(--text)] sm:text-lg">Packing · {trip.place}</h3>
                      <button type="button" aria-label={`Flip ${trip.place} postcard back`} onClick={() => setFlipped(null)} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--surface)] text-[var(--text)]"><RotateCcw size={16} /></button>
                    </div>
                    <p className="mb-2 text-sm leading-snug text-[var(--dim)]">
                      {trip.companions ? `With ${trip.companions} · ` : ""}{trip.budget ? `Budget ${inr(trip.budget)}` : ""}
                    </p>
                    {(trip.bookings ?? []).map((b) => (
                      <p key={b} className="mb-1 flex items-center gap-1.5 text-sm text-[var(--text)]"><Check size={14} className="shrink-0 text-[var(--teal)]" /> {b}</p>
                    ))}
                    <h4 className="eyebrow mb-1 mt-3">Packing</h4>
                    {trip.packing.map((p) => (
                      <CheckRow key={p.id} done={p.done} label={p.label}
                        onToggle={() => update((d) => { const x = d.trips.find((y) => y.id === trip.id)?.packing.find((y) => y.id === p.id); if (x) x.done = !x.done; })}
                        onDelete={() => update((d) => { const tr = d.trips.find((y) => y.id === trip.id); if (tr) tr.packing = tr.packing.filter((y) => y.id !== p.id); })} />
                    ))}
                    <form className="mt-1 flex gap-2" onSubmit={(e) => {
                      e.preventDefault();
                      const input = e.currentTarget.elements.namedItem("pack") as HTMLInputElement;
                      if (!input.value.trim()) return;
                      update((d) => { d.trips.find((y) => y.id === trip.id)?.packing.push({ id: uid(), label: input.value.trim(), done: false }); });
                      input.value = "";
                    }}>
                      <input name="pack" aria-label={`Add packing item for ${trip.place}`} placeholder="Add item…" className={`${inputCls} min-w-0 flex-1`} />
                      <button type="submit" className={btnCls}>Add</button>
                    </form>
                    <button type="button" className="mt-2 min-h-9 px-1 py-1.5 text-sm font-semibold text-[var(--coral)]"
                      onClick={() => update((d) => { d.trips = d.trips.filter((x) => x.id !== trip.id); })}>
                      Delete trip
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        <form className="mt-4 flex flex-wrap gap-2" onSubmit={(e) => {
          e.preventDefault();
          if (!place.trim()) return;
          update((d) => { d.trips.push({ id: uid(), place: place.trim(), date: tripDate, note: "New adventure.", hue: Math.floor(Math.random() * 360), packing: [] }); });
          setPlace("");
          toast(`Trip to ${place.trim()} added`);
        }}>
          <input aria-label="Trip destination" value={place} onChange={(e) => setPlace(e.target.value)} placeholder="Where to next?" className={`${inputCls} min-w-0 basis-full sm:basis-auto sm:flex-1`} />
          <input aria-label="Trip date" type="date" value={tripDate} onChange={(e) => setTripDate(e.target.value)} className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--text)] sm:flex-none" />
          <button type="submit" className={btnCls}><Plus size={16} /> Trip</button>
        </form>
      </Card>

      <Card>
        <SectionTitle icon={<Sparkles size={20} className="text-[var(--tone-rose)]" />} title="Events" />
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {[...s.events].filter((e) => e.date >= t).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 6).map((e) => (
            <button key={e.id} type="button" onClick={() => go("calendar")} aria-label={`Open ${e.title} in calendar`}
              className="flex items-center gap-3 rounded-2xl bg-[var(--surface2)] p-3 text-left transition active:scale-[.98]">
              <span className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-[var(--accent)] text-[var(--on-accent)]">
                <span className="text-[9px] font-bold uppercase leading-none">{new Date(`${e.date}T00:00:00`).toLocaleDateString("en-IN", { month: "short" })}</span>
                <span className="font-display text-lg font-bold leading-none">{new Date(`${e.date}T00:00:00`).getDate()}</span>
              </span>
              <span className="min-w-0">
                <span className="block truncate font-semibold text-[var(--text)]">{e.title}</span>
                <span className="block text-sm text-[var(--dim)]">{fmtDate(e.date)} · {e.time}{e.place ? ` · ${e.place}` : ""}</span>
              </span>
            </button>
          ))}
          {s.events.filter((e) => e.date >= t).length === 0 && <p className="text-[var(--dim)]">No upcoming events.</p>}
        </div>
        <form className="mt-4 flex flex-wrap gap-2" onSubmit={(e) => {
          e.preventDefault();
          if (!evTitle.trim()) return;
          update((d) => { d.events.push({ id: uid(), title: evTitle.trim(), date: evDate, time: "18:00", kind: "Family", place: "", dur: 60 }); });
          setEvTitle("");
          toast("Event added — find it on the Calendar");
        }}>
          <input aria-label="Event title" value={evTitle} onChange={(e) => setEvTitle(e.target.value)} placeholder="New event…" className={`${inputCls} min-w-0 basis-full sm:basis-auto sm:flex-1`} />
          <input aria-label="Event date" type="date" value={evDate} onChange={(e) => setEvDate(e.target.value)} className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2 py-2 text-[var(--text)] sm:flex-none" />
          <button type="submit" className={btnCls} disabled={!evTitle.trim()}><Plus size={16} /> Event</button>
        </form>
      </Card>
      </>)}
      {tab === "week" && <ThisWeek {...props} />}
      {tab === "review" && (
      <Card>
        <SectionTitle icon={<TrendingUp size={20} className="text-[var(--teal)]" />} title="Weekly review"
          action={<button type="button" className={btnCls} onClick={() => setShowReview(true)}><Sparkles size={15} /> Start review</button>} />
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
          {[
            [`${week.habitPct}%`, "habits kept"],
            [`${week.stepsAvg.toLocaleString("en-IN")}`, "avg steps / day"],
            [`${week.pages}`, "pages read"],
            [`${week.focus}m`, "focused"],
            [`${week.waterAvg}`, "avg glasses / day"],
            [inr(week.spent), "spent this week"],
            [`${week.tasksDone}`, "tasks finished"],
            [`${s.focusSessions.length}`, "focus flowers total"],
          ].map(([v, l]) => (
            <div key={l} className="min-w-0 rounded-2xl bg-[var(--surface2)] p-3 text-center">
              <p className="font-display break-words text-xl font-extrabold leading-tight text-[var(--text)] sm:text-2xl">{v}</p>
              <p className="text-[11px] font-medium leading-tight text-[var(--dim)] sm:text-xs">{l}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-base text-[var(--text)]">
          {week.habitPct >= 70
            ? "Strong week — habits are holding. Protect the streaks and keep the bar where it is."
            : week.habitPct >= 45
              ? "A decent week. One small win tomorrow (water before coffee?) keeps momentum."
              : "A slower week — that's data, not failure. Shrink tomorrow's list to the top 3 and rebuild."}
        </p>
      </Card>
      )}
      {openGoal && (
        <Modal title="Goal details" onClose={() => setGoalId(null)}>
          <label className="block text-sm font-semibold text-[var(--dim)]">Title
            <input aria-label="Goal title" value={openGoal.title} className={`${inputCls} mt-1`}
              onChange={(e) => update((d) => { const x = d.goals.find((y) => y.id === openGoal.id); if (x) x.title = e.target.value; })} />
          </label>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <label className="text-sm font-semibold text-[var(--dim)]">Progress
              <input aria-label="Goal progress" type="number" min={0} value={openGoal.current} className={`${inputCls} mt-1`}
                onChange={(e) => update((d) => { const x = d.goals.find((y) => y.id === openGoal.id); if (x) x.current = Math.max(0, Number(e.target.value) || 0); })} />
            </label>
            <label className="text-sm font-semibold text-[var(--dim)]">Target
              <input aria-label="Goal target value" type="number" min={1} value={openGoal.target} className={`${inputCls} mt-1`}
                onChange={(e) => update((d) => { const x = d.goals.find((y) => y.id === openGoal.id); if (x) x.target = Math.max(1, Number(e.target.value) || 1); })} />
            </label>
            <label className="text-sm font-semibold text-[var(--dim)]">Deadline
              <input aria-label="Goal deadline" type="date" value={openGoal.deadline ?? ""} className={`${inputCls} mt-1`}
                onChange={(e) => update((d) => { const x = d.goals.find((y) => y.id === openGoal.id); if (x) x.deadline = e.target.value; })} />
            </label>
            <label className="text-sm font-semibold text-[var(--dim)]">Category
              <select aria-label="Goal category" value={openGoal.category ?? "Me"} className={`${inputCls} mt-1`}
                onChange={(e) => update((d) => { const x = d.goals.find((y) => y.id === openGoal.id); if (x) x.category = e.target.value as Kind; })}>
                {KINDS.map((k) => <option key={k}>{k}</option>)}
              </select>
            </label>
          </div>
          <div className="mt-3"><Bar value={openGoal.current} max={openGoal.target} color={openGoal.color} height={12} /></div>
          <h3 className="eyebrow mb-1 mt-4">Milestones</h3>
          {(openGoal.milestones ?? []).map((m) => (
            <CheckRow key={m.id} done={m.done} label={m.label}
              onToggle={() => update((d) => { const x = d.goals.find((y) => y.id === openGoal.id)?.milestones?.find((y) => y.id === m.id); if (x) x.done = !x.done; })}
              onDelete={() => update((d) => { const x = d.goals.find((y) => y.id === openGoal.id); if (x) x.milestones = (x.milestones ?? []).filter((y) => y.id !== m.id); })} />
          ))}
          <form className="mt-1 flex gap-2" onSubmit={(e) => {
            e.preventDefault();
            const input = e.currentTarget.elements.namedItem("ms") as HTMLInputElement;
            if (!input.value.trim()) return;
            update((d) => { const x = d.goals.find((y) => y.id === openGoal.id); if (x) { x.milestones ??= []; x.milestones.push({ id: uid(), label: input.value.trim(), done: false }); } });
            input.value = "";
          }}>
            <input name="ms" aria-label="New milestone" placeholder="Add a milestone…" className={`${inputCls} min-w-0 flex-1`} />
            <button type="submit" className={btnCls}>Add</button>
          </form>
          <label className="mt-3 block text-sm font-semibold text-[var(--dim)]">Notes
            <textarea aria-label="Goal notes" rows={2} value={openGoal.notes ?? ""} className={`${inputCls} mt-1 resize-y`}
              onChange={(e) => update((d) => { const x = d.goals.find((y) => y.id === openGoal.id); if (x) x.notes = e.target.value; })} />
          </label>
          <button type="button" className={`${btnCls} mt-4 w-full`} onClick={() => setGoalId(null)}>Done</button>
        </Modal>
      )}
      {showReview && <ReviewWizard {...props} onClose={() => setShowReview(false)} />}
    </div>
  );
}

function ThisWeek({ s, update, go }: ScreenProps) {
  const t = todayKey();
  const monday = addDays(t, -((new Date(`${t}T00:00:00`).getDay() + 6) % 7));
  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
  const loads: { kind: Kind; n: number }[] = KINDS.map((kind) => ({
    kind,
    n: s.events.filter((e) => days.includes(e.date) && (e.kind ?? "Work") === kind).length
      + s.tasks.filter((x) => days.includes(x.date) && (x.kind ?? "Me") === kind).length,
  }));
  const maxLoad = Math.max(1, ...loads.map((l) => l.n));
  return (
    <div className="space-y-4">
      <Card>
        <SectionTitle title="This week" action={<button type="button" className="min-h-9 shrink-0 whitespace-nowrap px-1 py-1.5 text-sm font-semibold text-[var(--accent)]" onClick={() => go("calendar")}>Open calendar</button>} />
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {days.map((d) => {
            const items = [
              ...s.events.filter((e) => e.date === d).map((e) => `${e.time} ${e.title}`),
              ...s.tasks.filter((x) => x.date === d && !x.done).map((x) => x.title),
            ].slice(0, 3);
            return (
              <div key={d} className={`min-w-0 rounded-2xl p-3 ${d === t ? "bg-[var(--surface2)] ring-2 ring-[var(--accent)]" : "bg-[var(--surface2)]"}`}>
                <p className="font-display font-bold text-[var(--text)]">{fmtDate(d)}{d === t ? " · today" : ""}</p>
                {items.length ? items.map((i) => <p key={i} className="mt-1 truncate text-sm text-[var(--dim)]">{i}</p>)
                  : <p className="mt-1 text-sm text-[var(--dim)]">Clear</p>}
              </div>
            );
          })}
          <div className="min-w-0 rounded-2xl bg-[var(--surface2)] p-3">
            <p className="font-display font-bold text-[var(--text)]">Intentions</p>
            {s.intentions.map((it) => (
              <CheckRow key={it.id} done={it.done} label={it.label}
                onToggle={() => update((dr) => { const x = dr.intentions.find((y) => y.id === it.id); if (x) x.done = !x.done; })} />
            ))}
          </div>
        </div>
      </Card>
      <Card>
        <SectionTitle title="Balance this week" />
        <ul className="space-y-2.5">
          {loads.map(({ kind, n }) => (
            <li key={kind} className="flex items-center gap-3">
              <span className="w-20 shrink-0"><KindChip kind={kind} /></span>
              <span className="min-w-0 flex-1"><Bar value={n} max={maxLoad} height={10} /></span>
              <span className="w-8 shrink-0 text-right text-sm font-semibold text-[var(--text)]">{n}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-[var(--dim)]">Counts of events and open tasks per area. A lopsided week is fine — a lopsided month deserves a nudge.</p>
      </Card>
    </div>
  );
}

// ---------------- Health ----------------

export function HealthScreen({ s, update, toast }: ScreenProps) {
  const t = todayKey();
  const water = s.water[t] ?? 0;
  const steps = s.steps[t] ?? 0;
  const [workout, setWorkout] = useState("");
  const [workoutMins, setWorkoutMins] = useState(30);
  const [mealLabel, setMealLabel] = useState("");
  const [mealDay, setMealDay] = useState("Mon");

  const sleepMins = useMemo(() => {
    const [bh = 23, bm = 0] = s.sleep.bed.split(":").map(Number);
    const [wh = 6, wm = 30] = s.sleep.wake.split(":").map(Number);
    let diff = wh * 60 + wm - (bh * 60 + bm);
    if (diff <= 0) diff += 1440;
    return diff;
  }, [s.sleep]);

  const rings = [
    { label: "Move", v: steps, max: s.stepGoal, color: "#a85a3a", text: `${steps.toLocaleString("en-IN")} steps` },
    { label: "Hydrate", v: water, max: s.waterGoal, color: "#4f738a", text: `${water}/${s.waterGoal} glasses` },
    { label: "Focus", v: s.focusSessions.filter((f) => f.date === t).reduce((a, f) => a + f.minutes, 0), max: 100, color: "#2f7a6c", text: `${s.focusSessions.filter((f) => f.date === t).reduce((a, f) => a + f.minutes, 0)} min` },
  ];
  return (
    <div className="space-y-4">
      <ScreenHeader eyebrow="Health" headline="Small logs, compounding." sub="Water, steps, sleep, food and training — everything here feeds your Today tiles." />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <Card>
        <SectionTitle icon={<Timer size={20} className="text-[var(--accent)]" />} title="Activity rings" />
        <div className="flex flex-wrap items-center gap-5">
          <svg width="150" height="150" viewBox="0 0 150 150" role="img" aria-label="Activity rings for move, hydrate and focus" className="shrink-0">
            {rings.map((r, i) => {
              const rad = 62 - i * 17; const c = 2 * Math.PI * rad;
              const pct = Math.min(1, r.max > 0 ? r.v / r.max : 0);
              return (
                <g key={r.label}>
                  <circle cx="75" cy="75" r={rad} fill="none" stroke="var(--surface2)" strokeWidth="12" />
                  <circle cx="75" cy="75" r={rad} fill="none" stroke={r.color} strokeWidth="12" strokeLinecap="round"
                    strokeDasharray={c} strokeDashoffset={c * (1 - pct)} transform="rotate(-90 75 75)" style={{ transition: "stroke-dashoffset .8s ease" }} />
                </g>
              );
            })}
          </svg>
          <ul className="min-w-0 flex-1 space-y-2.5">
            {rings.map((r) => (
              <li key={r.label} className="flex items-center gap-2.5">
                <span className="h-3.5 w-3.5 shrink-0 rounded-full" style={{ background: r.color }} aria-hidden />
                <span className="min-w-0 flex-1 font-semibold text-[var(--text)]">{r.label}</span>
                <span className="shrink-0 whitespace-nowrap text-sm text-[var(--dim)]">{r.text} · {Math.min(100, Math.round((r.v / Math.max(1, r.max)) * 100))}%</span>
              </li>
            ))}
          </ul>
        </div>
      </Card>
      <Card>
        <SectionTitle icon={<Droplets size={20} className="text-[var(--tone-blue)]" />} title="Drink up"
          action={
            <label className="flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm text-[var(--dim)]">
              Goal
              <input aria-label="Daily water goal in glasses" type="number" min={1} max={20} value={s.waterGoal}
                onChange={(e) => update((d) => { d.waterGoal = Math.max(1, Math.min(20, Number(e.target.value) || 8)); })}
                className="w-14 shrink-0 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1.5 text-[var(--text)]" />
            </label>
          } />
        <div className="mb-4 flex items-center gap-4">
          <button type="button" aria-label="Log a glass of water from the bottle"
            onClick={() => { update((d) => { d.water[t] = (d.water[t] ?? 0) + 1; }); toast("Glass logged"); }}
            className="relative h-36 w-16 shrink-0 overflow-hidden rounded-b-[26px] rounded-t-xl border-[3px] transition active:scale-95" style={{ borderColor: "#4f738a" }}>
            <span className="absolute inset-x-0 bottom-0 transition-all duration-700" style={{ height: `${Math.min(100, (water / Math.max(1, s.waterGoal)) * 100)}%`, background: "#7ba0b3" }} aria-hidden />
            <span className="font-display absolute inset-0 flex items-center justify-center text-lg font-bold text-[var(--text)]">{water}/{s.waterGoal}</span>
          </button>
          <p className="min-w-0 text-base leading-snug text-[var(--text)]">Tap the bottle to log a glass. It fills toward your goal and syncs with Today.</p>
        </div>
        <div className="grid max-w-[420px] grid-cols-8 gap-1.5 sm:gap-2" role="group" aria-label="Glasses of water today">
          {Array.from({ length: Math.max(s.waterGoal, water) }).map((_, i) => (
            <button key={i} type="button" aria-label={`Set water to ${i + 1} glasses`} aria-pressed={i < water}
              onClick={() => update((d) => { d.water[t] = d.water[t] === i + 1 ? i : i + 1; })}
              className="flex h-12 w-full min-w-0 items-end justify-center overflow-hidden rounded-b-xl rounded-t-md border-2 transition active:scale-95 sm:h-14"
              style={{ borderColor: "#4f738a", background: i < water ? "#7ba0b3" : "transparent" }}>
              <Droplets size={16} className={i < water ? "mb-1 text-white" : "mb-1 text-[#9db8c6]"} />
            </button>
          ))}
        </div>
        <p className="mt-3 text-base text-[var(--text)]">
          <strong>{water} of {s.waterGoal} glasses</strong>
          {water >= s.waterGoal ? " — goal smashed. Hydration hero." : ` — ${s.waterGoal - water} to go.`}
        </p>
        <div className="mt-2 flex gap-2">
          <button type="button" className={btnCls} onClick={() => { update((d) => { d.water[t] = (d.water[t] ?? 0) + 1; }); toast("Glass logged"); }}>
            <Plus size={16} /> Glass
          </button>
          <button type="button" className={ghostBtn} onClick={() => update((d) => { d.water[t] = Math.max(0, (d.water[t] ?? 0) - 1); })}>
            <Minus size={16} /> Undo
          </button>
        </div>
      </Card>

      <Card>
        <SectionTitle icon={<Footprints size={20} className="text-[var(--teal)]" />} title="Log a walk" />
        <p className="font-display break-words text-3xl font-extrabold leading-tight text-[var(--text)] sm:text-4xl">
          {steps.toLocaleString("en-IN")} <span className="whitespace-nowrap text-base font-semibold text-[var(--dim)] sm:text-lg">/ {s.stepGoal.toLocaleString("en-IN")} steps</span>
        </p>
        <div className="mt-2"><Bar value={steps} max={s.stepGoal} color="#2f7a6c" height={14} /></div>
        <p className="mt-2 text-sm text-[var(--dim)]">
          {steps >= s.stepGoal ? "Goal reached — legs of a champion." : `${(s.stepGoal - steps).toLocaleString("en-IN")} steps to go, about ${Math.max(1, Math.round((s.stepGoal - steps) / 100))} minutes of walking.`}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {[500, 1000, 2000].map((n) => (
            <button key={n} type="button" className={ghostBtn} aria-label={`Add ${n} steps`}
              onClick={() => { update((d) => { d.steps[t] = (d.steps[t] ?? 0) + n; }); toast(`+${n.toLocaleString("en-IN")} steps`); }}>
              +{n.toLocaleString("en-IN")}
            </button>
          ))}
          <label className="flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm text-[var(--dim)]">
            Goal
            <input aria-label="Daily step goal" type="number" min={1000} step={500} value={s.stepGoal}
              onChange={(e) => update((d) => { d.stepGoal = Math.max(1000, Number(e.target.value) || 8000); })}
              className="w-24 shrink-0 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1.5 text-[var(--text)]" />
          </label>
        </div>
        <div className="mt-4 flex items-end gap-1.5" aria-label="Steps last 7 days">
          {Array.from({ length: 7 }, (_, i) => addDays(t, i - 6)).map((d) => {
            const v = s.steps[d] ?? 0;
            return (
              <div key={d} className="flex flex-1 flex-col items-center gap-1">
                <div className="w-full rounded-t-md transition-all duration-700" style={{ height: `${Math.max(6, (v / Math.max(s.stepGoal, 1)) * 64)}px`, background: d === t ? "#2f7a6c" : "var(--surface2)", border: d === t ? "none" : "1px solid var(--border)" }} />
                <span className="text-[11px] font-medium text-[var(--dim)]">{new Date(`${d}T00:00:00`).toLocaleDateString("en-IN", { weekday: "narrow" })}</span>
              </div>
            );
          })}
        </div>
        <div className="mt-4">
          <p className="eyebrow mb-1.5">Today by hour</p>
          <div className="flex items-end gap-1" aria-label="Hourly steps today">
            {Array.from({ length: 16 }, (_, i) => i + 6).map((h) => {
              const share = [0.02,0.05,0.09,0.07,0.05,0.06,0.1,0.05,0.04,0.05,0.06,0.08,0.1,0.07,0.06,0.05][h - 6] ?? 0.05;
              const v = Math.round(steps * share);
              return (
                <div key={h} className="flex min-w-0 flex-1 flex-col items-center gap-1" title={`${h}:00 · ~${v} steps`}>
                  <div className="w-full rounded-t-md bg-[#2f7a6c] transition-all duration-700" style={{ height: Math.max(4, share * 320), opacity: 0.45 + share * 5 }} />
                  <span className="text-[9px] text-[var(--dim)]">{h % 3 === 0 ? h : ""}</span>
                </div>
              );
            })}
          </div>
          <p className="mt-2 text-sm text-[var(--dim)]">≈ {(steps * 0.00075).toFixed(1)} km · ≈ {Math.round(steps * 0.04)} kcal burned walking</p>
        </div>
      </Card>

      <GymCard {...{ s, update, toast, go: () => {} }} />

      <Card>
        <SectionTitle icon={<BedDouble size={20} className="text-[var(--tone-slate)]" />} title="Set your sleep" />
        <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-center sm:gap-4">
          <label className="min-w-0 text-sm font-medium text-[var(--dim)]">
            Bedtime
            <input aria-label="Bedtime" type="time" value={s.sleep.bed}
              onChange={(e) => update((d) => { d.sleep.bed = e.target.value; })}
              className="mt-1 block w-full min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-base text-[var(--text)] sm:w-auto" />
          </label>
          <label className="min-w-0 text-sm font-medium text-[var(--dim)]">
            Wake up
            <input aria-label="Wake up time" type="time" value={s.sleep.wake}
              onChange={(e) => update((d) => { d.sleep.wake = e.target.value; })}
              className="mt-1 block w-full min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-base text-[var(--text)] sm:w-auto" />
          </label>
          <div className="col-span-2 min-w-0 sm:col-span-1">
            <p className="font-display text-2xl font-extrabold leading-tight text-[var(--text)] sm:text-3xl">{Math.floor(sleepMins / 60)}h {sleepMins % 60}m</p>
            <p className="text-sm text-[var(--dim)]">{sleepMins >= 450 ? "Solid night's sleep." : sleepMins >= 390 ? "A bit short — guard the bedtime." : "Too short. Future-you says move bedtime earlier."}</p>
          </div>
        </div>
        <div className="mt-4">
          <p className="eyebrow mb-2">Last 7 nights</p>
          <div className="flex items-end gap-2" aria-label="Sleep last 7 nights">
            {s.sleepLog.slice(-7).map((n) => (
              <div key={n.date} className="flex min-w-0 flex-1 flex-col items-center gap-1" title={`${fmtDate(n.date)} · ${n.hours}h · quality ${n.quality}`}>
                <span className="text-[11px] font-semibold text-[var(--dim)]">{n.hours}h</span>
                <div className="w-full rounded-t-lg bg-[#68788f] transition-all duration-700" style={{ height: Math.max(10, n.hours * 11) }} />
                <span className="text-[11px] text-[var(--dim)]">{new Date(`${n.date}T00:00:00`).toLocaleDateString("en-IN", { weekday: "narrow" })}</span>
              </div>
            ))}
          </div>
          <p className="mt-2 text-sm text-[var(--dim)]">
            Quality last night: <strong className="text-[var(--text)]">{s.sleepLog[s.sleepLog.length - 1]?.quality ?? "—"}/100</strong> · arc {s.sleep.bed} → {s.sleep.wake}
          </p>
          <button type="button" className={`${ghostBtn} mt-2 text-sm`} onClick={() => {
            update((d) => { d.sleepLog = [...d.sleepLog.filter((x) => x.date !== t), { date: t, hours: Math.round((sleepMins / 60) * 10) / 10, quality: Math.min(98, Math.round(55 + sleepMins / 12)) }]; });
            toast("Last night logged");
          }}>Log last night</button>
        </div>
      </Card>

      <Card>
        <SectionTitle icon={<Dumbbell size={20} className="text-[var(--coral)]" />} title="Workouts" />
        <ul className="divide-y divide-[var(--border)]">
          {[...s.workouts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6).map((w) => (
            <li key={w.id} className="flex items-center gap-2 py-2">
              <span className="min-w-0 flex-1 break-words text-base leading-snug text-[var(--text)]">{w.label}</span>
              <span className="shrink-0 whitespace-nowrap text-xs text-[var(--dim)] sm:text-sm">{fmtDate(w.date)} · {w.minutes}m</span>
              <button type="button" aria-label={`Delete workout ${w.label}`} className="flex h-9 w-9 shrink-0 items-center justify-center text-[var(--dim)]"
                onClick={() => update((d) => { d.workouts = d.workouts.filter((x) => x.id !== w.id); })}><Trash2 size={15} /></button>
            </li>
          ))}
          {s.workouts.length === 0 && <li className="py-2 text-[var(--dim)]">No workouts logged yet.</li>}
        </ul>
        <form className="mt-3 flex flex-wrap gap-2" onSubmit={(e) => {
          e.preventDefault();
          if (!workout.trim()) return;
          update((d) => { d.workouts.push({ id: uid(), label: workout.trim(), date: t, minutes: workoutMins }); });
          setWorkout("");
          toast("Workout logged");
        }}>
          <input aria-label="Workout name" value={workout} onChange={(e) => setWorkout(e.target.value)} placeholder="e.g. Strength — legs" className={`${inputCls} min-w-0 basis-full sm:basis-auto sm:flex-1`} />
          <input aria-label="Workout minutes" type="number" min={1} max={600} value={workoutMins} onChange={(e) => setWorkoutMins(Number(e.target.value) || 30)}
            className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--text)] sm:w-20 sm:flex-none" />
          <button type="submit" className={btnCls}><Plus size={16} /> Log</button>
        </form>
      </Card>

      <PlateCard {...{ s, update, toast, go: () => {} }} />
      <WeightSupplements {...{ s, update, toast, go: () => {} }} />

      <Card className="lg:col-span-2">
        <SectionTitle icon={<UtensilsCrossed size={20} className="text-[var(--amber)]" />} title="Meal plan"
          action={<span className="text-sm leading-snug text-[var(--dim)]">Send ingredients straight to the Family shopping list</span>} />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {s.meals.map((m) => (
            <div key={m.id} className="min-w-0 rounded-2xl bg-[var(--surface2)] p-3.5">
              <p className="text-xs font-bold uppercase tracking-wide text-[var(--dim)]">{m.day}</p>
              <p className="font-display mt-0.5 break-words text-base font-bold leading-tight text-[var(--text)] sm:text-lg">{m.label}</p>
              <p className="mt-1 break-words text-sm leading-snug text-[var(--dim)]">{m.ingredients.join(" · ")}</p>
              <div className="mt-2.5 flex flex-wrap items-center gap-2">
                <button type="button" className={`${ghostBtn} text-sm`} aria-label={`Add ${m.label} ingredients to shopping list`}
                  onClick={() => {
                    update((d) => {
                      for (const ing of m.ingredients) {
                        if (!d.shopping.some((x) => x.label.toLowerCase() === ing.toLowerCase() && !x.done))
                          d.shopping.push({ id: uid(), label: ing, done: false });
                      }
                    });
                    toast(`Ingredients for ${m.label} added to shopping list`);
                  }}>
                  <ShoppingCart size={15} /> To shopping
                </button>
                <button type="button" aria-label={`Delete meal ${m.label}`} className="flex h-10 w-10 shrink-0 items-center justify-center text-[var(--dim)]"
                  onClick={() => update((d) => { d.meals = d.meals.filter((x) => x.id !== m.id); })}><Trash2 size={15} /></button>
              </div>
            </div>
          ))}
        </div>
        <form className="mt-4 flex flex-wrap gap-2" onSubmit={(e) => {
          e.preventDefault();
          if (!mealLabel.trim()) return;
          const ings = (e.currentTarget.elements.namedItem("ings") as HTMLInputElement).value.split(",").map((x) => x.trim()).filter(Boolean);
          update((d) => { d.meals.push({ id: uid(), day: mealDay, label: mealLabel.trim(), ingredients: ings }); });
          setMealLabel("");
          (e.currentTarget.elements.namedItem("ings") as HTMLInputElement).value = "";
        }}>
          <select aria-label="Meal day" value={mealDay} onChange={(e) => setMealDay(e.target.value)} className="shrink-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2 py-2 text-[var(--text)]">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <option key={d}>{d}</option>)}
          </select>
          <input aria-label="Meal name" value={mealLabel} onChange={(e) => setMealLabel(e.target.value)} placeholder="Meal…" className={`${inputCls} min-w-0 flex-1 basis-[130px]`} />
          <input name="ings" aria-label="Ingredients, comma separated" placeholder="Ingredients, comma separated" className={`${inputCls} min-w-0 basis-full sm:basis-auto sm:flex-1`} />
          <button type="submit" className={btnCls}><Plus size={16} /> Meal</button>
        </form>
      </Card>
      </div>
    </div>
  );
}

function GymCard({ s, update, toast }: ScreenProps) {
  const t = todayKey();
  const [rest, setRest] = useState(0);
  const restRef = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => () => { if (restRef.current) clearInterval(restRef.current); }, []);
  const startRest = (secs: number) => {
    if (restRef.current) clearInterval(restRef.current);
    setRest(secs);
    restRef.current = setInterval(() => setRest((r) => {
      if (r <= 1) { if (restRef.current) clearInterval(restRef.current); toast("Rest over — next set"); return 0; }
      return r - 1;
    }), 1000);
  };
  const todays = s.exercises.filter((e) => e.date === t);
  const muscles = ["Legs", "Chest", "Back", "Core", "Arms", "Shoulders"];
  const worked = new Set(todays.filter((e) => e.doneSets > 0).map((e) => e.muscle));
  const weekDots = Array.from({ length: 7 }, (_, i) => addDays(t, i - 6));
  return (
    <Card>
      <SectionTitle icon={<Dumbbell size={20} className="text-[var(--coral)]" />} title="Today's session"
        action={<span className="flex items-center gap-1" aria-label="Workouts this week">
          {weekDots.map((d) => (
            <span key={d} title={fmtDate(d)} className="h-2.5 w-2.5 rounded-full" style={{ background: s.workouts.some((w) => w.date === d) || d === t ? "var(--coral)" : "var(--surface2)", border: "1px solid var(--border)" }} />
          ))}
        </span>} />
      <div className="flex flex-wrap gap-4">
        <svg viewBox="0 0 90 150" className="h-36 w-[86px] shrink-0" role="img" aria-label={`Muscles worked: ${[...worked].join(", ") || "none yet"}`}>
          <circle cx="45" cy="14" r="10" fill="var(--surface2)" stroke="var(--border)" />
          <rect x="30" y="26" width="30" height="34" rx="10" fill={worked.has("Chest") ? "#a85a3a" : "var(--surface2)"} stroke="var(--border)" />
          <rect x="30" y="62" width="30" height="24" rx="8" fill={worked.has("Core") ? "#a85a3a" : "var(--surface2)"} stroke="var(--border)" />
          <rect x="12" y="28" width="12" height="44" rx="6" fill={worked.has("Arms") || worked.has("Shoulders") ? "#a85a3a" : "var(--surface2)"} stroke="var(--border)" />
          <rect x="66" y="28" width="12" height="44" rx="6" fill={worked.has("Arms") || worked.has("Shoulders") ? "#a85a3a" : "var(--surface2)"} stroke="var(--border)" />
          <rect x="30" y="88" width="13" height="54" rx="6" fill={worked.has("Legs") ? "#a85a3a" : "var(--surface2)"} stroke="var(--border)" />
          <rect x="47" y="88" width="13" height="54" rx="6" fill={worked.has("Legs") ? "#a85a3a" : "var(--surface2)"} stroke="var(--border)" />
        </svg>
        <ul className="min-w-0 flex-1 space-y-3">
          {todays.map((e) => (
            <li key={e.id}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="min-w-0 font-semibold text-[var(--text)]">{e.name} <span className="text-sm font-medium text-[var(--dim)]">· {e.muscle}</span></span>
                <span className="shrink-0 whitespace-nowrap text-sm text-[var(--dim)]">{e.sets} × {e.reps}</span>
              </div>
              <div className="mt-1.5 flex gap-1.5">
                {Array.from({ length: e.sets }).map((_, i) => (
                  <button key={i} type="button" aria-label={`${e.name} set ${i + 1}`} aria-pressed={i < e.doneSets}
                    onClick={() => update((d) => { const x = d.exercises.find((y) => y.id === e.id); if (x) x.doneSets = x.doneSets === i + 1 ? i : i + 1; })}
                    className="flex h-10 min-w-10 flex-1 items-center justify-center rounded-xl text-sm font-bold transition active:scale-95"
                    style={{ background: i < e.doneSets ? "#a85a3a" : "var(--surface2)", color: i < e.doneSets ? "#fff" : "var(--dim)" }}>
                    {i < e.doneSets ? <Check size={15} strokeWidth={3.5} /> : i + 1}
                  </button>
                ))}
              </div>
            </li>
          ))}
          {todays.length === 0 && <li className="text-[var(--dim)]">Rest day. Muscles grow between sessions.</li>}
        </ul>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-sm font-semibold text-[var(--dim)]">Rest timer</span>
        {[30, 60, 90].map((sec) => (
          <button key={sec} type="button" className={`${ghostBtn} text-sm`} aria-label={`Rest ${sec} seconds`} onClick={() => startRest(sec)}>{sec}s</button>
        ))}
        {rest > 0 && <span className="font-display text-xl font-bold text-[var(--text)]" role="timer">{rest}s</span>}
        <span className="ml-auto flex flex-wrap gap-1">{muscles.filter((m) => worked.has(m)).map((m) => (
          <span key={m} className="rounded-full bg-[#f3e2d8] px-2.5 py-1 text-xs font-bold text-[#7c4526] dark:bg-[#3a2c22] dark:text-[#d99a7c]">{m}</span>
        ))}</span>
      </div>
    </Card>
  );
}

function PlateCard({ s, update, toast }: ScreenProps) {
  const t = todayKey();
  const [label, setLabel] = useState("");
  const [type, setType] = useState("Lunch");
  const [cal, setCal] = useState(500);
  const [protein, setProtein] = useState(20);
  const todays = s.foodLog.filter((f) => f.date === t);
  const totalCal = todays.reduce((a, f) => a + f.calories, 0);
  const totalProtein = todays.reduce((a, f) => a + f.protein, 0);
  return (
    <Card>
      <SectionTitle icon={<UtensilsCrossed size={20} className="text-[var(--amber)]" />} title="Today's plate" />
      <div className="flex flex-wrap items-center gap-4">
        <svg viewBox="0 0 120 120" className="h-28 w-28 shrink-0" role="img" aria-label="Plate divided into vegetables, protein and grains">
          <circle cx="60" cy="60" r="56" fill="var(--surface2)" />
          <path d="M60 60 L60 8 A52 52 0 0 1 105 86 Z" fill="#52755d" />
          <path d="M60 60 L105 86 A52 52 0 0 1 15 86 Z" fill="#a85a3a" />
          <path d="M60 60 L15 86 A52 52 0 0 1 60 8 Z" fill="#c9a24d" />
          <circle cx="60" cy="60" r="17" fill="var(--surface)" />
          <text x="60" y="65" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--text)">{totalCal}</text>
        </svg>
        <div className="min-w-0 flex-1">
          <p className="text-base text-[var(--text)]"><strong>{totalCal} kcal</strong> · <strong>{totalProtein}g protein</strong> so far</p>
          <p className="mt-1 text-sm leading-snug text-[var(--dim)]">Half vegetables, a quarter protein, a quarter grains — the plate does the maths.</p>
          <ul className="mt-2 divide-y divide-[var(--border)]">
            {todays.map((f) => (
              <li key={f.id} className="flex items-center gap-2 py-1.5">
                <span className="min-w-0 flex-1 truncate text-[15px] text-[var(--text)]">{f.type} · {f.label}</span>
                <span className="shrink-0 whitespace-nowrap text-sm text-[var(--dim)]">{f.calories} kcal · {f.protein}g</span>
                <button type="button" aria-label={`Delete meal ${f.label}`} className="flex h-8 w-8 shrink-0 items-center justify-center text-[var(--dim)]"
                  onClick={() => update((d) => { d.foodLog = d.foodLog.filter((x) => x.id !== f.id); })}><X size={14} /></button>
              </li>
            ))}
            {todays.length === 0 && <li className="py-1.5 text-sm text-[var(--dim)]">Nothing logged yet today.</li>}
          </ul>
        </div>
      </div>
      <form className="mt-3 flex flex-wrap gap-2" onSubmit={(e) => {
        e.preventDefault();
        if (!label.trim()) return;
        update((d) => { d.foodLog.push({ id: uid(), date: t, label: label.trim(), type, calories: cal, protein }); });
        setLabel("");
        toast(`${type} logged`);
      }}>
        <input aria-label="Meal name" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="What did you eat?" className={`${inputCls} min-w-0 basis-full sm:basis-auto sm:flex-1`} />
        <select aria-label="Meal type" value={type} onChange={(e) => setType(e.target.value)} className="shrink-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2 py-2 text-[var(--text)]">
          {["Breakfast", "Lunch", "Snack", "Dinner"].map((x) => <option key={x}>{x}</option>)}
        </select>
        <input aria-label="Calories" type="number" min={0} value={cal} onChange={(e) => setCal(Number(e.target.value) || 0)} className="w-20 shrink-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2 py-2 text-[var(--text)]" />
        <input aria-label="Protein grams" type="number" min={0} value={protein} onChange={(e) => setProtein(Number(e.target.value) || 0)} className="w-16 shrink-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2 py-2 text-[var(--text)]" />
        <button type="submit" className={btnCls} disabled={!label.trim()}><Plus size={16} /> Meal</button>
      </form>
    </Card>
  );
}

function WeightSupplements({ s, update, toast }: ScreenProps) {
  const t = todayKey();
  const [kg, setKg] = useState("");
  const log = [...s.weightLog].sort((a, b) => a.date.localeCompare(b.date));
  const latest = log[log.length - 1];
  const first = log[0];
  const min = Math.min(...log.map((x) => x.kg), 0);
  const max = Math.max(...log.map((x) => x.kg), 1);
  const points = log.map((x, i) => `${log.length > 1 ? (i / (log.length - 1)) * 260 + 10 : 140},${66 - ((x.kg - min) / Math.max(0.1, max - min)) * 52}`).join(" ");
  return (
    <Card>
      <SectionTitle icon={<TrendingUp size={20} className="text-[var(--teal)]" />} title="Weight & supplements" />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-display text-3xl font-bold leading-tight text-[var(--text)]">{latest ? `${latest.kg} kg` : "—"}</p>
          <p className="text-sm text-[var(--dim)]">{latest && first ? `${latest.kg <= first.kg ? "▼" : "▲"} ${Math.abs(Math.round((latest.kg - first.kg) * 10) / 10)} kg over ${log.length} weigh-ins` : "Log your first weigh-in"}</p>
        </div>
        <form className="flex gap-2" onSubmit={(e) => {
          e.preventDefault();
          const v = Number(kg);
          if (!v || v < 20 || v > 400) return;
          update((d) => { d.weightLog = [...d.weightLog.filter((x) => x.date !== t), { date: t, kg: v }]; });
          setKg("");
          toast("Weight logged");
        }}>
          <input aria-label="Weight in kilograms" type="number" step="0.1" min={20} max={400} value={kg} onChange={(e) => setKg(e.target.value)} placeholder="kg"
            className="w-24 shrink-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--text)]" />
          <button type="submit" className={btnCls} disabled={!kg}>Log</button>
        </form>
      </div>
      {log.length > 1 && (
        <svg viewBox="0 0 280 76" className="mt-2 h-auto w-full" role="img" aria-label="Weight trend">
          <polyline points={points} fill="none" stroke="var(--teal)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
        </svg>
      )}
      <h3 className="eyebrow mb-1 mt-4">Supplements & meds</h3>
      <ul className="divide-y divide-[var(--border)]">
        {s.supplements.map((sup) => {
          const done = sup.doneDate === t;
          return (
            <li key={sup.id} className="flex items-center gap-2.5 py-2">
              <button type="button" role="checkbox" aria-checked={done} aria-label={`${sup.name} at ${sup.time}`}
                onClick={() => update((d) => { const x = d.supplements.find((y) => y.id === sup.id); if (x) x.doneDate = done ? "" : t; })}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 transition active:scale-90"
                style={{ borderColor: "var(--teal)", background: done ? "var(--teal)" : "transparent", color: "#fff" }}>
                {done && <Check size={14} strokeWidth={3.5} />}
              </button>
              <span className={`min-w-0 flex-1 break-words text-base ${done ? "text-[var(--dim)] line-through" : "text-[var(--text)]"}`}>{sup.name}</span>
              <span className="shrink-0 whitespace-nowrap text-sm font-semibold text-[var(--dim)]">{sup.time}</span>
              <button type="button" aria-label={`Remove ${sup.name}`} className="flex h-8 w-8 shrink-0 items-center justify-center text-[var(--dim)]"
                onClick={() => update((d) => { d.supplements = d.supplements.filter((x) => x.id !== sup.id); })}><X size={14} /></button>
            </li>
          );
        })}
      </ul>
      <form className="mt-2 flex gap-2" onSubmit={(e) => {
        e.preventDefault();
        const input = e.currentTarget.elements.namedItem("sup") as HTMLInputElement;
        const timeInput = e.currentTarget.elements.namedItem("suptime") as HTMLInputElement;
        if (!input.value.trim()) return;
        update((d) => { d.supplements.push({ id: uid(), name: input.value.trim(), time: timeInput.value || "09:00", doneDate: "" }); });
        input.value = "";
      }}>
        <input name="sup" aria-label="Supplement name" placeholder="Add supplement…" className={`${inputCls} min-w-0 flex-1`} />
        <input name="suptime" aria-label="Supplement time" type="time" defaultValue="09:00" className="min-w-0 shrink-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2 py-2 text-[var(--text)]" />
        <button type="submit" className={btnCls}>Add</button>
      </form>
    </Card>
  );
}

// ---------------- Money ----------------

export function MoneyScreen({ s, update, toast, go }: ScreenProps) {
  const [txSearch, setTxSearch] = useState("");
  const [txFilter, setTxFilter] = useState("All");
  const t = todayKey();
  const month = t.slice(0, 7);
  const monthExpenses = s.expenses.filter((e) => e.date.startsWith(month));
  const total = monthExpenses.reduce((a, e) => a + e.amount, 0);
  const byCat = CATEGORIES.map((c) => ({ c, v: monthExpenses.filter((e) => e.category === c).reduce((a, e) => a + e.amount, 0) }))
    .filter((x) => x.v > 0).sort((a, b) => b.v - a.v);
  const spentToday = s.expenses.filter((e) => e.date === t).reduce((a, e) => a + e.amount, 0);

  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState(200);
  const [cat, setCat] = useState("Food");
  const [billName, setBillName] = useState("");
  const [billAmount, setBillAmount] = useState(500);
  const [billDue, setBillDue] = useState(addDays(t, 7));
  const [jarName, setJarName] = useState("");
  const [jarTarget, setJarTarget] = useState(10000);
  const [jarAdd, setJarAdd] = useState<Record<string, string>>({});

  // donut segments
  let acc = 0;
  const R = 70; const circ = 2 * Math.PI * R;
  const segments = byCat.map(({ c, v }) => {
    const frac = total > 0 ? v / total : 0;
    const seg = { c, v, dash: frac * circ, offset: -acc * circ };
    acc += frac;
    return seg;
  });

  const months6 = Array.from({ length: 6 }, (_, i) => {
    const d = new Date(); d.setMonth(d.getMonth() - (5 - i));
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    return { key, label: d.toLocaleDateString("en-IN", { month: "short" }),
      income: s.income[key] ?? 0,
      spent: s.expenses.filter((e) => e.date.startsWith(key)).reduce((a, e) => a + e.amount, 0) };
  });
  const maxMonth = Math.max(1, ...months6.flatMap((m) => [m.income, m.spent]));
  const txFiltered = [...s.expenses].sort((a, b) => b.date.localeCompare(a.date))
    .filter((e) => (txFilter === "All" || e.category === txFilter) && e.label.toLowerCase().includes(txSearch.toLowerCase()));
  const txGroups = [...new Set(txFiltered.map((e) => e.date))].slice(0, 7);
  return (
    <div className="space-y-4">
      <ScreenHeader eyebrow="Money" headline="Every rupee, accounted for." sub="Spending, bills, subscriptions and savings jars — synced with Today and the Calendar." />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <SectionTitle icon={<Wallet size={20} className="text-[var(--amber)]" />} title="Every rupee this month" />
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:flex-wrap sm:gap-5">
            <div className="relative shrink-0">
              <svg width="168" height="168" viewBox="0 0 168 168" className="h-[148px] w-[148px] sm:h-[168px] sm:w-[168px]" role="img" aria-label={`Spending by category, total ${inr(total)}`}>
                <circle cx="84" cy="84" r={R} fill="none" stroke="var(--surface2)" strokeWidth="22" />
                {segments.map((seg) => (
                  <circle key={seg.c} cx="84" cy="84" r={R} fill="none" stroke={CAT_COLORS[seg.c]} strokeWidth="22"
                    strokeDasharray={`${Math.max(0, seg.dash - 2)} ${circ}`} strokeDashoffset={seg.offset}
                    transform="rotate(-90 84 84)" style={{ transition: "stroke-dasharray .7s ease" }} />
                ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display max-w-[112px] break-words text-center text-xl font-extrabold leading-tight text-[var(--text)] sm:text-2xl">{inr(total)}</span>
                <span className="px-2 text-center text-[11px] leading-tight text-[var(--dim)] sm:text-xs">spent in {new Date(`${t}T00:00:00`).toLocaleDateString("en-IN", { month: "long" })}</span>
              </div>
            </div>
            <ul className="w-full min-w-0 space-y-1.5 sm:w-auto sm:min-w-[180px] sm:flex-1">
              {byCat.map(({ c, v }) => (
                <li key={c} className="flex items-center gap-2 text-base">
                  <span className="h-3 w-3 shrink-0 rounded" style={{ background: CAT_COLORS[c] }} aria-hidden />
                  <span className="min-w-0 flex-1 truncate text-[var(--text)]">{c}</span>
                  <strong className="shrink-0 whitespace-nowrap text-[var(--text)]">{inr(v)}</strong>
                  <span className="w-10 shrink-0 text-right text-sm text-[var(--dim)]">{total ? Math.round((v / total) * 100) : 0}%</span>
                </li>
              ))}
              {byCat.length === 0 && <li className="text-[var(--dim)]">No spending logged this month yet.</li>}
            </ul>
          </div>
          <div className="mt-4 rounded-2xl bg-[var(--surface2)] p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="min-w-0 font-semibold text-[var(--text)]">Today's budget</p>
              <label className="flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm text-[var(--dim)]">
                ₹
                <input aria-label="Daily budget in rupees" type="number" min={0} step={50} value={s.dailyBudget}
                  onChange={(e) => update((d) => { d.dailyBudget = Math.max(0, Number(e.target.value) || 0); })}
                  className="w-20 shrink-0 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1.5 text-[var(--text)] sm:w-24" />
                / day
              </label>
            </div>
            <div className="mt-2"><Bar value={spentToday} max={Math.max(s.dailyBudget, 1)} color={spentToday > s.dailyBudget ? "#a85a3a" : "#8f6b1f"} height={12} /></div>
            <p className="mt-1.5 text-sm text-[var(--dim)]">
              {inr(spentToday)} spent · {spentToday <= s.dailyBudget ? `${inr(s.dailyBudget - spentToday)} left today` : `${inr(spentToday - s.dailyBudget)} over — tomorrow's a new day`}
            </p>
          </div>
          <form className="mt-4 flex flex-wrap gap-2" onSubmit={(e) => {
            e.preventDefault();
            if (!label.trim() || amount <= 0) return;
            update((d) => { d.expenses.unshift({ id: uid(), label: label.trim(), amount, category: cat, date: t }); });
            setLabel("");
            toast(`Logged ${inr(amount)} — ${label.trim()}`);
          }}>
            <input aria-label="Expense label" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="What did you spend on?" className={`${inputCls} min-w-0 basis-full sm:basis-auto sm:flex-1`} />
            <input aria-label="Expense amount" type="number" min={1} value={amount} onChange={(e) => setAmount(Number(e.target.value) || 0)} className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--text)] sm:w-24 sm:flex-none" />
            <div className="no-scrollbar flex w-full gap-1.5 overflow-x-auto pb-1" role="group" aria-label="Expense category">
              {CATEGORIES.map((c) => (
                <button key={c} type="button" aria-pressed={cat === c} aria-label={`Category ${c}`} onClick={() => setCat(c)}
                  className="inline-flex min-h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] font-semibold text-[var(--text)] transition active:scale-95"
                  style={{ background: `color-mix(in srgb, ${CAT_COLORS[c]} ${cat === c ? 30 : 12}%, var(--surface))`, outline: cat === c ? `2px solid ${CAT_COLORS[c]}` : "none" }}>
                  <span className="h-2 w-2 rounded-full" style={{ background: CAT_COLORS[c] }} aria-hidden /> {c}
                </button>
              ))}
            </div>
            <button type="submit" className={btnCls}><Plus size={16} /> Spend</button>
          </form>
          <ul className="mt-3 divide-y divide-[var(--border)]">
            {[...s.expenses].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8).map((e) => (
              <li key={e.id} className="flex items-center gap-2.5 py-2">
                <span className="h-3 w-3 shrink-0 rounded" style={{ background: CAT_COLORS[e.category] ?? "#7d8a90" }} aria-hidden />
                <span className="min-w-0 flex-1 truncate text-base text-[var(--text)]">{e.label}</span>
                <span className="shrink-0 whitespace-nowrap text-xs text-[var(--dim)] sm:text-sm">{fmtDate(e.date)}</span>
                <strong className="shrink-0 whitespace-nowrap text-[var(--text)]">{inr(e.amount)}</strong>
                <button type="button" aria-label={`Delete expense ${e.label}`} className="flex h-9 w-9 shrink-0 items-center justify-center text-[var(--dim)]"
                  onClick={() => update((d) => { d.expenses = d.expenses.filter((x) => x.id !== e.id); })}><Trash2 size={15} /></button>
              </li>
            ))}
          </ul>
        </Card>

        <div className="space-y-4">
          <Card>
            <SectionTitle icon={<Receipt size={20} className="text-[var(--coral)]" />} title="Bills" />
            <ul className="divide-y divide-[var(--border)]">
              {[...s.bills].sort((a, b) => Number(a.paid) - Number(b.paid) || a.due.localeCompare(b.due)).map((b) => {
                const d = daysBetween(t, b.due);
                return (
                  <li key={b.id} className="flex items-center gap-3 py-2.5">
                    <div className="min-w-0 flex-1">
                      <p className={`truncate font-semibold ${b.paid ? "text-[var(--dim)] line-through" : "text-[var(--text)]"}`}>{b.name}</p>
                      <p className="text-sm text-[var(--dim)]">
                        {inr(b.amount)} · {b.kind === "subscription" ? "subscription · " : ""}{b.paid ? "paid" : d < 0 ? `${-d}d overdue` : d === 0 ? "due today" : `due ${fmtDate(b.due)}`}
                      </p>
                    </div>
                    <button type="button" aria-label={b.paid ? `Mark ${b.name} unpaid` : `Mark ${b.name} paid`}
                      className={b.paid ? ghostBtn : btnCls}
                      onClick={() => {
                        update((dr) => { const x = dr.bills.find((y) => y.id === b.id); if (x) x.paid = !x.paid; });
                        if (!b.paid) toast(`${b.name} paid — off the calendar`);
                      }}>
                      {b.paid ? "Undo" : <><Check size={15} /> Pay</>}
                    </button>
                    <button type="button" aria-label={`Delete bill ${b.name}`} className="flex h-9 w-9 shrink-0 items-center justify-center text-[var(--dim)]"
                      onClick={() => update((dr) => { dr.bills = dr.bills.filter((x) => x.id !== b.id); })}><Trash2 size={15} /></button>
                  </li>
                );
              })}
              {s.bills.length === 0 && <li className="py-2 text-[var(--dim)]">No bills. Bliss.</li>}
            </ul>
            <form className="mt-3 flex flex-wrap gap-2" onSubmit={(e) => {
              e.preventDefault();
              if (!billName.trim()) return;
              update((d) => { d.bills.push({ id: uid(), name: billName.trim(), amount: billAmount, due: billDue, paid: false }); });
              setBillName("");
            }}>
              <input aria-label="Bill name" value={billName} onChange={(e) => setBillName(e.target.value)} placeholder="New bill…" className={`${inputCls} min-w-0 basis-full sm:basis-auto sm:flex-1`} />
              <input aria-label="Bill amount" type="number" min={1} value={billAmount} onChange={(e) => setBillAmount(Number(e.target.value) || 0)} className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--text)] sm:w-24 sm:flex-none" />
              <input aria-label="Bill due date" type="date" value={billDue} onChange={(e) => setBillDue(e.target.value)} className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2 py-2 text-[var(--text)] sm:flex-none" />
              <button type="submit" className={btnCls}><Plus size={16} /> Bill</button>
            </form>
          </Card>

          <Card>
            <SectionTitle icon={<PiggyBank size={20} className="text-[var(--tone-blue)]" />} title="Savings jars" />
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {s.jars.map((j) => {
                const pct = j.target > 0 ? Math.min(100, (j.saved / j.target) * 100) : 0;
                return (
                  <div key={j.id} className="flex min-w-0 flex-col items-center">
                    <div className="relative h-28 w-full max-w-[96px] overflow-hidden rounded-b-[26px] rounded-t-lg border-[3px] bg-[var(--surface)] sm:h-36 sm:max-w-[104px]" style={{ borderColor: j.color }}
                      role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} aria-label={`${j.name} ${Math.round(pct)} percent full`}>
                      <div className="absolute bottom-0 left-0 right-0 transition-all duration-1000" style={{ height: `${pct}%`, background: j.color }} />
                      <span className="font-display absolute inset-0 flex items-center justify-center text-lg font-extrabold sm:text-xl" style={{ color: pct > 55 ? "#fff" : "var(--text)" }}>
                        {Math.round(pct)}%
                      </span>
                    </div>
                    <p className="mt-2 min-h-[2.2em] break-words text-center text-[13px] font-bold leading-tight text-[var(--text)] sm:text-sm">{j.name}</p>
                    <p className="text-center text-[11px] leading-tight text-[var(--dim)] sm:text-xs">
                      <span className="block whitespace-nowrap">{inr(j.saved)}</span>
                      <span className="block whitespace-nowrap">/ {inr(j.target)}</span>
                    </p>
                    <form className="mt-2 flex w-full max-w-[118px] gap-1" onSubmit={(e) => {
                      e.preventDefault();
                      const v = Number(jarAdd[j.id]);
                      if (!v || v <= 0) return;
                      update((d) => { const x = d.jars.find((y) => y.id === j.id); if (x) x.saved = Math.min(x.target, x.saved + v); });
                      setJarAdd((m) => ({ ...m, [j.id]: "" }));
                      toast(`${inr(v)} into ${j.name}`);
                    }}>
                      <input aria-label={`Amount to add to ${j.name}`} type="number" min={1} placeholder="₹" value={jarAdd[j.id] ?? ""}
                        onChange={(e) => setJarAdd((m) => ({ ...m, [j.id]: e.target.value }))}
                        className="w-full min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-1.5 py-1.5 text-center text-sm text-[var(--text)]" />
                      <button type="submit" aria-label={`Add funds to ${j.name}`} className="flex min-h-10 w-9 shrink-0 items-center justify-center rounded-lg text-white" style={{ background: j.color }}>
                        <Plus size={15} />
                      </button>
                    </form>
                    {j.tripPlace && (
                      <button type="button" aria-label={`Open ${j.tripPlace} trip in Plans`} onClick={() => go("plans")}
                        className="mt-1 inline-flex min-h-8 items-center gap-1 whitespace-nowrap rounded-full bg-[var(--surface2)] px-2.5 py-1 text-xs font-bold text-[var(--accent)] [&>svg]:shrink-0">
                        <Plane size={12} /> {j.tripPlace} trip
                      </button>
                    )}
                    <button type="button" aria-label={`Delete jar ${j.name}`} className="mt-auto min-h-8 px-2 py-1 text-xs font-medium text-[var(--dim)]"
                      onClick={() => update((d) => { d.jars = d.jars.filter((x) => x.id !== j.id); })}>remove</button>
                  </div>
                );
              })}
            </div>
            <form className="mt-4 flex flex-wrap gap-2" onSubmit={(e) => {
              e.preventDefault();
              if (!jarName.trim()) return;
              update((d) => { d.jars.push({ id: uid(), name: jarName.trim(), target: Math.max(1, jarTarget), saved: 0, color: ["#4f738a", "#68788f", "#8f6b1f", "#52755d", "#a85d72"][d.jars.length % 5] ?? "#4f738a" }); });
              setJarName("");
            }}>
              <input aria-label="New jar name" value={jarName} onChange={(e) => setJarName(e.target.value)} placeholder="New jar…" className={`${inputCls} min-w-0 flex-1 basis-[120px]`} />
              <input aria-label="Jar target" type="number" min={1} value={jarTarget} onChange={(e) => setJarTarget(Number(e.target.value) || 1)} className="w-24 shrink-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--text)] sm:w-28" />
              <button type="submit" className={btnCls}><Plus size={16} /> Jar</button>
            </form>
          </Card>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <SectionTitle icon={<TrendingUp size={20} className="text-[var(--teal)]" />} title="Income vs spending · 6 months" />
          <div className="flex items-end gap-2" aria-label="Income versus spending for six months">
            {months6.map((m) => (
              <div key={m.key} className="flex min-w-0 flex-1 flex-col items-center gap-1">
                <div className="flex h-32 items-end gap-1">
                  <div className="w-3.5 rounded-t-md bg-[#2f7a6c] transition-all duration-700 sm:w-5" style={{ height: Math.max(3, (m.income / maxMonth) * 128) }} title={`${m.label} income ${inr(m.income)}`} />
                  <div className="w-3.5 rounded-t-md bg-[#a85a3a] transition-all duration-700 sm:w-5" style={{ height: Math.max(3, (m.spent / maxMonth) * 128) }} title={`${m.label} spent ${inr(m.spent)}`} />
                </div>
                <span className="text-[11px] font-semibold text-[var(--dim)]">{m.label}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-[var(--dim)]">
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-[#2f7a6c]" /> Income</span>
            <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded bg-[#a85a3a]" /> Spending</span>
            <label className="ml-auto flex items-center gap-1.5 whitespace-nowrap">
              This month ₹
              <input aria-label="Income this month" type="number" min={0} step={1000} value={s.income[month] ?? 0}
                onChange={(e) => update((d) => { d.income[month] = Math.max(0, Number(e.target.value) || 0); })}
                className="w-24 shrink-0 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1.5 text-[var(--text)]" />
            </label>
          </div>
        </Card>
        <Card>
          <SectionTitle icon={<Wallet size={20} className="text-[var(--amber)]" />} title="Budgets by category" />
          <ul className="space-y-3">
            {CATEGORIES.map((c) => {
              const spent = monthExpenses.filter((e) => e.category === c).reduce((a, e) => a + e.amount, 0);
              const budget = s.catBudgets[c] ?? 0;
              const over = budget > 0 && spent > budget;
              return (
                <li key={c}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="flex items-center gap-2 font-semibold text-[var(--text)]">
                      <span className="h-3 w-3 rounded" style={{ background: CAT_COLORS[c] }} aria-hidden /> {c}
                      {over && <span className="rounded-full bg-[#f3e2d8] px-2 py-0.5 text-[11px] font-bold text-[#7c4526] dark:bg-[#3a2c22] dark:text-[#d99a7c]">over budget</span>}
                    </span>
                    <span className="flex items-center gap-1.5 whitespace-nowrap text-sm text-[var(--dim)]">
                      {inr(spent)} /
                      <input aria-label={`${c} monthly budget`} type="number" min={0} step={500} value={budget}
                        onChange={(e) => update((d) => { d.catBudgets[c] = Math.max(0, Number(e.target.value) || 0); })}
                        className="w-20 shrink-0 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-[var(--text)]" />
                    </span>
                  </div>
                  <div className="mt-1"><Bar value={spent} max={Math.max(1, budget)} color={over ? "#a85a3a" : CAT_COLORS[c]} height={9} /></div>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>
      <Card>
        <SectionTitle icon={<Receipt size={20} className="text-[var(--tone-slate)]" />} title="Transactions" />
        <div className="flex flex-wrap gap-2">
          <label className="flex min-w-0 flex-1 basis-[180px] items-center gap-2 rounded-xl border border-[var(--border)] px-3">
            <Search size={16} className="shrink-0 text-[var(--dim)]" />
            <input aria-label="Search transactions" value={txSearch} onChange={(e) => setTxSearch(e.target.value)} placeholder="Search transactions…"
              className="w-full min-w-0 bg-transparent py-2.5 text-base text-[var(--text)] outline-none" />
          </label>
        </div>
        <div className="no-scrollbar -mx-1 mt-2.5 flex gap-1.5 overflow-x-auto px-1 pb-1" role="group" aria-label="Filter transactions by category">
          {["All", ...CATEGORIES].map((c) => (
            <button key={c} type="button" aria-pressed={txFilter === c} onClick={() => setTxFilter(c)}
              className={`min-h-9 shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] font-semibold transition active:scale-95 ${txFilter === c ? "bg-[var(--text)] text-[var(--bg)]" : "bg-[var(--surface2)] text-[var(--dim)]"}`}>{c}</button>
          ))}
        </div>
        {txGroups.map((date) => (
          <div key={date} className="mt-3">
            <h3 className="eyebrow">{date === t ? "Today" : fmtDate(date)} · {inr(txFiltered.filter((e) => e.date === date).reduce((a, e) => a + e.amount, 0))}</h3>
            <ul className="divide-y divide-[var(--border)]">
              {txFiltered.filter((e) => e.date === date).map((e) => (
                <li key={e.id} className="flex items-center gap-2.5 py-2">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white" style={{ background: CAT_COLORS[e.category] ?? "#7d8a90" }} aria-hidden>
                    <Wallet size={15} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium text-[var(--text)]">{e.label}</span>
                    <span className="block text-sm text-[var(--dim)]">{e.category}</span>
                  </span>
                  <strong className="shrink-0 whitespace-nowrap text-[var(--text)]">{inr(e.amount)}</strong>
                  <button type="button" aria-label={`Delete transaction ${e.label}`} className="flex h-9 w-9 shrink-0 items-center justify-center text-[var(--dim)]"
                    onClick={() => update((d) => { d.expenses = d.expenses.filter((x) => x.id !== e.id); })}><Trash2 size={15} /></button>
                </li>
              ))}
            </ul>
          </div>
        ))}
        {txFiltered.length === 0 && <p className="mt-3 text-[var(--dim)]">No transactions match.</p>}
      </Card>
    </div>
  );
}
