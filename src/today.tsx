import { useEffect, useRef, useState } from "react";
import {
AlertCircle, Annoyed, BookOpen, CalendarDays, ChevronDown, ChevronRight, ChevronUp,
Droplets, Flame, Footprints, Frown, Laugh, Meh, Moon, Pause, Plane, Play, Plus, RotateCcw,
Smile, Star, Sun, Sunset, Timer, Trash2, Wallet, CloudSun, CloudRain, Snowflake
} from "lucide-react";
import {
addDays, daysBetween, fmtDate, habitStreak, inr, MOOD_COLORS, MOOD_LABELS, nextBirthday,
todayKey, uid, type Block,
} from "./state";
import { AddRow, Bar, btnCls, Card, CheckRow, ghostBtn, inputCls, SectionTitle, type ScreenProps } from "./ui";
import { comingUp, CountUp } from "./extras";
import { KIND_COLORS } from "./state";

export const fmtTime = (min: number) => {
  const h = Math.floor(min / 60) % 24;
  const m = min % 60;
  const ap = h >= 12 ? "pm" : "am";
  return `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, "0")} ${ap}`;
};

// Near-solid tonal washes only: each stop stays in one muted hue family,
// just deep enough for white text, hinting at the time of day.
function skyFor(hour: number): { grad: string; label: string; night: boolean } {
  if (hour < 5) return { grad: "linear-gradient(180deg,#26313a,#2c3842)", label: "Deep night", night: true };
  if (hour < 7.5) return { grad: "linear-gradient(180deg,#4c5a52,#55665a)", label: "Sunrise", night: false };
  if (hour < 11) return { grad: "linear-gradient(180deg,#335e55,#3a685d)", label: "Morning", night: false };
  if (hour < 16) return { grad: "linear-gradient(180deg,#2c5a54,#33635c)", label: "Midday", night: false };
  if (hour < 18.5) return { grad: "linear-gradient(180deg,#5a5344,#655d4c)", label: "Golden hour", night: false };
  if (hour < 20.5) return { grad: "linear-gradient(180deg,#39424e,#414b58)", label: "Dusk", night: true };
  return { grad: "linear-gradient(180deg,#28323c,#2f3a45)", label: "Night", night: true };
}

const WEATHER = [
  { label: "clear", icon: Sun, temp: 24 }, { label: "partly cloudy", icon: CloudSun, temp: 22 },
  { label: "light rain", icon: CloudRain, temp: 19 }, { label: "crisp", icon: Snowflake, temp: 14 },
];

