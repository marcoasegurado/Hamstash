# PLAN.md — Hamstash build plan
 
Follow `AGENTS.md` for rules, stack, design tokens, and data model.
Work **one step at a time**. After each step: explain what changed, how to test it on the Android phone (Expo Go), then **wait for confirmation** before ticking the box and moving on.
 
**Figma reference:** https://www.figma.com/design/1mN976aYTk6iNMi00rhAtV/Hamstash-UI?t=XtM5pRidQBhef5hr-0 (`fileKey` `1mN976aYTk6iNMi00rhAtV`)
 
## Design status
 
| Screen | Figma node | Status |
|---|---|---|
| Login | `1:2` | ✅ Designed |
| Sign up | `2:2` | ✅ Designed |
| Home | `4:2` | ✅ Designed |
| Add transaction | `27:2` | ✅ Designed |
| History | `31:2` | ✅ Designed |
| Categories | `33:2` | ✅ Designed |
| Settings | `34:2` | ✅ Designed |
| Hamster mascot | `1:16` | ✅ Designed |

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

- [ ] New `profiles` table (`id` → `auth.users`, `username` unique, stored lowercase) with RLS: a user only sees and edits their own row
- [ ] Database trigger creates the profile from the sign-up metadata (`username`) for every new account
- [ ] Sign up asks for **username + email + password** (the email is only used for account recovery)
- [ ] Login asks for **username + password**; a value containing `@` is treated as an email so existing accounts keep working
- [ ] `email_for_username(username)` database function resolves the username to its email at login
- [ ] Settings shows `@username` for new accounts, the email for old ones
- [ ] Update `AGENTS.md` (login is username + password; the real email stays on the account)
**Done when:** a new account signs up with username + email and can log in with the username only; the old email account still logs in.

## Step 17 — Offline mode (stage 1)
- [ ] Cache allowance, categories, recent transactions and the current History month per user in AsyncStorage
- [ ] When a fetch fails, show the cached data with an "Offline" pill instead of an error screen
- [ ] Retry on screen focus, app resume, and pull-to-refresh
- [ ] Never cache between accounts — clear on logout
**Done when:** turn on airplane mode, open the app, and Home and History still show the last saved numbers.

---

## Later ideas (not v1)
Monthly budget warnings, charts and reports, receipt photos, Google sign-in, push notifications for allowance day, offline writes (stage 2), in-app update check.

 