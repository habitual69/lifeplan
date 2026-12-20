import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
BookOpen, CalendarDays, Check, Command, Flag, HeartPulse, Moon, NotebookPen,
Plus, RotateCcw, Search, Sun, Sunset, Users, Wallet, X,
} from "lucide-react";
import { clearStoredState, loadStoredState, saveStoredState } from "./storage";
import { addDays, fmtDate, inr, MOOD_LABELS, normalizeColors, seedState, todayKey, uid, type PlannerState } from "./state";
import { btnCls, ghostBtn, inputCls, Modal } from "./ui";
import { CalendarScreen, TodayScreen, attentionItems } from "./today";
import { HealthScreen, MoneyScreen, PlansScreen } from "./screens2";
import { FamilyScreen, JournalScreen, LibraryScreen } from "./screens3";

const TABS = [
  { id: "today", label: "Today", icon: Sun },
  { id: "calendar", label: "Calendar", icon: CalendarDays },
  { id: "plans", label: "Plans", icon: Flag },
  { id: "health", label: "Health", icon: HeartPulse },
  { id: "money", label: "Money", icon: Wallet },
  { id: "family", label: "Family", icon: Users },
  { id: "library", label: "Library", icon: BookOpen },
  { id: "journal", label: "Journal", icon: NotebookPen },
] as const;

type TabId = (typeof TABS)[number]["id"];

// Natural-language-ish quick add routing.
function routeQuickAdd(raw: string, s: PlannerState): { describe: string; apply: (d: PlannerState) => void; tab: TabId } {
  const text = raw.trim();
  const low = text.toLowerCase();
  const t = todayKey();
  const num = Number(low.match(/(\d[\d,]*)/)?.[1]?.replace(/,/g, "") ?? NaN);

  if (/\b(water|drink|glass|hydrate)\b/.test(low)) {
    const n = Number.isFinite(num) && num <= 10 ? num : 1;
    return { describe: `Log ${n} glass${n > 1 ? "es" : ""} of water`, tab: "health", apply: (d) => { d.water[t] = (d.water[t] ?? 0) + n; } };
  }
  if (/\bread\b/.test(low) && /\bpage/.test(low)) {
    const n = Number.isFinite(num) ? num : 10;
    return {
      describe: `Log ${n} reading pages (ticks Read habit)`, tab: "library",
      apply: (d) => {
        d.readingLog[t] = (d.readingLog[t] ?? 0) + n;
        const book = d.books.find((b) => b.status === "reading");
        if (book) book.current = Math.min(book.pages, book.current + n);
        const habit = d.habits.find((h) => h.name.toLowerCase() === "read");
        if (habit) habit.log[t] = true;
      },
    };
  }
  if (/\b(step|walk|walked)\b/.test(low)) {
    const n = Number.isFinite(num) ? num : 1000;
    return { describe: `Add ${n.toLocaleString("en-IN")} steps`, tab: "health", apply: (d) => { d.steps[t] = (d.steps[t] ?? 0) + n; } };
  }
  const moodMatch = low.match(/\bmood\b.*\b(great|good|okay|ok|low|rough)\b/) ?? low.match(/\bfeeling (great|good|okay|ok|low|rough)\b/);
  if (moodMatch) {
    const map: Record<string, number> = { rough: 1, low: 2, okay: 3, ok: 3, good: 4, great: 5 };
    const m = map[moodMatch[1] ?? "okay"] ?? 3;
    return { describe: `Set today's mood to ${MOOD_LABELS[m]}`, tab: "journal", apply: (d) => { d.moods[t] = m; } };
  }
  if (/\bpay\b/.test(low)) {
    const bill = s.bills.find((b) => !b.paid && low.includes(b.name.toLowerCase().split(" ")[0] ?? ""));
    if (bill && !low.includes("tomorrow")) {
      return {
        describe: `Mark ${bill.name} bill (${inr(bill.amount)}) paid`, tab: "money",
        apply: (d) => { const x = d.bills.find((y) => y.id === bill.id); if (x) x.paid = true; },
      };
    }
    const when = low.includes("tomorrow") ? addDays(t, 1) : t;
    return { describe: `Add task for ${when === t ? "today" : "tomorrow"}: ${text}`, tab: "today", apply: (d) => { d.tasks.push({ id: uid(), title: text, done: false, priority: false, date: when }); } };
  }
  if (/^note[:\s]/.test(low)) {
    const noteText = text.replace(/^note:?\s*/i, "");
    return { describe: `Add note: “${noteText}”`, tab: "today", apply: (d) => { d.dayNotes.unshift({ id: uid(), text: noteText, date: low.includes("tomorrow") ? addDays(t, 1) : t, time: new Date().toTimeString().slice(0, 5) }); } };
  }
  if (/\b(meeting|dinner|appointment|standup|call with|event)\b/.test(low)) {
    const when = low.includes("tomorrow") ? addDays(t, 1) : t;
    const timeMatch = low.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/);
    let hh = timeMatch ? Number(timeMatch[1]) : 10;
    if (timeMatch?.[3] === "pm" && hh < 12) hh += 12;
    const time = `${String(hh).padStart(2, "0")}:${timeMatch?.[2] ?? "00"}`;
    const title = text.replace(/\btomorrow\b/i, "").replace(/\bat\s+\d{1,2}(:\d{2})?\s*(am|pm)?/i, "").trim() || text;
    return { describe: `Add event ${when === t ? "today" : "tomorrow"} ${time}: ${title}`, tab: "calendar", apply: (d) => { d.events.push({ id: uid(), title, date: when, time, kind: "Work", place: "", dur: 60 }); } };
  }
  if (/\bbill\b/.test(low) && Number.isFinite(num)) {
    const name = text.replace(/\bbill\b/i, "").replace(/[₹\d,]+/g, "").trim() || "Bill";
    return { describe: `Add bill ${name} · ${inr(num)} due in 7 days`, tab: "money", apply: (d) => { d.bills.push({ id: uid(), name, amount: num, due: addDays(t, 7), paid: false, kind: "bill" }); } };
  }
  const habitHit = s.habits.find((h) => low.includes(h.name.toLowerCase().split(" ")[0] ?? "") && /\b(done|tick|did|habit)\b/.test(low));
  if (habitHit) {
    return { describe: `Tick habit “${habitHit.name}” for today`, tab: "today", apply: (d) => { const h = d.habits.find((x) => x.id === habitHit.id); if (h) h.log[t] = true; } };
  }
  if (/\b(buy|shopping|grocer)/.test(low)) {
    const item = text.replace(/^(buy|add to shopping|shopping:?)\s+/i, "");
    return { describe: `Add “${item}” to shopping list`, tab: "family", apply: (d) => { d.shopping.push({ id: uid(), label: item, done: false }); } };
  }
  if (/(₹|rs\.?\s?\d|spent|spend)/.test(low) && Number.isFinite(num)) {
    const label = text.replace(/(₹|rs\.?)\s?[\d,]+/i, "").replace(/\b(spent|spend|on)\b/gi, "").trim() || "Expense";
    return { describe: `Log expense ${inr(num)} — ${label}`, tab: "money", apply: (d) => { d.expenses.unshift({ id: uid(), label, amount: num, category: "Other", date: t }); } };
  }
  const when = low.includes("tomorrow") ? addDays(t, 1) : t;
  const title = text.replace(/\btomorrow\b/i, "").trim() || text;
  return { describe: `Add task ${when === t ? "today" : "tomorrow"}: ${title}`, tab: "today", apply: (d) => { d.tasks.push({ id: uid(), title, done: false, priority: false, date: when }); } };
}

