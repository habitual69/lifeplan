import { useMemo, useState } from "react";
import {
BookOpen, Cake, Check, Droplets, Flower2, Heart, Leaf, Library, NotebookPen, Phone, Plus,
Quote, RotateCcw, ShoppingCart, Sparkles, Sprout, Star, Trash2, Trophy, Users, X,
} from "lucide-react";
import { ScreenHeader, Segmented } from "./extras";
import { Modal } from "./ui";
import {
addDays, daysBetween, fmtDate, MOOD_COLORS, MOOD_LABELS, nextBirthday, todayKey, uid,
} from "./state";
import { AddRow, Bar, btnCls, Card, CheckRow, ghostBtn, inputCls, SectionTitle, type ScreenProps } from "./ui";

// ---------------- Family ----------------

function CakeWidget({ lit, onLight, name }: { lit: boolean; onLight: () => void; name: string }) {
  return (
    <button type="button" aria-label={lit ? `Blow out ${name}'s candles` : `Light ${name}'s cake`} aria-pressed={lit} onClick={onLight}
      className="relative flex h-20 w-20 shrink-0 items-end justify-center rounded-3xl bg-[var(--surface2)] transition active:scale-95 sm:h-24 sm:w-24">
      <svg viewBox="0 0 96 96" className="h-full w-full" aria-hidden>
        {[30, 48, 66].map((x, i) => (
          <g key={x}>
            <rect x={x - 2.5} y={30} width={5} height={18} rx={2} fill={["#4f738a", "#a85d72", "#8f6b1f"][i]} />
            {lit && <ellipse cx={x} cy={24} rx={4} ry={7} fill="#c9a24d" className="star" style={{ animationDelay: `${i * 0.3}s` }} />}
            {lit && <ellipse cx={x} cy={26} rx={2} ry={3.5} fill="#f2e3b3" />}
          </g>
        ))}
        <rect x={18} y={48} width={60} height={16} rx={4} fill="#d9a7b4" />
        <path d="M18 52 q7 8 15 0 q7 8 15 0 q7 8 15 0 q7 8 15 0 v-4 H18 Z" fill="#f3e9e4" />
        <rect x={12} y={64} width={72} height={18} rx={4} fill="#8a9bb0" />
        <ellipse cx={48} cy={86} rx={38} ry={5} fill="var(--border)" />
      </svg>
      <span className="absolute -bottom-1 whitespace-nowrap rounded-full bg-[var(--surface)] px-2 py-0.5 text-[10px] font-semibold text-[var(--dim)] shadow sm:text-[11px]">
        {lit ? "make a wish" : "light the cake"}
      </span>
    </button>
  );
}

const WHEEL_COLORS = ["#546a84", "#2f7a6c", "#a85a3a", "#8f6b1f", "#4f738a", "#a85d72", "#52755d", "#68788f"];

function ChoreWheel({ s, update, toast }: ScreenProps) {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [chore, setChore] = useState("Dishes");
  const [winner, setWinner] = useState<string | null>(null);
  const members = s.choreMembers.length ? s.choreMembers : ["Alex"];
  const seg = 360 / members.length;

  const spin = () => {
    if (spinning) return;
    const idx = Math.floor(Math.random() * members.length);
    const target = 360 * 6 + (360 - (idx * seg + seg / 2));
    setRotation((r) => r - (r % 360) + target);
    setSpinning(true);
    setWinner(null);
    setTimeout(() => {
      setSpinning(false);
      const who = members[idx] ?? members[0] ?? "Alex";
      setWinner(who);
      update((d) => {
        d.choreHistory.unshift({ id: uid(), chore: chore.trim() || "Chore", who, date: todayKey() });
        d.tasks.push({ id: uid(), title: `${chore.trim() || "Chore"} (${who})`, done: false, priority: false, date: todayKey(), note: "", subtasks: [], kind: "Family" });
        const m = d.members.find((x) => x.name === who);
        if (m) m.points += 10;
      });
      toast(`${who} is on ${chore.trim() || "chore"} duty`);
    }, 3400);
  };

  return (
    <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-start">
      <div className="relative shrink-0">
        <div className="absolute left-1/2 top-[-6px] z-10 -translate-x-1/2" aria-hidden>
          <svg width="26" height="22" viewBox="0 0 26 22"><polygon points="13,22 2,2 24,2" fill="var(--coral)" /></svg>
        </div>
        <svg width="210" height="210" viewBox="0 0 210 210" className="h-auto w-[min(210px,72vw)]" role="img" aria-label={`Chore wheel with ${members.join(", ")}`}
          style={{ transform: `rotate(${rotation}deg)`, transition: spinning ? "transform 3.4s cubic-bezier(.12,.8,.08,1)" : "none" }}>
          {members.map((m, i) => {
            const a0 = ((i * seg - 90) * Math.PI) / 180;
            const a1 = (((i + 1) * seg - 90) * Math.PI) / 180;
            const x0 = 105 + 100 * Math.cos(a0); const y0 = 105 + 100 * Math.sin(a0);
            const x1 = 105 + 100 * Math.cos(a1); const y1 = 105 + 100 * Math.sin(a1);
            const mid = ((i * seg + seg / 2 - 90) * Math.PI) / 180;
            const tx = 105 + 64 * Math.cos(mid); const ty = 105 + 64 * Math.sin(mid);
            return (
              <g key={m + i}>
                <path d={`M105 105 L${x0} ${y0} A100 100 0 0 1 ${x1} ${y1} Z`} fill={WHEEL_COLORS[i % WHEEL_COLORS.length]} stroke="#fff" strokeWidth="2.5" />
                <text x={tx} y={ty} textAnchor="middle" dominantBaseline="middle" fill="#fff" fontSize="14" fontWeight="700"
                  transform={`rotate(${i * seg + seg / 2} ${tx} ${ty})`}>
                  {m}
                </text>
              </g>
            );
          })}
          <circle cx="105" cy="105" r="17" fill="#fff" stroke="var(--border)" strokeWidth="2" />
        </svg>
      </div>
      <div className="w-full min-w-0 flex-1">
        <label className="text-sm font-medium text-[var(--dim)]">
          Chore up for grabs
          <input aria-label="Chore to spin for" value={chore} onChange={(e) => setChore(e.target.value)} className={`${inputCls} mt-1`} />
        </label>
        <button type="button" className={`${btnCls} mt-3 w-full sm:w-auto`} onClick={spin} disabled={spinning}>
          {spinning ? "Spinning…" : "Spin for chores"}
        </button>
        {winner && !spinning && (
          <p className="anim-pop mt-3 rounded-2xl bg-[var(--surface2)] p-3 text-base text-[var(--text)]">
            The wheel has spoken: <strong>{winner}</strong> does “{chore.trim() || "the chore"}”.
          </p>
        )}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {members.map((m, i) => (
            <span key={m + i} className="flex max-w-full items-center gap-1 rounded-full py-1 pl-3 pr-1 text-sm font-semibold text-white" style={{ background: WHEEL_COLORS[i % WHEEL_COLORS.length] }}>
              <span className="max-w-[150px] truncate">{m}</span>
              <button type="button" aria-label={`Remove ${m} from chore wheel`} className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/25 text-base leading-none"
                onClick={() => update((d) => { d.choreMembers = d.choreMembers.filter((x) => x !== m); })}>×</button>
            </span>
          ))}
        </div>
        <AddRow label="Add person to chore wheel" placeholder="Add a person…" onAdd={(v) => update((d) => { d.choreMembers.push(v); })} />
        {s.choreHistory.length > 0 && (
          <p className="mt-3 break-words text-sm leading-snug text-[var(--dim)]">
            Last picks: {s.choreHistory.slice(0, 3).map((h) => `${h.who} · ${h.chore}`).join("  |  ")}
          </p>
        )}
      </div>
    </div>
  );
}