function SkyHero({ s, update, onCloseDay, dark, toggleDark }: ScreenProps) {
  const [now, setNow] = useState(() => new Date());
  const [skyShift, setSkyShift] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  const hour = now.getHours() + now.getMinutes() / 60;
  const sky = skyFor((hour + skyShift) % 24);
  const greet = hour < 5 ? "Still up" : hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : hour < 21 ? "Good evening" : "Good night";
  const mins = now.getHours() * 60 + now.getMinutes();
  const sorted = [...s.blocks].sort((a, b) => a.start - b.start);
  const current = sorted.find((b) => mins >= b.start && mins < b.start + b.dur);
  const next = sorted.find((b) => b.start > mins);
  const t = todayKey();
  const tasksToday = s.tasks.filter((x) => x.date === t);
  const tasksLeft = tasksToday.filter((x) => !x.done).length;
  const focusToday = s.focusSessions.filter((f) => f.date === t).length;
  const dayPct = Math.round(Math.min(100, Math.max(0, ((mins - 360) / (1380 - 360)) * 100)));
  const weather = WEATHER[s.weatherIdx % WEATHER.length] ?? WEATHER[0]!;
  const WeatherIcon = weather.icon;
  const R = 52; const circ = 2 * Math.PI * R;
  const arc = (startMin: number, dur: number) => {
    const from = (startMin / 1440) * circ;
    const len = Math.max(3, (dur / 1440) * circ - 2);
    return { dash: `${len} ${circ - len}`, offset: -from };
  };
  const nowAngle = (mins / 1440) * 360 - 90;
  return (
    <section className="anim-pop relative overflow-hidden rounded-[24px] p-4 text-white shadow-[0_2px_14px_rgba(34,48,45,0.12)] sm:rounded-[28px] sm:p-6" style={{ background: sky.grad }}>
      <button type="button" aria-label="Change sky scene" onClick={() => setSkyShift((v) => (v + 4) % 24)} className="absolute inset-0 h-full w-full" />
      {sky.night && Array.from({ length: 26 }).map((_, i) => (
        <span key={i} className="star pointer-events-none absolute rounded-full bg-white" style={{ left: `${(i * 37.7) % 100}%`, top: `${(i * 23.3) % 55}%`, width: i % 3 === 0 ? 3 : 2, height: i % 3 === 0 ? 3 : 2, animationDelay: `${(i % 7) * 0.35}s` }} />
      ))}
      <svg viewBox="0 0 640 120" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 h-24 w-full sm:h-32" aria-hidden>
        <path d="M0 70 Q 160 30 320 62 T 640 54 V120 H0 Z" fill="rgba(255,255,255,.10)" />
        <path d="M0 94 Q 200 62 400 88 T 640 82 V120 H0 Z" fill="rgba(0,0,0,.14)" />
      </svg>
      <div className="pointer-events-none relative z-10">
        <div className="flex items-start justify-between gap-3">
          <p className="eyebrow" style={{ color: "rgba(255,255,255,.8)" }}>
            ● Today · {now.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })} · {sky.label}
          </p>
          <div className="pointer-events-auto flex shrink-0 items-center gap-1.5">
            <button type="button" aria-label="Cycle demo weather scene" onClick={() => update((d) => { d.weatherIdx = (d.weatherIdx + 1) % WEATHER.length; })}
              className="inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-full bg-white/15 px-3 py-1.5 text-sm font-semibold text-white backdrop-blur transition active:scale-95 [&>svg]:shrink-0">
              <WeatherIcon size={15} /> {now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false })} · {weather.temp}° {weather.label} (demo)
            </button>
            <button type="button" aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} aria-pressed={!!dark} onClick={toggleDark}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition active:scale-95">
              {dark ? <Sun size={17} /> : <Moon size={17} />}
            </button>
          </div>
        </div>
        <div className="mt-2 flex items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <h1 className="font-display break-words text-[27px] font-semibold leading-[1.05] min-[420px]:text-[32px] sm:text-5xl">{greet},<br /><em>{s.name}.</em></h1>
            <p className="mt-2 max-w-md text-sm leading-snug text-white/90 sm:text-base">
              {sorted.length} blocks planned · {tasksLeft} task{tasksLeft === 1 ? "" : "s"} left. The dial shows where each block sits.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {[[`${dayPct}%`, "of the day"], [`${tasksToday.length - tasksLeft}/${tasksToday.length}`, "tasks done"], [`${focusToday}`, "focus sessions"]].map(([v, l]) => (
                <div key={l} className="rounded-2xl bg-white/12 px-3 py-2 backdrop-blur" style={{ background: "rgba(255,255,255,.13)" }}>
                  <p className="font-display text-lg font-bold leading-none">{v}</p>
                  <p className="mt-0.5 text-[11px] text-white/85">{l}</p>
                </div>
              ))}
            </div>
            <div className="pointer-events-auto mt-4 flex flex-wrap items-center gap-2">
              <button type="button" onClick={onCloseDay} className="inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full bg-white px-4 py-2.5 font-semibold text-[#22302d] transition active:scale-95 [&>svg]:shrink-0">
                <Sunset size={16} /> Close the day
              </button>
              <label className="flex items-center gap-2 text-sm text-white/85">
                Name
                <input aria-label="Your name" value={s.name} onChange={(e) => update((d) => { d.name = e.target.value; })}
                  className="w-24 min-w-0 rounded-lg bg-white/20 px-2 py-1.5 text-white outline-none placeholder:text-white/60" placeholder="Your name" />
              </label>
            </div>
          </div>
          <div className="relative shrink-0" aria-label={`24 hour dial. ${current ? `Now: ${current.title}` : next ? `Next: ${next.title}` : "Day complete"}`}>
            <svg width="168" height="168" viewBox="0 0 124 124" className="h-[104px] w-[104px] min-[420px]:h-[132px] min-[420px]:w-[132px] sm:h-[168px] sm:w-[168px]">
              <circle cx="62" cy="62" r={R} fill="rgba(255,255,255,.92)" stroke="rgba(255,255,255,.35)" strokeWidth="10" />
              {sorted.map((b) => { const a = arc(b.start, b.dur); return (
                <circle key={b.id} cx="62" cy="62" r={R} fill="none" stroke={b.color} strokeWidth="10" strokeLinecap="round"
                  strokeDasharray={a.dash} strokeDashoffset={a.offset} transform="rotate(-90 62 62)" />
              ); })}
              <line x1="62" y1="62" x2={62 + 58 * Math.cos((nowAngle * Math.PI) / 180)} y2={62 + 58 * Math.sin((nowAngle * Math.PI) / 180)} stroke="#a85a3a" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="62" cy="62" r="4" fill="#a85a3a" />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center px-5 text-center text-[#22302d]">
              <span className="text-[9px] font-bold uppercase tracking-[.14em] text-[#a85a3a]">{current ? "Now" : "Next up"}</span>
              <span className="font-display line-clamp-2 text-sm font-bold leading-tight sm:text-base">{current?.title ?? next?.title ?? "All done"}</span>
              <span className="text-[11px] leading-tight text-[#5f6d66]">
                {current ? `${fmtTime(current.start)}–${fmtTime(current.start + current.dur)}` : next ? fmtTime(next.start) : ""}
                {current && next ? ` · then ${next.title}` : ""}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Tiles({ s, update, go, toast }: ScreenProps) {
  const t = todayKey();
  const water = s.water[t] ?? 0;
  const steps = s.steps[t] ?? 0;
  const pages = s.readingLog[t] ?? 0;
  const spent = s.expenses.filter((e) => e.date === t).reduce((a, e) => a + e.amount, 0);
  const trip = [...s.trips].filter((x) => x.date >= t).sort((a, b) => a.date.localeCompare(b.date))[0];

  const tile = "flex min-w-0 flex-col items-start gap-1 rounded-[var(--radius)] bg-[var(--surface)] p-3 text-left shadow-[0_2px_14px_rgba(34,48,45,0.06)] transition active:scale-[.97] sm:p-3.5";
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      <button type="button" className={tile} aria-label="Log a glass of water"
        onClick={() => { update((d) => { d.water[t] = (d.water[t] ?? 0) + 1; }); toast("Glass of water logged"); }}>
        <span className="flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-[var(--tone-blue)] sm:text-base [&>svg]:shrink-0"><Droplets size={18} /> Water</span>
        <span className="font-display whitespace-nowrap text-xl font-extrabold leading-tight text-[var(--text)] sm:text-2xl">{water}<span className="text-sm text-[var(--dim)] sm:text-base">/{s.waterGoal} glasses</span></span>
        <Bar value={water} max={s.waterGoal} color="#4f738a" height={7} />
        <span className="mt-auto pt-1 text-xs leading-tight text-[var(--dim)]">Tap to log a glass</span>
      </button>
      <button type="button" className={tile} aria-label="Log 500 steps"
        onClick={() => { update((d) => { d.steps[t] = (d.steps[t] ?? 0) + 500; }); toast("+500 steps"); }}>
        <span className="flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-[var(--teal)] sm:text-base [&>svg]:shrink-0"><Footprints size={18} /> Steps</span>
        <span className="font-display whitespace-nowrap text-xl font-extrabold leading-tight text-[var(--text)] sm:text-2xl">{steps.toLocaleString("en-IN")}<span className="text-sm text-[var(--dim)] sm:text-base">/{s.stepGoal.toLocaleString("en-IN")}</span></span>
        <Bar value={steps} max={s.stepGoal} color="#2f7a6c" height={7} />
        <span className="mt-auto pt-1 text-xs leading-tight text-[var(--dim)]">Tap to add 500</span>
      </button>
      <button type="button" className={tile} aria-label="Log 5 reading pages"
        onClick={() => {
          update((d) => {
            d.readingLog[t] = (d.readingLog[t] ?? 0) + 5;
            const book = d.books.find((b) => b.status === "reading");
            if (book) book.current = Math.min(book.pages, book.current + 5);
            const habit = d.habits.find((h) => h.name.toLowerCase() === "read");
            if (habit) habit.log[t] = true;
          });
          toast("+5 pages — Read habit ticked");
        }}>
        <span className="flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-[var(--tone-rose)] sm:text-base [&>svg]:shrink-0"><BookOpen size={18} /> Reading</span>
        <span className="font-display whitespace-nowrap text-xl font-extrabold leading-tight text-[var(--text)] sm:text-2xl">{pages}<span className="text-sm text-[var(--dim)] sm:text-base">/{s.readingGoalPages} pages</span></span>
        <Bar value={pages} max={s.readingGoalPages} color="#a85d72" height={7} />
        <span className="mt-auto pt-1 text-xs leading-tight text-[var(--dim)]">Tap to log 5 pages</span>
      </button>
      <button type="button" className={tile} aria-label="Today's spending, open Money" onClick={() => go("money")}>
        <span className="flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-[var(--tone-gold)] sm:text-base [&>svg]:shrink-0"><Wallet size={18} /> Spent today</span>
        <span className="font-display whitespace-nowrap text-xl font-extrabold leading-tight text-[var(--text)] sm:text-2xl">{inr(spent)}</span>
        <Bar value={spent} max={s.dailyBudget} color="#8f6b1f" height={7} />
        <span className="mt-auto pt-1 text-xs leading-tight text-[var(--dim)]">of {inr(s.dailyBudget)} budget</span>
      </button>
      <button type="button" className={`${tile} col-span-2 sm:col-span-1`} aria-label="Next trip, open Plans" onClick={() => go("plans")}>
        <span className="flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-[var(--accent)] sm:text-base [&>svg]:shrink-0"><Plane size={18} /> Next trip</span>
        {trip ? (
          <>
            <span className="font-display break-words text-xl font-extrabold leading-tight text-[var(--text)] sm:text-2xl">{trip.place}</span>
            <span className="mt-auto pt-1 text-xs leading-tight text-[var(--dim)]">in {daysBetween(t, trip.date)} days · {fmtDate(trip.date)}</span>
          </>
        ) : (
          <span className="text-sm leading-snug text-[var(--dim)] sm:text-base">No trip planned — add one</span>
        )}
      </button>
      <button type="button" className={tile} aria-label="Tasks today" onClick={() => go("today")}>
        <span className="flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-[var(--accent)] sm:text-base [&>svg]:shrink-0"><Star size={18} /> Tasks</span>
        <span className="font-display whitespace-nowrap text-xl font-bold leading-tight text-[var(--text)] sm:text-2xl"><CountUp value={s.tasks.filter((x) => x.date === t && x.done).length} /><span className="text-sm text-[var(--dim)] sm:text-base">/{s.tasks.filter((x) => x.date === t).length} done</span></span>
        <Bar value={s.tasks.filter((x) => x.date === t && x.done).length} max={Math.max(1, s.tasks.filter((x) => x.date === t).length)} height={7} />
        <span className="mt-auto pt-1 text-xs leading-tight text-[var(--dim)]">{s.tasks.filter((x) => x.date === t && !x.done).length} still open</span>
      </button>
      <button type="button" className={tile} aria-label="Focus today, open Journal garden" onClick={() => go("journal")}>
        <span className="flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-[var(--tone-slate)] sm:text-base [&>svg]:shrink-0"><Timer size={18} /> Focus</span>
        <span className="font-display whitespace-nowrap text-xl font-bold leading-tight text-[var(--text)] sm:text-2xl"><CountUp value={s.focusSessions.filter((f) => f.date === t).length} /><span className="text-sm text-[var(--dim)] sm:text-base"> sessions</span></span>
        <Bar value={s.focusSessions.filter((f) => f.date === t).reduce((a, f) => a + f.minutes, 0)} max={100} color="#68788f" height={7} />
        <span className="mt-auto pt-1 text-xs leading-tight text-[var(--dim)]">{s.focusSessions.filter((f) => f.date === t).reduce((a, f) => a + f.minutes, 0)} minutes today</span>
      </button>
      <button type="button" className={tile} aria-label="Habits today" onClick={() => go("today")}>
        <span className="flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-[var(--coral)] sm:text-base [&>svg]:shrink-0"><Flame size={18} /> Habits</span>
        <span className="font-display whitespace-nowrap text-xl font-bold leading-tight text-[var(--text)] sm:text-2xl"><CountUp value={s.habits.filter((h) => h.log[t]).length} /><span className="text-sm text-[var(--dim)] sm:text-base">/{s.habits.length} done</span></span>
        <Bar value={s.habits.filter((h) => h.log[t]).length} max={Math.max(1, s.habits.length)} color="#a85a3a" height={7} />
        <span className="mt-auto pt-1 text-xs leading-tight text-[var(--dim)]">Best streak {Math.max(0, ...s.habits.map((h) => habitStreak(h)))} days</span>
      </button>
      <div className={`${tile} col-span-2 sm:col-span-3 lg:col-span-2`} aria-label="Coming up">
        <span className="flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-[var(--tone-rose)] sm:text-base [&>svg]:shrink-0"><CalendarDays size={18} /> Coming up</span>
        <ul className="w-full space-y-1">
          {comingUp(s, 3).map((c) => (
            <li key={c.id + c.date}>
              <button type="button" onClick={() => go(c.tab)} className="flex w-full items-center gap-2 rounded-lg px-1 py-1 text-left transition hover:bg-[var(--surface2)]">
                <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: KIND_COLORS[c.kind] }} aria-hidden />
                <span className="min-w-0 flex-1 truncate text-sm font-medium text-[var(--text)]">{c.label}</span>
                <span className="shrink-0 whitespace-nowrap text-xs text-[var(--dim)]">{c.rel}{c.time ? ` · ${c.time}` : ""}</span>
              </button>
            </li>
          ))}
          {comingUp(s, 3).length === 0 && <li className="text-sm text-[var(--dim)]">Nothing coming up — enjoy the quiet.</li>}
        </ul>
      </div>
    </div>
  );
}