export function App() {
  const [state, setState] = useState<PlannerState | null>(null);
  const [tab, setTab] = useState<TabId>(() => {
    const h = typeof window !== "undefined" ? window.location.hash.replace("#", "") : "";
    return (TABS.some((x) => x.id === h) ? h : "today") as TabId;
  });
  const [ambient, setAmbient] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState("");
  const [showQuick, setShowQuick] = useState(false);
  const [showCmd, setShowCmd] = useState(false);
  const [showClose, setShowClose] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [quickText, setQuickText] = useState("");
  const [cmdText, setCmdText] = useState("");
  const [saved, setSaved] = useState(true);
  const [confirmReset, setConfirmReset] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load once from localStorage, or seed demo data around today on first open.
  useEffect(() => {
    const stored = loadStoredState();
    if (stored) {
      try {
        setState(normalizeColors(JSON.parse(stored) as PlannerState));
        return;
      } catch {
        /* fall through to seed */
      }
    }
    const seed = seedState();
    setState(seed);
    setSaved(saveStoredState(JSON.stringify(seed)));
  }, []);

  const update = useCallback((fn: (d: PlannerState) => void) => {
    setState((prev) => {
      if (!prev) return prev;
      const draft = structuredClone(prev);
      fn(draft);
      setSaved(false);
      if (saveTimer.current) clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => setSaved(saveStoredState(JSON.stringify(draft))), 450);
      return draft;
    });
  }, []);

  const resetDemo = useCallback(() => {
    clearStoredState();
    const seed = seedState();
    setState(seed);
    setSaved(saveStoredState(JSON.stringify(seed)));
  }, []);

  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(""), 3200);
  }, []);

  const go = useCallback((id: string) => {
    setTab(id as TabId);
    if (window.location.hash !== `#${id}`) window.history.pushState(null, "", `#${id}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  useEffect(() => {
    const onHash = () => {
      const h = window.location.hash.replace("#", "");
      if (TABS.some((x) => x.id === h)) setTab(h as TabId);
    };
    window.addEventListener("hashchange", onHash);
    window.addEventListener("popstate", onHash);
    return () => { window.removeEventListener("hashchange", onHash); window.removeEventListener("popstate", onHash); };
  }, []);

  // Gentle ambient household activity, dismissible, never more than one at a time.
  useEffect(() => {
    if (!state) return;
    const msgs = [
      `Demo household: ${state.members[1]?.name ?? "Priya"} finished a chore · +10 points`,
      `Demo sync: steps · ${(state.steps[todayKey()] ?? 0).toLocaleString("en-IN")} so far today`,
      `Demo household: ${state.members[2]?.name ?? "Rohan"} added to the shopping list`,
      `Water reminder · ${state.water[todayKey()] ?? 0} of ${state.waterGoal} glasses`,
    ];
    let i = 0;
    let hide: ReturnType<typeof setTimeout> | null = null;
    const show = () => {
      setAmbient(msgs[i % msgs.length] ?? null);
      i++;
      hide = setTimeout(() => setAmbient(null), 6500);
    };
    const first = setTimeout(show, 14000);
    const id = setInterval(show, 55000);
    return () => { clearTimeout(first); clearInterval(id); if (hide) clearTimeout(hide); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [!!state]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      const typing = el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setShowCmd(true);
      } else if (!typing && e.key.toLowerCase() === "n" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        setShowQuick(true);
      } else if (e.key === "Escape") {
        setShowCmd(false); setShowQuick(false); setShowClose(false); setShowNotes(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const dark = state ? (state.dark ?? (typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches)) : false;

  const commands = useMemo(() => {
    if (!state) return [];
    const t = todayKey();
    return [
      ...TABS.map((x) => ({ id: `go-${x.id}`, label: `Go to ${x.label}`, run: () => go(x.id) })),
      { id: "water", label: "Log a glass of water", run: () => { update((d) => { d.water[t] = (d.water[t] ?? 0) + 1; }); toast("Glass of water logged"); } },
      { id: "steps", label: "Add 1,000 steps", run: () => { update((d) => { d.steps[t] = (d.steps[t] ?? 0) + 1000; }); toast("+1,000 steps"); } },
      { id: "pages", label: "Log 10 reading pages", run: () => { update((d) => { d.readingLog[t] = (d.readingLog[t] ?? 0) + 10; const h = d.habits.find((x) => x.name.toLowerCase() === "read"); if (h) h.log[t] = true; }); toast("+10 pages"); } },
      { id: "quick", label: "Quick add…", run: () => setShowQuick(true) },
      { id: "close", label: "Close the day", run: () => setShowClose(true) },
      { id: "notes", label: "Open notes", run: () => setShowNotes(true) },
      { id: "dark", label: dark ? "Switch to light mode" : "Switch to dark mode", run: () => update((d) => { d.dark = !dark; }) },
    ].filter((c) => c.label.toLowerCase().includes(cmdText.toLowerCase()));
  }, [state, cmdText, dark, go, toast, update]);

  if (!state) {
    return (
      <div className="planner flex min-h-dvh items-center justify-center bg-[var(--bg)]" data-theme="light">
        <div className="text-center">
          <p className="font-display text-3xl font-extrabold text-[var(--text)]">Life Planner</p>
          <p className="mt-2 text-[var(--dim)]">Opening your day…</p>
        </div>
      </div>
    );
  }

  const props = { s: state, update, go, toast, onCloseDay: () => setShowClose(true), dark, toggleDark: () => update((d) => { d.dark = !dark; }) };
  const t = todayKey();
  const quickRoute = quickText.trim() ? routeQuickAdd(quickText, state) : null;

  const closeSummary = (() => {
    const tasks = state.tasks.filter((x) => x.date === t);
    return {
      tasksDone: tasks.filter((x) => x.done).length,
      tasksTotal: tasks.length,
      habits: state.habits.filter((h) => h.log[t]).length,
      habitsTotal: state.habits.length,
      water: state.water[t] ?? 0,
      steps: state.steps[t] ?? 0,
      pages: state.readingLog[t] ?? 0,
      spent: state.expenses.filter((e) => e.date === t).reduce((a, e) => a + e.amount, 0),
      mood: state.moods[t] ?? 0,
      focus: state.focusSessions.filter((f) => f.date === t).reduce((a, f) => a + f.minutes, 0),
      attention: attentionItems(state).length,
      gratitude: state.gratitude[t] ?? [],
    };
  })();

  return (
    <div className="planner min-h-dvh bg-[var(--bg)] text-[var(--text)] transition-colors" data-theme={dark ? "dark" : "light"}>
      <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/90 pt-safe backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-1.5 px-3 py-2 sm:gap-2 sm:px-5 sm:py-2.5">
          <div className="min-w-0 flex-1">
            <p className="font-display truncate text-base font-extrabold leading-tight sm:text-lg">
              {fmtDate(t)} <span className="hidden font-semibold text-[var(--dim)] sm:inline">· {state.name}'s planner</span>
            </p>
            <p className="flex items-center gap-1 text-xs text-[var(--dim)]" role="status">
              {saved ? <><Check size={12} className="text-[var(--teal)]" /> Saved</> : "Saving…"}
            </p>
          </div>
          <button type="button" className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[var(--accent)] px-3 font-semibold text-[var(--on-accent)] transition active:scale-95 sm:px-4 [&>svg]:shrink-0" onClick={() => setShowQuick(true)} aria-label="Quick add (press N)">
            <Plus size={17} /> <span className="hidden sm:inline">Quick add</span>
          </button>
          <button type="button" className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[var(--surface2)] px-2.5 font-semibold text-[var(--text)] transition active:scale-95 sm:px-3 [&>svg]:shrink-0" onClick={() => setShowCmd(true)} aria-label="Command bar (Ctrl K)">
            <Command size={16} /> <span className="hidden md:inline">⌘K</span>
          </button>
          <button type="button" className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[var(--surface2)] px-2.5 font-semibold text-[var(--text)] transition active:scale-95 sm:px-3 [&>svg]:shrink-0" onClick={() => setShowNotes(true)} aria-label="Notes">
            <NotebookPen size={16} /> <span className="hidden md:inline">Notes</span>
          </button>
          <button type="button" className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[var(--surface2)] px-2.5 font-semibold text-[var(--text)] transition active:scale-95 sm:px-3 [&>svg]:shrink-0" onClick={() => setShowClose(true)} aria-label="Close the day">
            <Sunset size={16} /> <span className="hidden md:inline">Close day</span>
          </button>
          <button type="button" className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[var(--surface2)] px-2.5 font-semibold text-[var(--text)] transition active:scale-95 sm:px-3 [&>svg]:shrink-0" aria-label={dark ? "Switch to light mode" : "Switch to dark mode"} aria-pressed={dark}
            onClick={() => update((d) => { d.dark = !dark; })}>
            {dark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
        <nav className="mx-auto hidden max-w-6xl gap-1 px-5 pb-2.5 lg:flex" aria-label="Planner screens">
          {TABS.map((x) => {
            const Icon = x.icon;
            const active = tab === x.id;
            return (
              <button key={x.id} type="button" aria-pressed={active} onClick={() => go(x.id)}
                className={`flex min-h-10 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-2 py-2 text-sm font-semibold transition active:scale-95 [&>svg]:shrink-0 ${active ? "bg-[var(--accent)] text-[var(--on-accent)] shadow" : "text-[var(--dim)] hover:bg-[var(--surface2)]"}`}>
                <Icon size={16} /> {x.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto min-w-0 max-w-6xl px-3 pb-40 pt-3 sm:px-5 sm:pt-4 lg:pb-28">
        {tab === "today" && <TodayScreen {...props} />}
        {tab === "calendar" && <CalendarScreen {...props} />}
        {tab === "plans" && <PlansScreen {...props} />}
        {tab === "health" && <HealthScreen {...props} />}
        {tab === "money" && <MoneyScreen {...props} />}
        {tab === "family" && <FamilyScreen {...props} />}
        {tab === "library" && <LibraryScreen {...props} />}
        {tab === "journal" && <JournalScreen {...props} />}

        <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 text-sm text-[var(--dim)]">
          <p>Press <kbd className="rounded bg-[var(--surface2)] px-1.5 py-0.5 font-sans font-semibold">N</kbd> to quick-add, <kbd className="rounded bg-[var(--surface2)] px-1.5 py-0.5 font-sans font-semibold">⌘K</kbd> for commands. Demo data is yours to edit or delete.</p>
          {confirmReset ? (
            <span className="flex items-center gap-2">
              <span>Reset everything to fresh demo data?</span>
              <button type="button" className="min-h-9 whitespace-nowrap px-1 py-1.5 font-bold text-[var(--coral)]" onClick={() => { setConfirmReset(false); resetDemo(); }}>Yes, reset</button>
              <button type="button" className="min-h-9 whitespace-nowrap px-1 py-1.5 font-semibold" onClick={() => setConfirmReset(false)}>Keep mine</button>
            </span>
          ) : (
            <button type="button" className="flex min-h-9 shrink-0 items-center gap-1 whitespace-nowrap px-1 py-1.5 font-semibold text-[var(--dim)] hover:text-[var(--coral)] [&>svg]:shrink-0"
              onClick={() => setConfirmReset(true)}>
              <RotateCcw size={14} /> Reset demo data
            </button>
          )}
        </footer>
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-[var(--surface)]/95 pb-safe backdrop-blur lg:hidden" aria-label="Planner screens">
        <div className="grid grid-cols-8">
          {TABS.map((x) => {
            const Icon = x.icon;
            const active = tab === x.id;
            return (
              <button key={x.id} type="button" aria-pressed={active} aria-label={x.label} onClick={() => go(x.id)}
                className={`flex min-w-0 flex-col items-center gap-0.5 px-0 py-1.5 font-semibold ${active ? "text-[var(--accent)]" : "text-[var(--dim)]"}`}>
                <span className={`flex h-8 w-10 shrink-0 items-center justify-center rounded-full ${active ? "bg-[var(--surface2)]" : ""}`}>
                  <Icon size={19} />
                </span>
                <span className="w-full truncate text-center text-[9.5px] leading-tight tracking-[-0.02em] sm:text-[11px] sm:tracking-normal">{x.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <div className="fixed bottom-[calc(env(safe-area-inset-bottom)+6rem)] right-3 z-40 flex flex-col items-end gap-2 lg:bottom-6 lg:right-6">
        <button type="button" onClick={() => setShowNotes(true)} aria-label="Open day notes"
          className="inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--surface)] px-3.5 py-2 text-sm font-semibold text-[var(--text)] shadow-lg ring-1 ring-[var(--border)] transition active:scale-95 sm:min-h-11 sm:px-4 sm:py-2.5 sm:text-base [&>svg]:shrink-0">
          <NotebookPen size={16} /> Notes
        </button>
        <button type="button" onClick={() => setShowQuick(true)} aria-label="Quick add"
          className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--on-accent)] shadow-lg transition active:scale-95 sm:h-14 sm:w-14">
          <Plus size={26} />
        </button>
      </div>

      {ambient && !toastMsg && (
        <div role="status" className="anim-toast fixed bottom-[calc(env(safe-area-inset-bottom)+6rem)] left-3 z-[55] flex max-w-[calc(100vw-7rem)] items-center gap-2 rounded-2xl bg-[var(--text)] px-3.5 py-2.5 text-sm font-medium leading-snug text-[var(--bg)] shadow-xl lg:bottom-8">
          <span className="min-w-0">{ambient}</span>
          <button type="button" aria-label="Dismiss notification" onClick={() => setAmbient(null)} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15"><X size={14} /></button>
        </div>
      )}

      {toastMsg && (
        <div role="status" className="anim-toast fixed bottom-[calc(env(safe-area-inset-bottom)+6rem)] left-3 z-[60] w-max max-w-[calc(100vw-7rem)] rounded-2xl bg-[var(--text)] px-4 py-2.5 text-left text-sm font-semibold leading-snug text-[var(--bg)] shadow-xl lg:bottom-8">
          {toastMsg}
        </div>
      )}

      {showQuick && (
        <Modal title="Quick add" onClose={() => setShowQuick(false)}>
          <form onSubmit={(e) => {
            e.preventDefault();
            if (!quickRoute) return;
            update(quickRoute.apply);
            toast(quickRoute.describe);
            setQuickText("");
            setShowQuick(false);
            go(quickRoute.tab);
          }}>
            <input autoFocus aria-label="Quick add entry" value={quickText} onChange={(e) => setQuickText(e.target.value)}
              placeholder='Try "Drink water", "Read 20 pages", "Pay rent tomorrow"…'
              className={`${inputCls} text-base sm:text-lg`} />
            {quickRoute && (
              <p className="anim-pop mt-3 rounded-2xl bg-[var(--surface2)] p-3 text-base text-[var(--text)]">
                → {quickRoute.describe}
              </p>
            )}
            <div className="no-scrollbar -mx-1 mt-3 flex gap-1.5 overflow-x-auto px-1 pb-1" role="group" aria-label="Quick add types">
              {[["Task", "Call the bank tomorrow"], ["Expense", "Spent ₹450 on lunch"], ["Event", "Dinner with Priya tomorrow at 8pm"], ["Note", "Note: pick up the parcel"], ["Water", "Drink water"], ["Steps", "Walked 3000 steps"], ["Reading", "Read 20 pages"], ["Mood", "Mood good"], ["Bill", "Electricity bill 1240"], ["Shopping", "Buy milk"]].map(([chip, ex]) => (
                <button key={chip} type="button" aria-label={`Quick add ${chip}`} className="min-h-9 shrink-0 whitespace-nowrap rounded-full bg-[var(--surface2)] px-3 py-1.5 text-sm font-semibold text-[var(--text)]"
                  onClick={() => setQuickText(ex ?? "")}>{chip}</button>
              ))}
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {["Drink water", "Read 20 pages", "Walked 3000 steps", "Buy milk", "Spent ₹450 on lunch", "Mood good"].map((ex) => (
                <button key={ex} type="button" className="min-h-9 whitespace-nowrap rounded-full bg-[var(--surface2)] px-3 py-1.5 text-sm font-medium text-[var(--text)]"
                  onClick={() => setQuickText(ex)}>{ex}</button>
              ))}
            </div>
            <button type="submit" className={`${btnCls} mt-4 w-full`} disabled={!quickRoute}>Add it</button>
          </form>
          <div className="mt-5 border-t border-[var(--border)] pt-4">
            <p className="mb-2 text-sm font-semibold text-[var(--dim)]">Or use the simple form</p>
            <QuickForm onDone={(msg, tabId) => { toast(msg); setShowQuick(false); go(tabId); }} update={update} />
          </div>
        </Modal>
      )}

      {showCmd && (
        <Modal title="Command bar" onClose={() => setShowCmd(false)}>
          <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] px-3">
            <Search size={18} className="shrink-0 text-[var(--dim)]" />
            <input autoFocus aria-label="Search commands" value={cmdText} onChange={(e) => setCmdText(e.target.value)}
              placeholder="Jump to a screen or action…" className="w-full bg-transparent py-2.5 text-base text-[var(--text)] outline-none" />
          </div>
          <ul className="mt-3 space-y-1">
            {commands.map((c) => (
              <li key={c.id}>
                <button type="button" className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-base text-[var(--text)] hover:bg-[var(--surface2)]"
                  onClick={() => { setShowCmd(false); setCmdText(""); c.run(); }}>
                  {c.label}
                  <span className="text-[var(--dim)]">↵</span>
                </button>
              </li>
            ))}
            {commands.length === 0 && <li className="px-3 py-2 text-[var(--dim)]">No matching commands.</li>}
          </ul>
        </Modal>
      )}

      {showClose && (
        <Modal title="Close the day" onClose={() => setShowClose(false)}>
          <div className="rounded-3xl p-4 text-white sm:p-5" style={{ background: "linear-gradient(160deg,#1d4f47,#23594f)" }}>
            <p className="font-display break-words text-xl font-extrabold leading-tight sm:text-2xl">{fmtDate(t)}, wrapped</p>
            <p className="mt-1 text-white/90">
              {closeSummary.tasksDone}/{closeSummary.tasksTotal} tasks · {closeSummary.habits}/{closeSummary.habitsTotal} habits
              {closeSummary.mood ? ` · feeling ${MOOD_LABELS[closeSummary.mood]?.toLowerCase()}` : ""}
            </p>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2.5 sm:gap-3">
            {[
              [`${closeSummary.water}/${state.waterGoal}`, "glasses of water"],
              [closeSummary.steps.toLocaleString("en-IN"), "steps"],
              [`${closeSummary.pages}`, "pages read"],
              [inr(closeSummary.spent), "spent today"],
              [`${closeSummary.focus}m`, "focused"],
              [`${closeSummary.attention}`, "things need attention"],
              [`${state.sleepLog[state.sleepLog.length - 1]?.hours ?? 7}h`, "sleep last night"],
            ].map(([v, l]) => (
              <div key={l} className="min-w-0 rounded-2xl bg-[var(--surface2)] p-3 text-center">
                <p className="font-display break-words text-xl font-extrabold leading-tight text-[var(--text)] sm:text-2xl">{v}</p>
                <p className="text-[11px] font-medium leading-tight text-[var(--dim)] sm:text-xs">{l}</p>
              </div>
            ))}
          </div>
          {closeSummary.gratitude.length > 0 ? (
            <p className="mt-4 text-base text-[var(--text)]">
              <strong>Three good things:</strong> {closeSummary.gratitude.join(" · ")}
            </p>
          ) : (
            <button type="button" className={`${ghostBtn} mt-4`} onClick={() => { setShowClose(false); go("journal"); }}>
              Add today's three good things
            </button>
          )}
          <div className="mt-4">
            <p className="text-sm font-semibold text-[var(--dim)]">How did today feel?</p>
            <div className="mt-1.5 flex gap-1.5" role="radiogroup" aria-label="Mood for close the day">
              {[1, 2, 3, 4, 5].map((m) => (
                <button key={m} type="button" role="radio" aria-checked={state.moods[t] === m} aria-label={`Mood ${MOOD_LABELS[m]}`}
                  onClick={() => update((d) => { d.moods[t] = m; })}
                  className={`min-h-10 min-w-0 flex-1 whitespace-nowrap rounded-xl px-1 py-2 text-[13px] font-semibold ${state.moods[t] === m ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-[var(--surface2)] text-[var(--text)]"}`}>
                  {MOOD_LABELS[m]}
                </button>
              ))}
            </div>
            <label className="mt-3 block text-sm font-semibold text-[var(--dim)]">
              Tomorrow's first thing
              <input aria-label="Tomorrow's first thing" value={state.tomorrowFirst} placeholder="One clear first step…"
                onChange={(e) => update((d) => { d.tomorrowFirst = e.target.value; })} className={`${inputCls} mt-1.5`} />
            </label>
          </div>
          <p className="mt-4 text-base text-[var(--text)]">
            {closeSummary.tasksTotal > 0 && closeSummary.tasksDone === closeSummary.tasksTotal
              ? "Everything on the list, done. Sleep well — tomorrow starts clean."
              : "Day closed. Unfinished tasks will be waiting (gently) tomorrow."}
          </p>
          <button type="button" className={`${btnCls} mt-4 w-full`} onClick={() => {
              if (state.tomorrowFirst.trim()) update((d) => {
                if (!d.tasks.some((x) => x.title === d.tomorrowFirst.trim() && x.date === addDays(t, 1)))
                  d.tasks.push({ id: uid(), title: d.tomorrowFirst.trim(), done: false, priority: true, date: addDays(t, 1), note: "", subtasks: [], kind: "Me" });
              });
              setShowClose(false); toast("Day closed. Good night soon.");
            }}>
            <Sunset size={16} /> Close the day
          </button>
        </Modal>
      )}

      {showNotes && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Day notes">
          <button type="button" aria-label="Close notes" className="absolute inset-0 bg-black/40" onClick={() => setShowNotes(false)} />
          <aside className="anim-drawer absolute inset-y-0 right-0 flex w-full max-w-sm flex-col bg-[var(--surface)] shadow-2xl">
            <div className="flex items-start justify-between gap-3 border-b border-[var(--border)] p-4 pt-safe">
              <div className="min-w-0">
                <h2 className="font-display text-xl font-bold leading-tight text-[var(--text)]">Day notes</h2>
                <p className="text-sm text-[var(--dim)]">Up next, thoughts, and tomorrow — in one place.</p>
              </div>
              <button type="button" aria-label="Close notes drawer" onClick={() => setShowNotes(false)} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--surface2)] text-[var(--text)]"><X size={18} /></button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto p-4">
              {[["Today", t], ["Tomorrow", addDays(t, 1)]].map(([label, date]) => (
                <section key={date} className="mb-5">
                  <h3 className="eyebrow mb-2">{label} · {fmtDate(date ?? t)}</h3>
                  <div className="space-y-2">
                    {state.dayNotes.filter((n) => n.date === date).map((n) => (
                      <div key={n.id} className="flex items-start gap-2.5 rounded-2xl bg-[var(--surface2)] p-3">
                        <span className="shrink-0 whitespace-nowrap text-xs font-bold text-[var(--dim)]">{n.time}</span>
                        <p className="min-w-0 flex-1 break-words text-[15px] leading-snug text-[var(--text)]">{n.text}</p>
                        <button type="button" aria-label={`Delete note ${n.text}`} className="flex h-8 w-8 shrink-0 items-center justify-center text-[var(--dim)]"
                          onClick={() => update((d) => { d.dayNotes = d.dayNotes.filter((x) => x.id !== n.id); })}><X size={14} /></button>
                      </div>
                    ))}
                    {state.dayNotes.filter((n) => n.date === date).length === 0 && <p className="text-sm text-[var(--dim)]">Nothing here yet.</p>}
                  </div>
                </section>
              ))}
              <section>
                <h3 className="eyebrow mb-2">Scratchpad</h3>
                <textarea aria-label="Notes scratchpad" value={state.notes} rows={4}
                  onChange={(e) => update((d) => { d.notes = e.target.value; })}
                  placeholder="Ideas, lists, half-thoughts…" className={`${inputCls} resize-y leading-relaxed`} />
                <p className="mt-1.5 flex items-center gap-1 text-sm text-[var(--dim)]">
                  {saved ? <><Check size={14} className="text-[var(--teal)]" /> Saved automatically</> : "Saving…"}
                </p>
              </section>
            </div>
            <NotesComposer update={update} toast={toast} />
          </aside>
        </div>
      )}
    </div>
  );
}

