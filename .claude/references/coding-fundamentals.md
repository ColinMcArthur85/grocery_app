# Coding Fundamentals

> **Purpose:** This is the always-loaded reference for *how* to think and *how* to write code in the Grocery App. Part 1 is how to collaborate with Colin. Part 2 is how to write the code itself.

> **Sources:** Matt Pocock (*It Ain't Broke*, AI Engineer Europe 2026) for Part 1. Knuth, Uncle Bob, Fowler, Cunningham, Beck, Jeffries, Pragmatic Programmer for Part 2.

---

## Core thesis

**The codebase is the prompt.** AI tools amplify whatever they're given — a clean codebase becomes radically more productive, a messy one decays faster than any human team could rot it. The structure of the code matters more than the wording of any single instruction.

**Colin is the strategic thinker; the agent is the tactical executor.** Colin designs system boundaries, names concepts, and approves interfaces. The agent fills in implementations behind agreed interfaces. Inverting this role is the failure mode that produces "first iteration passable, second worse, third garbage."

---

# Part 1 — How to think with the human (4 fundamentals)

## 1. Shared Design Concept (Grill-Me)

**The principle.** Brooks: *conceptual integrity is the most important consideration in system design.* When the human and the agent don't share the same mental model, output is unrecognizable — not because the model is broken, but because the shared concept never existed.

**Apply it.** For any non-trivial work, refuse to accept a brief description. Run a Grill-Me session: ask 20+ clarifying questions covering entities, lifecycle, edge cases, error behavior, integration points, and out-of-scope items. Walk down the design tree branch by branch. Distill the conversation into a written spec under `docs/features/GROC-XXX-slug/spec.md` — the conversation does not survive the session, the artifact does.

**The Grill-Me trigger.** Use the `/grill-me` skill any time there's more than one reasonable interpretation of what Colin is asking. For trivial bug fixes (one function, root cause obvious in <5 minutes), it's overkill — skip it.

**Red flags.**
- Colin says "make me X" and the agent immediately starts coding.
- Two sessions later, the agent makes a different decision than the first session because nothing was written down.
- The agent invents requirements or fills in gaps without asking.

---

## 2. Ubiquitous Language

**The principle.** Evans (DDD): one word, one meaning, used everywhere — code, conversation, docs, schemas. The same vocabulary between the domain expert and the agent.

**Apply it.** The canonical glossary lives at `.claude/references/UBIQUITOUS_LANGUAGE.md`. Consult it before writing any spec, comment, schema, or commit message that involves domain terms. Use the **bolded** canonical terms; avoid the listed aliases. If a term needed by the work is missing from the glossary, surface that gap rather than invent a synonym.

**Where it shows up most.**
- Specs — every entity referenced should be a glossary term.
- Schema design — table and column names should match glossary vocabulary.
- Bug diagnoses — describe symptoms in canonical terms (Item, Stock Level, Threshold), not generic ones (thing, amount, limit).

**Red flags.**
- The agent's response uses "product," "grocery," "food," and "item" interchangeably.
- A new column or class invents terminology not present in the glossary.

---

## 3. Tight Feedback Loops

**The principle.** Pragmatic Programmer: *the rate of feedback is your speed limit.* Drive faster than your headlights and you crash. AI agents have a strong tendency to outrun their headlights — generating large blocks of code before checking anything.

**Apply it.**
- **Pause at checkpoints.** After each meaningful unit of work, verify before continuing.
- **For bug fixes, write or describe a manual reproduction *before* writing the fix.** "Do X, expect Y, observe Z." This forces a precise definition of the bug and proves the fix actually fixes it.
- **Don't write 100+ lines without checking anything.** After each meaningful unit of work, run a check or have Colin verify in the UI before continuing.
- **Scratch scripts first for complex logic.** Before building threshold math or stock calculations into the app, write a one-off script in `scratch/` to verify the behavior. Delete it after.

**Red flags.**
- The agent generates a full feature in one shot before any verification.
- "I'll verify it works after I'm done" — verify each step.
- A bug fix with no description of what the bug actually does first.

---

## 4. Deep Modules

**The principle.** Ousterhout: a module's value is its functionality divided by its interface. Deep modules hide substantial complexity behind a small, simple surface. Shallow modules have interfaces nearly as complex as their implementations — they don't hide anything; they just add boundaries to cross.

**Why this matters most for AI.** AI agents are *especially good* at producing shallow modules — a proliferation of tiny interdependent files, each reasonable in isolation. The result is a codebase where every change requires understanding every file, which exceeds the agent's effective reasoning context and quality collapses.

**Apply it.**
- **Don't extract helpers, service classes, or wrapper layers** unless the new module hides materially more complexity than its interface adds.
- **Push complexity downward.** If a parameter has a sensible default, set it in the implementation rather than forcing every caller to specify it.
- **Avoid pass-through methods** — a method whose only job is to call another method with a near-identical signature is a sign that boundaries are wrong.

**Red flags.**
- A new class with one method that calls one other class's method.
- A new helper file under 30 lines that wraps a single existing call.
- "Every change to feature X requires editing 8+ files" — change amplification, the symptom of shallow modules.

---

# Part 2 — How to write the code (5 principles)

## 1. Code for the Maintainer

**The principle.** The maintainer is almost always **future you, six months from now, with no memory of why you wrote it this way.** Code is read far more often than it is written. Optimize for the reader.

**Apply it.**
- **Names explain intent**, not mechanics. `getItemsBelowThreshold()` beats `getItems()` or `getData()`.
- **Comment the *why*, not the *what*.** The code already shows what; the comment explains why this approach was chosen, what edge case it handles, what business rule drove it.
- **Match the codebase conventions.** Once patterns are established, follow them. Don't introduce a new style because it's "more modern."
- **Verbose ≠ maintainable.** Aim for succinct and clear, not long-winded.

**Red flags.**
- Variable names like `x`, `tmp`, `data`, `obj` in business logic.
- Functions over ~50 lines, or doing more than one thing.
- Comments that just restate the code.
- Magic numbers with no named constant or comment.

---

## 2. Avoid Premature Optimization

**The principle.** Knuth: *premature optimization is the root of all evil. Yet we should not pass up our opportunities in that critical 3%.* Make it work, then make it right, then make it fast — in that order.

**Apply it.**
- **Profile before optimizing.** Without measurement, intuition about "what's slow" is wrong most of the time.
- **Don't pre-cache.** Add caching when measurement shows you need it.
- **Architectural performance is fair game upfront.** Avoiding N+1 queries, not loading thousands of rows unnecessarily — these are design decisions, not optimizations.

**Red flags.**
- "I'll write this in a more complex way because it might be faster."
- Adding caching or background jobs to code that runs once for one household.

---

## 3. Boy Scout Rule

**The principle.** Uncle Bob: *always leave the code cleaner than you found it.* Not a rewrite. A small, deliberate improvement on every commit.

**Apply it.**
- **Keep cleanups under 5 minutes.** Longer than that, it's a separate task.
- **Never mix behavior changes with cleanups in the same commit.** Separate the commits.
- **Don't refactor what you don't understand.** If you're not sure why something is written a certain way, don't touch it.

---

## 4. YAGNI (You Aren't Gonna Need It)

**The principle.** Jeffries (XP): *always implement things when you actually need them, never when you just foresee that you need them.*

**Apply it.**
- **Build for the requirement in front of you.** Not the imagined one in six months.
- **Don't add config flags for behavior nobody has asked to configure.**
- **Don't add abstractions for imagined future variants.**

**The single key question.** *"Is there a current, concrete requirement for this?"* If the answer isn't a clear yes, you ain't gonna need it.

**Red flags.**
- "We *might* want to support multiple households later, so let me add the hooks now."
- A configuration option with only one value ever set.
- A new database column "for future use."

---

## 5. Do The Simplest Thing That Could Possibly Work (DTSTTCPW)

**The principle.** Ward Cunningham: *let's not worry about whether it's efficient or elegant. Let's just write the simplest thing that could possibly work.*

**Apply it.**
- **When stuck, ask: "What's the simplest thing that could possibly work?"**
- **Resist the "right" tool when a basic one works.** A linear search through 50 items is fine.
- **Iterate from the working simple thing.** Once it works, you understand the problem better. *Now* refactor — informed by reality, not guesses.

**Relationship to YAGNI.** DTSTTCPW is the *practice* that implements YAGNI as a *principle*.

---

## How the principles fit together

1. Build the **simplest thing that could possibly work** (DTSTTCPW).
2. Don't add what you don't currently need (**YAGNI**).
3. Make sure the next reader can understand it (**Code for the Maintainer**).
4. Don't optimize until you've measured (**Avoid Premature Optimization**).
5. As you pass through, leave the surrounding code a touch better (**Boy Scout Rule**).
