# GROC-004 — Pantry & Shop Tab Redesign

> **Status:** Approved
> **Created:** 2026-05-10
> **Ticket:** GROC-004

---

## 1. Problem Statement

The current app conflates two different concerns into one data model: the catalog of things you track (what items exist) and the live inventory of what you have at home (how much is left). This makes the UI confusing — the Pantry tab tries to be both a catalog and an inventory at the same time, the Restock tab is manually managed instead of derived, and the Shopping List is a separate table that can drift out of sync with reality.

The two users — Owner and Shopper — need a clear mental model: *Items are the catalog, Pantry is what's at home, Shop is what to buy.*

---

## 2. Solution Overview

We are splitting the app into three purpose-built tabs: **Items** (the master catalog of what exists), **Pantry** (the live home inventory with Stock Levels and Thresholds), and **Shop** (a derived, read-only list of everything that needs restocking). The Shop tab is not a stored table — it is a live query that reads directly from the Pantry. The Restock tab is removed entirely.

---

## 3. User Journey

**As the Owner (Colin):**
1. Opens the **Items** tab. Adds a new Item — "Olive Oil" — with category "Pantry Dry Goods". No stock or threshold set here.
2. Opens the **Pantry** tab. Finds "Olive Oil" in the list. Sets Stock Level to 1 and Threshold to 1.
3. When they use the olive oil, taps **−** on the Pantry entry. Stock Level drops to 0, which is below the Threshold of 1. Olive Oil immediately appears on the **Shop** tab.
4. After a Click-and-Collect pickup, opens the **Pantry** tab, taps **+** on "Olive Oil". Stock Level goes back to 1, which meets the Threshold. Olive Oil disappears from the **Shop** tab.