function Timeline({ s, update }: ScreenProps) {
  const [dragId, setDragId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("12:00");
  const [dur, setDur] = useState(60);
  const sorted = [...s.blocks].sort((a, b) => a.start - b.start);
  const mins = new Date().getHours() * 60 + new Date().getMinutes();
  const busy = s.blocks.reduce((a, b) => a + b.dur, 0);

  const move = (id: string, dir: -1 | 1) =>
    update((d) => {
      const arr = [...d.blocks].sort((a, b) => a.start - b.start);
      const i = arr.findIndex((b) => b.id === id);
      const j = i + dir;
      const a = arr[i]; const b = arr[j];
      if (!a || !b) return;
      const tmp = a.start; a.start = b.start; b.start = tmp;
      d.blocks = arr;
    });

  const dropOn = (targetId: string) => {
    if (!dragId || dragId === targetId) return;
    update((d) => {
      const arr = [...d.blocks].sort((a, b) => a.start - b.start);
      const from = arr.findIndex((b) => b.id === dragId);
      const to = arr.findIndex((b) => b.id === targetId);
      const [item] = arr.splice(from, 1);
      if (!item) return;
      arr.splice(to, 0, item);
      // re-flow times from the earliest start, keeping durations
      let cursor = Math.min(...arr.map((b) => b.start));
      for (const b of arr) { b.start = cursor; cursor += b.dur + 15; }
      d.blocks = arr;
    });
    setDragId(null);
  };

  return (
    <Card>
      <SectionTitle title="Your day" action={<span className="whitespace-nowrap text-sm text-[var(--dim)]">{Math.floor(busy / 60)}h {busy % 60}m planned</span>} />
      <div className="mb-3 flex h-3 overflow-hidden rounded-full bg-[var(--surface2)]" aria-hidden>
        {sorted.map((b) => (
          <div key={b.id} style={{ width: `${(b.dur / Math.max(busy, 1)) * 100}%`, background: b.color }} title={b.title} />
        ))}
      </div>
      <ul className="space-y-2">
        {sorted.map((b: Block) => {
          const live = mins >= b.start && mins < b.start + b.dur;
          return (
            <li
              key={b.id}
              draggable
              onDragStart={() => setDragId(b.id)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => dropOn(b.id)}
              className={`flex items-center gap-2 rounded-2xl border p-2.5 sm:gap-3 sm:p-3 ${live ? "border-[var(--accent)] bg-[var(--surface2)]" : "border-[var(--border)]"} ${dragId === b.id ? "opacity-50" : ""}`}
            >
              <span className="h-10 w-2 shrink-0 rounded-full" style={{ background: b.color }} aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-[var(--text)]">
                  {b.title} {live && <span className="ml-1 rounded-full bg-[var(--accent)] px-2 py-0.5 text-xs font-bold text-[var(--on-accent)]">NOW</span>}
                </p>
                <p className="break-words text-[13px] leading-snug text-[var(--dim)] sm:text-sm">{fmtTime(b.start)} – {fmtTime(b.start + b.dur)} · {b.dur}m{b.place ? ` · ${b.place}` : ""}</p>
              </div>
              <div className="flex shrink-0 items-center">
                <button type="button" aria-label={`Move ${b.title} earlier`} onClick={() => move(b.id, -1)} className="flex h-9 w-8 shrink-0 items-center justify-center text-[var(--dim)]"><ChevronUp size={18} /></button>
                <button type="button" aria-label={`Move ${b.title} later`} onClick={() => move(b.id, 1)} className="flex h-9 w-8 shrink-0 items-center justify-center text-[var(--dim)]"><ChevronDown size={18} /></button>
                <button type="button" aria-label={`Delete block ${b.title}`} onClick={() => update((d) => { d.blocks = d.blocks.filter((x) => x.id !== b.id); })} className="flex h-9 w-8 shrink-0 items-center justify-center text-[var(--dim)] hover:text-[var(--coral)]"><Trash2 size={16} /></button>
              </div>
            </li>
          );
        })}
      </ul>
      <div className="mt-4" aria-label="Busy hours">
        <p className="eyebrow mb-1.5">Busy hours</p>
        <div className="flex items-end gap-1">
          {Array.from({ length: 16 }, (_, i) => i + 6).map((h) => {
            const block = sorted.find((b) => h * 60 >= b.start && h * 60 < b.start + b.dur);
            return (
              <div key={h} className="flex min-w-0 flex-1 flex-col items-center gap-1" title={block ? `${h}:00 · ${block.title}` : `${h}:00 free`}>
                <div className="w-full rounded-md transition-all" style={{ height: block ? 34 : 12, background: block ? block.color : "var(--surface2)", outline: Math.floor(mins / 60) === h ? "2px solid var(--coral)" : "none" }} />
                <span className="text-[9px] font-medium text-[var(--dim)]">{h % 3 === 0 ? h : ""}</span>
              </div>
            );
          })}
        </div>
      </div>
      <form
        className="mt-3 flex flex-wrap gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!title.trim()) return;
          const [h = 12, m = 0] = time.split(":").map(Number);
          update((d) => {
            d.blocks.push({ id: uid(), title: title.trim(), start: h * 60 + m, dur, color: ["#546a84", "#2f7a6c", "#a85a3a", "#8f6b1f", "#4f738a", "#a85d72"][d.blocks.length % 6] ?? "#546a84" });
          });
          setTitle("");
        }}
      >
        <input aria-label="New block title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Add a block…" className={`${inputCls} min-w-0 basis-full sm:basis-auto sm:flex-1`} />
        <input aria-label="Block start time" type="time" value={time} onChange={(e) => setTime(e.target.value)} className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2 py-2 text-[var(--text)] sm:flex-none" />
        <select aria-label="Block duration" value={dur} onChange={(e) => setDur(Number(e.target.value))} className="shrink-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2 py-2 text-[var(--text)]">
          {[15, 30, 45, 60, 90, 120].map((d) => <option key={d} value={d}>{d}m</option>)}
        </select>
        <button type="submit" className={btnCls}><Plus size={16} /> Block</button>
      </form>
    </Card>
  );
}

