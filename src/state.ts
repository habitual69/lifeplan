// Planner document model + demo seed built around the real today.
// Everything is plain JSON so the whole document persists as one
// localStorage entry (see storage.ts).

export type Kind = "Work" | "Me" | "Family" | "Health" | "Money" | "Trips";
export const KINDS: Kind[] = ["Work", "Me", "Family", "Health", "Money", "Trips"];
export const KIND_COLORS: Record<Kind, string> = {
  Work: "#546a84", Me: "#a85d72", Family: "#a85a3a", Health: "#2f7a6c", Money: "#8f6b1f", Trips: "#4f738a",
};
export interface SubTask { id: string; label: string; done: boolean }
export interface Task { id: string; title: string; done: boolean; priority: boolean; date: string; note?: string; subtasks?: SubTask[]; kind?: Kind }
export interface Block { id: string; title: string; start: number; dur: number; color: string; place?: string; kind?: Kind }
export interface Habit { id: string; name: string; color: string; log: Record<string, boolean> }
export interface Goal { id: string; title: string; target: number; current: number; unit: string; color: string; category?: Kind; deadline?: string; milestones?: PackItem[]; notes?: string }
export interface PackItem { id: string; label: string; done: boolean }
export interface Trip { id: string; place: string; date: string; note: string; hue: number; packing: PackItem[]; endDate?: string; budget?: number; companions?: string; bookings?: string[] }
export interface Bill { id: string; name: string; amount: number; due: string; paid: boolean; kind?: "bill" | "subscription" }
export interface Jar { id: string; name: string; target: number; saved: number; color: string; tripPlace?: string }
export interface Expense { id: string; label: string; amount: number; category: string; date: string }
export interface Birthday { id: string; name: string; month: number; day: number; relation: string; gift?: string }
export interface Plant { id: string; name: string; species: string; lastWatered: string; everyDays: number }
export interface Contact { id: string; name: string; lastContact: string; everyDays: number }
export interface ShopItem { id: string; label: string; done: boolean; who?: string; list?: string }
export interface Book { id: string; title: string; author: string; pages: number; current: number; color: string; status: "reading" | "shelf" | "done" | "wishlist"; rating?: number; notes?: string }
export interface CalEvent { id: string; title: string; date: string; time: string; kind?: Kind; place?: string; dur?: number }
export interface Workout { id: string; label: string; date: string; minutes: number }
export interface Meal { id: string; day: string; label: string; ingredients: string[] }
export interface FocusSession { id: string; date: string; minutes: number }
export interface DayNote { id: string; text: string; date: string; time: string }
export interface JournalEntry { id: string; date: string; title: string; body: string; mood: number; tags: string[] }
export interface Member { id: string; name: string; role: string; status: string; points: number; color: string }
export interface Rotation { id: string; label: string; order: string[]; index: number }
export interface Supplement { id: string; name: string; time: string; doneDate: string }
export interface FoodLog { id: string; date: string; label: string; type: string; calories: number; protein: number }
export interface Exercise { id: string; name: string; sets: number; reps: string; doneSets: number; muscle: string; date: string }
export interface Quote { id: string; text: string; book: string }

export interface PlannerState {
  version: 1;
  name: string;
  dark: boolean | null;
  tasks: Task[];
  blocks: Block[];
  habits: Habit[];
  water: Record<string, number>;
  waterGoal: number;
  steps: Record<string, number>;
  stepGoal: number;
  sleep: { bed: string; wake: string };
  workouts: Workout[];
  meals: Meal[];
  expenses: Expense[];
  bills: Bill[];
  jars: Jar[];
  dailyBudget: number;
  goals: Goal[];
  trips: Trip[];
  birthdays: Birthday[];
  choreMembers: string[];
  choreHistory: { id: string; chore: string; who: string; date: string }[];
  shopping: ShopItem[];
  contacts: Contact[];
  plants: Plant[];
  books: Book[];
  readingLog: Record<string, number>;
  readingGoalPages: number;
  moods: Record<string, number>;
  gratitude: Record<string, string[]>;
  focusSessions: FocusSession[];
  events: CalEvent[];
  notes: string;
  dayNotes: DayNote[];
  journal: JournalEntry[];
  members: Member[];
  household: string;
  rotations: Rotation[];
  supplements: Supplement[];
  weightLog: { date: string; kg: number }[];
  sleepLog: { date: string; hours: number; quality: number }[];
  foodLog: FoodLog[];
  exercises: Exercise[];
  quotes: Quote[];
  intentions: PackItem[];
  reflection: string;
  income: Record<string, number>;
  catBudgets: Record<string, number>;
  moodNotes: Record<string, string>;
  tomorrowFirst: string;
  weatherIdx: number;
  readingMinutes: Record<string, number>;
}

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

