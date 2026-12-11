# PLAN.md — Hamstash build plan

Follow `AGENTS.md` for rules, stack, design tokens, and data model.
Work **one step at a time**. After each step: explain what changed, how to test it on the Android phone (Expo Go), then **wait for confirmation** before ticking the box and moving on.

**Figma reference:** https://www.figma.com/design/1mN976aYTk6iNMi00rhAtV/Hamstash-UI?t=XtM5pRidQBhef5hr-0 (`fileKey` `1mN976aYTk6iNMi00rhAtV`)

## Design status

| Screen          | Figma node | Status      |
| --------------- | ---------- | ----------- |
| Login           | `1:2`      | ✅ Designed |
| Sign up         | `2:2`      | ✅ Designed |
| Home            | `4:2`      | ✅ Designed |
| Add transaction | `27:2`     | ✅ Designed |
| History         | `31:2`     | ✅ Designed |
| Categories      | `33:2`     | ✅ Designed |
| Settings        | `34:2`     | ✅ Designed |
| Hamster mascot  | `1:16`     | ✅ Designed |

All Version 1 screens are designed. If a step needs a screen that has no Figma node, stop and tell Marco.

Where the designs disagree with `AGENTS.md`, Marco's decisions are recorded in `AGENTS.md` section 3 — those decisions win over the design.

---

## Step 1 — Project setup

- [x] Create the Expo project: `npx create-expo-app@latest hamstash --template` (TypeScript, expo-router)
- [x] Run `npx expo start` and open the app on the Android phone with Expo Go
- [x] Create a GitHub repo, add `.gitignore` (include `.env`), and push the first commit
- [x] Add `AGENTS.md` and `PLAN.md` to the repo root
      **Done when:** the starter app opens on the phone and the repo is on GitHub. ✅

## Step 2 — Supabase setup (Marco does this with guidance)

- [x] Create a free Supabase project
- [x] Create tables `categories`, `transactions`, `allowances` (see `AGENTS.md` section 5)
- [x] Enable Row Level Security and add per-user policies on all three tables (rules in `AGENTS.md` section 5)
- [x] Block a transaction from referencing another user's category, in the database
- [x] Add a way to create the default categories for each new user (database trigger or first-login seed)
- [x] Create `.env` (URL + anon key) and `.env.example`
- [x] Test with two accounts: neither can read, change, or delete the other's rows
      **Done when:** tables exist, RLS is on, a test insert as a logged-in user works, and a second account cannot see or touch it. ✅

## Step 3 — Theme and navigation

- [x] Add theme files (`colors`, `spacing`, `typography`) from the tokens in `AGENTS.md`
- [x] Load the Inter font
- [x] Set up routes: auth group (Login, Sign up) and tabs (Home, History, Categories, Settings)
- [x] Build the custom bottom navigation with the floating **+** button (see Home, node `4:2`)
- [x] Add the Supabase client in `src/lib/supabase.ts`
      **Done when:** you can move between placeholder tabs and the + button is in place. ✅

## Step 4 — Login and Sign up

Figma: Login `1:2`, Sign up `2:2`

- [x] Reusable `Input` and `Button` components
- [x] Login screen (email + password, show/hide password, error messages). Omit the "Forgot password?" link — out of scope for v1.
- [x] Sign up screen (email, password, confirm password, validation)
- [x] Hamster mascot asset exported from node `1:16`
- [x] Session handling: stay logged in; redirect to tabs when logged in and to Login when not
- [x] Logout action (temporary button is fine until Settings)
      **Done when:** you can sign up, log out, log in, and the session survives closing the app. ✅

## Step 5 — Allowance setup data layer

- [x] Hook to read and save the current allowance (amount, received date, next date)
- [x] Helper functions for allowance left, days to go, and progress (rules in `AGENTS.md` section 6)
      **Done when:** values are saved in Supabase and the helpers return correct numbers for sample data. ✅

## Step 6 — Categories data layer

- [x] Hook for listing, adding, editing, and deleting categories
- [x] Default categories appear for a new account
      **Done when:** a new account has the default categories and custom ones can be created. ✅

## Step 7 — Categories screen

Figma: Categories `33:2`

- [x] Categories screen: default + custom categories with icons and colors
- [x] Add, edit, and delete **all** categories (default and custom)
      **Done when:** the screen matches the design and changes persist. ✅

