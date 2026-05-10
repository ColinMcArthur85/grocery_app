# GROC-XXX — [Feature Name]

> **Status:** Draft / In Review / Approved / In Progress / Done
> **Created:** [date]
> **Ticket:** GROC-XXX

---

## 1. Problem Statement

What problem does this solve? Who has it, and how often?

---

## 2. Solution Overview

What are we building? (2-3 sentences max — not the implementation, the *what*)

---

## 3. User Journey

Walk through the feature step by step from the user's perspective:

**As the Owner (Colin):**
1. [step]
2. [step]

**As the Shopper (wife):**
1. [step]
2. [step]

---

## 4. Acceptance Criteria

What must be true for this to be "done"? Write these as testable statements.

- [ ] [criterion]
- [ ] [criterion]
- [ ] [criterion]

---

## 5. Out of Scope

What does this feature explicitly NOT cover?

- [item]
- [item]

---

## 6. Edge Cases & Error States

| Scenario | Expected behavior |
|---|---|
| [edge case] | [what should happen] |
| [error state] | [what should happen] |

---

## 7. Ubiquitous Language Check

List every domain term used in this spec. Confirm each is defined in `.claude/references/UBIQUITOUS_LANGUAGE.md` and used consistently.

| Term used | Canonical? | Notes |
|---|---|---|
| [term] | ✅ / ❌ | [if ❌, update glossary before proceeding] |

---

## 8. Colin's Preferences Walkthrough

Before building, read `.claude/references/colin-preferences.md` and note any preference that applies:

- [preference] — [how it applies to this feature]

If no existing preferences apply, note "No existing preferences apply to this feature."

---

## 9. Schema / Data Model

> **Only fill this section if there are database changes.**

**New tables:**
```
[table_name]
  [column] [type] — [description]
```

**Modified tables:**
```
[table_name]
  ADD [column] [type] — [reason]
```

**Indexes:** [any new indexes needed]

**Migration plan:** [how existing data is handled]

---

## 10. Files to Touch

| File | What changes |
|---|---|
| `[path]` | [what changes] |

---

## 11. Cost Impact

Does this touch any paid third-party service? (Walmart API, AI providers, push notification services, etc.)

- [service]: [impact assessment]

If none: "No third-party cost impact."

---

## 12. Open Questions

Questions that need answers before implementation can begin:

1. [question] — Owner: [Colin / agent] — Due: [date or "before build"]

---

## 13. Sign-Off

- [ ] Colin has reviewed and approved this spec
- [ ] Schema changes (if any) reviewed
- [ ] Acceptance criteria are testable
- [ ] Out-of-scope items confirmed