function Tasks({ s, update }: ScreenProps) {
  const t = todayKey();
  const [title, setTitle] = useState("");
  const [prio, setPrio] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const todays = s.tasks.filter((x) => x.date === t);
  const top = todays.filter((x) => x.priority);
  const rest = todays.filter((x) => !x.priority);
  const toggle = (id: string) => update((d) => { const x = d.tasks.find((y) => y.id === id); if (x) x.done = !x.done; });
  const del = (id: string) => update((d) => { d.tasks = d.tasks.filter((y) => y.id !== id); });
  const row = (x: (typeof todays)[number], accent?: string) => (
    <div key={x.id} className="border-b border-[var(--border)] last:border-0">
      <div className="flex items-center">
        <div className="min-w-0 flex-1">
          <CheckRow done={x.done} label={x.title} accent={accent}
            sub={`${x.kind ?? "Me"}${(x.subtasks?.length ?? 0) ? ` · ${x.subtasks!.filter((y) => y.done).length}/${x.subtasks!.length} subtasks` : ""}`}
            onToggle={() => toggle(x.id)} onDelete={() => del(x.id)} />
        </div>
        {!x.priority && (
          <button type="button" aria-label={`Make ${x.title} a priority`} className="flex h-10 w-9 shrink-0 items-center justify-center text-[var(--dim)]"
            onClick={() => update((d) => { const y = d.tasks.find((z) => z.id === x.id); if (y) y.priority = true; })}><Star size={16} /></button>
        )}
        <button type="button" aria-label={`${openId === x.id ? "Collapse" : "Expand"} ${x.title}`} aria-expanded={openId === x.id}
          className="flex h-10 w-9 shrink-0 items-center justify-center text-[var(--dim)]" onClick={() => setOpenId(openId === x.id ? null : x.id)}>
          {openId === x.id ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
        </button>
      </div>
      {openId === x.id && (
        <div className="anim-pop pb-3 pl-11 pr-1">
          <input aria-label={`Note for ${x.title}`} value={x.note ?? ""} placeholder="Add a note…"
            onChange={(e) => update((d) => { const y = d.tasks.find((z) => z.id === x.id); if (y) y.note = e.target.value; })}
            className={`${inputCls} text-sm`} />
          {(x.subtasks ?? []).map((sub) => (
            <CheckRow key={sub.id} done={sub.done} label={sub.label}
              onToggle={() => update((d) => { const y = d.tasks.find((z) => z.id === x.id)?.subtasks?.find((z) => z.id === sub.id); if (y) y.done = !y.done; })}
              onDelete={() => update((d) => { const y = d.tasks.find((z) => z.id === x.id); if (y) y.subtasks = (y.subtasks ?? []).filter((z) => z.id !== sub.id); })} />
          ))}
          <form className="mt-1 flex gap-2" onSubmit={(e) => {
            e.preventDefault();
            const input = e.currentTarget.elements.namedItem("sub") as HTMLInputElement;
            if (!input.value.trim()) return;
            update((d) => { const y = d.tasks.find((z) => z.id === x.id); if (y) { y.subtasks ??= []; y.subtasks.push({ id: uid(), label: input.value.trim(), done: false }); } });
            input.value = "";
          }}>
            <input name="sub" aria-label={`Add subtask to ${x.title}`} placeholder="Add a subtask…" className={`${inputCls} min-w-0 flex-1 text-sm`} />
            <button type="submit" className={`${ghostBtn} text-sm`}>Add</button>
          </form>
        </div>
      )}
    </div>
  );

  return (
    <Card>
      <SectionTitle icon={<Star size={20} className="text-[var(--amber)]" />} title="Top 3 priorities" />
      {top.length === 0 && <p className="text-[var(--dim)]">Star a task below to pin it here.</p>}
      {top.map((x) => row(x, "var(--amber)"))}
      <h3 className="font-display mb-1 mt-4 text-base font-bold text-[var(--text)]">Rest of today</h3>
      {rest.length === 0 && <p className="text-[var(--dim)]">Nothing else — enjoy the clear list.</p>}
      {rest.map((x) => row(x))}
      <form
        className="mt-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!title.trim()) return;
          update((d) => { d.tasks.push({ id: uid(), title: title.trim(), done: false, priority: prio, date: t }); });
          setTitle(""); setPrio(false);
        }}
      >
        <input aria-label="New task" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Add a task for today…" className={`${inputCls} min-w-0 flex-1`} />
        <button type="button" aria-pressed={prio} aria-label="Mark new task as priority" onClick={() => setPrio(!prio)}
          className={`flex w-11 shrink-0 items-center justify-center rounded-xl ${prio ? "bg-[var(--amber)] text-[var(--on-accent)]" : "bg-[var(--surface2)] text-[var(--dim)]"}`}>
          <Star size={18} />
        </button>
        <button type="submit" className={btnCls}>Add</button>
      </form>
    </Card>
  );
}