// Colors saved before the calm-palette redesign, mapped to their muted
// equivalents so existing data matches the new look on load.
const LEGACY_COLORS: Record<string, string> = {
  "#6d28d9": "#546a84", "#a78bfa": "#68788f", "#0ea5a4": "#2f7a6c",
  "#ff6b5e": "#a85a3a", "#f59e0b": "#8f6b1f", "#38bdf8": "#4f738a",
  "#ec4899": "#a85d72", "#34d399": "#52755d",
};

export function normalizeColors(input: PlannerState): PlannerState {
  const s = input as PlannerState & Record<string, unknown>;
  const t = todayKey();
  for (const list of [s.blocks, s.habits, s.goals, s.jars, s.books]) {
    for (const item of list ?? []) {
      const mapped = LEGACY_COLORS[(item.color ?? "").toLowerCase()];
      if (mapped) item.color = mapped;
    }
  }
  s.dayNotes ??= [
    { id: uid(), text: "Open the pitch with the customer quote, not the chart.", date: t, time: "08:12" },
    { id: uid(), text: "Chapter ends at the harbour — keep tonight's session short.", date: t, time: "09:05" },
    { id: uid(), text: "Morning walk before messages.", date: addDays(t, 1), time: "07:00" },
  ];
  s.journal ??= [
    { id: uid(), date: addDays(t, -1), title: "A steadier day", body: "Finished the tricky task, called home, and the evening walk cleared my head. Small things, done in order.", mood: 4, tags: ["work", "family"] },
    { id: uid(), date: addDays(t, -4), title: "Notes to self", body: "Protect the first hour. No inbox before the top task is moving.", mood: 3, tags: ["focus"] },
    { id: uid(), date: addDays(t, -9), title: "Weekend reset", body: "Slow coffee, balcony plants, and a long chapter. Exactly the pace I needed.", mood: 5, tags: ["rest", "reading"] },
  ];
  s.members ??= [
    { id: uid(), name: s.name || "Alex", role: "You", status: "Deep work until lunch", points: 142, color: "#2f7a6c" },
    { id: uid(), name: "Priya", role: "Partner", status: "At the studio", points: 128, color: "#a85d72" },
    { id: uid(), name: "Rohan", role: "Flatmate", status: "On dishes tonight", points: 96, color: "#546a84" },
    { id: uid(), name: "Mom", role: "Family", status: "Call due this week", points: 84, color: "#8f6b1f" },
  ];
  s.household ??= "Home";
  s.rotations ??= [
    { id: uid(), label: "Cooking", order: ["Alex", "Priya", "Rohan"], index: 0 },
    { id: uid(), label: "Bins & recycling", order: ["Rohan", "Alex", "Priya"], index: 1 },
    { id: uid(), label: "Bathroom clean", order: ["Priya", "Rohan", "Alex"], index: 2 },
  ];
  s.supplements ??= [
    { id: uid(), name: "Vitamin D", time: "08:00", doneDate: t },
    { id: uid(), name: "Omega-3", time: "13:00", doneDate: "" },
    { id: uid(), name: "Magnesium", time: "22:00", doneDate: "" },
  ];
  s.weightLog ??= Array.from({ length: 8 }, (_, i) => ({ date: addDays(t, -7 * (7 - i)), kg: Math.round((74.6 - i * 0.22 + (i % 3) * 0.15) * 10) / 10 }));
  s.sleepLog ??= Array.from({ length: 7 }, (_, i) => ({ date: addDays(t, i - 6), hours: [6.8, 7.4, 7.1, 6.5, 7.8, 8.2, 7.5][i] ?? 7, quality: [72, 84, 79, 68, 88, 92, 85][i] ?? 80 }));
  s.foodLog ??= [
    { id: uid(), date: t, label: "Poha + curd bowl", type: "Breakfast", calories: 420, protein: 14 },
    { id: uid(), date: t, label: "Dal, rice & sabzi", type: "Lunch", calories: 640, protein: 24 },
  ];
  s.exercises ??= [
    { id: uid(), name: "Goblet squat", sets: 3, reps: "10", doneSets: 2, muscle: "Legs", date: t },
    { id: uid(), name: "Push-ups", sets: 3, reps: "12", doneSets: 1, muscle: "Chest", date: t },
    { id: uid(), name: "Bent-over row", sets: 3, reps: "10 / side", doneSets: 0, muscle: "Back", date: t },
    { id: uid(), name: "Plank", sets: 3, reps: "40s", doneSets: 0, muscle: "Core", date: t },
  ];
  s.quotes ??= [
    { id: uid(), text: "Attention is the rarest and purest form of generosity.", book: "Reading notes" },
    { id: uid(), text: "You do not rise to the level of your goals; you fall to the level of your systems.", book: "Atomic Habits" },
  ];
  s.intentions ??= [
    { id: uid(), label: "Ship the pitch deck draft", done: false },
    { id: uid(), label: "Three walks before dinner", done: false },
    { id: uid(), label: "One phone-free evening", done: true },
  ];
  s.reflection ??= "";
  if (!s.income) {
    s.income = {};
    for (let i = 5; i >= 0; i--) { const d = new Date(); d.setMonth(d.getMonth() - i); s.income[`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`] = 85000 + (5 - i) * 1500; }
  }
  s.catBudgets ??= { Food: 12000, Travel: 6000, Home: 8000, Fun: 5000, Health: 4000, Work: 3000, Other: 3000 };
  s.moodNotes ??= {};
  s.tomorrowFirst ??= "";
  s.weatherIdx ??= 0;
  s.readingMinutes ??= { [t]: 25 };
  for (const task of s.tasks ?? []) { task.subtasks ??= []; task.note ??= ""; task.kind ??= task.priority ? "Work" : "Me"; }
  const firstTask = (s.tasks ?? [])[0];
  if (firstTask && !(firstTask.subtasks?.length)) firstTask.subtasks = [
    { id: uid(), label: "Outline the three sections", done: true },
    { id: uid(), label: "Add the customer quote slide", done: false },
    { id: uid(), label: "Send for a quick review", done: false },
  ];
  const places = ["Home", "Desk · focus mode", "Kitchen + balcony", "Studio", "Park", "Reading chair"];
  (s.blocks ?? []).forEach((b, i) => { b.place ??= places[i % places.length]; b.kind ??= KINDS[i % KINDS.length]; });
  (s.goals ?? []).forEach((g, i) => {
    g.category ??= (["Me", "Money", "Health", "Work", "Me"] as Kind[])[i % 5];
    g.deadline ??= addDays(t, 60 + i * 30);
    g.notes ??= "";
    g.milestones ??= [
      { id: uid(), label: "First quarter done", done: g.current >= g.target / 4 },
      { id: uid(), label: "Halfway there", done: g.current >= g.target / 2 },
      { id: uid(), label: "Final push", done: false },
    ];
  });
  (s.trips ?? []).forEach((tr, i) => {
    tr.endDate ??= addDays(tr.date, 3 + i);
    tr.budget ??= [25000, 18000, 15000][i % 3];
    tr.companions ??= i === 0 ? "Priya" : "Family";
    tr.bookings ??= ["Stay booked", "Train / flight to confirm"];
  });
  (s.bills ?? []).forEach((b) => { b.kind ??= /internet|gym|phone/i.test(b.name) ? "subscription" : "bill"; });
  (s.jars ?? []).forEach((j) => { if (/goa/i.test(j.name)) j.tripPlace ??= "Goa"; });
  (s.birthdays ?? []).forEach((b) => { b.gift ??= ""; });
  (s.shopping ?? []).forEach((x, i) => { x.who ??= ["Alex", "Priya", "Rohan"][i % 3]; x.list ??= "Groceries"; });
  (s.books ?? []).forEach((b, i) => { b.rating ??= b.status === "done" ? 4 + (i % 2) : 0; b.notes ??= ""; });
  if (!(s.books ?? []).some((b) => b.status === "wishlist")) s.books?.push({ id: uid(), title: "The Making of Prince of Persia", author: "Jordan Mechner", pages: 320, current: 0, color: "#68788f", status: "wishlist", rating: 0, notes: "" });
  (s.events ?? []).forEach((e, i) => { e.kind ??= KINDS[i % KINDS.length]; e.place ??= ""; e.dur ??= 60; });
  return s as PlannerState;
}

