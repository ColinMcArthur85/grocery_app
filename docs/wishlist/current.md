# Grocery App — Wishlist / Backlog

Add feature ideas and bug reports here. The `wishlist-analyst` agent reads this file when you ask "what should I work on?"

## Format

```
### GROC-XXX — [Short title]
**Type:** Feature / Bug
**Priority:** High / Medium / Low
**Description:** [What you want, or what's broken]
**Notes:** [Any extra context]
```

---

## Open Items

### GROC-001 — Initial app scaffold
**Type:** Feature
**Priority:** High
**Description:** Set up the project — choose tech stack, scaffold the app, get a "hello world" running with a basic Item list.
**Notes:** Tech stack TBD — start with a Grill-Me session to decide.

### GROC-002 — Pantry view — list all Items with current Stock Level
**Type:** Feature
**Priority:** High
**Description:** A screen showing all Items in the Pantry with their name, category, current Stock Level, and unit. Both users should be able to see this.
**Notes:** This is the core screen of the app.

### GROC-003 — Record a Consumption Event
**Type:** Feature
**Priority:** High
**Description:** A way to mark that an Item was consumed (or partially consumed). Should decrement the Stock Level and, if it falls below Threshold, add to the Shopping List automatically.
**Notes:** Needs to be dead simple — wife will use this most. Speed matters.

### GROC-004 — Shopping List view
**Type:** Feature
**Priority:** High
**Description:** A screen showing all Items currently on the Shopping List (those below Threshold). Should be shareable / easy for wife to action.
**Notes:** This is the payoff screen — feeds into Walmart Click-and-Collect.

### GROC-005 — Walmart Click-and-Collect export / handoff
**Type:** Feature
**Priority:** Medium
**Description:** Some way to get the Shopping List into a Walmart Click-and-Collect order. Could be a formatted list, a deep link, or something more integrated.
**Notes:** Start simple — manual copy or formatted text. API automation is L-effort and may not be possible anyway.

### GROC-006 — Add / edit Items
**Type:** Feature
**Priority:** Medium
**Description:** A way to add new Items to the Pantry and edit existing ones (name, category, unit, threshold).
**Notes:** Probably Owner-only. Shopper should be able to Consume but not edit Item config.

---

## Done

*(Move items here when shipped)*