function FocusTimer({ s, update, toast, go }: ScreenProps) {
  const [minutes, setMinutes] = useState(25);
  const [left, setLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const endRef = useRef<number>(0);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const remain = Math.max(0, Math.round((endRef.current - Date.now()) / 1000));
      setLeft(remain);
      if (remain <= 0) {
        setRunning(false);
        update((d) => { d.focusSessions.push({ id: uid(), date: todayKey(), minutes }); });
        toast(`Focus session done — a flower grew in your garden`);
      }
    }, 500);
    return () => clearInterval(id);
  }, [running, minutes, update, toast]);

  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");
  const pct = minutes > 0 ? ((minutes * 60 - left) / (minutes * 60)) * 100 : 0;

  return (
    <Card>
      <SectionTitle icon={<Timer size={20} className="text-[var(--accent)]" />} title="Focus timer"
        action={<button type="button" className="min-h-9 shrink-0 whitespace-nowrap px-1 py-1.5 text-sm font-semibold text-[var(--accent)]" onClick={() => go("journal")}>See garden</button>} />
      <div className="flex flex-col items-center gap-4 min-[480px]:flex-row">
        <div className="relative shrink-0">
          <svg width="104" height="104" viewBox="0 0 104 104" className="h-24 w-24 sm:h-[104px] sm:w-[104px]">
            <circle cx="52" cy="52" r="44" fill="none" stroke="var(--surface2)" strokeWidth="10" />
            <circle cx="52" cy="52" r="44" fill="none" stroke="var(--accent)" strokeWidth="10" strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 44} strokeDashoffset={2 * Math.PI * 44 * (1 - pct / 100)}
              transform="rotate(-90 52 52)" style={{ transition: "stroke-dashoffset .5s linear" }} />
          </svg>
          <div className="font-display absolute inset-0 flex items-center justify-center text-lg font-extrabold text-[var(--text)] sm:text-xl">{mm}:{ss}</div>
        </div>
        <div className="w-full min-w-0 min-[480px]:flex-1">
          <div className="flex flex-wrap items-center justify-center gap-1.5 min-[480px]:justify-start">
            {[15, 25, 50].map((m) => (
              <button key={m} type="button" aria-label={`${m} minute focus`} disabled={running}
                onClick={() => { setMinutes(m); setLeft(m * 60); }}
                className={`min-h-9 whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-semibold ${minutes === m ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-[var(--surface2)] text-[var(--text)]"}`}>
                {m}m
              </button>
            ))}
            <label className="flex items-center gap-1 text-sm text-[var(--dim)]">
              <input aria-label="Custom focus minutes" type="number" min={1} max={180} value={minutes} disabled={running}
                onChange={(e) => { const v = Math.max(1, Math.min(180, Number(e.target.value) || 1)); setMinutes(v); setLeft(v * 60); }}
                className="w-14 shrink-0 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1.5 text-[var(--text)] sm:w-16" />
              min
            </label>
          </div>
          <div className="mt-3 flex flex-wrap justify-center gap-2 min-[480px]:justify-start">
            {running ? (
              <button type="button" className={btnCls} onClick={() => setRunning(false)}><Pause size={16} /> Pause</button>
            ) : (
              <button type="button" className={btnCls} onClick={() => { if (left <= 0) setLeft(minutes * 60); endRef.current = Date.now() + (left <= 0 ? minutes * 60 : left) * 1000; setRunning(true); }}>
                <Play size={16} /> {left < minutes * 60 && left > 0 ? "Resume" : "Start focus"}
              </button>
            )}
            <button type="button" className={ghostBtn} aria-label="Reset timer" onClick={() => { setRunning(false); setLeft(minutes * 60); }}>
              <RotateCcw size={16} /> Reset
            </button>
          </div>
          <div className="mt-3 flex items-center justify-center gap-1.5 min-[480px]:justify-start" aria-label={`${s.focusSessions.filter((f) => f.date === todayKey()).length} of 6 focus sessions today`}>
            {Array.from({ length: 6 }).map((_, i) => (
              <span key={i} className="h-2.5 w-2.5 rounded-full" style={{ background: i < s.focusSessions.filter((f) => f.date === todayKey()).length ? "var(--accent)" : "var(--surface2)", border: "1px solid var(--border)" }} />
            ))}
            <span className="ml-1 text-sm text-[var(--dim)]">{s.focusSessions.filter((f) => f.date === todayKey()).length} of 6 sessions</span>
          </div>
          <p className="mt-2 text-center text-sm leading-snug text-[var(--dim)] min-[480px]:text-left">
            {s.tasks.find((x) => x.date === todayKey() && x.priority && !x.done)
              ? <>Linked to: <strong className="text-[var(--text)]">{s.tasks.find((x) => x.date === todayKey() && x.priority && !x.done)?.title}</strong>. </>
              : ""}
            Finish a session and a flower grows in the Journal garden.
          </p>
        </div>
      </div>
    </Card>
  );
}

