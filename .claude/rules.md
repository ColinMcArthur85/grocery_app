# Development Rules & Standards

> **Note**: Tech stack is TBD. These rules are tech-agnostic until the stack is decided. Once the stack is locked, add language/framework-specific conventions below the line marked `## Stack-Specific Standards`.

---

## 0. Agent Behavior

### No Assumptions — Always Reference Existing Code
**NEVER assume anything about how the code works.** Do not invent variable names, function patterns, class structures, or conventions that don't already exist in the codebase.

Before writing any new code:
1. **Search the codebase** for similar implementations or patterns
2. **Find a point of reference** — an existing file that does something similar
3. **Copy that pattern** exactly, adapting only what's necessary

If something truly "new" needs to be created and you can't find an existing pattern to reference, **ask clarifying questions** before proceeding. Do not guess or make up conventions.

### Commit Scope — STRICT
**NEVER stage or commit files that were not explicitly part of the discussed task.**

Before running any `git add` or `git commit`:
1. Run `git status --porcelain` to see all modified files.
2. Show Colin the exact list of files that will be committed.
3. **STOP and wait for explicit confirmation** before proceeding.
4. Only stage the files that were discussed. Do not add extra files, even if they appear "related" or "helpful."

This rule applies in ALL workflows — feature builds, bug fixes, and any ad-hoc commit request.

### Token & Context Efficiency
1. **Batch Tool Calls:** Group related commands into a single turn.
2. **Minimize Verbosity:** Only report significant progress, blockers, or completion.
3. **Reset for New Tasks:** When an objective is finished and a new, unrelated task begins, recommend starting a new conversation to clear the context window.
4. **Assume High-Level Objectives:** When given a clear goal, execute the necessary intermediate steps without asking for permission for each sub-step.

---

## 1. Git Workflow

- **Never** commit directly to `main` or `master`
- Create feature branches: `feature/short-description`
- Create fix branches: `fix/short-description`
- One logical change per commit
- Write clear commit messages describing *why*, not just *what*
- **Never** force-push to main/master

---

## 2. Code Changes Policy

- Read the existing code before modifying it
- Understand the current patterns before introducing new ones
- Search for existing implementations before writing new code
- Keep changes minimal and focused — don't refactor adjacent code
- **Never** delete code without first understanding why it was written that way

---

## 3. Documentation Standards

- Update `.claude/ARCHITECTURE.md` when making architectural decisions (especially the tech stack section — fill it in once decided)
- Use inline comments only where the logic isn't self-evident
- Document new features with context about the business purpose
- Spec files live in `docs/features/GROC-XXX-slug/spec.md` — keep them current during builds, delete them at retrospective

---

## 4. Security & Best Practices

- Never hardcode credentials, API tokens, or secrets in source files — use environment variables
- Never expose internal data structures or error details in user-facing output
- All user inputs must be validated and sanitized before processing or storing
- Any Walmart API token or credentials must live in env vars, never committed to git
- If authentication is added, use a well-established library — don't roll your own auth

---

## 5. Testing

> **TBD** — testing strategy will be decided when the tech stack is locked.

General rules until then:
- Before fixing a bug, write a plain-English reproduction case ("do X, expect Y, see Z")
- For complex logic (threshold calculations, stock math), create a scratch script to verify the behavior before building it into the app
- Don't ship a fix without manually verifying the fix works end-to-end

---

## 6. Before Submitting Any Change

- [ ] No secrets or credentials in committed code
- [ ] Files committed are exactly the files discussed — no extras
- [ ] Existing patterns searched before writing new code
- [ ] Change is minimal and scoped — adjacent code not refactored
- [ ] `ARCHITECTURE.md` updated if a tech decision was made
- [ ] Debug/logging code removed (or explicitly kept with Colin's sign-off)
- [ ] Commit message explains *why*, not just *what*

---

## Stack-Specific Standards

> **TBD** — add language/framework conventions here once the tech stack is decided after the first Grill-Me session.

Examples of what belongs here once decided:
- Database query patterns (ORM vs raw SQL, prepared statements)
- Component/module structure conventions
- State management approach
- Frontend framework patterns (if applicable)
- API design conventions
