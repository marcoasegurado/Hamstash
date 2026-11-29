# Hamstash Agent Instructions

Project-specific instructions for the AI coding agent (OpenCode). Read this file and `PLAN.md` before making changes. The root `AGENTS.md` file points OpenCode here.

## 1. Project overview

**Hamstash** is a free personal expense and allowance tracker, built as a practice project. The user signs in, records expenses and income, manages categories, and sees how much allowance remains until the next allowance date.

- **Platform:** Android first, with iPhone compatibility. Build with Expo and React Native. Test on an Android phone using Expo Go.
- **Language:** TypeScript with strict checks.
- **Currency:** Philippine peso only. Display amounts as `₱1,250.00`, using `Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' })`.
- **Backend:** Supabase Auth and Postgres. Data must sync online between the user's devices.
- **Authentication:** Email and password only.
- **Repository:** Keep the source project in GitHub.
- **Cost:** Use free tiers and free tools only. Do not start a paid subscription, paid API, paid build, or paid publishing process without explaining the cost and getting Marco's approval.

This is a learning project. Explain new concepts briefly in plain language, without overwhelming the user.

## 2. Version 1 scope

### Required features

1. Email/password sign up, login, persistent session, and logout.
2. Add, view, edit, and delete expense and income transactions.
3. Each transaction stores amount, type, category, date, and note/description.
4. Default categories and user-created categories. Users can add, edit, and delete categories.
5. Allowance tracker. The user enters the allowance amount and next allowance date. Show the allowance remaining and days until the next allowance.
6. Cloud data sync through Supabase.
7. Responsive mobile layouts, lively violet/purple visual style, and smooth animations that do not interfere with usability.

### Version 1 screens

- Login
- Sign up
- Home/dashboard
- Add or edit transaction
- History
- Manage categories
- Settings/profile/logout

The bottom tab navigation is Home, History, Categories, and Settings. The Add Transaction screen may be opened as a separate route or modal, following the Figma reference and a simple navigation flow.

### Explicitly out of scope for Version 1

Do not build these unless Marco asks:

- Monthly budget warnings or category budget limits
- Charts and reports
- Receipt photos
- Google sign-in or other social sign-in
- Offline-first mode or offline transaction queue
- Multiple currencies
- Push notifications
- Any feature not listed in the Version 1 scope

Do not bring back requirements from the older browser-based PiggyLog project. Hamstash is a new mobile app with its own design and Supabase backend.

## 3. Required technology

| Area | Choice |
|---|---|
| Mobile app | Expo (latest compatible stable SDK), React Native |
| Language | TypeScript, strict mode |
| Navigation | `expo-router`, file-based routing |
| Backend | Supabase via `@supabase/supabase-js` |
| Session storage | `@react-native-async-storage/async-storage` |
| Animation | `react-native-reanimated` |
| Icons | `lucide-react-native` and `react-native-svg` |
| Font | Inter via `@expo-google-fonts/inter` (Regular, Medium, SemiBold, Bold) |
| Gestures | `react-native-gesture-handler` |
| Date picker | `@react-native-community/datetimepicker` |

Use package versions compatible with the installed Expo SDK. Ask before adding any library that is not listed above. Prefer built-in React Native and Expo capabilities when they are sufficient.

## 4. Figma design reference