export function attentionItems(s: ScreenProps["s"]): { id: string; text: string; tab: string }[] {
  const t = todayKey();
  const items: { id: string; text: string; tab: string }[] = [];
  for (const b of s.bills.filter((x) => !x.paid)) {
    const d = daysBetween(t, b.due);
    if (d < 0) items.push({ id: b.id, text: `${b.name} bill (${inr(b.amount)}) is ${-d}d overdue`, tab: "money" });
    else if (d <= 3) items.push({ id: b.id, text: `${b.name} bill (${inr(b.amount)}) due ${d === 0 ? "today" : `in ${d}d`}`, tab: "money" });
  }
  for (const b of s.birthdays) {
    const nb = nextBirthday(b);
    if (nb.inDays <= 7) items.push({ id: b.id, text: `${b.name}'s birthday ${nb.inDays === 0 ? "is today" : `in ${nb.inDays}d`} — plan a gift`, tab: "family" });
  }
  for (const p of s.plants) {
    if (daysBetween(p.lastWatered, t) >= p.everyDays) items.push({ id: p.id, text: `${p.name} the ${p.species} is thirsty`, tab: "family" });
  }
  for (const c of s.contacts) {
    if (daysBetween(c.lastContact, t) >= c.everyDays) items.push({ id: c.id, text: `Time to check in with ${c.name}`, tab: "family" });
  }
  for (const x of s.tasks.filter((y) => !y.done && y.date < t)) {
    items.push({ id: x.id, text: `Overdue task: ${x.title}`, tab: "today" });
  }
  for (const trip of s.trips) {
    const d = daysBetween(t, trip.date);
    const left = trip.packing.filter((p) => !p.done).length;
    if (d >= 0 && d <= 14 && left > 0) items.push({ id: trip.id, text: `${trip.place} in ${d}d — ${left} packing item${left > 1 ? "s" : ""} left`, tab: "plans" });
  }
  return items;
}