export function FamilyScreen(props: ScreenProps) {
  const { s, update, toast, go } = props;
  const t = todayKey();
  const [lit, setLit] = useState<Record<string, boolean>>({});
  const [bName, setBName] = useState("");
  const [bDate, setBDate] = useState(t);
  const [memberId, setMemberId] = useState<string | null>(null);
  const openMember = s.members.find((m) => m.id === memberId);

  const sortedBirthdays = [...s.birthdays].sort((a, b) => nextBirthday(a).inDays - nextBirthday(b).inDays);

  return (
    <div className="space-y-4">
      <ScreenHeader eyebrow="Family" headline={`${s.household}, together.`} sub="Members, rotations, birthdays, shared lists and the all-important chore wheel." />
      <Card>
        <SectionTitle icon={<Users size={20} className="text-[var(--accent)]" />} title="Household" />
        <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          {s.members.map((m) => (
            <button key={m.id} type="button" aria-label={`Open ${m.name}`} onClick={() => setMemberId(m.id)}
              className="min-w-0 rounded-2xl bg-[var(--surface2)] p-3.5 text-left transition active:scale-[.98]">
              <span className="flex h-11 w-11 items-center justify-center rounded-full text-base font-bold text-white" style={{ background: m.color }} aria-hidden>
                {m.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
              </span>
              <span className="font-display mt-2 block truncate text-lg font-bold leading-tight text-[var(--text)]">{m.name}</span>
              <span className="block truncate text-sm text-[var(--dim)]">{m.role}</span>
              <span className="mt-1 block break-words text-sm leading-snug text-[var(--text)]">{m.status}</span>
              <span className="mt-1.5 inline-block rounded-full bg-[var(--surface)] px-2 py-0.5 text-xs font-bold text-[var(--accent)]">{m.points} pts</span>
            </button>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <h3 className="eyebrow mb-2">Rotations</h3>
            <ul className="space-y-2.5">
              {s.rotations.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center gap-2 rounded-2xl bg-[var(--surface2)] p-3">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-[var(--text)]">{r.label}</span>
                    <span className="block truncate text-sm text-[var(--dim)]">Next: {r.order[r.index % r.order.length]} · then {r.order[(r.index + 1) % r.order.length]}</span>
                  </span>
                  <span className="flex -space-x-1.5" aria-hidden>
                    {r.order.map((name, i) => (
                      <span key={name + i} className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white ring-2 ring-[var(--surface)]"
                        style={{ background: s.members.find((m) => m.name === name)?.color ?? "#68788f", opacity: i === r.index % r.order.length ? 1 : 0.55 }}>{name[0]}</span>
                    ))}
                  </span>
                  <button type="button" className={`${ghostBtn} text-sm`} aria-label={`Advance ${r.label} rotation`}
                    onClick={() => update((d) => { const x = d.rotations.find((y) => y.id === r.id); if (x) x.index = (x.index + 1) % x.order.length; })}>
                    <RotateCcw size={14} /> Advance
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="eyebrow mb-2">Leaderboard · this week</h3>
            <ol className="space-y-1.5">
              {[...s.members].sort((a, b) => b.points - a.points).map((m, i) => (
                <li key={m.id} className="flex items-center gap-2.5 rounded-2xl bg-[var(--surface2)] px-3 py-2">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--surface)] font-bold text-[var(--accent)]">{i === 0 ? <Trophy size={15} /> : i + 1}</span>
                  <span className="min-w-0 flex-1 truncate font-semibold text-[var(--text)]">{m.name}</span>
                  <span className="shrink-0 whitespace-nowrap text-sm font-bold text-[var(--dim)]">{m.points} pts</span>
                </li>
              ))}
            </ol>
            <p className="mt-2 text-sm text-[var(--dim)]">Points come from chores and habits. Friendly, mostly.</p>
          </div>
        </div>
      </Card>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <Card>
        <SectionTitle icon={<Cake size={20} className="text-[var(--pink)]" />} title="Birthdays" />
        <ul className="space-y-4">
          {sortedBirthdays.map((b) => {
            const nb = nextBirthday(b);
            return (
              <li key={b.id} className="flex items-center gap-3 sm:gap-4">
                <CakeWidget name={b.name} lit={!!lit[b.id]} onLight={() => setLit((m) => ({ ...m, [b.id]: !m[b.id] }))} />
                <div className="min-w-0 flex-1">
                  <p className="font-display break-words text-lg font-bold leading-tight text-[var(--text)] sm:text-xl">{b.name}</p>
                  <p className="break-words text-sm leading-snug text-[var(--dim)]">{b.relation} · {fmtDate(nb.date)}</p>
                  <p className="mt-1 inline-block rounded-full bg-[var(--surface2)] px-2.5 py-1 text-[13px] font-bold leading-snug text-[var(--accent)] sm:px-3 sm:text-sm">
                    {nb.inDays === 0 ? "Today — celebrate!" : nb.inDays === 1 ? "Tomorrow!" : `${nb.inDays} days to go`}
                  </p>
                  <input aria-label={`Gift idea for ${b.name}`} value={b.gift ?? ""} placeholder="Gift idea…"
                    onChange={(e) => update((d) => { const x = d.birthdays.find((y) => y.id === b.id); if (x) x.gift = e.target.value; })}
                    className={`${inputCls} mt-2 text-sm`} />
                </div>
                <button type="button" aria-label={`Delete ${b.name}'s birthday`} className="flex h-9 w-9 shrink-0 items-center justify-center text-[var(--dim)]"
                  onClick={() => update((d) => { d.birthdays = d.birthdays.filter((x) => x.id !== b.id); })}><Trash2 size={15} /></button>
              </li>
            );
          })}
          {s.birthdays.length === 0 && <li className="text-[var(--dim)]">No birthdays saved yet.</li>}
        </ul>
        <form className="mt-4 flex flex-wrap gap-2" onSubmit={(e) => {
          e.preventDefault();
          if (!bName.trim()) return;
          const d = new Date(`${bDate}T00:00:00`);
          update((dr) => { dr.birthdays.push({ id: uid(), name: bName.trim(), month: d.getMonth() + 1, day: d.getDate(), relation: "Family" }); });
          setBName("");
        }}>
          <input aria-label="Birthday person's name" value={bName} onChange={(e) => setBName(e.target.value)} placeholder="Whose birthday?" className={`${inputCls} min-w-0 basis-full sm:basis-auto sm:flex-1`} />
          <input aria-label="Birthday date" type="date" value={bDate} onChange={(e) => setBDate(e.target.value)} className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2 py-2 text-[var(--text)] sm:flex-none" />
          <button type="submit" className={btnCls}><Plus size={16} /> Add</button>
        </form>
      </Card>

      <Card>
        <SectionTitle icon={<Sparkles size={20} className="text-[var(--accent)]" />} title="Chore wheel" />
        <ChoreWheel {...props} />
      </Card>

      <Card>
        <SectionTitle icon={<ShoppingCart size={20} className="text-[var(--teal)]" />} title="Shared shopping list"
          action={s.shopping.some((x) => x.done) ? (
            <button type="button" className="min-h-9 shrink-0 whitespace-nowrap px-1 py-1.5 text-sm font-semibold text-[var(--accent)]"
              onClick={() => update((d) => { d.shopping = d.shopping.filter((x) => !x.done); })}>Clear done</button>
          ) : undefined} />
        {s.shopping.map((item) => (
          <CheckRow key={item.id} done={item.done} label={item.label} sub={item.who ? `Added by ${item.who}${item.list ? ` · ${item.list}` : ""}` : item.list}
            onToggle={() => update((d) => { const x = d.shopping.find((y) => y.id === item.id); if (x) x.done = !x.done; })}
            onDelete={() => update((d) => { d.shopping = d.shopping.filter((x) => x.id !== item.id); })} />
        ))}
        {s.shopping.length === 0 && <p className="text-[var(--dim)]">List is empty — the fridge is full, presumably.</p>}
        <AddRow label="Add shopping item" placeholder="Add to the list…" onAdd={(v) => update((d) => { d.shopping.push({ id: uid(), label: v, done: false }); })} />
      </Card>

      <div className="space-y-4">
        <Card>
          <SectionTitle icon={<Phone size={20} className="text-[var(--tone-blue)]" />} title="Keep in touch" />
          <div className="mb-3 flex flex-wrap gap-3">
            {s.contacts.map((c, i) => {
              const since = daysBetween(c.lastContact, t);
              const colors = ["#4f738a", "#a85d72", "#52755d", "#8f6b1f"];
              return (
                <button key={c.id} type="button" aria-label={`Log a call with ${c.name}`}
                  onClick={() => { update((d) => { const x = d.contacts.find((y) => y.id === c.id); if (x) x.lastContact = t; }); toast(`Nice — caught up with ${c.name}`); }}
                  className="flex w-[76px] shrink-0 flex-col items-center gap-1.5 transition active:scale-95">
                  <span className="flex h-[68px] w-[68px] items-center justify-center rounded-full text-lg font-bold text-white shadow-inner"
                    style={{ background: `color-mix(in srgb, ${colors[i % colors.length]} 78%, white)`, opacity: since >= c.everyDays ? 1 : 0.75 }}>
                    {c.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
                  </span>
                  <span className="w-full truncate text-center text-xs font-semibold text-[var(--text)]">{c.name}</span>
                  <span className="text-[11px] leading-tight text-[var(--dim)]">{since === 0 ? "today" : `${since}d ago`}</span>
                </button>
              );
            })}
          </div>
          <ul className="divide-y divide-[var(--border)]">
            {s.contacts.map((c) => {
              const since = daysBetween(c.lastContact, t);
              const due = since >= c.everyDays;
              return (
                <li key={c.id} className="flex items-center gap-3 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-[var(--text)]">{c.name}</p>
                    <p className={`text-sm leading-snug ${due ? "font-semibold text-[var(--coral)]" : "text-[var(--dim)]"}`}>
                      {since === 0 ? "Spoke today" : `Last spoke ${since}d ago`} · every {c.everyDays}d
                    </p>
                  </div>
                  <button type="button" className={due ? btnCls : ghostBtn} aria-label={`Mark spoke to ${c.name} today`}
                    onClick={() => { update((d) => { const x = d.contacts.find((y) => y.id === c.id); if (x) x.lastContact = t; }); toast(`Nice — caught up with ${c.name}`); }}>
                    <Check size={15} /> Spoke
                  </button>
                  <button type="button" aria-label={`Delete contact ${c.name}`} className="flex h-9 w-9 shrink-0 items-center justify-center text-[var(--dim)]"
                    onClick={() => update((d) => { d.contacts = d.contacts.filter((x) => x.id !== c.id); })}><Trash2 size={15} /></button>
                </li>
              );
            })}
          </ul>
          <AddRow label="Add keep-in-touch person" placeholder="Who do you want to call more?" onAdd={(v) =>
            update((d) => { d.contacts.push({ id: uid(), name: v, lastContact: t, everyDays: 14 }); })} />
        </Card>

        <Card>
          <SectionTitle icon={<Leaf size={20} className="text-[var(--teal)]" />} title="Plant care" />
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {s.plants.map((p) => {
              const since = daysBetween(p.lastWatered, t);
              const thirsty = since >= p.everyDays;
              return (
                <div key={p.id} className={`flex min-w-0 flex-col items-center rounded-2xl p-2.5 text-center sm:p-3 ${thirsty ? "bg-[#f3ead2] dark:bg-[#3a3423]" : "bg-[var(--surface2)]"}`}>
                  <svg viewBox="0 0 60 64" className="h-14 w-12 sm:h-16 sm:w-14" aria-hidden>
                    <path d="M30 38 C30 24 22 16 12 14 C14 26 20 34 30 38Z" fill="#52755d" />
                    <path d="M30 38 C30 22 38 12 49 10 C47 24 40 34 30 38Z" fill="#5d8268" />
                    <path d="M30 38 C29 26 30 16 30 8 C36 16 36 30 30 38Z" fill="#a9bfa5" />
                    <path d="M14 40 H46 L42 62 H18 Z" fill="#9a6a24" />
                    <rect x="12" y="36" width="36" height="7" rx="2" fill="#8a5a30" />
                  </svg>
                  <p className="font-display mt-1 break-words text-sm font-bold leading-tight text-[var(--text)] sm:text-base">{p.name}</p>
                  <p className="break-words text-[11px] leading-tight text-[var(--dim)] sm:text-xs">{p.species}</p>
                  <p className={`mb-2 mt-1 text-[11px] font-semibold leading-tight sm:text-xs ${thirsty ? "text-[#7a5f1a] dark:text-[#d3ae6a]" : "text-[var(--dim)]"}`}>
                    {since === 0 ? "Watered today" : `Watered ${since}d ago`}{thirsty ? " · thirsty!" : ""}
                  </p>
                  <button type="button" aria-label={`Water ${p.name}`} className={`mt-auto flex min-h-10 w-full items-center justify-center gap-1 whitespace-nowrap rounded-xl px-1.5 py-2 text-sm font-semibold leading-tight transition active:scale-95 [&>svg]:shrink-0 ${thirsty ? "bg-[var(--accent)] text-[var(--on-accent)]" : "bg-[var(--surface)] text-[var(--text)]"}`}
                    onClick={() => { update((d) => { const x = d.plants.find((y) => y.id === p.id); if (x) x.lastWatered = t; }); toast(`${p.name} watered`); }}>
                    <Droplets size={14} /> Water
                  </button>
                  <button type="button" aria-label={`Remove plant ${p.name}`} className="min-h-8 px-2 py-1 text-xs text-[var(--dim)]"
                    onClick={() => update((d) => { d.plants = d.plants.filter((x) => x.id !== p.id); })}>remove</button>
                </div>
              );
            })}
          </div>
          <AddRow label="Add a plant" placeholder="New plant's name…" onAdd={(v) =>
            update((d) => { d.plants.push({ id: uid(), name: v, species: "Houseplant", lastWatered: t, everyDays: 4 }); })} />
        </Card>
      </div>
      </div>
      {openMember && (
        <Modal title={openMember.name} onClose={() => setMemberId(null)}>
          <div className="flex items-center gap-3">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-lg font-bold text-white" style={{ background: openMember.color }} aria-hidden>
              {openMember.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}
            </span>
            <div className="min-w-0">
              <p className="font-semibold text-[var(--text)]">{openMember.role} · {openMember.points} points</p>
              <input aria-label={`${openMember.name} status`} value={openMember.status} className={`${inputCls} mt-1 text-sm`}
                onChange={(e) => update((d) => { const x = d.members.find((y) => y.id === openMember.id); if (x) x.status = e.target.value; })} />
            </div>
          </div>
          <h3 className="eyebrow mb-1 mt-4">Their tasks & events</h3>
          <ul className="divide-y divide-[var(--border)]">
            {s.tasks.filter((x) => x.title.includes(openMember.name) || (openMember.role === "You" && x.date === t)).slice(0, 6).map((x) => (
              <li key={x.id} className="py-2 text-base text-[var(--text)]">{x.done ? "✓ " : ""}{x.title} <span className="text-sm text-[var(--dim)]">· {fmtDate(x.date)}</span></li>
            ))}
            {s.events.filter((e) => e.title.includes(openMember.name)).slice(0, 4).map((e) => (
              <li key={e.id} className="py-2 text-base text-[var(--text)]">{e.title} <span className="text-sm text-[var(--dim)]">· {fmtDate(e.date)} {e.time}</span></li>
            ))}
            {s.tasks.filter((x) => x.title.includes(openMember.name)).length === 0 && openMember.role !== "You" && (
              <li className="py-2 text-[var(--dim)]">Nothing assigned right now — spin the chore wheel?</li>
            )}
          </ul>
          <button type="button" className={`${btnCls} mt-4 w-full`} onClick={() => { setMemberId(null); go("calendar"); }}>See on calendar</button>
        </Modal>
      )}
    </div>
  );
}

// ---------------- Library ----------------

export function LibraryScreen({ s, update, toast }: ScreenProps) {
  const t = todayKey();
  const [tab, setTab] = useState<"books" | "reading" | "wishlist">("books");
  const [bookId, setBookId] = useState<string | null>(null);
  const [pages, setPages] = useState(10);
  const [minutes, setMinutes] = useState(25);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [bookPages, setBookPages] = useState(300);
  const [bookStatus, setBookStatus] = useState<"reading" | "shelf" | "done" | "wishlist">("shelf");
  const [bookColor, setBookColor] = useState("#546a84");
  const openBook = s.books.find((b) => b.id === bookId);
  const reading = s.books.find((b) => b.status === "reading");
  const todayPages = s.readingLog[t] ?? 0;

  const logPages = (n: number) => {
    if (n <= 0) return;
    update((d) => {
      d.readingLog[t] = (d.readingLog[t] ?? 0) + n;
      const book = d.books.find((b) => b.status === "reading");
      if (book) {
        book.current = Math.min(book.pages, book.current + n);
        if (book.current >= book.pages) book.status = "done";
      }
      const habit = d.habits.find((h) => h.name.toLowerCase() === "read");
      if (habit) habit.log[t] = true;
    });
    toast(`${n} pages logged — Read habit ticked`);
  };

  const heatDays = useMemo(() => {
    const days: string[] = [];
    const start = addDays(t, -83);
    for (let i = 0; i < 84; i++) days.push(addDays(start, i));
    return days;
  }, [t]);
  const maxPages = Math.max(10, ...heatDays.map((d) => s.readingLog[d] ?? 0));

  const weekPages = Array.from({ length: 7 }, (_, i) => addDays(t, i - 6)).reduce((a, d) => a + (s.readingLog[d] ?? 0), 0);
  let readStreak = 0;
  { let k = (s.readingLog[t] ?? 0) > 0 ? t : addDays(t, -1); while ((s.readingLog[k] ?? 0) > 0) { readStreak++; k = addDays(k, -1); } }
  return (
    <div className="space-y-4">
      <ScreenHeader eyebrow="Library" headline="The nightstand and the shelf." sub="Log sessions, rate finished books, and keep a wishlist for the next haul.">
        <Segmented label="Library sections" value={tab} onChange={setTab} options={[
          { id: "books", label: "Books" }, { id: "reading", label: "Reading" }, { id: "wishlist", label: "Wishlist" },
        ]} />
      </ScreenHeader>
      {tab !== "wishlist" && (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <SectionTitle icon={<BookOpen size={20} className="text-[var(--pink)]" />} title="Currently reading" />
          {reading ? (
            <div className="flex gap-3 sm:gap-4">
              <div className="flex h-36 w-24 shrink-0 flex-col justify-between rounded-r-xl rounded-l-sm p-2.5 text-white shadow-md sm:h-44 sm:w-28 sm:p-3"
                style={{ background: reading.color, borderLeft: "6px solid rgba(0,0,0,.22)" }}>
                <p className="font-display break-words text-base font-extrabold leading-tight sm:text-lg">{reading.title}</p>
                <p className="break-words text-xs leading-snug text-white/90 sm:text-sm">{reading.author}</p>
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-display break-words text-xl font-bold leading-tight text-[var(--text)] sm:text-2xl">{reading.title}</p>
                <p className="break-words leading-snug text-[var(--dim)]">by {reading.author}</p>
                <p className="mt-3 text-base leading-snug text-[var(--text)]">
                  Page <strong>{reading.current}</strong> of {reading.pages} · {Math.round((reading.current / reading.pages) * 100)}%
                </p>
                <div className="mt-1.5"><Bar value={reading.current} max={reading.pages} color={reading.color} height={12} /></div>
                <p className="mt-2 text-sm text-[var(--dim)]">
                  {reading.pages - reading.current} pages left
                  {todayPages > 0 ? ` · ${todayPages} read today` : ""}
                </p>
                <form className="mt-3 flex flex-wrap items-center gap-2" onSubmit={(e) => {
                  e.preventDefault();
                  update((d) => { d.readingMinutes[t] = (d.readingMinutes[t] ?? 0) + minutes; });
                  logPages(pages);
                }}>
                  <label className="flex items-center gap-1 text-sm text-[var(--dim)]">
                    <input aria-label="Pages read" type="number" min={1} max={500} value={pages} onChange={(e) => setPages(Number(e.target.value) || 1)}
                      className="w-16 shrink-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2 py-2 text-center text-[var(--text)]" /> pages
                  </label>
                  <label className="flex items-center gap-1 text-sm text-[var(--dim)]">
                    <input aria-label="Reading minutes" type="number" min={1} max={600} value={minutes} onChange={(e) => setMinutes(Number(e.target.value) || 1)}
                      className="w-16 shrink-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2 py-2 text-center text-[var(--text)]" /> min
                  </label>
                  <button type="submit" className={btnCls}><Plus size={16} /> Log session</button>
                </form>
              </div>
            </div>
          ) : (
            <p className="text-[var(--dim)]">Nothing on the nightstand. Pick a book from your shelf below and tap “Start”.</p>
          )}
          <div className="mt-4 rounded-2xl bg-[var(--surface2)] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <p className="min-w-0 font-semibold text-[var(--text)]">Daily reading goal</p>
              <label className="flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm text-[var(--dim)]">
                <input aria-label="Daily reading goal in pages" type="number" min={1} max={200} value={s.readingGoalPages}
                  onChange={(e) => update((d) => { d.readingGoalPages = Math.max(1, Number(e.target.value) || 20); })}
                  className="w-16 shrink-0 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1.5 text-[var(--text)]" />
                pages
              </label>
            </div>
            <div className="mt-2"><Bar value={todayPages} max={s.readingGoalPages} color="#a85d72" height={10} /></div>
            <p className="mt-1.5 text-sm text-[var(--dim)]">{todayPages} of {s.readingGoalPages} pages today{todayPages >= s.readingGoalPages ? " — goal hit!" : ""}</p>
          </div>
        </Card>

        <Card>
          <SectionTitle icon={<Sparkles size={20} className="text-[var(--pink)]" />} title="Last 12 weeks of reading" />
          <div className="grid grid-flow-col grid-rows-7 gap-1" role="img" aria-label="Reading heatmap for the last 12 weeks">
            {heatDays.map((d) => {
              const v = s.readingLog[d] ?? 0;
              const intensity = v === 0 ? 0 : 0.25 + 0.75 * (v / maxPages);
              return (
                <div key={d} title={`${fmtDate(d)}: ${v} pages`} className="aspect-square w-full rounded-[4px]"
                  style={{ background: v === 0 ? "var(--surface2)" : `rgba(47,122,108,${intensity})`, outline: d === t ? "2px solid var(--accent)" : "none" }} />
              );
            })}
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-[var(--dim)]">
            <span className="min-w-0">{heatDays.reduce((a, d) => a + (s.readingLog[d] ?? 0), 0)} pages in 12 weeks</span>
            <span className="flex items-center gap-1">
              Less
              {[0, 0.35, 0.65, 1].map((i) => (
                <span key={i} className="h-3.5 w-3.5 rounded" style={{ background: i === 0 ? "var(--surface2)" : `rgba(47,122,108,${i})` }} />
              ))}
              More
            </span>
          </div>
        </Card>
      </div>
      )}
      {tab === "reading" && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Card>
            <SectionTitle icon={<Sparkles size={20} className="text-[var(--pink)]" />} title="Reading stats" />
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {[[`${todayPages}`, "pages today"], [`${weekPages}`, "pages this week"], [`${readStreak}d`, "reading streak"], [`${s.readingMinutes[t] ?? 0}m`, "minutes today"]]
                .map(([v, l]) => (
                  <div key={l} className="rounded-2xl bg-[var(--surface2)] p-3 text-center">
                    <p className="font-display text-xl font-bold text-[var(--text)]">{v}</p>
                    <p className="text-[11px] leading-tight text-[var(--dim)]">{l}</p>
                  </div>
                ))}
            </div>
            <div className="mt-4 flex items-center gap-4">
              <svg width="92" height="92" viewBox="0 0 92 92" role="img" aria-label={`Daily goal ${todayPages} of ${s.readingGoalPages} pages`}>
                <circle cx="46" cy="46" r="38" fill="none" stroke="var(--surface2)" strokeWidth="10" />
                <circle cx="46" cy="46" r="38" fill="none" stroke="#a85d72" strokeWidth="10" strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 38} strokeDashoffset={2 * Math.PI * 38 * (1 - Math.min(1, todayPages / Math.max(1, s.readingGoalPages)))}
                  transform="rotate(-90 46 46)" style={{ transition: "stroke-dashoffset .8s ease" }} />
                <text x="46" y="51" textAnchor="middle" fontSize="15" fontWeight="800" fill="var(--text)">{Math.min(100, Math.round((todayPages / Math.max(1, s.readingGoalPages)) * 100))}%</text>
              </svg>
              <p className="min-w-0 text-base leading-snug text-[var(--text)]">Daily goal ring — {todayPages} of {s.readingGoalPages} pages. Sessions also tick your Read habit.</p>
            </div>
          </Card>
          <Card>
            <SectionTitle icon={<Quote size={20} className="text-[var(--tone-slate)]" />} title="Quotes & highlights" />
            <ul className="space-y-3">
              {s.quotes.map((q) => (
                <li key={q.id} className="rounded-2xl bg-[var(--surface2)] p-3.5">
                  <p className="font-display break-words text-lg italic leading-snug text-[var(--text)]">“{q.text}”</p>
                  <p className="mt-1 flex items-center justify-between gap-2 text-sm text-[var(--dim)]">
                    <span className="min-w-0 truncate">{q.book}</span>
                    <button type="button" aria-label="Delete quote" className="flex h-8 w-8 shrink-0 items-center justify-center"
                      onClick={() => update((d) => { d.quotes = d.quotes.filter((x) => x.id !== q.id); })}><X size={14} /></button>
                  </p>
                </li>
              ))}
              {s.quotes.length === 0 && <li className="text-[var(--dim)]">Save a line worth rereading.</li>}
            </ul>
            <form className="mt-3 flex flex-wrap gap-2" onSubmit={(e) => {
              e.preventDefault();
              const input = e.currentTarget.elements.namedItem("quote") as HTMLInputElement;
              if (!input.value.trim()) return;
              update((d) => { d.quotes.unshift({ id: uid(), text: input.value.trim(), book: reading?.title ?? "Reading notes" }); });
              input.value = "";
            }}>
              <input name="quote" aria-label="New quote" placeholder="A line to keep…" className={`${inputCls} min-w-0 flex-1 basis-[160px]`} />
              <button type="submit" className={btnCls}>Save</button>
            </form>
          </Card>
        </div>
      )}
      {tab !== "reading" && (
      <Card>
        <SectionTitle icon={<Library size={20} className="text-[var(--accent)]" />} title={tab === "wishlist" ? "Wishlist" : "Your shelf"} />
        <div className="flex flex-wrap items-end justify-center gap-1.5 pb-1 sm:gap-2">
          {(tab === "wishlist" ? s.books.filter((b) => b.status === "wishlist") : s.books).map((b, i) => (
            <button key={b.id} type="button" aria-label={`Open ${b.title}`} onClick={() => setBookId(b.id)} className="flex shrink-0 flex-col items-center gap-2 transition active:scale-95">
              <div className="flex w-11 items-center justify-center rounded-t-md text-white shadow sm:w-14"
                style={{
                  height: 120 + ((i * 37) % 50),
                  background: b.color,
                  opacity: b.status === "done" ? 0.75 : 1,
                }}>
                <span className="max-h-full overflow-hidden px-1 text-center text-xs font-bold leading-tight" style={{ writingMode: "vertical-rl" }}>
                  {b.title}
                </span>
              </div>
              <span className={`whitespace-nowrap rounded-full px-1.5 py-0.5 text-[10px] font-bold sm:px-2 sm:text-[11px] ${b.status === "reading" ? "bg-[var(--pink)] text-[var(--on-accent)]" : b.status === "done" ? "bg-[#e3ece2] text-[#3d5a48] dark:bg-[#26332a] dark:text-[#a9c4ae]" : "bg-[var(--surface2)] text-[var(--dim)]"}`}>
                {b.status === "reading" ? "Reading" : b.status === "done" ? "Finished" : b.status === "wishlist" ? "Wishlist" : "On shelf"}
              </span>
            </button>
          ))}
        </div>
        <div className="mt-1 h-2.5 rounded bg-[#8a6f4d]/70" aria-hidden />
        <ul className="mt-4 divide-y divide-[var(--border)]">
          {(tab === "wishlist" ? s.books.filter((b) => b.status === "wishlist") : s.books).map((b) => (
            <li key={b.id} className="flex flex-wrap items-center gap-2 py-2.5">
              <span className="h-4 w-4 shrink-0 rounded" style={{ background: b.color }} aria-hidden />
              <div className="min-w-0 flex-1 basis-[110px]">
                <p className="break-words font-semibold leading-snug text-[var(--text)]">{b.title}</p>
                <p className="break-words text-sm leading-snug text-[var(--dim)]">{b.author} · {b.current}/{b.pages} pages</p>
                {(b.rating ?? 0) > 0 && (
                  <p className="flex gap-0.5" aria-label={`Rated ${b.rating} of 5`}>
                    {[1, 2, 3, 4, 5].map((n) => <Star key={n} size={13} fill={n <= (b.rating ?? 0) ? "#c9a24d" : "none"} className="text-[#c9a24d]" />)}
                  </p>
                )}
              </div>
              <button type="button" className={`${ghostBtn} text-sm`} aria-label={`Details for ${b.title}`} onClick={() => setBookId(b.id)}>Details</button>
              {b.status !== "reading" && (
                <button type="button" className={`${ghostBtn} text-sm`} aria-label={`Start reading ${b.title}`}
                  onClick={() => update((d) => {
                    for (const x of d.books) if (x.status === "reading") x.status = "shelf";
                    const x = d.books.find((y) => y.id === b.id);
                    if (x) { x.status = "reading"; if (x.current >= x.pages) x.current = 0; }
                  })}>Start</button>
              )}
              {b.status !== "done" && (
                <button type="button" className={`${ghostBtn} text-sm`} aria-label={`Mark ${b.title} finished`}
                  onClick={() => update((d) => { const x = d.books.find((y) => y.id === b.id); if (x) { x.status = "done"; x.current = x.pages; } })}>Finish</button>
              )}
              <button type="button" aria-label={`Remove ${b.title}`} className="flex h-9 w-8 shrink-0 items-center justify-center text-[var(--dim)]"
                onClick={() => update((d) => { d.books = d.books.filter((x) => x.id !== b.id); })}><Trash2 size={15} /></button>
            </li>
          ))}
        </ul>
        <form className="mt-4 flex flex-wrap gap-2" onSubmit={(e) => {
          e.preventDefault();
          if (!title.trim()) return;
          update((d) => { d.books.push({ id: uid(), title: title.trim(), author: author.trim() || "Unknown", pages: Math.max(1, bookPages), current: bookStatus === "done" ? Math.max(1, bookPages) : 0, color: bookColor, status: bookStatus, rating: 0, notes: "" }); });
          setTitle(""); setAuthor("");
        }}>
          <input aria-label="Book title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Book title…" className={`${inputCls} min-w-0 basis-full sm:basis-auto sm:flex-1`} />
          <input aria-label="Book author" value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="Author" className={`${inputCls} min-w-0 flex-1 basis-[110px]`} />
          <input aria-label="Book pages" type="number" min={1} value={bookPages} onChange={(e) => setBookPages(Number(e.target.value) || 300)} className="w-20 shrink-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--text)] sm:w-24" />
          <select aria-label="Book status" value={bookStatus} onChange={(e) => setBookStatus(e.target.value as typeof bookStatus)}
            className="shrink-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2 py-2 text-[var(--text)]">
            <option value="shelf">On shelf</option><option value="reading">Reading</option>
            <option value="done">Finished</option><option value="wishlist">Wishlist</option>
          </select>
          <span className="flex items-center gap-1.5" role="group" aria-label="Cover colour">
            {["#546a84", "#2f7a6c", "#a85a3a", "#8f6b1f", "#4f738a", "#a85d72"].map((c) => (
              <button key={c} type="button" aria-label={`Cover colour ${c}`} aria-pressed={bookColor === c} onClick={() => setBookColor(c)}
                className="h-9 w-9 shrink-0 rounded-full transition active:scale-90" style={{ background: c, outline: bookColor === c ? "3px solid var(--text)" : "none", outlineOffset: 2 }} />
            ))}
          </span>
          <button type="submit" className={btnCls}><Plus size={16} /> Book</button>
        </form>
      </Card>
      )}
      {openBook && (
        <Modal title="Book details" onClose={() => setBookId(null)}>
          <div className="flex gap-4">
            <div className="flex h-36 w-24 shrink-0 flex-col justify-between rounded-r-xl rounded-l-sm p-2.5 text-white shadow-md"
              style={{ background: openBook.color, borderLeft: "6px solid rgba(0,0,0,.22)" }}>
              <p className="font-display break-words text-base font-bold leading-tight">{openBook.title}</p>
              <p className="break-words text-xs text-white/90">{openBook.author}</p>
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-display break-words text-xl font-bold leading-tight text-[var(--text)]">{openBook.title}</p>
              <p className="text-[var(--dim)]">by {openBook.author} · {openBook.pages} pages</p>
              <div className="mt-2 flex gap-1" role="radiogroup" aria-label="Rating">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" role="radio" aria-checked={openBook.rating === n} aria-label={`Rate ${n} stars`}
                    onClick={() => update((d) => { const x = d.books.find((y) => y.id === openBook.id); if (x) x.rating = n; })}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--surface2)] transition active:scale-90">
                    <Star size={18} fill={n <= (openBook.rating ?? 0) ? "#c9a24d" : "none"} className="text-[#c9a24d]" />
                  </button>
                ))}
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5" role="group" aria-label="Book status">
                {([["reading", "Reading"], ["shelf", "On shelf"], ["done", "Finished"], ["wishlist", "Wishlist"]] as const).map(([st, label]) => (
                  <button key={st} type="button" aria-pressed={openBook.status === st}
                    onClick={() => update((d) => { const x = d.books.find((y) => y.id === openBook.id); if (x) { x.status = st; if (st === "done") x.current = x.pages; } })}
                    className={`min-h-9 whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] font-semibold ${openBook.status === st ? "bg-[var(--text)] text-[var(--bg)]" : "bg-[var(--surface2)] text-[var(--dim)]"}`}>{label}</button>
                ))}
              </div>
            </div>
          </div>
          <label className="mt-4 block text-sm font-semibold text-[var(--dim)]">
            Page {openBook.current} of {openBook.pages}
            <input aria-label="Current page" type="range" min={0} max={openBook.pages} value={openBook.current} className="mt-1 w-full"
              onChange={(e) => update((d) => { const x = d.books.find((y) => y.id === openBook.id); if (x) x.current = Number(e.target.value); })} />
          </label>
          <label className="mt-3 block text-sm font-semibold text-[var(--dim)]">Notes & highlights
            <textarea aria-label="Book notes" rows={3} value={openBook.notes ?? ""} className={`${inputCls} mt-1 resize-y`}
              placeholder="What stayed with you?"
              onChange={(e) => update((d) => { const x = d.books.find((y) => y.id === openBook.id); if (x) x.notes = e.target.value; })} />
          </label>
          <button type="button" className={`${btnCls} mt-4 w-full`} onClick={() => setBookId(null)}>Done</button>
        </Modal>
      )}
    </div>
  );
}

