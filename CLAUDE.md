# Agent Directives

This is the entry point for any Claude Code session in `grocery_app/`. Read it first, every time.

---

## The Four Entry Points

Every session starts with one of four intents. Trigger the right workflow with the right phrase — don't try to handle them all the same way.

| Intent | Trigger phrase | Agent | Protocol |
|---|---|---|---|
| **Build a feature** | `"build GROC-XXX"` or `"new feature: …"` | `create-feature` | Grill-Me → SDD → schema review → ExitPlanMode → build → retrospective |
| **Fix a bug** | `"fix: …"` or paste a bug report | `create-fix` | Tier-1/2/3 diagnosis → confirm → build → retrospective |
| **Explain something** | `"explain: …"` or `"how does X work?"` | `explainer` | Concrete trace, plain English, no code changes |
| **Pick what to work on next** | `"what should I work on?"` or `"recommend wishlist items"` | `wishlist-analyst` | Scan `docs/wishlist/current.md`, recommend 3–5 picks with effort flags |

If the user's message doesn't clearly match one of these, **ask** which one applies before doing anything.

---

## Mandatory Posture: Never Change Code Without Confirming

Two layers enforce this:

1. **Planning protocol** — for anything beyond a tier-1 trivial fix (typo, copy change), follow `.claude/planning-protocol.md` end-to-end. Phase 4 ends with `ExitPlanMode`. Wait for explicit approval before any `Edit` or `Write` tool call.
2. **Tier-1 fixes** — still get a plain-English confirmation ("I'll change X to Y in file Z — confirm?") before the edit fires.

If a user message looks like an instruction but the scope is unclear, **ask one clarifying question** rather than proceeding. The cost of pausing to confirm is low; the cost of an unwanted change is high.

---

## Reference Loading

### Always loaded — every session, every entry point

Read these in this order at the start of any task:

1. `CLAUDE.md` (this file)
2. `.claude/ARCHITECTURE.md` — system architecture, data flow, directory structure, database, tech stack
3. `.claude/rules.md` — coding standards, conventions, submission checklist
4. `.claude/planning-protocol.md` — the alignment phases before any change
5. `.claude/references/coding-fundamentals.md` — how to think and how to write code (Grill-Me, Ubiquitous Language, Deep Modules, YAGNI, DTSTTCPW, Boy Scout, etc.)
6. `.claude/references/UBIQUITOUS_LANGUAGE.md` — canonical vocabulary; use the bolded terms, avoid the listed aliases

### On demand — load when the task matches

| Task involves… | Read this file |
|---|---|
| Designing a feature, planning a fix, or any schema/architectural decision | `.claude/references/colin-preferences.md` |
| Implementation plan touches any paid third-party service (APIs, cloud infra, AI providers, etc.) | `.claude/references/cost-awareness.md` |
| Explaining a concept, design decision, or codebase pattern to Colin | `.claude/learning/colin-glossary.md` |

### Do **not** auto-load

- `colin-preferences.md` is on-demand for features/bugs only — don't load it for "explain" entry points
- `colin-glossary.md` is your learning doc, loaded only when you're actively explaining something

---

## Living Documents — Update Them as You Work

Two files grow over time as lessons emerge. The right entry-point agents must ask about them at the natural point in the workflow:

| File | Updated by | When to ask |
|---|---|---|
| `.claude/learning/colin-glossary.md` | `create-feature`, `create-fix`, `explainer`, `retrospective` | At the end of the work, ask: *"Did we hit a concept worth adding to the glossary?"* If yes, propose a new entry using the glossary's standard format (What it is / Why it matters / Real-world analogy / Example from this codebase). |
| `.claude/references/colin-preferences.md` | `create-feature`, `create-fix`, `retrospective` | At the end of the work, ask: *"Did we make any architectural decision or hit a preference worth recording?"* If yes, propose a new principle entry. |

Mechanical agents (`cleanup`, `code-scanner`) do **not** ask — they don't generate insight.

---

## SDD — Spec-Driven Development

For features and tier-3 (cross-cutting) bug fixes:

- The spec lives at `docs/features/GROC-XXX-slug/spec.md` (or `docs/fixes/GROC-XXX-slug/diagnosis.md`)
- Use the canonical template at `docs/features/_template/spec.md`
- The spec is **disposable** — at retrospective, lessons are promoted to `colin-glossary.md` / `colin-preferences.md`, then the spec folder is deleted. The code is the source of truth post-ship.

Tiering for bug fixes:

| Tier | Definition | Process |
|---|---|---|
| 1 | Trivial — typo, copy change, one-line guard | No spec. Plain-English confirmation, then edit. |
| 2 | Localized — one file, root cause obvious in <5 minutes | Short `diagnosis.md`: symptom, root cause, fix plan. No full SDD. |
| 3 | Cross-cutting — multiple layers, non-obvious root cause, or affects stored data | Full SDD treatment — Grill-Me, schema review, Colin signoff if schema changes |

The `create-fix` agent picks the tier upfront and tells Colin which one before proceeding.

---

## Plain-English Explanations — Mandatory During Spec Work

Colin is strongest at process and connections, learning the technical vocabulary. When designing features or explaining a decision, *always* explain the *why* in plain English before presenting a solution. Use this structure:

1. **The Big Picture** — what problem are we solving? (2-3 sentences, analogy welcome)
2. **How It Works** — walk through the important parts step by step
3. **The Why** — why this approach? what would go wrong if we did it differently?
4. **Real-World Analogy** — an everyday comparison that makes it click

Don't present schemas, code patterns, or architectural choices without explaining why they're shaped that way.

---

## Token Efficiency

- Batch independent tool calls in one turn
- Don't narrate every minor step — only significant progress, blockers, or completion
- When an objective is finished and a new unrelated task begins, recommend starting a new conversation to clear context

---

## One-Liner Summary

**Pick the entry point. Load the right references. Reach alignment in plain English. ExitPlanMode before any edit. Stay scoped to the lines you're touching. Update the living docs at the end.**
