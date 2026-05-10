# GROC-003 — Pantry Item CRUD

> **Status:** Draft
> **Created:** 2026-05-10
> **Ticket:** GROC-003

---

## 1. Problem Statement

There is currently no way to add, edit, or remove Items from the Pantry. The Item Management page is a placeholder. Without Items in the system, nothing else in the app (Shopping List, Consumption tracking, Click-and-Collect) can function. This is the foundational data-entry feature.

---

## 2. Solution Overview

Build full CRUD (Create, Read, Edit, Delete) for Items on the Item Management page. Each Item has a name, category, unit, current Stock Level, and a Threshold (the qty below which it gets added to the Shopping List). The API stubs already exist; this feature wires them up end-to-end. The UI feels like a native mobile app — add/edit opens in a bottom Sheet, not a modal.

---

## 3. User Journey

**As the Owner (Colin):**
1. Opens the Item Management tab.
2. Sees a list of all Items currently in the Pantry (empty on first load).
3. Taps "Add Item" to open a form.
4. Fills in: name, category (dropdown with icons), unit (dropdown), current Stock Level, Threshold ("Restock when below X").
5. Saves — Item appears in the list immediately.
6. Taps an Item in the list to edit any field.
7. Saves the edit — list reflects the updated values.
8. Long-presses (or taps a delete icon) to delete an Item — confirmation prompt appears before deletion.

**As the Shopper (Colin's wife):**
- No direct interaction with Item Management. She benefits indirectly — the Items she sees on the Shopping List are the ones managed here.

---

## 4. Acceptance Criteria

- [ ] Item Management page displays all Items fetched from `GET /api/items`
- [ ] "Add Item" opens a bottom Sheet with fields: name, category (dropdown with icons), unit (dropdown), current Stock Level, Threshold ("Restock when below X qty")
- [ ] Submitting the form calls `POST /api/items` and the new Item appears in the list without a full page reload
- [ ] Tapping an existing Item opens a pre-filled bottom Sheet
- [ ] Saving an edit calls `PATCH /api/items/[id]` and the list reflects the updated Item
- [ ] Deleting an Item calls `DELETE /api/items/[id]` after a confirmation step and removes it from the list
- [ ] All four API routes (`GET`, `POST`, `PATCH`, `DELETE`) are fully implemented against the Prisma `Item` model
- [ ] `name` is required and unique — a duplicate name returns a clear error to the user
- [ ] Threshold validated: must be ≥ 0
- [ ] Empty state shown when no Items exist yet ("No items yet — add your first item")

---

## 5. Out of Scope

- Consumption Events (marking an Item as consumed) — that is a separate feature
- Shopping List auto-population from Threshold — separate feature
- Restocking / incrementing Stock Level — separate feature
- Bulk import of Items
- Search or filtering of the Item list (can be added later when the list grows)
- Image or barcode scanning for Items

---

## 6. Edge Cases & Error States

| Scenario | Expected behavior |
|---|---|
| Duplicate Item name | API returns 409; form shows inline error "An item with this name already exists" |
| Negative stock or threshold values | Form validation blocks submit; fields have `min="0"` |
| Delete Item that is on the Shopping List | For now: allow deletion. Shopping List cleanup is out of scope. |
| Network error on save | Toast error: "Something went wrong — please try again" |
| Empty name | Form validation blocks submit; name field is required |

---

## 7. Ubiquitous Language Check

| Term used | Canonical? | Notes |
|---|---|---|
| Item | ✅ | |
| Pantry | ✅ | |
| Stock Level | ✅ | Displayed as "Current Stock" in the UI |
| Threshold | ✅ | Displayed as "Min" in the UI for brevity |
| Consumption Event | ✅ | Referenced in out-of-scope only |
| Shopping List | ✅ | Referenced in out-of-scope only |

---

## 8. Colin's Preferences Walkthrough

- **Tailwind Components over Inline Utilities** — All layout patterns for the Item list, form, and modals must go into `@layer components` in `globals.css`. No inline Tailwind suites on JSX elements.
- **Database Thoroughness** — When adding the `restock_target` column, grep the entire codebase for all references to the `Item` model / `items` table before and after the migration to catch any orphaned logic.

---

## 9. Schema / Data Model

No schema changes needed. The existing `Item` model has all required columns:

- `threshold` — the qty below which the Item appears on the Shopping List. Shown in the UI as "Restock when below X".

The UI label is deliberately plain English ("Restock when below X qty") rather than the technical term "Threshold" — same data, friendlier surface.

---

## 10. Files to Touch

| File | What changes |
|---|---|
| `src/app/api/items/route.ts` | Implement `GET` (list all) and `POST` (create) |
| `src/app/api/items/[id]/route.ts` | Implement `GET` (single), `PATCH` (update), `DELETE` (remove) |
| `src/app/(app)/item-management/page.tsx` | Replace placeholder with full CRUD UI |
| `src/app/globals.css` | Add any new component classes needed for the item list and form |
| `.claude/ARCHITECTURE.md` | Update Data Model and Tech Stack sections to reflect current reality |

---

## 11. Cost Impact

No third-party cost impact. All data is stored in the existing PostgreSQL database (Vercel Postgres). No new external services.

---

## 12. Open Questions

All open questions resolved during spec review. No blockers before build.

---

## 13. Sign-Off

- [ ] Colin has reviewed and approved this spec
- [ ] Schema change (`restock_target` column) reviewed
- [ ] Acceptance criteria are testable
- [ ] Out-of-scope items confirmed
