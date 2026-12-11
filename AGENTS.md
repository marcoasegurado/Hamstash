# AGENTS.md — Hamstash
 
Instructions for the AI coding agent (Opencode). Read this file and `PLAN.md` before doing anything.
 
## 1. Project
 
**Hamstash** is a free Android (and iPhone-compatible) expense and allowance tracker, built as a practice project.
The user logs in, records expenses and income, and sees how much of their allowance is left until the next one.
 
- Platform: mobile app (Expo / React Native). Tested on an **Android phone** with Expo Go.
- Currency: **Philippine peso (₱) only**. Format as `₱1,250.00` (use `Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' })`).
- Data is **synced online** (Supabase). Login is **username + password**; each account keeps a real email for password recovery.
- Everything must stay **free** (free tiers only) and live on **GitHub**.
### Version 1 features
- Username + password sign up, login, logout (the email is stored for password recovery, never used to log in)
- Forgot password (the reset link is emailed to the account's real email) and change password in Settings
- Add / edit / delete expenses and income (amount, category, date, note)
- Default categories + custom categories (add, edit, delete)
- Allowance tracker: user enters allowance amount and next allowance date; app shows the available balance (allowance + income) and days to go
- Screens: Login, Sign up, Home, Add transaction, History, Categories, Settings
### Out of scope for v1 (do NOT build unless asked)
Monthly budget warnings, charts/reports, receipt photos, Google sign-in, offline writes (offline reads exist in v2), multiple currencies, push notifications.
 
## 2. Tech stack
 
| Area | Choice |
|---|---|
| App | Expo (latest SDK), React Native, **TypeScript (strict)** |
| Navigation | `expo-router` (file-based), bottom tabs: Home, History, Categories, Settings |
| Backend | **Supabase** (Auth + Postgres) via `@supabase/supabase-js` |
| Session storage | `@react-native-async-storage/async-storage` |
| Animations | `react-native-reanimated` (Lottie only if asked) |
| Icons | `lucide-react-native` + `react-native-svg` |
| Font | **Inter** via `@expo-google-fonts/inter` (Regular, Medium, SemiBold, Bold) |
| Gestures | `react-native-gesture-handler` (swipe to delete) |
| Date picking | `@react-native-community/datetimepicker` |
| Local reminders | `expo-notifications` (scheduled on the phone, no server) |
 
Ask before adding any library that is not listed here.
 
## 3. Design reference (Figma MCP)
 
**Always match the Figma design.** Use the Figma MCP tools in Opencode to read the design before building each screen.
 
- File: https://www.figma.com/design/1mN976aYTk6iNMi00rhAtV/Hamstash-UI?t=XtM5pRidQBhef5hr-0
- `fileKey`: `1mN976aYTk6iNMi00rhAtV`
| Screen | Node ID | Status |
|---|---|---|
| Login | `1:2` | Designed |
| Sign up | `2:2` | Designed |
| Home | `4:2` | Designed |
| Add transaction | `27:2` | Designed |
| History | `31:2` | Designed |
| Categories | `33:2` | Designed |
| Settings | `34:2` | Designed |
| Hamster mascot (inside Login) | `1:16` | Designed |

**Component library** (reuse these instead of redrawing):

| Asset | Node ID |
|---|---|
| Mascot / Character (Happy, Excited, Thinking) | `25:150` |
| Mascot / Avatar (Primary, Lavender, Cream) | `25:281` |
| Brand / App Icon (Primary, Simple, Light) | `25:182` |
| Brand / Icon (Savings, History, Coin, Sparkle, Paw, Crown, Add) | `25:210` |
| Brand / Logo & Marks | `25:238` |
| Mascot & brand exploration board | `10:2` (reference only — do not copy) |
 
How to use it:
1. Call `get_design_context` with `fileKey` and the screen's `nodeId` (and a screenshot) before writing the screen.
2. The reference code Figma returns is a **reference only**. Rewrite it as React Native (`StyleSheet`, `View`, `Text`, `Pressable`). No web/Tailwind/HTML output.
3. All Version 1 screens are designed. If a new screen is needed and has no node, **stop and tell Marco** so he can design it first. If he says to continue, copy the style of the Home screen.
4. The hamster mascot: export it from Figma node `1:16` (SVG or PNG) into `assets/`, or rebuild with `react-native-svg`. Do not redraw it from scratch by eye. For larger mascot use, prefer the `Mascot / Character` component at `25:150`.
5. Do not change the design (colors, spacing, layout) without asking.

**Design decisions (resolved — follow these, they override the designs where they differ):**

The designs disagreed with this file in a few places. Marco has decided:

1. **Category name:** use `Fun` (not "Entertainment") in the database and the UI.
2. **History times:** show the date only (`Food · Today`). Do **not** display a time, and do not add a time column.
3. **History controls:** keep the filter pills (`All / Expenses / Income`), the month navigator, and the per-day totals. **Defer the search icon to v2** — hide it for now.
4. **Change password:** out of scope for v1, but **built in Step 18** — Settings shows the row again and opens a sheet that asks for the current password, the new password, and a confirmation.
5. **Default categories:** all categories, default or custom, are editable and deletable. Show edit/delete on every category.
6. **Money formatting:** the Home Income / Expenses summary cards use the compact form `₱2,000`. Everywhere else uses the full form `₱1,250.00`.
7. **Forgot password:** out of scope for v1, but **built in Step 18** — the Login link is back. The reset link always goes to the account's real email, and no screen ever displays that email.

## 4. Design tokens
 
Put these in `src/theme/` (`colors.ts`, `spacing.ts`, `typography.ts`). Never hardcode hex values in screens.
 
**Colors**
| Token | Hex | Use |
|---|---|---|
| primary | `#7C3AED` | buttons, links, active tab, progress fill |
| primaryDark | `#4C1D95` | amounts, labels |
| primarySoft | `#8B5CF6` / `#A78BFA` | decorative circles |
| text | `#1F1147` | main text |
| textMuted | `#6B6490` | secondary text |
| placeholder | `#9A90C4` | placeholders, inactive tab |
| background | `#F5F3FF` | screen background (inside app) |
| inputBg | `#F5F3FF` | input fields |
| border | `#DDD6FE` | input border |
| pill | `#EDE9FE` | chips, progress track, row border |
| white | `#FFFFFF` | cards |
| expense | `#E11D48` | expense amounts (tint `#FFE4E6`) |
| income | `#16A34A` | income amounts (tint `#DCFCE7`) |
| coin | `#FBBF24` / `#F59E0B` | coin decoration |
| hamster | `#F9C784` (fur), `#F9A8D4` / `#F472B6` (pink) | mascot |
 
**Default category colors (tint / icon):** Food `#FFEDD5` / `#EA580C`, Transport `#DBEAFE` / `#2563EB`, School `#FCE7F3` / `#DB2777`.
 
**Shape and spacing**
- Design frame: 360 × 800 (Android). Use flexible layouts; do not hardcode widths.
- Radii: big cards 28, auth card top corners 36, inputs and buttons 16, list rows 18, pills 20.
- Input / button height: 56. Screen padding: 24 on auth screens, 20 on Home.
- Shadows: cards get a soft purple shadow; the primary button has a purple glow.
**Typography (Inter):** title 28 Bold, amount 38 Bold, section title 16 Bold, body 14–15 Regular/Medium, label 13 Medium, caption 12.
 
**Icons:** Lucide, 20–22 px, stroke 2.
 
## 5. Data model (Supabase)
 
All tables have `id uuid primary key default gen_random_uuid()`, `user_id uuid not null references auth.users(id) on delete cascade`, and `created_at timestamptz default now()`.
 
- `categories`: `name text`, `icon text`, `color text`, `is_default boolean default false`, `monthly_limit numeric(12,2) null` (optional; checked against the calendar month's expenses)
- `transactions`: `type text check (type in ('expense','income'))`, `amount numeric(12,2) check (amount > 0)`, `category_id uuid references categories(id) on delete set null`, `date date`, `note text`
- `allowances`: `amount numeric(12,2)`, `received_date date`, `next_date date` (the **latest** row is the current allowance)
- `recurring_transactions`: `type`, `amount`, `category_id`, `note`, `frequency text check (frequency in ('weekly','monthly'))`, `start_date date`, `next_run_date date`, `active boolean default true`. Transactions created by a schedule store its id in `transactions.recurring_id` (unique per `(recurring_id, date)`, so an occurrence is never inserted twice). `public.run_due_recurring()` inserts every due/missed occurrence up to the phone's local today and advances `next_run_date`.
- `profiles`: `id uuid primary key references auth.users(id) on delete cascade`, `username text unique` (lowercase, 3–20 chars of `a-z0-9_`). The account's real email stays in `auth.users` for password recovery; `username` is only the login alias.

**Login lookup:** `public.email_for_username(username)` is a `security definer` function that resolves a username to its email so the app can sign in before being authenticated. It is deliberately callable by `anon`; it only answers for an exact username and never lists users, but a known username can be mapped to its email by anyone holding the publishable key.

**Password recovery:** the reset email always goes to the address in `auth.users`, never to a username, and `resetPasswordForEmail` redirects to `hamstash://reset-password`. That URL must be listed in Supabase → Authentication → URL Configuration. The app reads the recovery tokens from the link itself, so no screen ever displays the account's email.

**Security rules (mandatory)**
1. Row Level Security **enabled on every table**. Never disable RLS to make a feature work — fix the policy or the query instead.
2. Add `SELECT`, `INSERT`, `UPDATE`, and `DELETE` policies so a user can only touch rows where `user_id = auth.uid()`.
3. **Inserts:** use `WITH CHECK` so the new row's `user_id` must equal `auth.uid()`.
4. **Updates:** enforce ownership twice — `USING` on the existing row and `WITH CHECK` on the resulting row — so a user cannot hand a row to another user.
5. **Category ownership:** a transaction must not be able to reference a category owned by another user. Enforce this in the database (policy, constraint, or trigger), not only in the UI.
6. Only the **anon / publishable key** goes in the app. The **service role key must never** appear in the app, in Git, in logs, or in screenshots.
7. Keys live in `.env` (`EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`). `.env` is in `.gitignore`. Commit a `.env.example` with placeholders instead.
8. Keep the SQL schema and RLS policies in the repo (e.g. `supabase/migrations/`) so the backend can be rebuilt safely.
9. **Test with two separate accounts** and confirm neither can read, change, or delete the other's rows.

**Default categories** (created for each new user, editable and deletable): Food, Transport, School, Load/Data, Shopping, Fun, Others.
 
## 6. Business rules
 
- **Available** = (allowance amount + income with `date >= received_date`) − expenses with `date >= received_date`. Income in the same period adds to the allowance; this is the number labelled "Available" on Home.
- **Days to go** = `next_date` − today (show "Today" at 0, and handle past dates gracefully).
- **Progress bar** = spent ÷ (allowance amount + income), capped at 100%.
- **Allowance warning levels** (Home card): **low** at 20% or less of the allowance left, **critical** at 10% or less, **overspent** below ₱0. The progress fill turns amber for low and red for critical/overspent, and the card shows a short warning line.
- **Category limit** = optional `monthly_limit`, compared with that category's expenses in the **current calendar month**. Progress = spent ÷ limit, capped at 100%. Saving an expense that pushes the month over the limit shows a warning **after** the save; the expense is still saved.
- **Threshold notifications:** one local notification when the allowance first drops under 20% and again under 10% in a period (overspending counts as the 10% alert). The levels already sent are stored on the phone per allowance period, so they never repeat.
- Income and Expenses cards on Home show totals for the current allowance period.
- Home shows the 3 most recent transactions; "See all" opens History.
- History groups by date; swipe left to delete (with confirmation); tap to edit.
- History shows the **date only**, never a time. It has filter pills (All / Expenses / Income), a month navigator, and per-day totals. No search in v1.
- Default and custom categories are **both** editable and deletable.
- Money uses the full form `₱1,250.00` everywhere, except the Home Income / Expenses summary cards, which use the compact form `₱2,000`.
- Never allow zero or negative amounts. Validate every form and show friendly error messages.
- **Recurring transactions:** a weekly or monthly schedule creates one transaction per occurrence, including missed ones, exactly once. Pausing stops future occurrences; deleting a schedule keeps the transactions it already created (their repeat link is cleared). Recurring generation only runs online and also runs after login and on app resume.
- **Offline writes (v2 stage 2):** an add, edit, or delete made without a connection is queued on the phone per account (AsyncStorage) and replayed oldest-first once the app is online again. Queued rows show a `PENDING` stamp in History and Home, and Home totals include them. Last write wins; an edit to a row deleted elsewhere is dropped with a short message. The queue never mixes accounts, and signing out warns first and then clears it. Repeat schedules still need a connection.

## 7. Code conventions
 
- Folders: `src/app/` (routes), `src/components/`, `src/theme/`, `src/lib/` (Supabase client, formatters), `src/hooks/`, `src/types/`, `assets/`. The `@/` import alias points at `src/`.
- TypeScript strict. No `any`. Generate Supabase types if possible.
- One component per file, small and reusable (Button, Input, Card, TransactionRow, CategoryChip, etc.).
- Keep data access in `src/lib/` or hooks, not inside screens.
- Handle loading, empty, and error states on every screen.
- Keep animations subtle and smooth (Reanimated). Do not make animations block the UI.
- Comments only where the code is not obvious.
## 8. Workflow rules for the agent
 
1. **Work one step of `PLAN.md` at a time.** Do not jump ahead.
2. Before coding a screen, read its Figma node (section 3).
3. After each step: say what you changed, how to run and test it (`npx expo start`, scan the QR code with Expo Go on Android), then **stop and wait for Marco's confirmation**.
4. When a step is confirmed, tick its checkbox in `PLAN.md`.
5. Make small Git commits with clear messages (`feat: add login screen`, `fix: ...`). Never commit secrets, `.env`, or `node_modules`.
6. Marco is a student learning to build apps with AI. Briefly explain new concepts in plain language, and keep explanations short.
7. If something is unclear or the design is missing, **ask one question** instead of guessing.
8. If a command or build fails, show the exact error and fix the root cause. Do not hide or skip errors.
9. Stay free: no paid services, no paid APIs.
## 9. Commands
 
```bash
npm install            # install dependencies
npx expo start         # run the app (scan the QR code with Expo Go)
npx tsc --noEmit       # type check
```
 