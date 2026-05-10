# Colin's Preferences

Architectural and design preferences that have emerged from building this project. Updated at retrospectives when a decision is worth recording.

**Format for each entry:**
> **Rule** — the preference itself
> **Why:** the reason it exists
> **Real example:** when it first came up
> **Watch for:** patterns that violate this

---

> **Tailwind Components over Inline Utilities** — Always extract Flexbox/layout suites and repeated UI patterns into `@layer components` in `globals.css` rather than cluttering JSX with long utility strings.
> **Why:** Keeps React components clean, readable, and prevents "screaming" blocks of noisy Tailwind classes.
> **Real example:** GROC-001 layout shell implementation, moving `flex items-center justify-center` to `.flex-center`.
> **Watch for:** Piling 5+ layout classes directly onto a `<div>` in `page.tsx` or similar files.

> **Simple Auth for Personal Apps** — Use hardcoded UN/PW (e.g., NextAuth Credentials) over complex OAuth integrations if the app is strictly for household use.
> **Why:** Reduces infrastructure overhead, eliminates reliance on third-party auth providers, and keeps the build fast and simple for non-standard, personal apps.
> **Real example:** GROC-001, where Google OAuth was ripped out in favor of `HOUSEHOLD_USERNAME` and `HOUSEHOLD_PASSWORD`.
> **Watch for:** Introducing complex OAuth, Magic Links, or multi-tenant Users tables for personal tools.

> **Database Thoroughness (Global Scope)** — When modifying database schemas or querying tables, always check the *entire* document/codebase for references to avoid ambiguous clause errors or orphaned logic.
> **Why:** Colin has identified DBs as a knowledge gap, and isolating focus to a single section often leads to missing broader contextual changes required for DB updates.
> **Real example:** Retrospective of GROC-001, referencing a real-world ambiguous clause error caused by not checking the entire codebase.
> **Watch for:** Tunnel vision on a single file when making schema changes. Always use workspace-wide search (`grep_search` / `glob`) to find all touchpoints.