## Step 8 — Add transaction

Figma: Add transaction `27:2`

- [x] Expense / Income toggle
- [x] Amount input (₱), category chips, date picker, note
- [x] Validation (amount > 0, category required for expenses)
- [x] Save to Supabase and return to the previous screen
      **Done when:** a new expense and a new income appear in the database with the right values. ✅

## Step 9 — History

Figma: History `31:2`

- [x] List of all transactions grouped by date, showing the **date only** (no time)
- [x] Filter pills (All / Expenses / Income), month navigator, and per-day totals
- [x] No search icon in v1
- [x] Tap to edit, swipe to delete (with confirmation)
- [x] Empty and loading states
      **Done when:** you can edit and delete transactions and the list updates. ✅

## Step 10 — Home

Figma: Home `4:2`

- [x] Greeting header and avatar
- [x] Allowance card: amount left, days to go pill, progress bar, spent of total
- [x] Income and Expenses summary cards (compact format, e.g. `₱2,000`; all other amounts use `₱1,250.00`)
- [x] Recent transactions (latest 3) with "See all" to History
- [x] If no allowance is set yet, show a friendly prompt to set one
      **Done when:** Home matches the design using real data, and numbers update after adding a transaction. ✅

## Step 11 — Settings

Figma: Settings `34:2`

- [x] Show the account email
- [x] Set allowance amount and next allowance date
- [x] Logout button
- [x] Hide the "Change password" row — out of scope for v1
      **Done when:** changing the allowance in Settings updates Home.

## Step 12 — Animations and polish

