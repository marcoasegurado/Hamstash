# Hamstash Build Plan

This is the ordered implementation checklist for Hamstash. Follow `AGENT.md` for project rules and technical requirements. Do not skip steps or mark a checkbox complete until its acceptance criteria have been tested.

**Working rule:** Complete one milestone, report what changed and how it was tested, then stop and wait for Marco's approval before moving to the next milestone.

**Figma reference:** [Hamstash UI](https://www.figma.com/design/1mN976aYTk6iNMi00rhAtV/Hamstash-UI?t=XtM5pRidQBhef5hr-0)  
**Figma file key:** `1mN976aYTk6iNMi00rhAtV`

---

## Phase 0: Workspace and design audit

- [ ] Inspect the existing workspace, Git status, package manager, installed dependencies, and current app structure. Preserve any existing work.
- [ ] Read `AGENT.md` and this `PLAN.md` fully.
- [ ] Confirm the Figma MCP connection can access the Hamstash file.
- [ ] Inspect the Login (`1:2`), Sign up (`2:2`), Home (`4:2`), and mascot (`1:16`) nodes. Capture the design details and screenshots needed for implementation.
- [ ] Record any missing assets, unavailable Figma nodes, or conflicts between the existing workspace and this plan. Do not guess or overwrite.

**Acceptance criteria:** The current workspace and Figma designs have been inspected, known blockers are documented, and the next safe task is clear.

**Approval gate:** Report the audit and wait for Marco's approval before changing project files.

## Phase 1: App foundation

- [ ] Create or configure the Expo React Native project using a stable SDK compatible with the available Expo Go version.
- [ ] Configure TypeScript strict mode and Expo Router.
- [ ] Add only the dependencies listed in `AGENT.md` that are needed for the foundation.
- [ ] Create the agreed folder structure (`app/`, `assets/`, `src/components/`, `src/hooks/`, `src/lib/`, `src/theme/`, `src/types/`, and `supabase/migrations/`).
- [ ] Add theme tokens for colors, spacing, and typography. Do not hardcode screen-level colors.
- [ ] Configure Inter fonts, icon support, safe-area handling, and the basic navigation shell.
- [ ] Add `.env.example` and confirm `.env` is ignored by Git.

**Acceptance criteria:** The app starts in Expo Go on Android, TypeScript checks pass, and the foundation has no credentials committed.

**Test:** Run `npx expo start`, open the app on Android, and run `npx tsc --noEmit`.

**Approval gate:** Report the project structure, packages added, test results, and stop.

## Phase 2: Supabase setup and secure database

- [ ] Confirm or create the Supabase project using the free tier. Marco must provide/configure credentials locally; never ask him to paste a service-role key into chat.
- [ ] Configure the Supabase URL and anon/publishable key through `.env`.
- [ ] Create version-controlled SQL migrations for `categories`, `transactions`, and `allowances`.
- [ ] Add appropriate constraints, indexes, foreign keys, and ownership validation.
- [ ] Enable RLS on every application table.
- [ ] Add `SELECT`, `INSERT`, `UPDATE`, and `DELETE` policies scoped to `auth.uid()`.
- [ ] Ensure a transaction cannot reference a category owned by another user.
- [ ] Confirm the service-role key is not referenced by the mobile app or committed files.

**Acceptance criteria:** The schema can be recreated from migrations, RLS is enabled everywhere, and ownership policies are in place.

**Test:** Inspect the Supabase table/policy configuration and run basic read/write checks using a test account. Test cross-account isolation before building data-driven screens.

**Approval gate:** Show the schema and policy summary, report the test results, and stop.

## Phase 3: Authentication screens and session handling

- [ ] Retrieve the latest Figma context and screenshot for Login node `1:2` before implementing it.
- [ ] Retrieve the latest Figma context and screenshot for Sign up node `2:2` before implementing it.
- [ ] Export the hamster mascot from node `1:16` into `assets/` using the Figma MCP workflow.
- [ ] Implement the Login screen to match Figma.
- [ ] Implement the Sign up screen to match Figma.
- [ ] Connect email/password sign up and login to Supabase Auth.
- [ ] Handle Supabase email-confirmation behavior and authentication errors clearly.
- [ ] Persist and restore the user session using the approved session-storage setup.
- [ ] Protect authenticated routes and provide a working logout action.

**Acceptance criteria:** A new user can sign up, sign in, remain signed in after restarting the app, access protected routes, and log out. Invalid credentials and network errors show useful messages.

**Test:** Test sign up, login, invalid login, session restore, protected navigation, and logout on Android.

**Approval gate:** Demonstrate the authentication flow and stop.

## Phase 4: User category setup and data access foundation

- [ ] Implement typed Supabase data access helpers for categories, transactions, and allowances.
- [ ] Generate or define accurate TypeScript database types. Avoid `any`.
- [ ] Create the seven default categories for each new user: Food, Transport, School, Load/Data, Shopping, Entertainment, and Others.
- [ ] Ensure category creation is tied to the signed-in user.
- [ ] Add reusable loading, empty, and error-state patterns for data-driven screens.

**Acceptance criteria:** A signed-in user receives their own default categories, and data helpers enforce the current user's data scope.

**Test:** Sign in with two accounts and verify that each has its own category records and cannot see the other's data.

**Approval gate:** Report the category seeding and isolation tests, then stop.

## Phase 5: Home/dashboard and allowance tracker

- [ ] Re-check Figma Home node `4:2` and implement the Home screen to match it.
- [ ] Show current allowance amount, allowance remaining, next allowance date, and days to go.
- [ ] Add the user flow to enter/update allowance amount, received date, and next allowance date. Use the date picker dependency where appropriate.
- [ ] Calculate allowance remaining using the exact business rule in `AGENT.md`.
- [ ] Show income and expense totals for the current allowance period.
- [ ] Show the three most recent transactions and make **See all** open History.
- [ ] Add loading, empty, and error states.

**Acceptance criteria:** Home values come from Supabase and recalculate after allowance or transaction changes. The screen matches Figma and handles a past, current-day, and future next-allowance date without crashing.

**Test:** Enter an allowance, add sample expenses/income, compare the displayed totals with manual calculations, and test date edge cases.

**Approval gate:** Demonstrate Home and allowance calculations, explain any limitations, and stop.

## Phase 6: Add and edit transaction flow

- [ ] **Design gate:** Add Transaction has no Figma node yet. Stop and ask Marco to design it in Figma, or request explicit approval to adapt the Home design language.
- [ ] After the design is approved, inspect the relevant Figma node/screenshot.
- [ ] Implement expense and income transaction entry.
- [ ] Include amount, transaction type, category, date, and note/description.
- [ ] Validate required values and reject zero/negative amounts.
- [ ] Save transactions to Supabase with the signed-in user's `user_id`.
- [ ] Support editing an existing transaction.
- [ ] Refresh Home summaries after a successful save or edit.

**Acceptance criteria:** The user can add and edit both expenses and income. Data remains after relaunch and appears only in the correct account.

**Test:** Add one expense and one income, test invalid amounts and missing values, edit both, restart the app, and verify the saved values.

**Approval gate:** Demonstrate add/edit flows and stop.

## Phase 7: History

- [ ] **Design gate:** History has no Figma node yet. Stop and ask Marco to design it, or request explicit approval to adapt the Home design language.
- [ ] After the design is approved, inspect the relevant Figma node/screenshot.
- [ ] Fetch the signed-in user's transactions and sort them by date.
- [ ] Group the list by date.
- [ ] Add a clear empty state when the user has no transactions.
- [ ] Open the edit flow when a transaction is tapped.
- [ ] Add swipe-to-delete only if it remains reliable, accessible, and consistent with the design.
- [ ] Require confirmation before deleting a transaction.
- [ ] Refresh Home totals and History after edits/deletions.

**Acceptance criteria:** History shows the user's transactions grouped by date, and edit/delete actions persist correctly in Supabase.

**Test:** Test a long history, empty history, edit, delete confirmation, cancel deletion, and confirmed deletion.

**Approval gate:** Demonstrate History and stop.

## Phase 8: Manage categories

- [ ] **Design gate:** Categories has no Figma node yet. Stop and ask Marco to design it, or request explicit approval to adapt the Home design language.
- [ ] After the design is approved, inspect the relevant Figma node/screenshot.
- [ ] List the user's default and custom categories.
- [ ] Add a custom category with a name, icon, and color using the agreed design.
- [ ] Allow editing and deleting categories owned by the user.
- [ ] Handle transactions linked to a category that is deleted, following the database relationship in `AGENT.md`.
- [ ] Prevent duplicate or blank category names where appropriate and show clear validation messages.

**Acceptance criteria:** Category changes sync through Supabase and affect only the current user's categories.

**Test:** Add, edit, and delete a custom category. Confirm the default categories are present for a new account and test what happens to an older transaction when its category is deleted.

**Approval gate:** Demonstrate category management and stop.

## Phase 9: Settings and account actions

- [ ] **Design gate:** Settings has no Figma node yet. Stop and ask Marco to design it, or request explicit approval to adapt the Home design language.
- [ ] After the design is approved, inspect the relevant Figma node/screenshot.
- [ ] Show the signed-in user's email/account information.
- [ ] Implement a clear logout action.
- [ ] Add only settings required for Version 1. Do not add unrequested preferences or features.

**Acceptance criteria:** The user can identify the signed-in account and log out reliably.

**Test:** Verify account information, logout, and that protected screens cannot be accessed after logout.

**Approval gate:** Demonstrate Settings and stop.

## Phase 10: Full quality assurance and visual polish

- [ ] Test the complete user journey: sign up → login → allowance setup → add expense/income → Home → History → edit/delete → categories → logout → login again.
- [ ] Verify Supabase sync by signing in on a second device/session where available.
- [ ] Verify RLS isolation with at least two test accounts.
- [ ] Test slow/no network behavior and show honest error states. Do not claim offline support.
- [ ] Test small and large phone layouts, safe areas, keyboard interactions, scrolling, and touch targets.
- [ ] Compare all implemented screens with their Figma references and correct visual mismatches.
- [ ] Check animations for smoothness and ensure they do not delay or block important actions.
- [ ] Run available TypeScript, lint, and test commands. Fix failures and report any missing scripts.
- [ ] Inspect the repository for secrets, accidental `.env` files, and generated build artifacts.

**Acceptance criteria:** All Version 1 flows work, data is isolated and synced, no known critical UI/build errors remain, and all verification results are reported honestly.

**Approval gate:** Present the QA results and remaining issues, then stop.

## Phase 11: GitHub handoff and release preparation

- [ ] Confirm the GitHub repository and desired branch with Marco. Do not push without instruction.
- [ ] Write or update `README.md` with app overview, prerequisites, setup, environment variables, Supabase migrations, and run/test commands.
- [ ] Confirm `.env` and all secrets are ignored; commit only `.env.example` placeholders.
- [ ] Review the current Expo/EAS free-tier limitations and the current Android/iOS store publishing requirements and fees.
- [ ] Explain the difference between Expo Go testing, installable development/preview builds, and app-store distribution.
- [ ] Present the genuinely free options and any costs or restrictions. Do not create paid accounts or trigger paid builds.
- [ ] Only create production builds, upload binaries, or submit to app stores after Marco explicitly approves the route.

**Acceptance criteria:** The GitHub repository is documented and safe to share, and Marco has a verified release path with all costs/limitations explained before any paid step.

**Approval gate:** Get Marco's explicit approval before pushing, building for release, or publishing.

---

## Current status

- [ ] Phase 0: Workspace and design audit
- [ ] Phase 1: App foundation
- [ ] Phase 2: Supabase setup and secure database
- [ ] Phase 3: Authentication screens and session handling
- [ ] Phase 4: User category setup and data access foundation
- [ ] Phase 5: Home/dashboard and allowance tracker
- [ ] Phase 6: Add and edit transaction flow
- [ ] Phase 7: History
- [ ] Phase 8: Manage categories
- [ ] Phase 9: Settings and account actions
- [ ] Phase 10: Full quality assurance and visual polish
- [ ] Phase 11: GitHub handoff and release preparation