function NotesComposer({ update, toast }: { update: (fn: (d: PlannerState) => void) => void; toast: (m: string) => void }) {
  const [text, setText] = useState("");
  const [when, setWhen] = useState<"today" | "tomorrow">("today");
  const [time, setTime] = useState("");
  return (
    <form className="border-t border-[var(--border)] bg-[var(--surface)] p-3 pb-safe" onSubmit={(e) => {
      e.preventDefault();
      if (!text.trim()) return;
      const date = when === "today" ? todayKey() : addDays(todayKey(), 1);
      update((d) => { d.dayNotes.unshift({ id: uid(), text: text.trim(), date, time: time || new Date().toTimeString().slice(0, 5) }); });
      setText(""); setTime("");
      toast(`Note added for ${when}`);
    }}>
      <div className="mb-2 flex gap-1.5">
        {(["today", "tomorrow"] as const).map((w) => (
          <button key={w} type="button" aria-pressed={when === w} onClick={() => setWhen(w)}
            className={`min-h-9 whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-semibold capitalize ${when === w ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-[var(--surface2)] text-[var(--dim)]"}`}>{w}</button>
        ))}
        <input aria-label="Note time" type="time" value={time} onChange={(e) => setTime(e.target.value)}
          className="min-w-0 flex-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-[var(--text)]" />
      </div>
      <div className="flex gap-2">
        <input aria-label="Jot a note" value={text} onChange={(e) => setText(e.target.value)} placeholder="Jot a note…" className={`${inputCls} min-w-0 flex-1`} />
        <button type="submit" className={btnCls} disabled={!text.trim()}>Add</button>
      </div>
    </form>
  );
}