// ---------------- Journal ----------------

function Flower({ x, h, color, delay }: { x: number; h: number; color: string; delay: number }) {
  return (
    <g className="flower-grow" style={{ animationDelay: `${delay}ms`, transformOrigin: `${x}px 190px` }}>
      <path d={`M${x} 190 Q ${x + 4} ${190 - h / 2} ${x} ${190 - h}`} stroke="#4a7a58" strokeWidth="3" fill="none" />
      <path d={`M${x} ${190 - h * 0.45} q -14 -4 -16 -16 q 14 0 16 16`} fill="#6d9a76" />
      {[0, 72, 144, 216, 288].map((a) => {
        const rad = (a * Math.PI) / 180;
        return <circle key={a} cx={x + 10 * Math.cos(rad)} cy={190 - h + 10 * Math.sin(rad)} r="8" fill={color} opacity="0.92" />;
      })}
      <circle cx={x} cy={190 - h} r="6.5" fill="#e8d9a8" stroke="#8f6b1f" strokeWidth="1.5" />
    </g>
  );
}

export function JournalScreen({ s, update, toast }: ScreenProps) {
  const t = todayKey();
  const year = new Date().getFullYear();
  const [good, setGood] = useState<string[]>(() => s.gratitude[t] ?? ["", "", ""]);
  const [range, setRange] = useState<7 | 30>(30);
  const [pixelDay, setPixelDay] = useState<string | null>(null);
  const [openEntry, setOpenEntry] = useState<string | null>(null);
  const [writing, setWriting] = useState(false);
  const [wTitle, setWTitle] = useState("");
  const [wBody, setWBody] = useState("");
  const [wMood, setWMood] = useState(4);
  const [wTags, setWTags] = useState("");

  const pixels = useMemo(() => {
    const out: { key: string; mood: number; future: boolean }[] = [];
    const jan1 = new Date(year, 0, 1);
    const offset = (jan1.getDay() + 6) % 7;
    for (let i = 0; i < offset; i++) out.push({ key: `pad-${i}`, mood: 0, future: true });
    const daysInYear = (new Date(year, 11, 31).getTime() - jan1.getTime()) / 86400000 + 1;
    for (let i = 0; i < daysInYear; i++) {
      const d = new Date(year, 0, 1 + i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      out.push({ key, mood: s.moods[key] ?? 0, future: key > t });
    }
    return out;
  }, [s.moods, t, year]);

  const last30 = Array.from({ length: range }, (_, i) => addDays(t, i - (range - 1)));
  const moodPoints = last30.map((d, i) => ({ d, i, v: s.moods[d] ?? 0 })).filter((p) => p.v > 0);
  const line = moodPoints.map((p) => `${(p.i / Math.max(1, range - 1)) * 560 + 20},${150 - (p.v - 1) * 32}`).join(" ");
  const avgMood = moodPoints.length ? (moodPoints.reduce((a, p) => a + p.v, 0) / moodPoints.length) : 0;

  const flowers = s.focusSessions.slice(-28);
  const FLOWER_COLORS = ["#a85d72", "#8f6b1f", "#68788f", "#a85a3a", "#4f738a", "#52755d"];

  const pastGratitude = Object.entries(s.gratitude).filter(([d]) => d !== t).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 4);

  let journalStreak = 0;
  { let k = s.journal.some((e) => e.date === t) || (s.gratitude[t]?.length ?? 0) > 0 ? t : addDays(t, -1);
    while (s.journal.some((e) => e.date === k) || (s.gratitude[k]?.length ?? 0) > 0 || (s.moods[k] ?? 0) > 0) { journalStreak++; k = addDays(k, -1); if (journalStreak > 365) break; } }
  const onThisDay = s.journal.filter((e) => e.date.slice(5) === t.slice(5) && e.date !== t)[0]
    ?? [...s.journal].sort((a, b) => a.date.localeCompare(b.date))[0];
  const pixelEntry = pixelDay ? s.journal.find((e) => e.date === pixelDay) : undefined;
  return (
    <div className="space-y-4">
      <ScreenHeader eyebrow="Journal" headline="A year, in small colours." sub={`Mood pixels, three good things, entries and your focus garden. Journaling streak: ${journalStreak} days.`}>
        <button type="button" className={`${btnCls} mt-3`} onClick={() => setWriting(true)}><NotebookPen size={15} /> Write entry</button>
      </ScreenHeader>
      <Card>
        <SectionTitle icon={<Sparkles size={20} className="text-[var(--amber)]" />} title={`Year in pixels · ${year}`} />
        <div className="pb-1">
          <div className="grid w-full grid-flow-col grid-rows-7 gap-[2px] sm:gap-[3px]" role="img" aria-label={`Mood pixel grid for ${year}`}>
            {pixels.map((p) => p.mood && !p.future ? (
              <div key={p.key} title={`${fmtDate(p.key)} · ${MOOD_LABELS[p.mood]}`}
                aria-label={`${fmtDate(p.key)}, mood ${MOOD_LABELS[p.mood]}`}
                onClick={() => setPixelDay(p.key)}
                className="aspect-square w-full min-w-0 rounded-[2px] transition active:scale-125 sm:rounded-[3px]"
                style={{
                  background: MOOD_COLORS[p.mood],
                  outline: p.key === t || p.key === pixelDay ? "2px solid var(--accent)" : "none",
                }} />
            ) : (
              <div key={p.key} aria-hidden
                className="aspect-square w-full min-w-0 rounded-[2px] sm:rounded-[3px]"
                style={{ background: "var(--surface2)", opacity: p.future ? 0.35 : 1 }} />
            ))}
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-[var(--dim)]">
          {[1, 2, 3, 4, 5].map((m) => (
            <span key={m} className="flex items-center gap-1.5">
              <span className="h-3.5 w-3.5 rounded" style={{ background: MOOD_COLORS[m] }} />{MOOD_LABELS[m]}
            </span>
          ))}
          <span className="ml-auto whitespace-nowrap">{Object.keys(s.moods).filter((d) => d.startsWith(String(year))).length} days coloured</span>
        </div>
        <label className="mt-3 flex flex-wrap items-center gap-2 text-sm font-semibold text-[var(--dim)]">
          Inspect a day
          <input aria-label="Inspect a day" type="date" value={pixelDay ?? t} max={t}
            onChange={(e) => { if (e.target.value) setPixelDay(e.target.value); }}
            className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2 py-1.5 text-[var(--text)]" />
          <span className="font-normal">or tap a coloured pixel</span>
        </label>
        {pixelDay && (
          <div className="anim-pop mt-3 rounded-2xl bg-[var(--surface2)] p-3.5">
            <p className="font-semibold text-[var(--text)]">{fmtDate(pixelDay)}{s.moods[pixelDay] ? ` · feeling ${MOOD_LABELS[s.moods[pixelDay]]?.toLowerCase()}` : " · no mood logged"}</p>
            <p className="mt-1 break-words text-[15px] leading-snug text-[var(--dim)]">
              {pixelEntry ? `${pixelEntry.title} — ${pixelEntry.body}` : (s.gratitude[pixelDay]?.join(" · ") || s.moodNotes[pixelDay] || "No entry for this day.")}
            </p>
          </div>
        )}
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <SectionTitle icon={<Heart size={20} className="text-[var(--pink)]" />} title={`Mood, last ${range} days`}
            action={<span className="flex shrink-0 rounded-full bg-[var(--surface2)] p-1">
              {([7, 30] as const).map((r) => (
                <button key={r} type="button" aria-pressed={range === r} aria-label={`Last ${r} days`} onClick={() => setRange(r)}
                  className={`min-h-8 whitespace-nowrap rounded-full px-2.5 py-1 text-[13px] font-semibold ${range === r ? "bg-[var(--text)] text-[var(--bg)]" : "text-[var(--dim)]"}`}>{r}d</button>
              ))}
            </span>} />
          {moodPoints.length > 1 ? (
            <>
              <svg viewBox="0 0 600 170" className="h-auto w-full" role="img" aria-label={`Mood chart, average ${avgMood.toFixed(1)} of 5`}>
                {[1, 2, 3, 4, 5].map((v) => (
                  <g key={v}>
                    <line x1="20" x2="580" y1={150 - (v - 1) * 32} y2={150 - (v - 1) * 32} stroke="var(--border)" strokeWidth="1" />
                    <text x="0" y={154 - (v - 1) * 32} fontSize="11" fill="var(--dim)">{v}</text>
                  </g>
                ))}
                <polyline points={line} fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
                {moodPoints.map((p) => (
                  <circle key={p.d} cx={(p.i / Math.max(1, range - 1)) * 560 + 20} cy={150 - (p.v - 1) * 32} r="4.5" fill={MOOD_COLORS[p.v]} stroke="#fff" strokeWidth="1.5">
                    <title>{fmtDate(p.d)}: {MOOD_LABELS[p.v]}</title>
                  </circle>
                ))}
              </svg>
              <p className="text-base text-[var(--text)]">
                Averaging <strong>{avgMood.toFixed(1)} / 5</strong> — {avgMood >= 3.8 ? "a bright stretch." : avgMood >= 3 ? "steady, with room to glow." : "a heavier stretch. Be gentle with yourself."}
                {moodPoints.length > 0 && <> Best day: <strong>{fmtDate([...moodPoints].sort((a, b) => b.v - a.v)[0]?.d ?? t)}</strong>.</>}
              </p>
            </>
          ) : (
            <p className="text-[var(--dim)]">Pick a mood on the Today screen for a few days and your chart will bloom here.</p>
          )}
        </Card>

        <Card>
          <SectionTitle icon={<Sparkles size={20} className="text-[var(--amber)]" />} title="Three good things" />
          <p className="mb-3 text-sm text-[var(--dim)]">Today, {fmtDate(t)}. Small counts.</p>
          <form onSubmit={(e) => {
            e.preventDefault();
            update((d) => { d.gratitude[t] = good.map((g) => g.trim()).filter(Boolean); });
            toast("Three good things saved");
          }} className="space-y-2">
            {[0, 1, 2].map((i) => (
              <label key={i} className="flex items-center gap-2.5">
                <span className="font-display flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--surface2)] font-extrabold text-[var(--accent)]">{i + 1}</span>
                <input aria-label={`Good thing ${i + 1}`} value={good[i] ?? ""} placeholder={["A good cup of chai…", "Someone was kind…", "A small win…"][i]}
                  onChange={(e) => setGood((g) => { const n = [...g]; n[i] = e.target.value; return n; })} className={inputCls} />
              </label>
            ))}
            <button type="submit" className={`${btnCls} mt-1`}>Save today's three</button>
          </form>
          {pastGratitude.length > 0 && (
            <div className="mt-4 space-y-2.5">
              {pastGratitude.map(([d, items]) => (
                <div key={d} className="rounded-2xl bg-[var(--surface2)] p-3">
                  <p className="text-xs font-bold uppercase tracking-wide text-[var(--dim)]">{fmtDate(d)}</p>
                  <p className="break-words text-base leading-snug text-[var(--text)]">{items.join(" · ")}</p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <SectionTitle icon={<NotebookPen size={20} className="text-[var(--accent)]" />} title="Entries"
            action={<button type="button" className={`${btnCls} text-sm`} onClick={() => setWriting(true)}><Plus size={14} /> Write</button>} />
          <ul className="divide-y divide-[var(--border)]">
            {[...s.journal].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8).map((e) => (
              <li key={e.id}>
                <button type="button" aria-expanded={openEntry === e.id} aria-label={`Entry ${e.title || fmtDate(e.date)}`}
                  onClick={() => setOpenEntry(openEntry === e.id ? null : e.id)} className="flex w-full items-start gap-2.5 py-2.5 text-left">
                  <span className="mt-1.5 h-3 w-3 shrink-0 rounded-full" style={{ background: MOOD_COLORS[e.mood] ?? "var(--surface2)" }} aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-[var(--text)]">{e.title || e.body.split(".")[0]}</span>
                    <span className="block truncate text-sm text-[var(--dim)]">{fmtDate(e.date)} · {MOOD_LABELS[e.mood]}{e.tags.length ? ` · ${e.tags.map((x) => `#${x}`).join(" ")}` : ""}</span>
                    {openEntry === e.id && <span className="mt-1 block whitespace-pre-wrap break-words text-[15px] leading-snug text-[var(--text)]">{e.body}</span>}
                  </span>
                </button>
                {openEntry === e.id && (
                  <button type="button" aria-label={`Delete entry ${e.title}`} className="mb-2 ml-6 min-h-8 px-1 py-1 text-sm font-semibold text-[var(--coral)]"
                    onClick={() => update((d) => { d.journal = d.journal.filter((x) => x.id !== e.id); })}>Delete entry</button>
                )}
              </li>
            ))}
            {s.journal.length === 0 && <li className="py-2 text-[var(--dim)]">No entries yet — the first one is the hardest and the best.</li>}
          </ul>
        </Card>
        <Card>
          <SectionTitle icon={<Sparkles size={20} className="text-[var(--amber)]" />} title="On this day" />
          {onThisDay ? (
            <div className="rounded-2xl bg-[var(--surface2)] p-4">
              <p className="eyebrow">{fmtDate(onThisDay.date)} · {MOOD_LABELS[onThisDay.mood]}</p>
              <p className="font-display mt-1.5 break-words text-xl font-bold leading-tight text-[var(--text)]">{onThisDay.title}</p>
              <p className="mt-1.5 break-words text-base leading-snug text-[var(--dim)]">{onThisDay.body}</p>
            </div>
          ) : <p className="text-[var(--dim)]">Memories will surface here as you write.</p>}
          <p className="mt-3 text-base text-[var(--text)]">Journaling streak: <strong>{journalStreak} days</strong>. Mood here is the same mood as Today — one log, everywhere.</p>
        </Card>
      </div>

      <Card>
        <SectionTitle icon={<Flower2 size={20} className="text-[var(--pink)]" />} title="Focus garden"
          action={<span className="text-sm leading-snug text-[var(--dim)]">{s.focusSessions.length} sessions · {s.focusSessions.reduce((a, f) => a + f.minutes, 0)} focused minutes</span>} />
        <div className="overflow-hidden rounded-2xl" style={{ background: "linear-gradient(180deg,var(--scene-a),var(--scene-b))" }}>
          <svg viewBox="0 0 640 210" className="block h-auto w-full" role="img" aria-label={`Focus garden with ${flowers.length} flowers`}>
            <circle cx="578" cy="38" r="24" fill="#c9a24d" opacity="0.9" />
            <ellipse cx="110" cy="42" rx="52" ry="16" fill="#ffffff" opacity="0.85" />
            <ellipse cx="330" cy="30" rx="64" ry="15" fill="#ffffff" opacity="0.7" />
            <path d="M0 188 Q 160 168 320 186 T 640 184 V210 H0 Z" fill="#a9bfa5" />
            <path d="M0 198 Q 200 184 400 196 T 640 194 V210 H0 Z" fill="#8aa98d" />
            {flowers.map((f, i) => (
              <Flower key={f.id} x={36 + i * (568 / Math.max(flowers.length - 1, 1))} h={44 + Math.min(70, f.minutes * 1.4)}
                color={FLOWER_COLORS[i % FLOWER_COLORS.length] ?? "#a85d72"} delay={i * 60} />
            ))}
            {flowers.length === 0 && (
              <text x="320" y="130" textAnchor="middle" fontSize="17" fill="#3d5a48">Finish a focus session on Today and your first flower will grow here.</text>
            )}
          </svg>
        </div>
        <p className="mt-3 flex items-start gap-2 text-base leading-snug text-[var(--text)] sm:items-center">
          <Sprout size={18} className="mt-0.5 shrink-0 text-[var(--teal)] sm:mt-0" />
          <span className="min-w-0">Every completed focus session plants a flower — taller for longer sessions.</span>
        </p>
      </Card>
      {writing && (
        <Modal title="Write entry" onClose={() => setWriting(false)}>
          <form onSubmit={(e) => {
            e.preventDefault();
            if (!wBody.trim()) return;
            update((d) => {
              d.journal.unshift({ id: uid(), date: t, title: wTitle.trim(), body: wBody.trim(), mood: wMood, tags: wTags.split(",").map((x) => x.trim().replace(/^#/, "")).filter(Boolean) });
              d.moods[t] = wMood;
            });
            setWTitle(""); setWBody(""); setWTags("");
            setWriting(false);
            toast("Entry saved — today's pixel coloured");
          }} className="space-y-3">
            <input aria-label="Entry title" value={wTitle} onChange={(e) => setWTitle(e.target.value)} placeholder="Title (optional)" className={inputCls} />
            <textarea aria-label="Entry body" rows={6} value={wBody} onChange={(e) => setWBody(e.target.value)}
              placeholder="Dear today…" className={`${inputCls} resize-y leading-relaxed`} />
            <div>
              <p className="mb-1.5 text-sm font-semibold text-[var(--dim)]">Mood</p>
              <div className="flex gap-1.5" role="radiogroup" aria-label="Entry mood">
                {[1, 2, 3, 4, 5].map((m) => (
                  <button key={m} type="button" role="radio" aria-checked={wMood === m} aria-label={`Mood ${MOOD_LABELS[m]}`} onClick={() => setWMood(m)}
                    className={`min-h-10 min-w-0 flex-1 whitespace-nowrap rounded-xl px-1 py-2 text-[13px] font-semibold ${wMood === m ? "text-white" : "bg-[var(--surface2)] text-[var(--dim)]"}`}
                    style={wMood === m ? { background: MOOD_COLORS[m] } : undefined}>{MOOD_LABELS[m]}</button>
                ))}
              </div>
            </div>
            <input aria-label="Entry tags" value={wTags} onChange={(e) => setWTags(e.target.value)} placeholder="Tags, comma separated" className={inputCls} />
            <button type="submit" className={`${btnCls} w-full`} disabled={!wBody.trim()}>Save entry</button>
          </form>
        </Modal>
      )}
    </div>
  );
}
