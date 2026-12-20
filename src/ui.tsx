import { X } from "lucide-react";
import type { ReactNode } from "react";
import type { PlannerState } from "./state";

export interface ScreenProps {
  s: PlannerState;
  update: (fn: (d: PlannerState) => void) => void;
  go: (tab: string) => void;
  toast: (msg: string) => void;
  onCloseDay?: () => void;
  dark?: boolean;
  toggleDark?: () => void;
}

export const inputCls =
  "w-full min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-base text-[var(--text)] outline-none focus:border-[var(--accent)]";
// shrink-0 + whitespace-nowrap: a button in a tight flex row must never be
// squeezed until its label wraps onto two lines (the "tall button" bug);
// surrounding text/inputs shrink or the row wraps instead.
export const btnCls =
  "inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[var(--accent)] px-4 py-2 text-center font-semibold leading-tight text-[var(--on-accent)] transition active:scale-95 disabled:opacity-50 [&>svg]:shrink-0";
export const ghostBtn =
  "inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[var(--surface2)] px-3 py-2 text-center font-semibold leading-tight text-[var(--text)] transition active:scale-95 [&>svg]:shrink-0";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section className={`anim-pop min-w-0 rounded-[var(--radius)] bg-[var(--surface)] p-3.5 shadow-[0_2px_14px_rgba(34,48,45,0.06)] sm:p-4 ${className}`}>
      {children}
    </section>
  );
}

export function SectionTitle({ icon, title, action }: { icon?: ReactNode; title: string; action?: ReactNode }) {
  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
      <h2 className="font-display flex min-w-0 items-center gap-2 text-base font-bold leading-tight text-[var(--text)] sm:text-lg [&>svg]:shrink-0">
        {icon}
        <span className="min-w-0">{title}</span>
      </h2>
      {action && <div className="min-w-0 max-w-full text-left sm:text-right">{action}</div>}
    </div>
  );
}

export function Bar({ value, max, color = "var(--accent)", height = 10 }: { value: number; max: number; color?: string; height?: number }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div className="w-full overflow-hidden rounded-full bg-[var(--surface2)]" style={{ height }} role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: color }} />
    </div>
  );
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="anim-pop max-h-[88dvh] w-full max-w-lg overflow-y-auto overflow-x-hidden rounded-t-3xl bg-[var(--surface)] p-4 pb-safe sm:rounded-3xl sm:p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-display min-w-0 text-lg font-bold leading-tight text-[var(--text)] sm:text-xl">{title}</h2>
          <button type="button" aria-label="Close" onClick={onClose} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--surface2)] text-[var(--text)]">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function CheckRow({
  done, label, sub, onToggle, onDelete, accent = "var(--teal)",
}: {
  done: boolean; label: string; sub?: string; onToggle: () => void; onDelete?: () => void; accent?: string;
}) {
  return (
    <div className="flex items-center gap-2.5 py-2 sm:gap-3">
      <button
        type="button"
        role="checkbox"
        aria-checked={done}
        aria-label={label}
        onClick={onToggle}
        className="flex aspect-square h-8 w-8 shrink-0 self-center items-center justify-center rounded-full border-2 transition active:scale-90"
        style={{ borderColor: accent, background: done ? accent : "transparent", color: "var(--surface)" }}
      >
        {done && (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
        )}
      </button>
      <div className="min-w-0 flex-1">
        <p className={`break-words text-base leading-snug ${done ? "text-[var(--dim)] line-through" : "text-[var(--text)]"}`}>{label}</p>
        {sub && <p className="text-sm text-[var(--dim)]">{sub}</p>}
      </div>
      {onDelete && (
        <button type="button" aria-label={`Delete ${label}`} onClick={onDelete} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--dim)] hover:text-[var(--coral)]">
          <X size={16} />
        </button>
      )}
    </div>
  );
}

export function AddRow({
  placeholder, label, onAdd,
}: {
  placeholder: string; label: string; onAdd: (text: string) => void;
}) {
  return (
    <form
      className="mt-2 flex gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        const input = e.currentTarget.elements.namedItem("add") as HTMLInputElement;
        const v = input.value.trim();
        if (v) { onAdd(v); input.value = ""; }
      }}
    >
      <input name="add" aria-label={label} placeholder={placeholder} className={`${inputCls} flex-1`} />
      <button type="submit" className={btnCls} aria-label={label}>Add</button>
    </form>
  );
}