function Attention(props: ScreenProps) {
  const items = attentionItems(props.s);
  return (
    <Card>
      <SectionTitle icon={<AlertCircle size={20} className="text-[var(--coral)]" />} title="Needs attention" />
      {items.length === 0 && <p className="text-[var(--dim)]">All clear. Nothing is nagging you right now.</p>}
      <ul className="divide-y divide-[var(--border)]">
        {items.slice(0, 7).map((i) => (
          <li key={i.id}>
            <button type="button" onClick={() => props.go(i.tab)} className="flex w-full items-center justify-between gap-2 py-2.5 text-left text-base text-[var(--text)]">
              <span className="min-w-0 break-words leading-snug">{i.text}</span>
              <ChevronRight size={17} className="shrink-0 text-[var(--dim)]" />
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );
}

const MOOD_ICONS = [null, Annoyed, Frown, Meh, Smile, Laugh];

function HabitsMood({ s, update }: ScreenProps) {
  const t = todayKey();
  const mood = s.moods[t] ?? 0;
  return (
    <Card>
      <SectionTitle icon={<Flame size={20} className="text-[var(--coral)]" />} title="Habits" />
      <ul className="space-y-1">
        {s.habits.map((h) => {
          const done = !!h.log[t];
          const streak = habitStreak(h);
          return (
            <li key={h.id} className="flex items-center gap-2.5 py-1.5 sm:gap-3">
              <button type="button" role="checkbox" aria-checked={done} aria-label={`${h.name} today`}
                onClick={() => update((d) => { const x = d.habits.find((y) => y.id === h.id); if (x) x.log[t] = !x.log[t]; })}
                className="flex aspect-square h-9 w-9 shrink-0 self-center items-center justify-center rounded-xl border-2 transition active:scale-90"
                style={{ borderColor: h.color, background: done ? h.color : "transparent", color: "#fff" }}>
                {done && <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round"><path d="M20 6 9 17l-5-5" /></svg>}
              </button>
              <span className={`min-w-0 flex-1 break-words text-base leading-snug ${done ? "font-semibold text-[var(--text)]" : "text-[var(--text)]"}`}>{h.name}</span>
              <span className="hidden shrink-0 items-center gap-1 sm:flex" aria-label={`${h.name} last 7 days`}>
                {Array.from({ length: 7 }, (_, i) => addDays(t, i - 6)).map((d) => (
                  <span key={d} className="h-2 w-2 rounded-full" style={{ background: h.log[d] ? h.color : "var(--surface2)", border: "1px solid var(--border)" }} />
                ))}
              </span>
              <span className="flex shrink-0 items-center gap-1 whitespace-nowrap text-sm font-semibold" style={{ color: streak > 0 ? "var(--coral)" : "var(--dim)" }}>
                <Flame size={15} /> {streak}d
              </span>
              <button type="button" aria-label={`Delete habit ${h.name}`} className="flex h-9 w-9 shrink-0 items-center justify-center text-[var(--dim)]"
                onClick={() => update((d) => { d.habits = d.habits.filter((x) => x.id !== h.id); })}>
                <Trash2 size={15} />
              </button>
            </li>
          );
        })}
      </ul>
      <AddRow label="Add habit" placeholder="New habit…" onAdd={(v) =>
        update((d) => { d.habits.push({ id: uid(), name: v, color: ["#2f7a6c", "#a85d72", "#8f6b1f", "#4f738a", "#68788f"][d.habits.length % 5] ?? "#2f7a6c", log: {} }); })} />
      <h3 className="font-display mb-2 mt-5 text-base font-bold text-[var(--text)]">How's today feeling?</h3>
      <div className="flex gap-1.5 sm:gap-2" role="radiogroup" aria-label="Mood today">
        {[1, 2, 3, 4, 5].map((m) => {
          const Icon = MOOD_ICONS[m] ?? Meh;
          const active = mood === m;
          return (
            <button key={m} type="button" role="radio" aria-checked={active} aria-label={`Mood ${MOOD_LABELS[m]}`}
              onClick={() => update((d) => { d.moods[t] = m; })}
              className="flex min-w-0 flex-1 flex-col items-center gap-1 rounded-2xl px-1 py-2.5 transition active:scale-95"
              style={{ background: active ? MOOD_COLORS[m] : "var(--surface2)", color: active ? "#fff" : "var(--dim)" }}>
              <Icon size={24} />
              <span className="whitespace-nowrap text-[11px] font-semibold sm:text-xs">{MOOD_LABELS[m]}</span>
            </button>
          );
        })}
      </div>
      {mood > 0 && <p className="mt-2 text-sm text-[var(--dim)]">Logged as “{MOOD_LABELS[mood]}” — it colours today's pixel in the Journal.</p>}
      <input aria-label="Mood note" value={s.moodNotes[t] ?? ""} placeholder="One line about why? (optional)"
        onChange={(e) => update((d) => { d.moodNotes[t] = e.target.value; })} className={`${inputCls} mt-2.5 text-sm`} />
    </Card>
  );
}

export function TodayScreen(props: ScreenProps) {
  return (
    <div className="space-y-4">
      <SkyHero {...props} />
      <Tiles {...props} />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          <Timeline {...props} />
          <FocusTimer {...props} />
        </div>
        <div className="space-y-4">
          <Tasks {...props} />
          <Attention {...props} />
          <HabitsMood {...props} />
        </div>
      </div>
    </div>
  );
}

export { CalendarScreen } from "./calendar";