- [x] Count-up animation for the allowance amount
- [x] 220 ms amount crossfade with a 6 px shift (replaces the count-up)
- [x] Progress bar fill animation
- [x] List items slide in
- [x] Save-success animation (coin into the hamster's cheeks)
- [x] Button press feedback, screen transitions
- [x] Check text sizes, spacing, and loading/empty/error states on every screen
      **Done when:** the app feels lively and nothing lags on the phone.

## Step 13 — Release

- [x] Set the app name (Hamstash), icon, and splash screen
- [x] Build a free Android APK with EAS Build (free tier) and test it
- [x] Upload the APK to **GitHub Releases**
- [x] Write the `README.md` (description, features, screenshots, setup, how to download the APK)
- [x] Make sure no secrets are in the repo
      **Done when:** someone can download the APK from GitHub and use the app.

---

## Version 2 — requested after v1 shipped

Agreed with Marco:

1. Stay logged in between app launches
2. Income adds to the allowance (both "left" and the progress bar)
3. Username instead of email at login (Option A: username is stored as `<username>@hamstash.app`)
4. Offline mode, **stage 1 only**: read the last saved data offline, no offline writes

Build order: Step 14 → 15 → 16 → 17. One step at a time, same rules as v1.

## Step 14 — Stay logged in

- [x] Restart Supabase's token refresh when the app returns to the foreground (`AppState`)
- [x] Reopening the app after it was closed goes straight to Home, not Login
- [x] A failed refresh while the phone is offline must not sign the user out
      **Done when:** log in, close the app for more than an hour, reopen it, and land on Home. ✅

## Step 15 — Income adds to the allowance

- [x] Available = allowance amount + income − expenses for the period
- [x] Progress bar = expenses ÷ (allowance amount + income), capped at 100%
- [x] Card caption shows the combined total ("Spent ₱300 of ₱2,300")
- [x] Update the allowance rules in `AGENTS.md` section 6
      **Done when:** adding income raises the allowance left on Home by that amount. ✅

## Step 16 — Username login (email kept for password recovery)

Marco's rule: log in with a **username**, but every account keeps its **real email** so a forgotten password can still be recovered. So the username is an alias stored next to the account — not a replacement for the email.

- [x] New `profiles` table (`id` → `auth.users`, `username` unique, stored lowercase) with RLS: a user only sees and edits their own row
- [x] Database trigger creates the profile from the sign-up metadata (`username`) for every new account
- [x] Sign up asks for **username + email + password** (the email is only used for account recovery)
- [x] Login asks for **username + password**; a value containing `@` is treated as an email so existing accounts keep working
- [x] `email_for_username(username)` database function resolves the username to its email at login
- [x] Settings shows `@username` for new accounts, the email for old ones
- [x] Update `AGENTS.md` (login is username + password; the real email stays on the account)
      **Done when:** a new account signs up with username + email and can log in with the username only; the old email account still logs in.

## Step 17 — Offline mode (stage 1)

- [x] Cache allowance, categories, recent transactions and the current History month per user in AsyncStorage
- [x] When a fetch fails, show the cached data with an "Offline" pill instead of an error screen
- [x] Retry on screen focus, app resume, and pull-to-refresh
- [x] Never cache between accounts — clear on logout
      **Done when:** turn on airplane mode, open the app, and Home and History still show the last saved numbers.

---

## Step 18 — Forgot password and Change password

Design needed first (no Figma node yet). Stop and tell Marco if it is still missing.

- [x] "Forgot password?" link on Login. The user types their username or email; the reset email goes to the account's **real email** (Supabase `resetPasswordForEmail`)
- [x] Always show the same message ("If an account exists, we sent a link") so nobody can find out which usernames or emails exist. Never show the real email on screen
- [x] Add the deep link scheme (e.g. `hamstash://reset-password`) in `app.json` and add the redirect URL in Supabase Auth settings
- [x] Reset password screen: opens from the email link, new password + confirm, validation, then back to Login
- [x] Settings: show the **Change password** row again. The screen asks for the current password, new password, and confirm
- [x] Update `AGENTS.md` (password recovery and change are now in scope)
      **Done when:** the reset email arrives, the link opens the app, the new password works at login, and Change password in Settings works. Deep links may not work in Expo Go, so test with the APK or a dev build.

## Step 19 — Allowance-day reminder

- [x] Add `expo-notifications` and an Android notification channel
- [x] Ask for notification permission only after the user has set an allowance, not on first launch
- [x] Schedule a local notification on the next allowance date (morning). Reschedule when the date changes in Settings or a new period starts. Cancel all on logout
- [x] Optional daily "log your spending" reminder (default evening, time can be changed), with an on/off toggle
- [x] Settings: Notifications section with the two toggles. If permission was denied, show a hint to enable it in the phone settings
      **Done when:** set the next allowance date to tomorrow, and the reminder shows up on the phone at the chosen time. If Expo Go does not show it, test with the APK.

## Step 20 — Budget warnings

Design needed first for the warning state and the limit field (no Figma node yet).

- [x] Helper that returns a warning level from allowance left (rules in `AGENTS.md` section 6, using the Step 15 formula): low at 20% left or less, critical at 10% or less, overspent below 0
- [x] Home allowance card shows the warning state (color + hamster message)
- [x] Optional monthly limit per category: nullable `monthly_limit` column on `categories` (migration, RLS unchanged), editable in the Categories screen, with a progress indicator
- [x] When an expense pushes a category over its limit, show a warning before or after saving (the save still works)
- [x] One local notification when allowance left first drops under 20% and 10% in a period (uses Step 19 permission)
- [x] Update `AGENTS.md` section 5 (data model) and section 6 (rules)
      **Done when:** spending past 80% of the allowance shows the warning on Home, and a category with a limit warns when it is exceeded.

## Step 21 — Reports

- [x] Reports screen with the month navigator reused from History
- [x] Spending by category for the month, using each category's color
- [x] This month vs last month: income, expenses, and the difference
- [x] Top 3 categories and the daily average spent
- [x] Empty, loading, and error states
- [x] Prefer plain Views or `react-native-svg` for charts. Ask Marco before adding a chart library
      **Done when:** the report totals match the History totals for the same month, and an empty month shows a friendly empty state.

## Step 22 — Recurring transactions

Designs exist for the Repeat option (node `65:188`), the recurring list (`72:158`), and the edit sheet (`73:308`).

- [x] New table `recurring_transactions` (id, user_id, type, amount, category_id, note, frequency weekly/monthly, start_date, next_run_date, active) with RLS and the same rule that a category must belong to the same user
- [x] Add transaction: "Repeat" option (Never / Weekly / Monthly)
- [x] Manage screen to edit, pause, and delete recurring items
- [x] Database function `run_due_recurring()` creates every due transaction up to today (including missed ones), updates `next_run_date`, and never creates the same one twice. Call it after login and on app resume
- [x] Transactions created this way show a small repeat icon in History
- [x] Update `AGENTS.md` (data model)
      **Done when:** a weekly recurring expense that started two weeks ago adds exactly the right number of transactions, once.

## Step 23 — Offline mode (stage 2)

Depends on Step 17.

- [x] Queue add, edit, and delete in AsyncStorage with client-generated IDs (UUID) and a timestamp
- [x] Queued items show a "Pending sync" mark in History, and Home numbers include them
- [x] Sync the queue in order on reconnect, app resume, and screen focus. Retry on failure, and stop and ask for login if the session expired
- [x] Conflict rule: last write wins. An edit to a row deleted elsewhere is dropped with a short message
- [x] Never share the queue between accounts. Warn on logout if items are unsynced, then clear it
- [x] Recurring generation (Step 22) only runs online
      **Done when:** in airplane mode add an expense, turn the network back on, and it appears in Supabase exactly once. ✅

## Step 24 — Larder redesign: theme, Home v3 and bottom nav

The approved v3 "Larder" identity. Later redesign steps (History, Categories, Settings, auth and the remaining modals) still use the old purple theme until their own steps.

- [x] Add the Larder colour tokens (paper, ink, mood slabs, rules, money-out, seed gold) and load Bricolage Grotesque, DM Mono and Instrument Serif Italic
- [x] Shared paper primitives: perforation, stamp, ledger summary, ledger row, paper button, day ladder, seed tray and the four mood mascots
- [x] Pure helpers for mood, percent left, seed value/slots, day ladder and the daily-pace sentence
- [x] Home v3: one layout with Happy / Calm / Worried / Sad slabs, left-to-spend amount, seed tray, pace note and the latest three ledger rows
- [x] Dark-ink bottom nav with four tabs and the seed-shaped add button
- [x] Keep pull-to-refresh, focus/data refresh, app-resume refresh, offline line, error retry and allowance notifications
      **Done when:** Home renders all four moods from the real allowance data and the new nav opens every tab and Add transaction. ✅

## Step 25 — Larder redesign: History v3 (The Ledger)

Figma: History v3 node `110:345` (page `105:280`). Search stays deferred, so Reports takes the top-right slot.

- [x] Bookplate header: "THE LARDER / ENTRY BOOK", "The Ledger", BOOK 01 stamp and the Reports button
- [x] Ruled month stepper built from the new v3 `MonthStepper`
- [x] All / Expenses / Income tabs with live entry counts and the active underline
- [x] NET MOVEMENT / IN / OUT totals that follow the active filter
- [x] Perforated tear edge, numbered ledger rows, day headings and per-day totals
- [x] Keep tap-to-edit, swipe-to-delete with confirmation, pull-to-refresh, focus/data refresh, app-resume refresh, the offline line, and loading/empty/error states
- [x] Opaque entry rows so the swipe delete action only appears after swiping
      **Done when:** History matches the Larder ledger at 360 × 800 and every interaction still works. ✅

## Step 26 — Larder redesign: Categories v3 (The Shelf Index)

Figma: Categories v3 node `113:371`. The register/edit screen has no Figma card, so it is built from the same Larder language.

- [x] Sage shelf-index header with the eyebrow, live month, INDEX stamp and DEFAULT / CUSTOM counts
- [x] Paper ledger with margin lines, ink column rules and the paper-circle perforation
- [x] Numbered default rows with bare muted glyphs, monthly spend (and limit when set), tap-to-edit
- [x] "Your own labels" rows with the custom meta line and bordered edit / delete controls
- [x] Full-screen register/edit screen: ruled name and limit fields, glyph and colour grids, fixed save button and delete control
- [x] Colour choice drives the muted shelf ink, mapped so the seven defaults match the Figma glyphs
- [x] Keep monthly limits, pull-to-refresh, focus refresh, offline line, loading / empty / error states
      **Done when:** Categories matches the shelf index at 360 × 800 and registering, editing and deleting labels all work. ✅

## Step 27 — Larder redesign: Settings v3 (The Keeper's Record)

Figma: Settings v3 node `118:450`. The PIN & biometrics row stays hidden (out of scope), and the reminders fold into the same numbered ledger language.

- [x] Sage keeper header: "THE LARDER / KEEPER'S RECORD", the Settings title, KEEPER 01 stamp and the paper perforation
- [x] 01 / Account: mascot in a sage circle, signed-in label, account name and caption
- [x] 02 / Allowance rules: per-cycle amount and next top-up with edit pencils, loading skeletons and the error retry
- [x] 03 / Preferences: numbered recurring and change-password rows with the hairline rule and muted glyphs
- [x] 04 / Notifications: both reminder toggles, reminder time, and the permission / error banners in the ledger style
- [x] Sign out control plus the offline line, dark status bar on paper and the app version
- [x] Remove the old purple settings rows and avatar
      **Done when:** Settings matches the Keeper's Record at 360 × 800, allowance editing still works, the reminder toggles still work, and sign out still asks first. ✅

## Step 28 — Larder redesign: Login v3 (The Larder Entry) + Home tear fix

Figma: Login v3 node `121:544`. Login keeps the username lookup, so field 01 is labelled "USERNAME OR EMAIL" instead of "EMAIL ADDRESS".

- [x] Sage member-entry header with the MEMBER 01 stamp, headline, happy mascot and torn edge
- [x] Ruled entry fields with the index, divider, mono label, ink baseline and password eye
- [x] Moss OPEN MY LARDER action, forgot-password link, privacy line and create-account footer
- [x] Keep keyboard-aware scrolling, validation, the error line and the dark status bar on paper
- [x] Sit the Home and prompt perforations on the slab's bottom edge so the notches read as a ticket tear
      **Done when:** Login matches the Larder Entry at 360 × 800, username login still works, and the Home tear reads as a ticket edge. ✅

## Step 29 — Larder redesign: Sign up v3 (The First Entry)

Figma: Sign up v3 node `121:593`. Figma shows three fields; the app needs a username, so field 01 is added and the existing email/password requirements are kept.

- [x] Sage first-entry header with the NEW MEMBER stamp, headline, excited mascot and torn edge
- [x] Ruled fields for username, email, password and confirm password, each with the ledger baseline and eye controls
- [x] Password note, error and confirmation-notice lines in the ledger style
- [x] Moss CREATE MY LEDGER action with a creating state
- [x] Already-have-a-ledger footer that returns to the existing Login screen
- [x] Add the excited mascot from Figma node `53:161` and keep keyboard-aware scrolling and the dark status bar
      **Done when:** Sign up matches the First Entry at 360 × 800 and a new account can be created with a username, email and password. ✅

## Step 30 — Larder redesign: Add transaction v3 (The Entry Slip)

Figma: Transaction v3 node `116:399`. Covers both the new entry and the edit entry.

- [x] Slip header with the "THE LARDER / NEW ENTRY" eyebrow, "Add to the ledger" title, ENTRY / 01 stamp, back box and calm mascot
- [x] MONEY OUT / MONEY IN slip tabs with the − and + signs, red and moss selected fills
- [x] Big ruled amount line with the ₱ mark, `.00` cents suffix and the full-amount hint
- [x] CATEGORY grid of 76 × 31 chips with uppercase mono labels, sage selection and the dashed NEW slot
- [x] Ruled DATE, REPEAT and NOTE / OPTIONAL lines, with the repeat choices underlined
- [x] "THIS ENTRY WILL BE ADDED TO YOUR <MONTH> LEDGER" meta line and the moss POST EXPENSE / POST INCOME action
- [x] Paper background with margin rules, paper-toned skeleton and success overlay
- [x] Keep edit mode, category creation, repeat schedules, validation, keyboard-aware scrolling and the load-error state
      **Done when:** Add transaction matches the Entry Slip at 360 × 800 and saving an expense or income still works. ✅

## Step 31 — Larder redesign: Transaction saved toast

Figma: `119:464` (Toast / Transaction Saved) and the interaction kit at `119:515`. Replaces the full-screen mascot overlay.

- [x] Root-level toast host above the bottom navigation (survives the trip back from the entry slip)
- [x] 320 × 78 paper slip: flow accent bar, sage mascot field, LEDGER UPDATED eyebrow, title, category · day detail, signed amount
- [x] Red accent for money out, moss for money in; UNDO outlined in the same accent
- [x] Show for 2.2 seconds with a 180 ms enter / 160 ms exit, reduced-motion friendly
- [x] UNDO removes the entry it just created (repeat saves show no undo)
- [x] Edit saves show "updated" without undo
      **Done when:** Saving from the entry slip lands back on the previous screen with the toast above the nav, and UNDO removes the new entry. ✅

---

## Later ideas

In-app update check (APK on GitHub Releases), receipt photos, export to CSV, PIN or biometric lock, Google sign-in.