function QuickForm({ update, onDone }: { update: (fn: (d: PlannerState) => void) => void; onDone: (msg: string, tab: TabId) => void }) {
  const [kind, setKind] = useState<"task" | "expense" | "shopping">("task");
  const [text, setText] = useState("");
  const [amount, setAmount] = useState(200);
  const t = todayKey();
  return (
    <form className="flex flex-wrap gap-2" onSubmit={(e) => {
      e.preventDefault();
      if (!text.trim()) return;
      if (kind === "task") {
        update((d) => { d.tasks.push({ id: uid(), title: text.trim(), done: false, priority: false, date: t }); });
        onDone(`Task added: ${text.trim()}`, "today");
      } else if (kind === "expense") {
        update((d) => { d.expenses.unshift({ id: uid(), label: text.trim(), amount, category: "Other", date: t }); });
        onDone(`Expense logged: ${inr(amount)}`, "money");
      } else {
        update((d) => { d.shopping.push({ id: uid(), label: text.trim(), done: false }); });
        onDone(`Added to shopping: ${text.trim()}`, "family");
      }
      setText("");
    }}>
      <select aria-label="Quick form type" value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}
        className="shrink-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2 py-2 text-[var(--text)]">
        <option value="task">Task</option>
        <option value="expense">Expense</option>
        <option value="shopping">Shopping</option>
      </select>
      <input aria-label="Quick form text" value={text} onChange={(e) => setText(e.target.value)} placeholder="What is it?" className={`${inputCls} min-w-0 flex-1 basis-[120px]`} />
      {kind === "expense" && (
        <input aria-label="Quick form amount" type="number" min={1} value={amount} onChange={(e) => setAmount(Number(e.target.value) || 0)}
          className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--text)] sm:w-24 sm:flex-none" />
      )}
      <button type="submit" className={btnCls}>Add</button>
    </form>
  );
}