**Figma file:** [Hamstash UI](https://www.figma.com/design/1mN976aYTk6iNMi00rhAtV/Hamstash-UI?t=XtM5pRidQBhef5hr-0)

- **Figma file key:** `1mN976aYTk6iNMi00rhAtV`

Always inspect the relevant Figma node with the Figma MCP before implementing a designed screen. Retrieve the design context and screenshot for the exact node. Treat Figma output as visual guidance, then implement it natively in React Native.

| Screen/asset | Figma node ID | Status |
|---|---:|---|
| Login | `1:2` | Designed |
| Sign up | `2:2` | Designed |
| Home | `4:2` | Designed |
| Hamster mascot inside Login | `1:16` | Designed |
| Add transaction | Not provided | Not designed yet |
| History | Not provided | Not designed yet |
| Categories | Not provided | Not designed yet |
| Settings | Not provided | Not designed yet |

### Figma implementation rules

1. Before coding a screen, call the available Figma MCP design-context operation with the file key and the relevant node ID. Inspect the returned screenshot as well as the design details.
2. Recreate the design using native React Native components such as `View`, `Text`, `Pressable`, `TextInput`, and `StyleSheet`. Do not paste web HTML, browser CSS, or Tailwind output into the mobile app.
3. For screens marked **Not designed yet**, stop before implementing that screen and tell Marco which Figma screen needs a design. Do not invent a layout. If Marco explicitly approves proceeding without a dedicated design, follow the Home screen's visual language and record that approval.
4. Export the hamster mascot from Figma node `1:16` as an SVG or PNG into `assets/`, or use the exact Figma asset through the available export workflow. Do not redraw it from memory or by eye.
5. Do not independently change Figma-approved colors, spacing, layout, typography, or component styling. Explain the issue and ask before making a visual deviation.
6. Check the implementation against the Figma screenshot at the same frame size. Fix obvious alignment, spacing, sizing, and overflow differences before marking the screen complete.

## 5. Design system

Create shared tokens in `src/theme/` such as `colors.ts`, `spacing.ts`, and `typography.ts`. Screens must use these tokens instead of hardcoding color hex values.

### Colors

| Token | Value | Use |
|---|---|---|
| `primary` | `#7C3AED` | Main buttons, links, active tab, progress fill |
| `primaryDark` | `#4C1D95` | Important amounts and labels |
| `primarySoft` | `#8B5CF6`, `#A78BFA` | Decorative accents |
| `text` | `#1F1147` | Main text |
| `textMuted` | `#6B6490` | Secondary text |
| `placeholder` | `#9A90C4` | Placeholder and inactive text |
| `background` | `#F5F3FF` | Screen background |
| `inputBg` | `#F5F3FF` | Input backgrounds |
| `border` | `#DDD6FE` | Input borders |
| `pill` | `#EDE9FE` | Chips, progress tracks, subtle row backgrounds |
| `white` | `#FFFFFF` | Cards |
| `expense` | `#E11D48` | Expense amounts; tint `#FFE4E6` |
| `income` | `#16A34A` | Income amounts; tint `#DCFCE7` |
| `coin` | `#FBBF24`, `#F59E0B` | Coin decoration |
| `hamster` | `#F9C784` fur; `#F9A8D4`, `#F472B6` pink details | Mascot |

Default category color examples:

- Food: tint `#FFEDD5`, icon `#EA580C`
- Transport: tint `#DBEAFE`, icon `#2563EB`
- School: tint `#FCE7F3`, icon `#DB2777`

Choose additional category colors that remain readable and consistent with the existing palette. Store category colors in the category data, not as scattered screen-level constants.

### Layout and typography

- Figma reference frame: 360 × 800. Use flexible and responsive sizing; do not hardcode the device width.
- Large card radius: 28.
- Authentication card top corners: 36.
- Inputs and buttons: 16.
- List rows: 18.
- Pills: 20.
- Input/button target height: 56 where consistent with the reference.
- Authentication screen padding: 24; Home screen padding: 20.
- Use soft purple card shadows and the Figma-approved primary-button treatment.
- Font: Inter. Reference sizes: title 28 Bold, amount 38 Bold, section title 16 Bold, body 14–15 Regular/Medium, label 13 Medium, caption 12.
- Lucide icons: generally 20–22 px with stroke width 2, unless Figma specifies otherwise.

## 6. Supabase data model

Use Supabase Auth for accounts. Each user's application data must be owned by that authenticated user.

All application tables must include:

- `id uuid primary key default gen_random_uuid()`
- `user_id uuid not null references auth.users(id) on delete cascade`
- `created_at timestamptz not null default now()`

### Tables

**`categories`**

- `name text`
- `icon text`
- `color text`
- `is_default boolean default false`

**`transactions`**

- `type text check (type in ('expense', 'income'))`
- `amount numeric(12,2) check (amount > 0)`
- `category_id uuid references categories(id) on delete set null`
- `date date`
- `note text`

**`allowances`**

- `amount numeric(12,2)`
- `received_date date`
- `next_date date`

The latest allowance row for the authenticated user is the current allowance period. Do not silently change this rule or assume a fixed biweekly schedule. The user enters the next allowance date manually because the schedule can vary.

### Default categories

Create these categories for each new user:

- Food
- Transport
- School
- Load/Data
- Shopping
- Entertainment
- Others

They are per-user records and can be edited or deleted by that user.

### Mandatory security requirements

1. Enable Row Level Security (RLS) on every application table.
2. Add `SELECT`, `INSERT`, `UPDATE`, and `DELETE` policies so users can access only rows where `user_id = auth.uid()`.
3. For inserts, enforce that the new row's `user_id` equals `auth.uid()`. For updates, enforce ownership for both the existing row and the resulting row.
4. Ensure foreign-key relationships cannot be used to attach another user's category to a transaction. Validate category ownership in the database or through a secure database constraint/trigger design, not only in the UI.
5. Only the Supabase anon/publishable client key may be included in the mobile app. **Never put the Supabase service-role key in the app, source control, logs, prompts, or screenshots.**
6. Store local environment values in `.env`, and ensure `.env` is ignored by Git. Commit `.env.example` with placeholder values only.
7. Use `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` for the mobile client configuration.
8. Do not disable RLS to make a feature work. Fix the policy or query instead.
9. Include the SQL migration/schema and RLS policies in the repository, without secrets, so the backend can be recreated safely.
10. Test with two separate user accounts and confirm neither account can read, change, or delete the other's rows.

## 7. Business rules

### Transactions

- Every transaction has a type (`expense` or `income`), a positive amount, a category reference when selected, a date, and a note/description.
- Reject zero and negative amounts. Validate inputs before sending a request to Supabase.
- Editing and deleting transactions must update the online database and refresh affected totals.
- Show clear loading, success, empty, and error states. Do not silently swallow failed saves or deletes.

### Allowance tracker

- The user manually enters the current allowance amount and next allowance date. Store the received date as the start of the current allowance period.
- **Allowance left** = current allowance amount − sum of expenses whose `date >= received_date`.
- **Days to go** = `next_date` − today's local calendar date. Show **Today** when the difference is zero. Handle a date in the past with a clear, non-crashing message.
- **Progress** = total expenses in the current allowance period ÷ allowance amount, capped at 100% for the visual progress bar.
- Income and Expenses summaries on Home show totals for the current allowance period.
- Income does not increase the allowance-left calculation unless Marco explicitly changes this business rule.
- Home shows the three most recent transactions. **See all** opens History.
- History groups transactions by date. Swipe left to delete only when the interaction is clear and reliable; ask for confirmation before deletion. Tapping a transaction opens its edit flow.

### Date and money handling

- Store dates in the database as date-only values (`YYYY-MM-DD`) where the schema says `date`.
- Avoid accidental date shifts caused by parsing date-only values as UTC timestamps. Use local-calendar-safe parsing/formatting.
- Format all displayed money in Philippine pesos. Do not use floating-point display rounding as a substitute for database numeric values.
- Keep date and amount formatting in reusable utilities, not duplicated across screens.

## 8. Code structure and conventions

Use a clear structure similar to:

```text
app/                    # Expo Router routes and layouts
assets/                 # Exported Figma assets, including mascot
src/
  components/            # Reusable UI components
  hooks/                 # Reusable data/state hooks
  lib/                   # Supabase client, formatters, data helpers
  theme/                 # Colors, spacing, typography
  types/                 # Shared TypeScript and generated Supabase types
supabase/
  migrations/            # SQL schema, indexes, RLS policies
.env.example
.gitignore
AGENTS.md
AGENT.md
PLAN.md
```

Conventions:

- TypeScript strict mode. Avoid `any`; use explicit types and narrow unknown values safely.
- Prefer small reusable components, such as Button, Input, Card, TransactionRow, and CategoryChip.
- Keep database access in `src/lib/` or hooks, not directly inside screen components.
- Keep formatting and business calculations in reusable utilities.
- Handle loading, empty, error, and success states on every data-driven screen.
- Keep animations smooth and purposeful. Do not block input, navigation, or screen readers with animation.
- Respect safe areas, keyboard behavior, readable contrast, and touch target sizes.
- Add comments only when they clarify non-obvious logic.
- Do not introduce a state-management library or extra dependency unless approved.

## 9. Workflow and approval rules

1. Read `AGENT.md` and `PLAN.md` before starting a task. Check the actual workspace and existing Git state before editing anything.
2. Follow `PLAN.md` in order. Work on one milestone at a time. Do not silently skip incomplete steps.
3. Preserve existing work. Do not replace the app, delete files, reset the database, or run destructive commands without explicit approval.
4. Before implementing each designed screen, inspect its Figma node as described above.
5. If a required screen has no Figma design, pause that screen and tell Marco which design is missing. Continue only with work that does not depend on the missing screen, or after Marco approves a fallback.
6. After each milestone, report: files changed, features completed, commands/checks run, exact test steps, and any known issues. Then stop and wait for Marco's confirmation.
7. Only mark a PLAN checkbox complete after the acceptance criteria have been met and verified. Do not mark work complete because code was merely generated.
8. Use small, clear Git commits where appropriate, with prefixes such as `feat:`, `fix:`, `refactor:`, `test:`, or `docs:`. Do not push or publish without Marco's instruction.
9. Never commit `.env`, credentials, service-role keys, build secrets, or `node_modules`.
10. If a command fails, show the relevant exact error, explain the cause briefly, and fix the root cause. Do not hide failures.
11. Ask one focused question when a decision is genuinely blocked. Do not ask again for information already recorded in this file or `PLAN.md`.
12. Keep the stack and deployment free. If a required capability has become paid or has a quota/limitation, explain it and propose a free alternative before proceeding.

## 10. Verification commands

Use the package manager and scripts already present in the repository. Do not overwrite an existing lockfile or switch package managers without approval.

Common commands (confirm they fit the installed Expo SDK and project scripts):

```bash
npm install
npx expo start
npx tsc --noEmit
```

Test on an Android phone with Expo Go by scanning the development QR code. Also test the app at narrow and wider screen sizes when possible.

Before declaring Version 1 complete, run the available type-check, lint, and test scripts. If a script does not exist, say so instead of claiming it passed.

## 11. GitHub, builds, and publishing

- Keep the source code and safe project documentation in the GitHub repository.
- GitHub is the source-code host; Supabase is the online authentication and database backend.
- Keep setup instructions in `README.md`, including environment variable names, Supabase setup/migrations, and how to run the app.
- Distinguish development testing with Expo Go from a production Android/iOS build.
- Before choosing a build or store-publishing route, verify the current free-tier limits and any store/developer fees. Do not promise that app-store publishing is free.
- Do not create a paid account, buy a developer membership, or trigger a paid build. Present the options and ask Marco first.