export function dkey(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}
export const todayKey = () => dkey(new Date());
export function addDays(key: string, n: number): string {
  const d = new Date(`${key}T00:00:00`);
  d.setDate(d.getDate() + n);
  return dkey(d);
}
export function daysBetween(a: string, b: string): number {
  return Math.round((new Date(`${b}T00:00:00`).getTime() - new Date(`${a}T00:00:00`).getTime()) / 86400000);
}
export function fmtDate(key: string): string {
  return new Date(`${key}T00:00:00`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
}
export const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");
export const MOOD_LABELS = ["", "Rough", "Low", "Okay", "Good", "Great"];
export const MOOD_COLORS = ["", "#5f6e78", "#4f738a", "#68788f", "#52755d", "#8f6b1f"];
export const CATEGORIES = ["Food", "Travel", "Home", "Fun", "Health", "Work", "Other"];
export const CAT_COLORS: Record<string, string> = {
  Food: "#a85a3a", Travel: "#4f738a", Home: "#8f6b1f", Fun: "#a85d72",
  Health: "#52755d", Work: "#68788f", Other: "#7d8a90",
};

// Deterministic pseudo-random so the seed looks organic but stable.
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

export function seedState(): PlannerState {
  const t = todayKey();
  const r = rng(20261220);

  const moods: Record<string, number> = {};
  const readingLog: Record<string, number> = {};
  const water: Record<string, number> = {};
  const steps: Record<string, number> = {};
  for (let i = 0; i < 340; i++) {
    const k = addDays(t, -i);
    if (r() > 0.18) moods[k] = Math.min(5, Math.max(1, Math.round(3.4 + (r() - 0.5) * 2.6)));
    if (i < 84 && r() > 0.3) readingLog[k] = Math.round(4 + r() * 26);
    if (i < 14) {
      water[k] = Math.round(3 + r() * 6);
      steps[k] = Math.round(2800 + r() * 7200);
    }
  }
  water[t] = 3;
  steps[t] = 3240;
  readingLog[t] = 12;

  const habitLog = (p: number, streakTail: number) => {
    const log: Record<string, boolean> = {};
    for (let i = 1; i < 60; i++) if (r() < p) log[addDays(t, -i)] = true;
    for (let i = 1; i <= streakTail; i++) log[addDays(t, -i)] = true;
    return log;
  };

  const monthStart = t.slice(0, 8) + "01";
  const expSeed: [string, number, string, number][] = [
    ["Groceries — weekly run", 1840, "Food", 2], ["Metro card recharge", 500, "Travel", 3],
    ["Coffee with a friend", 420, "Fun", 4], ["Electricity top-up", 960, "Home", 5],
    ["New running shoes", 2999, "Health", 6], ["Lunch out", 650, "Food", 1],
    ["Book order", 899, "Fun", 7], ["Cab to airport", 780, "Travel", 8],
    ["Pharmacy", 340, "Health", 2], ["Cloud storage plan", 149, "Work", 9],
    ["Vegetables & fruit", 560, "Food", 0], ["Movie tickets", 700, "Fun", 10],
    ["Internet bill share", 799, "Home", 11], ["Stationery", 260, "Work", 12],
  ];
  const expenses: Expense[] = expSeed
    .map(([label, amount, category, back]) => ({
      id: uid(), label, amount, category,
      date: addDays(t, -back) >= monthStart ? addDays(t, -back) : monthStart,
    }))
    .sort((a, b) => b.date.localeCompare(a.date));

  const focusSessions: FocusSession[] = [];
  for (let i = 0; i < 26; i++) {
    focusSessions.push({ id: uid(), date: addDays(t, -Math.floor(r() * 45)), minutes: [15, 25, 25, 40, 50][Math.floor(r() * 5)] ?? 25 });
  }

  const now = new Date();
  const bday = (name: string, inDays: number, relation: string): Birthday => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + inDays);
    return { id: uid(), name, month: d.getMonth() + 1, day: d.getDate(), relation };
  };

  return normalizeColors({
    version: 1,
    name: "Alex",
    dark: null,
    tasks: [
      { id: uid(), title: "Finish the pitch deck draft", done: false, priority: true, date: t },
      { id: uid(), title: "Call the bank about the card limit", done: false, priority: true, date: t },
      { id: uid(), title: "30-minute evening walk", done: false, priority: true, date: t },
      { id: uid(), title: "Reply to Priya's email", done: true, priority: false, date: t },
      { id: uid(), title: "Water the balcony plants", done: false, priority: false, date: t },
      { id: uid(), title: "Book train tickets for the trip", done: false, priority: false, date: addDays(t, 1) },
      { id: uid(), title: "Review weekly budget", done: false, priority: false, date: addDays(t, 2) },
    ],
    blocks: [
      { id: uid(), title: "Morning routine", start: 7 * 60, dur: 60, color: "#8f6b1f" },
      { id: uid(), title: "Deep work: pitch deck", start: 9 * 60 + 30, dur: 120, color: "#546a84" },
      { id: uid(), title: "Lunch + short walk", start: 13 * 60, dur: 60, color: "#2f7a6c" },
      { id: uid(), title: "Calls & messages", start: 15 * 60, dur: 60, color: "#4f738a" },
      { id: uid(), title: "Gym / walk", start: 18 * 60 + 30, dur: 60, color: "#a85a3a" },
      { id: uid(), title: "Reading & wind down", start: 21 * 60 + 30, dur: 60, color: "#a85d72" },
    ],
    habits: [
      { id: uid(), name: "Read", color: "#a85d72", log: { ...habitLog(0.75, 6), [t]: true } },
      { id: uid(), name: "Walk 8k steps", color: "#2f7a6c", log: habitLog(0.6, 3) },
      { id: uid(), name: "No sugar", color: "#8f6b1f", log: habitLog(0.55, 2) },
      { id: uid(), name: "Meditate 10 min", color: "#68788f", log: { ...habitLog(0.7, 9), [t]: true } },
      { id: uid(), name: "Write journal", color: "#4f738a", log: habitLog(0.5, 1) },
    ],
    water, waterGoal: 8,
    steps, stepGoal: 8000,
    sleep: { bed: "23:00", wake: "06:30" },
    workouts: [
      { id: uid(), label: "Morning walk", date: addDays(t, -1), minutes: 35 },
      { id: uid(), label: "Strength — upper body", date: addDays(t, -2), minutes: 50 },
      { id: uid(), label: "Yoga & stretch", date: addDays(t, -4), minutes: 25 },
    ],
    meals: [
      { id: uid(), day: "Mon", label: "Dal, rice & sabzi", ingredients: ["Toor dal", "Spinach", "Tomatoes"] },
      { id: uid(), day: "Tue", label: "Veg pulao + raita", ingredients: ["Basmati rice", "Peas", "Curd"] },
      { id: uid(), day: "Wed", label: "Chole & jeera rice", ingredients: ["Chickpeas", "Onions", "Ginger"] },
      { id: uid(), day: "Thu", label: "Paneer bhurji & roti", ingredients: ["Paneer", "Capsicum", "Atta"] },
      { id: uid(), day: "Fri", label: "Khichdi & papad", ingredients: ["Moong dal", "Rice", "Ghee"] },
    ],
    expenses,
    bills: [
      { id: uid(), name: "Rent", amount: 18000, due: addDays(t, 4), paid: false },
      { id: uid(), name: "Electricity", amount: 1240, due: addDays(t, 2), paid: false },
      { id: uid(), name: "Internet (fiber)", amount: 799, due: addDays(t, 9), paid: false },
      { id: uid(), name: "Phone recharge", amount: 349, due: addDays(t, -3), paid: true },
      { id: uid(), name: "Gym membership", amount: 1500, due: addDays(t, 14), paid: false },
    ],
    jars: [
      { id: uid(), name: "Rainy-day fund", target: 50000, saved: 38500, color: "#4f738a" },
      { id: uid(), name: "New laptop", target: 90000, saved: 42000, color: "#68788f" },
      { id: uid(), name: "Goa trip", target: 25000, saved: 18750, color: "#8f6b1f" },
    ],
    dailyBudget: 1200,
    goals: [
      { id: uid(), title: "Read 24 books", target: 24, current: 15, unit: "books", color: "#a85d72" },
      { id: uid(), title: "Save ₹2 lakh", target: 200000, current: 128000, unit: "₹", color: "#2f7a6c" },
      { id: uid(), title: "Run 500 km", target: 500, current: 286, unit: "km", color: "#a85a3a" },
      { id: uid(), title: "Ship 6 side projects", target: 6, current: 4, unit: "projects", color: "#546a84" },
      { id: uid(), title: "Learn Spanish — 200 lessons", target: 200, current: 64, unit: "lessons", color: "#8f6b1f" },
    ],
    trips: [
      {
        id: uid(), place: "Goa", date: addDays(t, 21), note: "Beach mornings, no laptop.", hue: 190,
        packing: [
          { id: uid(), label: "Sunscreen", done: true }, { id: uid(), label: "Swim shorts", done: false },
          { id: uid(), label: "Charger + power bank", done: false }, { id: uid(), label: "Sunglasses", done: true },
          { id: uid(), label: "Paperback for the flight", done: false },
        ],
      },
      {
        id: uid(), place: "Udaipur", date: addDays(t, 48), note: "Lake palace at sunrise.", hue: 24,
        packing: [
          { id: uid(), label: "Camera", done: false }, { id: uid(), label: "Light jacket", done: false },
          { id: uid(), label: "Walking shoes", done: false },
        ],
      },
      {
        id: uid(), place: "Coorg", date: addDays(t, 90), note: "Coffee estates & mist.", hue: 140,
        packing: [{ id: uid(), label: "Rain jacket", done: false }],
      },
    ],
    birthdays: [bday("Mom", 6, "Family"), bday("Priya", 13, "Friend"), bday("Dad", 34, "Family"), bday("Rohan", 57, "Friend")],
    choreMembers: ["Alex", "Priya", "Rohan", "Mom"],
    choreHistory: [{ id: uid(), chore: "Dishes", who: "Rohan", date: addDays(t, -1) }],
    shopping: [
      { id: uid(), label: "Milk (1L)", done: false },
      { id: uid(), label: "Eggs — dozen", done: false },
      { id: uid(), label: "Brown bread", done: true },
      { id: uid(), label: "Dish soap", done: false },
    ],
    contacts: [
      { id: uid(), name: "Mom & Dad", lastContact: addDays(t, -2), everyDays: 3 },
      { id: uid(), name: "College best friend", lastContact: addDays(t, -19), everyDays: 14 },
      { id: uid(), name: "Old mentor", lastContact: addDays(t, -40), everyDays: 30 },
    ],
    plants: [
      { id: uid(), name: "Monty", species: "Monstera", lastWatered: addDays(t, -3), everyDays: 4 },
      { id: uid(), name: "Spike", species: "Snake plant", lastWatered: addDays(t, -9), everyDays: 12 },
      { id: uid(), name: "Sunny", species: "Money plant", lastWatered: addDays(t, -1), everyDays: 3 },
    ],
    books: [
      { id: uid(), title: "The Lantern Keeper", author: "A. Rahman", pages: 342, current: 187, color: "#8f6b1f", status: "reading" },
      { id: uid(), title: "Atomic Habits", author: "James Clear", pages: 320, current: 320, color: "#2f7a6c", status: "done" },
      { id: uid(), title: "Sapiens", author: "Yuval Noah Harari", pages: 443, current: 443, color: "#a85a3a", status: "done" },
      { id: uid(), title: "Deep Work", author: "Cal Newport", pages: 304, current: 0, color: "#546a84", status: "shelf" },
      { id: uid(), title: "The Design of Everyday Things", author: "Don Norman", pages: 368, current: 0, color: "#4f738a", status: "shelf" },
      { id: uid(), title: "Ikigai", author: "Héctor García", pages: 208, current: 0, color: "#a85d72", status: "shelf" },
    ],
    readingLog, readingGoalPages: 20,
    moods,
    gratitude: {
      [addDays(t, -1)]: ["A slow morning coffee", "Finished a tricky task", "Called home"],
    },
    focusSessions,
    events: [
      { id: uid(), title: "Team standup", date: t, time: "10:00" },
      { id: uid(), title: "Dentist appointment", date: addDays(t, 3), time: "11:30" },
      { id: uid(), title: "Dinner with Priya", date: addDays(t, 5), time: "20:00" },
      { id: uid(), title: "Project demo", date: addDays(t, 8), time: "16:00" },
    ],
    notes: "Ideas: weekend photo walk, learn to make filter coffee properly, plan a no-phone Sunday.",
  } as PlannerState);
}

export function habitStreak(h: Habit): number {
  let n = 0;
  let k = todayKey();
  if (!h.log[k]) k = addDays(k, -1);
  while (h.log[k]) { n++; k = addDays(k, -1); }
  return n;
}

export function nextBirthday(b: Birthday): { date: string; inDays: number } {
  const now = new Date();
  const thisYear = new Date(now.getFullYear(), b.month - 1, b.day);
  const target = thisYear >= new Date(now.getFullYear(), now.getMonth(), now.getDate())
    ? thisYear
    : new Date(now.getFullYear() + 1, b.month - 1, b.day);
  const date = dkey(target);
  return { date, inDays: daysBetween(todayKey(), date) };
}
