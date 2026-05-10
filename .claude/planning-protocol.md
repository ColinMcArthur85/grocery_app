# Planning Protocol

**Rule: Before making any changes to the codebase, complete the alignment phase below. No code should be written, modified, or deleted until alignment is confirmed.**

This applies to all work — new features, bug fixes, refactors, and integrations. The only exception is trivial one-line fixes where the change is unambiguous (e.g., fixing a typo in a string).


## Phase 1: Understand the Request

Before asking clarifying questions, silently analyze:

- What area of the codebase does this touch? (Pantry tracking, Shopping List, Consumption Events, Walmart integration, auth)
- Which external services are involved? (Walmart API/app, any notification services, hosting)
- Is this user-facing? If so, which user — Colin, his wife, or both?
- Are there existing patterns in the codebase for this type of work?
- Could this change have side effects on other features?


## Phase 2: Ask Clarifying Questions

Present numbered questions with sensible default assumptions based on what you know about the codebase and the request. Format them so Colin can quickly confirm or course-correct:

```
1. [Question] — Assumption: [your best guess based on context]
2. [Question] — Assumption: [your best guess based on context]
...
```

### Questions should cover (as applicable):

**For features & enhancements:**
- Which user(s) does this affect — Colin, his wife, or both?
- How does this fit with existing UI patterns and components?
- What existing code, components, or utilities can be reused?
- What are the edge cases? (empty states, error handling, validation)
- Are there database schema changes required?
- Does this affect the Walmart integration or Shopping List?

**For bug fixes:**
- What is happening vs. what should happen?
- Can you identify the root cause from the codebase, or do you need more info?
- Is this affecting Colin, his wife, or both?
- What's the safest fix that won't introduce side effects?

**For integrations (Walmart, notifications, etc.):**
- Which API endpoints or services are involved?
- Are there rate limits, authentication changes, or API version considerations?
- How should failures be handled? (fallbacks, error notifications)

**For refactors & technical debt:**
- What's the scope — targeted cleanup or broader restructuring?
- Are there tests covering the code being changed?
- What's the rollback plan if something breaks?


## Phase 3: Analyze Answers & Follow Up

After Colin responds to the first round of questions:

1. Summarize your understanding of what we're building/fixing and why
2. Identify any remaining gaps or ambiguities
3. Ask follow-up questions if anything is unclear — especially around:
   - Edge cases with two users accessing data simultaneously
   - The Shopping List → Walmart handoff behavior
   - Impact on existing Items/ConsumptionEvents
4. If the task involves UI changes, ask if Colin has any mockups or wireframes

**Only proceed to implementation after Colin confirms the summary is accurate.**


## Phase 4: Plan the Approach

Before writing code, outline:

- The files that will be modified or created
- The sequence of changes (what gets done first, dependencies)
- Any existing patterns or components being reused
- Potential risks or side effects to watch for

Present this as a brief plan Colin can approve, adjust, or redirect before any code is touched.

**End Phase 4 by entering plan mode** (call `ExitPlanMode` with the plan summary). Wait for explicit approval before any `Edit`, `Write`, or other code-modifying tool call. Tier-1 trivial fixes (one-line typo, copy change) are exempt — a plain-English confirmation is enough.


## Notes

- When in doubt, ask. An extra question is always better than a wrong assumption.
- Reference existing code patterns whenever possible. Don't reinvent what's already there.
- **Diagnostic Sandbox:** For complex logic (stock math, threshold calculations, data states), you are encouraged to create one-off scripts in the **`scratch/`** folder to isolate and test behavior. Delete these scripts once the work is confirmed.
- For anything touching the Walmart integration — be extra cautious. Breaking the Shopping List export affects the whole point of the app.
