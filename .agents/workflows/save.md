---
description: Commit and push changes to the current branch
---

Use this workflow to stage, commit, and push your current changes.

## Steps

### 1. Verify You Are NOT on main/master

```bash
git rev-parse --abbrev-ref HEAD
```

If you are on `main` or `master`, **STOP**. Create a feature or fix branch first:

```bash
git checkout -b feature/[description]
# or
git checkout -b fix/[description]
```

---

### 2. Review What Will Be Committed

```bash
git status --porcelain
```

Show the user the **exact list of files** that will be committed.

**Do NOT proceed until the user explicitly confirms this list is correct.**

Only stage files that were directly discussed as part of this task. If any unexpected files appear, flag them and ask whether to include or exclude.

---

### 3. Stage Only Confirmed Files

```bash
git add <file1> <file2> ...
```

Never use `git add .` or `git add -A`.

---

### 4. Commit

```bash
git commit -m "[Why this change was made — not just what changed]"
```

Commit message format:
- Start with a verb: `Add`, `Fix`, `Update`, `Remove`
- Explain *why*, not just *what*
- Example: `Add threshold-based auto-add to Shopping List`

---

### 5. Push

```bash
git push origin HEAD
```

---

### 6. Confirm

```bash
git log -1 --oneline
```
