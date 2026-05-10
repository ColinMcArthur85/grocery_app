---
description: Create a new feature or fix branch from main
---

Use this workflow at the start of a new feature or bug fix.

## Steps

### 1. Make Sure main is Up to Date

```bash
git checkout main
git pull origin main
```

---

### 2. Create and Switch to the New Branch

For a feature:
```bash
git checkout -b feature/[short-description]
```

For a bug fix:
```bash
git checkout -b fix/[short-description]
```

**Naming convention:** Use lowercase, hyphens, short but descriptive.
- Good: `feature/shopping-list-walmart-export`, `fix/threshold-not-triggering`
- Avoid: `feature/new`, `fix/bug`, `test`

---

### 3. Confirm

```bash
git rev-parse --abbrev-ref HEAD
```

Should show your new branch name.
