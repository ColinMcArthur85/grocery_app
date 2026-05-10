# Architecture Overview

> **Status:** This document is a living spec. The tech stack will be decided during the initial Grill-Me session for the first feature. Update this file when the stack is locked.

---

## Application Purpose

**Grocery App** is a household pantry tracker for Colin and his wife. The core loop is:

1. Items in the house are tracked with their current stock level.
2. When food is consumed, either party marks it down (or it's auto-decremented).
3. When an item's stock falls below its threshold, it's automatically added to the Shopping List.
4. The Shopping List feeds directly into a Walmart Click-and-Collect order — one tap, the cart is ready.

**The two users:** Colin (primary admin) and his wife (primary consumer of the shopping list). Both need simple, frictionless access.

---

## Domain Concepts

See `.claude/references/UBIQUITOUS_LANGUAGE.md` for the canonical vocabulary. The core entities:

- **Item** — a food product tracked in the Pantry
- **Pantry** — the full in-home inventory of Items
- **Consumption Event** — a record that an Item was used
- **Shopping List** — the restocking list auto-populated from the Pantry
- **Household** — Colin and his wife, the two users of the app

---

## Tech Stack

| Concern | Choice |
|---|---|
| Framework | Next.js 15 (App Router, RSC) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 + shadcn base-nova (base-ui, not Radix) |
| Icons | lucide-react |
| Database | PostgreSQL via Vercel Postgres |
| ORM | Prisma |
| Auth | NextAuth v5 — Credentials provider (hardcoded household UN/PW) |
| Hosting | Vercel |
| Walmart integration | TBD |

**Key pattern:** Prisma client is a singleton at `src/lib/prisma.ts` to avoid connection exhaustion in dev.

---

## Directory Structure

```
grocery_app/
├── CLAUDE.md                        # Agent entry point
├── .claude/                         # AI coding guidelines
├── .agents/                         # Workflow definitions
├── docs/                            # Specs, fixes, wishlist
├── prisma/
│   ├── schema.prisma                # Data model
│   ├── seed.ts
│   └── migrations/
├── src/
│   ├── app/
│   │   ├── (app)/                   # Authenticated app routes (tab-bar layout)
│   │   │   ├── item-management/     # GROC-003: Pantry Item CRUD
│   │   │   ├── pantry/
│   │   │   ├── shopping-list/
│   │   │   ├── restock/
│   │   │   └── settings/
│   │   ├── api/
│   │   │   ├── items/               # GET/POST + GET/PATCH/DELETE by [id]
│   │   │   └── auth/[...nextauth]/
│   │   ├── login/
│   │   └── globals.css              # Tailwind + @layer components (all shared classes here)
│   ├── components/
│   │   ├── ui/                      # shadcn components (button, sheet, sonner…)
│   │   └── providers.tsx
│   ├── lib/
│   │   ├── prisma.ts                # Prisma singleton
│   │   └── utils.ts
│   └── middleware.ts                # Auth route protection
└── scratch/                         # Throwaway diagnostic scripts
```

---

## Data Model

**Implemented (GROC-003):**

```
Item (items table)
  id             UUID PK
  name           String UNIQUE
  category       Category enum (PRODUCE, DAIRY_AND_EGGS, MEAT_AND_DELI, BAKERY_AND_BREAD,
                   PANTRY_DRY_GOODS, CONDIMENTS_AND_SAUCES, SNACKS_AND_CRACKERS,
                   FROZEN_FOODS, BEVERAGES, CLEANING_AND_HOUSEHOLD, PERSONAL_CARE)
  unit           Unit enum (EACH, BAG, BOX, BOTTLE, CAN, CARTON, JAR, PACK, ROLL, LOAF)
  current_stock  Int DEFAULT 0
  threshold      Int DEFAULT 1   — restock when stock falls below this
  created_at     Timestamptz
  updated_at     Timestamptz
```

**Planned (not yet implemented):**

```
ConsumptionEvent
  id, item_id, quantity_used, consumed_by, consumed_at

ShoppingListItem
  id, item_id, quantity_needed, added_at, purchased_at
```

---

## Key Flows

### Consumption → Shopping List
1. User marks an Item as consumed (full or partial).
2. App creates a `ConsumptionEvent` and decrements `item.current_stock`.
3. If `current_stock` falls below `threshold`, Item is added to the Shopping List.
4. Wife sees the Shopping List; taps to send to Walmart Click-and-Collect.

### Shopping List → Walmart
> **TBD** — depends on what Walmart exposes. Options: manual CSV export, deep link into Walmart app, or an unofficial API integration.

---

## Security Considerations

- Two users only — no public-facing registration needed.
- Auth should be simple but real (not just a shared password in plaintext).
- No sensitive financial data stored.
- If Walmart integration requires a token, store it securely (env var, not in code).
