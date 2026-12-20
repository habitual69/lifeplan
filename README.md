# Life Planner

A calm, mobile-first personal planner that keeps your whole life in one
place: today, calendar, plans, health, money, family, library, and journal.
Everything is connected — logging reading pages ticks your Read habit, meal
plans fill the shopping list, paying a bill clears it from the calendar, and
focus sessions grow your journal garden.

Flat colors with only very subtle, near-solid tonal washes, a warm-paper
light theme, a deep-charcoal dark mode, and layouts checked down to small
phone widths.

## Screenshots

<!-- Add screenshots here, e.g. docs/today.png, docs/money.png.
     Suggested: Today (light + dark), Calendar, Money, Journal — phone width. -->

_Screenshots coming soon._

## Features

### Today

- Animated sky hero with a live 24-hour day dial, clock, and tap-to-cycle
  weather/sky states (demo simulation, not live weather)
- Tap-to-log tiles for water, steps, reading pages, and spending
- Draggable day timeline, Top 3 priorities, expandable tasks with subtasks
- Focus timer, habit streaks, mood picker, and a "needs attention" list

### Calendar

- Month view with category filters; tasks, bills, trips, birthdays, and
  goals from every module land here automatically
- "To schedule" tray you can drag onto a day (or tap to place)
- Coming-up list, month-at-a-glance summary, and a week view with
  drag-to-move and resize

### Plans

- Yearly goals as flags climbing a mountain, with a goal detail editor
  (deadlines, milestones, notes)
- Trip postcards that flip over to packing lists, budgets, and bookings
- This Week planner, week-balance view, and a 5-step weekly review wizard

### Health

- Activity rings, water bottle tracker, step logging
- Gym session with sets/reps and a muscle map, workout history
- Sleep arc and last-7-nights view, meal plan (ingredients flow into the
  Family shopping list), today's plate, weight trend, and supplements

### Money

- Monthly spending overview, bills and subscriptions, savings jars
  (including a trip jar linked to Plans)
- Income vs. spending over 6 months, budgets by category, and a searchable
  transaction history
- Amounts are shown in ₹ (INR) with Indian digit grouping

### Family

- Household member tiles, chore rotations, and a spinning chore wheel with
  a weekly leaderboard
- Birthdays, shared shopping lists (per-person, per-list), keep-in-touch
  call reminders, and plant care

### Library

- Currently-reading progress, bookshelf, and wishlist
- 12-week reading heatmap, reading stats, session logger, book details with
  ratings/notes, and saved quotes

### Journal

- Year-in-pixels mood grid, mood trend, "three good things" gratitude log
- Journal entries, on-this-day, journaling streak, and a focus garden that
  grows with your focus sessions

### Everywhere

- **Quick add** (button or press `N`): type naturally — "Drink water",
  "Read 20 pages", "Spent ₹450 on lunch", "Dinner tomorrow at 8pm",
  "Buy milk", "Mood good" — with a live preview of where it will land,
  type chips, and a simple form fallback
- **Command bar** (`Ctrl`/`⌘` + `K`): jump to any screen or common action
- **Notes drawer**: today/tomorrow day notes plus a scratchpad
- **Close the day**: an end-of-day summary with mood and tomorrow's first
  step, which becomes a priority task for tomorrow
- Gentle ambient household toasts (labelled demo simulation), one-click
  dark mode, hash-based screen links (e.g. `#money`), and full keyboard
  dismissal with `Esc`

## Run locally

Requires Node.js 20+ (developed with Node 24) and npm.

```bash
npm install
npm run dev
```

Then open the URL Vite prints (by default <http://localhost:5173>).

Other scripts:

```bash
npm run typecheck   # TypeScript check only
npm run build       # typecheck + production build into dist/
npm run preview     # serve the production build locally
```

## Build & deploy

```bash
npm run build
```

This produces a fully static site in `dist/`. Deploy that folder to any
static host — GitHub Pages, Netlify, Vercel, Cloudflare Pages, or a plain
web server. The Vite `base` is set to `./`, so the build works from a
subpath (such as a GitHub Pages project site) as well as a domain root.
No server, database, or environment variables are needed.

## Data & storage

- All data lives in your browser's `localStorage` under the key
  `life-planner-state-v1`. Nothing is sent anywhere; there is no account
  and no backend.
- On first open the app seeds editable demo data built around today's date
  (a generic household, tasks, bills, books, and so on) so every screen has
  something to explore. Edit or delete anything to make it yours — your
  changes save automatically.
- To start over, use **Reset demo data** in the footer, or clear the
  `life-planner-state-v1` key in your browser's storage.
- Because storage is per-browser, data does not sync across devices, and
  clearing site data removes it.

## Tech stack

- [React 19](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite 7](https://vite.dev/) for dev server and builds
- [Tailwind CSS 4](https://tailwindcss.com/) (with `tailwindcss-safe-area`
  for phone safe-area insets)
- [Lucide](https://lucide.dev/) icons
- Fonts: Newsreader + Outfit via Google Fonts (falls back to system fonts
  offline)

The app is a single-page client app: `src/App.tsx` holds the shell
(quick add, command bar, notes drawer, close-the-day), `src/state.ts` the
data model and demo seed, `src/storage.ts` the localStorage persistence,
and the screens live in `src/today.tsx`, `src/calendar.tsx`,
`src/screens2.tsx` (Plans/Health/Money), `src/screens3.tsx`
(Family/Library/Journal), with shared pieces in `src/ui.tsx` and
`src/extras.tsx`.

## License

[MIT](LICENSE).

This is an original implementation, written from scratch; all demo data,
copy, and artwork in the app are its own.
