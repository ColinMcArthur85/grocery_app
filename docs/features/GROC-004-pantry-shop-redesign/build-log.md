# Build Log — GROC-004 Pantry & Shop Tab Redesign

---

### Spec written — 2026-05-10

Colin approved the design from the Grill-Me session. Spec written from scratch using the canonical template.

Key design decisions captured in the spec:

- Shop tab is a live query, not a stored table. Rejected a `ShoppingListItem` table because it can drift out of sync and requires explicit management. The live query approach means the Shop tab is always truthful.
- `PantryEntry` becomes its own model, separate from `Item`. Rejected keeping `current_stock` and `threshold` on `Item` because that conflates the catalog (what things exist) with the inventory (what you have at home). An Item can exist in the catalog without being tracked in the Pantry.
- Restock tab removed entirely. Post-pickup flow is handled via Pantry tab +/− buttons — no separate "Fulfill" interaction needed for now.
- No "ordered" state. Colin confirmed this is not needed; post-pickup restocking via the Pantry tab is sufficient.

Open questions before build:
1. Where does `unit` live — on `Item` or `PantryEntry`?
2. How does a PantryEntry get created — auto on Item creation, manual "Add to Pantry" button, or on first stock adjustment?
3. URL route rename: `shopping-list/` → `shop/`?

### Open questions resolved — 2026-05-10

Colin answered all three open questions:
1. `unit` stays on `Item`. Unit describes the product, not the inventory quantity.
2. PantryEntry is created via an explicit "Add to Pantry" button on the Items tab (Option b). Rejected auto-creation because not every catalogued item needs to be in the pantry inventory.
3. URL changes from `/shopping-list` to `/shop`. The `shopping-list/` folder is deleted and a new `shop/` folder is created in its place.

Spec updated to reflect all three decisions. Implementation plan next.