**As the Shopper (Colin's wife):**
1. Opens the **Shop** tab before heading to the store. Sees a flat alphabetical list of everything that needs buying.
2. For each item, sees the suggested order quantity (Threshold minus current Stock Level).
3. After pickup, opens the **Pantry** tab and taps **+** on each received item to Restock it.
4. Items disappear from the Shop tab as their Stock Levels meet or exceed their Thresholds.

---

## 4. Acceptance Criteria

- [ ] Nav tab bar shows exactly four tabs: Items, Pantry, Shop, Settings. Restock tab is removed.
- [ ] Items tab shows a list of all Items with name and category. No Stock Level or Threshold displayed here.
- [ ] Items tab supports adding, editing, and deleting Items (carries over from GROC-003).
- [ ] Pantry tab shows all Items that have been added to the Pantry, each with current Stock Level, Threshold, and +/− buttons.
- [ ] Tapping + on a Pantry entry increments its Stock Level by 1.
- [ ] Tapping − on a Pantry entry decrements its Stock Level by 1, with a floor of 0 (cannot go negative).
- [ ] When a Pantry entry's Stock Level falls below its Threshold, that item appears automatically on the Shop tab.
- [ ] When a Pantry entry's Stock Level rises to meet or exceed its Threshold, that item disappears from the Shop tab automatically.
- [ ] Shop tab shows a flat alphabetical list of all Items whose Stock Level is below their Threshold.
- [ ] Each item on the Shop tab shows its name and suggested order quantity (Threshold minus Stock Level).
- [ ] Shop tab has no manual add capability. It is entirely derived.
- [ ] An Item with no Pantry entry does not appear on the Shop tab.

---

## 5. Out of Scope

- Manual adds to the Shopping List (Shop tab is derived only — no "add to cart" interaction).
- A dedicated "ordered" or "in-cart" state for Shop items. Post-pickup flow is handled via Pantry tab +/− buttons only.
- Walmart Click-and-Collect integration (planned for a later ticket).
- Consumption Events or consumption history tracking.
- Notifications or low-stock alerts.
- Fractional Stock Levels (stock is always a whole number integer).
- Per-user role restrictions (both users have the same access).
- Removing an Item from the Pantry entirely (scope for a later ticket if needed).

---

## 6. Edge Cases & Error States

| Scenario | Expected behavior |
|---|---|
| User taps − when Stock Level is already 0 | Button is disabled or no-ops. Stock Level stays at 0 and does not go negative. |
| An Item exists in the catalog (Items tab) but has no Pantry entry | Item does not appear on the Pantry tab or the Shop tab. |
| Threshold is set to 0 | Item never appears on the Shop tab regardless of Stock Level (0 < 0 is always false). |
| Stock Level equals Threshold exactly | Item does not appear on Shop tab ("below" is strictly less-than, not less-than-or-equal). |
| All Pantry items are In Stock | Shop tab shows an empty state with a friendly message: "Nothing to buy — you're all stocked up." |
| Item is deleted from the Items catalog | Pantry entry for that item must be cascade-deleted (no orphaned Pantry rows). |

---

## 7. Ubiquitous Language Check

| Term used | Canonical? | Notes |
|---|---|---|
| Item | Yes | Items table / Item model |
| Pantry | Yes | Live home inventory |
| Stock Level | Yes | `current_stock` column |
| Threshold | Yes | `threshold` column |
| Shopping List | Yes (now called Shop tab in UI) | The Shop tab IS the Shopping List — it is rendered differently but maps to the same concept |
| Restock | Yes | The + button action on the Pantry tab |
| In Stock | Yes | Stock Level >= Threshold |
| Low Stock | Yes | Stock Level < Threshold — drives Shop tab appearance |
| Owner / Shopper | Yes | Both roles share this feature equally |
| Suggested Order Quantity | New term | Threshold minus Stock Level. Needs addition to UBIQUITOUS_LANGUAGE.md before build. |

**Action required before build:** Add "Suggested Order Quantity" to `.claude/references/UBIQUITOUS_LANGUAGE.md`.

---

## 8. Colin's Preferences Walkthrough

- **Tailwind Components over Inline Utilities** — The +/− button pair and the Pantry row layout will be extracted to `@layer components` in `globals.css` rather than written as inline Tailwind utility piles in JSX.
- **Database Thoroughness (Global Scope)** — The schema change (adding `PantryEntry` model, removing `current_stock` and `threshold` from `Item`) affects every API route and page that currently reads those columns. A workspace-wide grep for `current_stock` and `threshold` is mandatory before migrating. The `item-management` routes (GROC-003) will need updating.

---

## 9. Schema / Data Model

The current `Item` model carries `current_stock` and `threshold` directly. This conflates the catalog with the inventory. We are splitting them into two models.

**Modified table — `items`:**
```
items
  REMOVE current_stock   Int  — moved to pantry_entries
  REMOVE threshold       Int  — moved to pantry_entries
  KEEP unit              Unit — unit describes the product (catalog concern), stays on Item
```

**New table — `pantry_entries`:**
```
pantry_entries
  id             UUID PK
  item_id        UUID FK → items.id  (UNIQUE — one entry per Item)
  stock          Int DEFAULT 0       — current Stock Level
  threshold      Int DEFAULT 1       — restock Threshold
  created_at     Timestamptz
  updated_at     Timestamptz
```

**Indexes:**
- `pantry_entries.item_id` — unique index (enforces one-entry-per-item)
- `pantry_entries(stock, threshold)` — composite index to speed the Shop tab's live query

**The Shop tab query (no table needed):**
```sql
SELECT
  i.name,
  pe.threshold - pe.stock AS suggested_order_quantity
FROM pantry_entries pe
JOIN items i ON i.id = pe.item_id
WHERE pe.stock < pe.threshold
ORDER BY i.name ASC;
```

**Migration plan:**
- Existing `items` rows have `current_stock` and `threshold` populated. During migration, create a `pantry_entries` row for every existing `items` row, copying `current_stock → stock` and `threshold → threshold`, then drop the columns from `items`.
- The `unit` column on `Item` is preserved for now (the Items tab still shows unit) — confirm with Colin before removing.

**Open question:** The `unit` field on `Item` — keep it on the Item model (since it describes the product regardless of inventory), or move it to `PantryEntry` (since it contextualizes a stock quantity)? Current lean: keep on `Item`.

---

## 10. Files to Touch

| File | What changes |
|---|---|
| `prisma/schema.prisma` | Add `PantryEntry` model; remove `current_stock`, `threshold` from `Item` |
| `prisma/migrations/` | New migration file for schema change |
| `src/app/(app)/layout.tsx` | Update tab bar: rename tabs, remove Restock tab, add Shop tab |
| `src/app/(app)/item-management/page.tsx` | Items tab — remove stock/threshold display; ensure name + category only |
| `src/app/(app)/pantry/page.tsx` | Rewrite as Pantry inventory view with PantryEntry rows and +/− buttons |
| `src/app/(app)/shop/` | New folder replacing `shopping-list/` — display derived Shop list from live query |
| `src/app/(app)/shopping-list/` | Delete — replaced by `shop/` |
| `src/app/(app)/restock/` | Delete entirely |
| `src/app/api/items/route.ts` | Remove `current_stock`/`threshold` from GET/POST responses |
| `src/app/api/items/[id]/route.ts` | Remove `current_stock`/`threshold` from GET/PATCH responses |
| `src/app/api/pantry/route.ts` | New — GET all PantryEntries (joined with Item); POST to create a PantryEntry |
| `src/app/api/pantry/[id]/route.ts` | New — PATCH to update stock (+/−); GET single entry |
| `src/app/api/shop/route.ts` | New — GET derived Shop list (live query: stock < threshold) |
| `src/app/globals.css` | Add `@layer components` classes for Pantry row, +/− button pair |

---

## 11. Cost Impact

No third-party cost impact. All changes are to the local database schema and UI. No paid API calls are involved.

---

## 12. Open Questions — RESOLVED

1. **Unit field location** — Keep `unit` on `Item`. Unit describes the product (catalog concern), not inventory.
2. **Pantry entry creation flow** — Explicit "Add to Pantry" button on the Items tab (Option b). Items are not automatically added to the Pantry.
3. **URL / folder** — Rename `shopping-list/` to `shop/`. URL changes from `/shopping-list` to `/shop`.

---

## 13. Sign-Off

- [x] Colin has reviewed and approved this spec
- [x] Schema changes reviewed — open questions answered (unit stays on Item; Pantry entry via explicit button; URL is /shop)
- [x] Acceptance criteria are testable
- [x] Out-of-scope items confirmed
