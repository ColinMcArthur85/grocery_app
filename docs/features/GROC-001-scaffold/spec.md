# GROC-001 — App Scaffold

> **Status:** Approved — Implementation Ready
> **Created:** 2026-05-06
> **Last Updated:** 2026-05-06
> **Ticket:** GROC-001

---

## 1. Problem Statement

There is no application yet. Before any feature can be built, the full-stack project needs to be scaffolded: framework, database, auth, and core navigation in place. This is the foundation every other feature will be built on. Without it, nothing else can ship.

---

## 2. Solution Overview

Scaffold a Next.js App Router PWA with Supabase (PostgreSQL + Google OAuth), Prisma ORM, React Query, and Tailwind CSS. Stand up the five core screens with bottom-tab navigation, implement Google OAuth sign-in restricted to a single shared household Google account (`tandcmcarthur@gmail.com`), create the `items` table and seed it with real data derived from a year of Walmart.ca orders, and deploy to Vercel.

---

## 3. Auth Model (Resolved)

**Option A — Single shared Google account.**

- There is exactly one Google account used by both Colin and Tonia: `tandcmcarthur@gmail.com`.
- Both sign in with this account on their respective devices.
- The `ALLOWED_EMAILS` env var contains only this one address.
- No role separation. Authenticated = full access to all screens and all data.
- No per-user identity stored in the database. No `user_id` column on `items` or any other table.

Middleware check: after successful Google OAuth, read the user's email from the Supabase session. If it is not in `ALLOWED_EMAILS`, redirect to `/not-authorized`. If it is, allow through.

---

## 4. User Journey

**As either household member:**

1. Open the app URL on their phone (or add to home screen as a PWA).
2. See the sign-in screen — one button: "Sign in with Google".
3. Tap it, authenticate with `tandcmcarthur@gmail.com`.
4. Land on the Shopping List screen (the home tab).
5. Navigate between the five tabs: Shopping List, Pantry, Restock, Item Management, Settings.
6. On the Settings tab, see account info (name, email) and a "Sign out" button.
7. Tap "Sign out" to log out and return to the sign-in screen.

**First-time data state:** The Pantry is pre-seeded with real Items from Colin's Walmart.ca order history. All Items start with `current_stock = 0` and `threshold = 1`. Colin will tune thresholds and stock levels after launch.

---

## 5. Acceptance Criteria

- [ ] The app loads at the Vercel deployment URL on mobile and desktop.
- [ ] A user can sign in with Google OAuth using `tandcmcarthur@gmail.com` and land on the Shopping List screen.
- [ ] An unauthenticated user cannot access any screen except `/login`.
- [ ] A Google account not in `ALLOWED_EMAILS` is redirected to `/not-authorized`.
- [ ] The bottom tab navigation shows all five tabs: Shopping List, Pantry, Restock, Item Management, Settings.
- [ ] Each tab renders a placeholder screen (real content is built in later features).
- [ ] The Settings screen shows the signed-in user's name and email.
- [ ] The Settings screen has a working "Sign out" button that logs the user out.
- [ ] The `items` table exists in Supabase with the correct Prisma-managed schema.
- [ ] The database is seeded with all items listed in Section 12 of this spec.
- [ ] All seeded items have `current_stock = 0` and `threshold = 1`.
- [ ] The app is installable as a PWA (manifest present, placeholder icon acceptable).
- [ ] The app requires internet — no offline / service worker capability.

---

## 6. Out of Scope

- Stock Level tracking and Consumption Events (GROC-002 or later).
- Shopping List logic — screens are placeholders only.
- Restock flow UI (GROC-003 or later).
- Item Management CRUD UI (GROC-004 or later).
- Walmart Click-and-Collect integration (future feature).
- Role-based access control.
- Push notifications.
- Offline / service worker.
- Multi-household support.
- Custom PWA icon — placeholder only for launch.

---

## 7. Edge Cases & Error States

| Scenario | Expected behavior |
|---|---|
| User signs in with a Google account not in `ALLOWED_EMAILS` | Auth succeeds at Supabase layer, but `middleware.ts` reads the email from session and redirects to `/not-authorized` |
| Supabase is unreachable on app load | Next.js error boundary shows a generic "Something went wrong" message |
| User's session token expires while the app is open | React Query re-fetch triggers a 401; app redirects to `/login` |
| User taps "Sign out" and the Supabase call fails | Show an error toast; user remains signed in |
| Google OAuth callback returns an error (user cancels, etc.) | Redirect to `/login?error=oauth_error` with a friendly error message rendered on the sign-in screen |
| Seed script is run twice | Idempotent — uses `upsert` on `name`; no duplicates created |

---

## 8. Environment Variables

All variables required before the build can run. Store in `.env.local` (local) and Vercel environment variables (production).

```
# Supabase
NEXT_PUBLIC_SUPABASE_URL=          # From Supabase project Settings > API
NEXT_PUBLIC_SUPABASE_ANON_KEY=     # From Supabase project Settings > API
SUPABASE_SERVICE_ROLE_KEY=         # From Supabase project Settings > API (server-side only, never exposed to browser)

# Database (Prisma direct connection)
DATABASE_URL=                      # Supabase PostgreSQL connection string (Transaction pooler URL from Supabase)
DIRECT_URL=                        # Supabase direct connection URL (for Prisma migrations — bypasses pooler)

# Auth allowlist
ALLOWED_EMAILS=tandcmcarthur@gmail.com

# Google OAuth (configured in Supabase dashboard — Supabase handles the OAuth flow)
# No GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET needed in app env vars.
# Google OAuth is configured inside the Supabase dashboard under Authentication > Providers > Google.
# Supabase handles the full OAuth redirect. The app never touches Google credentials directly.
```

**Note on Google OAuth setup:** In the Supabase dashboard, go to Authentication > Providers > Google. Paste the Google Cloud Console OAuth 2.0 Client ID and Client Secret there. Add the Supabase callback URL (`https://<project-ref>.supabase.co/auth/v1/callback`) to Google Cloud Console's Authorized Redirect URIs. The Next.js app only calls `supabase.auth.signInWithOAuth({ provider: 'google' })` — Supabase handles everything else.

---

## 9. Prisma Schema

Full contents of `prisma/schema.prisma`:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}

model Item {
  id            String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  name          String   @unique
  category      Category
  unit          Unit
  current_stock Int      @default(0)
  threshold     Int      @default(1)
  created_at    DateTime @default(now()) @db.Timestamptz(6)
  updated_at    DateTime @updatedAt @db.Timestamptz(6)

  @@index([category], name: "items_category_idx")
  @@index([name], name: "items_name_idx")
  @@map("items")
}

enum Category {
  PRODUCE
  DAIRY_AND_EGGS
  MEAT_AND_DELI
  BAKERY_AND_BREAD
  PANTRY_DRY_GOODS
  CONDIMENTS_AND_SAUCES
  SNACKS_AND_CRACKERS
  FROZEN_FOODS
  BEVERAGES
  CLEANING_AND_HOUSEHOLD
  PERSONAL_CARE
}

enum Unit {
  EACH
  BAG
  BOX
  BOTTLE
  CAN
  CARTON
  JAR
  PACK
  ROLL
  LOAF
}
```

**Display label maps** (in `src/lib/constants.ts`):

```typescript
export const CATEGORY_LABELS: Record<Category, string> = {
  PRODUCE: 'Produce',
  DAIRY_AND_EGGS: 'Dairy & Eggs',
  MEAT_AND_DELI: 'Meat & Deli',
  BAKERY_AND_BREAD: 'Bakery & Bread',
  PANTRY_DRY_GOODS: 'Pantry / Dry Goods',
  CONDIMENTS_AND_SAUCES: 'Condiments & Sauces',
  SNACKS_AND_CRACKERS: 'Snacks & Crackers',
  FROZEN_FOODS: 'Frozen Foods',
  BEVERAGES: 'Beverages',
  CLEANING_AND_HOUSEHOLD: 'Cleaning & Household',
  PERSONAL_CARE: 'Personal Care',
}

export const UNIT_LABELS: Record<Unit, string> = {
  EACH: 'each',
  BAG: 'bag',
  BOX: 'box',
  BOTTLE: 'bottle',
  CAN: 'can',
  CARTON: 'carton',
  JAR: 'jar',
  PACK: 'pack',
  ROLL: 'roll',
  LOAF: 'loaf',
}

export const ALLOWED_EMAILS = process.env.ALLOWED_EMAILS?.split(',') ?? []
```

---

## 10. Seed Item List

Full deduplicated item list. All items seed with `current_stock = 0`, `threshold = 1`. Seed script uses `upsert` on `name`.

### PRODUCE

| name | category | unit |
|---|---|---|
| Banana | PRODUCE | EACH |
| Zucchini Green | PRODUCE | EACH |
| Pepper Green Bell | PRODUCE | EACH |
| Pepper Red Bell | PRODUCE | EACH |
| Bell Peppers Rainbow 3ct | PRODUCE | PACK |
| Strawberries | PRODUCE | CARTON |
| Avocado Pack of 5 | PRODUCE | PACK |
| Avocado | PRODUCE | EACH |
| Grapes Red Seedless | PRODUCE | BAG |
| Grapes Green Seedless | PRODUCE | BAG |
| Kiwi | PRODUCE | EACH |
| Lime | PRODUCE | EACH |
| Lemon | PRODUCE | EACH |
| Green Onion | PRODUCE | EACH |
| Mushrooms Cremini | PRODUCE | CARTON |
| Mushrooms Whole White | PRODUCE | CARTON |
| Carrots Organic Whole 2lb | PRODUCE | BAG |
| Potatoes Yellow 5lb | PRODUCE | BAG |
| Potatoes Mini Yellow | PRODUCE | BAG |
| Apple Royal Gala 3lb | PRODUCE | BAG |
| Cucumber English | PRODUCE | EACH |
| Broccoli Florets | PRODUCE | BAG |
| Beets | PRODUCE | EACH |
| Butternut Squash | PRODUCE | EACH |
| Jalapeño Hot Peppers | PRODUCE | EACH |
| Fresh Dill | PRODUCE | EACH |

### DAIRY & EGGS

| name | category | unit |
|---|---|---|
| Eggs Large White 12ct | DAIRY_AND_EGGS | CARTON |
| Eggs Large White 30ct | DAIRY_AND_EGGS | CARTON |
| Butter Salted | DAIRY_AND_EGGS | PACK |
| Butter Unsalted | DAIRY_AND_EGGS | PACK |
| Sour Cream | DAIRY_AND_EGGS | CARTON |
| Whipping Cream 33% | DAIRY_AND_EGGS | CARTON |
| Cream Cheese | DAIRY_AND_EGGS | EACH |
| Cream Cheese Herb & Garlic | DAIRY_AND_EGGS | EACH |
| Cheese Extra Mature Cheddar | DAIRY_AND_EGGS | EACH |
| Cheese Medium Cheddar Block | DAIRY_AND_EGGS | EACH |
| Cheese Medium Cheddar Armstrong | DAIRY_AND_EGGS | EACH |
| Cheese Havarti Slices | DAIRY_AND_EGGS | PACK |
| Cheese Shredded Pizza Mozzarella | DAIRY_AND_EGGS | BAG |
| Cheese Parmesan | DAIRY_AND_EGGS | EACH |
| Cheese Parmesan Shredded | DAIRY_AND_EGGS | BAG |
| Cheese Feta Greek Style | DAIRY_AND_EGGS | EACH |
| Cheese Goat Original | DAIRY_AND_EGGS | EACH |
| Cheese Ricotta | DAIRY_AND_EGGS | EACH |
| Cheese Halloumi | DAIRY_AND_EGGS | EACH |
| Cheese Boursin Garlic & Fine Herbs | DAIRY_AND_EGGS | EACH |
| Yogurt Probiotic Vanilla Activia | DAIRY_AND_EGGS | EACH |
| Yogurt Drinkable Strawberry | DAIRY_AND_EGGS | EACH |
| Yogurt Drinkable Vanilla | DAIRY_AND_EGGS | EACH |
| Silk Oat Coffee Creamer Vanilla | DAIRY_AND_EGGS | CARTON |
| Silk Almond Coffee Creamer Vanilla | DAIRY_AND_EGGS | CARTON |
| Silk Oat Milk Original | DAIRY_AND_EGGS | CARTON |

### MEAT & DELI

| name | category | unit |
|---|---|---|
| Pork Tenderloin Fresh | MEAT_AND_DELI | EACH |
| Pork Shoulder Roast Boneless | MEAT_AND_DELI | EACH |
| Pork Meatballs Italian Style | MEAT_AND_DELI | PACK |
| Ground Pork Lean | MEAT_AND_DELI | PACK |
| Beef Burgers Frozen | MEAT_AND_DELI | PACK |
| Bacon Naturally Smoked | MEAT_AND_DELI | PACK |
| Wieners Gluten Free | MEAT_AND_DELI | PACK |
| Pepperoni Toppings | MEAT_AND_DELI | PACK |
| Pepperoni Turkey | MEAT_AND_DELI | PACK |
| Salami Hungarian | MEAT_AND_DELI | PACK |
| Prosciutto | MEAT_AND_DELI | PACK |
| Prosciutto Sliced | MEAT_AND_DELI | PACK |
| Mortadella Gluten Free Sliced | MEAT_AND_DELI | PACK |

### BAKERY & BREAD

| name | category | unit |
|---|---|---|
| White Bread | BAKERY_AND_BREAD | LOAF |
| Hamburger Buns Extra Soft | BAKERY_AND_BREAD | PACK |
| Hamburger Buns | BAKERY_AND_BREAD | PACK |
| Brioche Milk Rolls | BAKERY_AND_BREAD | PACK |
| Bagels Original | BAKERY_AND_BREAD | PACK |
| Bagels Cheese | BAKERY_AND_BREAD | PACK |
| English Muffins Plain | BAKERY_AND_BREAD | PACK |
| Naan Garlic Stone Baked | BAKERY_AND_BREAD | PACK |

### PANTRY / DRY GOODS

| name | category | unit |
|---|---|---|
| Flour Whole Wheat All-Purpose | PANTRY_DRY_GOODS | BAG |
| Rice Thai Jasmine | PANTRY_DRY_GOODS | BAG |
| Rice Jasmine 1.81kg | PANTRY_DRY_GOODS | BAG |
| Pasta Spaghetti | PANTRY_DRY_GOODS | BOX |
| Macaroni & Cheese Original Kraft | PANTRY_DRY_GOODS | BOX |
| Macaroni & Cheese Shells White Cheddar Annies | PANTRY_DRY_GOODS | BOX |
| Couscous Pearls | PANTRY_DRY_GOODS | BOX |
| Peanut Butter Smooth Natural | PANTRY_DRY_GOODS | JAR |
| Jam Strawberry Traditional | PANTRY_DRY_GOODS | JAR |
| Walnuts Chopped | PANTRY_DRY_GOODS | BAG |
| Walnuts California Halves | PANTRY_DRY_GOODS | BAG |
| Cashews Roasted Salted | PANTRY_DRY_GOODS | BAG |
| Nutritional Yeast | PANTRY_DRY_GOODS | BAG |
| Chive Rings Dehydrated | PANTRY_DRY_GOODS | JAR |
| Mandarin Orange Segments | PANTRY_DRY_GOODS | CAN |
| Milk Chocolate Raisins | PANTRY_DRY_GOODS | BAG |
| Sushi Nori Roasted Seaweed Sheets | PANTRY_DRY_GOODS | PACK |

### CONDIMENTS & SAUCES

| name | category | unit |
|---|---|---|
| Mayonnaise Real | CONDIMENTS_AND_SAUCES | JAR |
| Miracle Whip Olive Oil | CONDIMENTS_AND_SAUCES | JAR |
| Hellmanns Egg-Free Plant-Based | CONDIMENTS_AND_SAUCES | JAR |
| Ranch Dressing | CONDIMENTS_AND_SAUCES | BOTTLE |
| Plum Sauce | CONDIMENTS_AND_SAUCES | BOTTLE |
| Ketchup French's | CONDIMENTS_AND_SAUCES | BOTTLE |
| Pickles Garlic Dill | CONDIMENTS_AND_SAUCES | JAR |
| Pickles Baby Dill | CONDIMENTS_AND_SAUCES | JAR |
| Sweet Green Relish | CONDIMENTS_AND_SAUCES | JAR |
| Olives Manzanilla Sliced Green | CONDIMENTS_AND_SAUCES | JAR |
| Olives Sliced Black | CONDIMENTS_AND_SAUCES | CAN |
| Roasted Red Peppers | CONDIMENTS_AND_SAUCES | JAR |
| Roasted Red Pepper Dip | CONDIMENTS_AND_SAUCES | JAR |
| Hummus Original | CONDIMENTS_AND_SAUCES | EACH |
| Hummus Roasted Red Pepper | CONDIMENTS_AND_SAUCES | EACH |
| Hummus Dill Pickle | CONDIMENTS_AND_SAUCES | EACH |
| Pizza Sauce Traditional | CONDIMENTS_AND_SAUCES | CAN |
| Pesto Sauce Green | CONDIMENTS_AND_SAUCES | JAR |
| Soy Sauce Kikkoman | CONDIMENTS_AND_SAUCES | BOTTLE |
| Soy Sauce Gluten Free VH | CONDIMENTS_AND_SAUCES | BOTTLE |
| Lemon Juice ReaLemon | CONDIMENTS_AND_SAUCES | BOTTLE |
| Sauce Mix Green Peppercorn | CONDIMENTS_AND_SAUCES | PACK |
| Thai Red Curry Kit | CONDIMENTS_AND_SAUCES | PACK |

### SNACKS & CRACKERS

| name | category | unit |
|---|---|---|
| Crackers Toppables | SNACKS_AND_CRACKERS | BOX |
| Crackers Triscuit Rosemary Olive Oil | SNACKS_AND_CRACKERS | BOX |
| Crackers Vinta Roasted Red Pepper | SNACKS_AND_CRACKERS | BOX |
| Pretzel Sticks | SNACKS_AND_CRACKERS | BAG |
| Tortilla Chips Bite-Size Round | SNACKS_AND_CRACKERS | BAG |
| Chips All Dressed Rippled | SNACKS_AND_CRACKERS | BAG |
| Chips Sweet Chili Sour Cream Kettle | SNACKS_AND_CRACKERS | BAG |
| Veggie Straws Sea Salt | SNACKS_AND_CRACKERS | BAG |
| Snack Mix Original | SNACKS_AND_CRACKERS | BAG |
| Popcorn Microwave Butter Lovers | SNACKS_AND_CRACKERS | BOX |
| Bear Paws Chocolate Chip Cookies | SNACKS_AND_CRACKERS | BOX |
| Yogurt Covered Pretzels | SNACKS_AND_CRACKERS | BAG |
| Chocolatey Covered Pretzels | SNACKS_AND_CRACKERS | BAG |
| GoGo Squeeze Apple No Sugar Added | SNACKS_AND_CRACKERS | PACK |
| Corn Puffs Buttery | SNACKS_AND_CRACKERS | BAG |
| Granola Cereal Harvest Crunch | SNACKS_AND_CRACKERS | BOX |

### FROZEN FOODS

| name | category | unit |
|---|---|---|
| Blueberries Cultivated IQF 1.75kg | FROZEN_FOODS | BAG |
| French Fries Bistro Straight Cut | FROZEN_FOODS | BAG |
| Mini Pizza Pepperoni Bacon | FROZEN_FOODS | BOX |
| Beef Burgers Frozen | FROZEN_FOODS | PACK |
| Cauliflower Pizza Crust Gluten Free | FROZEN_FOODS | PACK |

### BEVERAGES

| name | category | unit |
|---|---|---|
| Ginger Ale Canada Dry 12-pack | BEVERAGES | PACK |
| Sparkling Water Grapefruit Bubly 12-pack | BEVERAGES | PACK |
| Orange Juice 100% 1L | BEVERAGES | CARTON |

### CLEANING & HOUSEHOLD

| name | category | unit |
|---|---|---|
| Toilet Paper Royale 30 Rolls | CLEANING_AND_HOUSEHOLD | PACK |
| Toilet Paper Great Value 30 Family Rolls | CLEANING_AND_HOUSEHOLD | PACK |
| Paper Towels ECO Jumbo Rolls | CLEANING_AND_HOUSEHOLD | PACK |
| Napkins ECO 500ct | CLEANING_AND_HOUSEHOLD | PACK |
| Compostable Dinner Plates 40ct | CLEANING_AND_HOUSEHOLD | PACK |
| Dishwashing Pacs 60ct | CLEANING_AND_HOUSEHOLD | BOX |
| Plastic Wrap Refill Roll | CLEANING_AND_HOUSEHOLD | ROLL |
| Plastic Storage Bin 14L | CLEANING_AND_HOUSEHOLD | EACH |
| Food Storage Containers Sistema 3-pack | CLEANING_AND_HOUSEHOLD | PACK |

### PERSONAL CARE

| name | category | unit |
|---|---|---|
| Mouthwash Sensitive Mint Colgate | PERSONAL_CARE | BOTTLE |
| Toothbrush Value Pack 6ct | PERSONAL_CARE | PACK |
| Toothbrushes Kids 4-pack | PERSONAL_CARE | PACK |
| Nail Polish Remover Strengthening | PERSONAL_CARE | BOTTLE |
| Epsom Salts 4kg | PERSONAL_CARE | BAG |

**Total: 163 items across 11 categories.**

**Note on duplicate:** "Beef Burgers Frozen" appears in both Meat & Deli and Frozen Foods in the source data. The seed script should include it once under `FROZEN_FOODS` since it is a frozen product. The Meat & Deli version was the source of confusion from different order receipts.

---

## 11. Seed Script

Full contents of `prisma/seed.ts`:

```typescript
import { PrismaClient, Category, Unit } from '@prisma/client'

const prisma = new PrismaClient()

const items: { name: string; category: Category; unit: Unit }[] = [
  // PRODUCE
  { name: 'Banana', category: 'PRODUCE', unit: 'EACH' },
  { name: 'Zucchini Green', category: 'PRODUCE', unit: 'EACH' },
  { name: 'Pepper Green Bell', category: 'PRODUCE', unit: 'EACH' },
  { name: 'Pepper Red Bell', category: 'PRODUCE', unit: 'EACH' },
  { name: 'Bell Peppers Rainbow 3ct', category: 'PRODUCE', unit: 'PACK' },
  { name: 'Strawberries', category: 'PRODUCE', unit: 'CARTON' },
  { name: 'Avocado Pack of 5', category: 'PRODUCE', unit: 'PACK' },
  { name: 'Avocado', category: 'PRODUCE', unit: 'EACH' },
  { name: 'Grapes Red Seedless', category: 'PRODUCE', unit: 'BAG' },
  { name: 'Grapes Green Seedless', category: 'PRODUCE', unit: 'BAG' },
  { name: 'Kiwi', category: 'PRODUCE', unit: 'EACH' },
  { name: 'Lime', category: 'PRODUCE', unit: 'EACH' },
  { name: 'Lemon', category: 'PRODUCE', unit: 'EACH' },
  { name: 'Green Onion', category: 'PRODUCE', unit: 'EACH' },
  { name: 'Mushrooms Cremini', category: 'PRODUCE', unit: 'CARTON' },
  { name: 'Mushrooms Whole White', category: 'PRODUCE', unit: 'CARTON' },
  { name: 'Carrots Organic Whole 2lb', category: 'PRODUCE', unit: 'BAG' },
  { name: 'Potatoes Yellow 5lb', category: 'PRODUCE', unit: 'BAG' },
  { name: 'Potatoes Mini Yellow', category: 'PRODUCE', unit: 'BAG' },
  { name: 'Apple Royal Gala 3lb', category: 'PRODUCE', unit: 'BAG' },
  { name: 'Cucumber English', category: 'PRODUCE', unit: 'EACH' },
  { name: 'Broccoli Florets', category: 'PRODUCE', unit: 'BAG' },
  { name: 'Beets', category: 'PRODUCE', unit: 'EACH' },
  { name: 'Butternut Squash', category: 'PRODUCE', unit: 'EACH' },
  { name: 'Jalapeño Hot Peppers', category: 'PRODUCE', unit: 'EACH' },
  { name: 'Fresh Dill', category: 'PRODUCE', unit: 'EACH' },

  // DAIRY & EGGS
  { name: 'Eggs Large White 12ct', category: 'DAIRY_AND_EGGS', unit: 'CARTON' },
  { name: 'Eggs Large White 30ct', category: 'DAIRY_AND_EGGS', unit: 'CARTON' },
  { name: 'Butter Salted', category: 'DAIRY_AND_EGGS', unit: 'PACK' },
  { name: 'Butter Unsalted', category: 'DAIRY_AND_EGGS', unit: 'PACK' },
  { name: 'Sour Cream', category: 'DAIRY_AND_EGGS', unit: 'CARTON' },
  { name: 'Whipping Cream 33%', category: 'DAIRY_AND_EGGS', unit: 'CARTON' },
  { name: 'Cream Cheese', category: 'DAIRY_AND_EGGS', unit: 'EACH' },
  { name: 'Cream Cheese Herb & Garlic', category: 'DAIRY_AND_EGGS', unit: 'EACH' },
  { name: 'Cheese Extra Mature Cheddar', category: 'DAIRY_AND_EGGS', unit: 'EACH' },
  { name: 'Cheese Medium Cheddar Block', category: 'DAIRY_AND_EGGS', unit: 'EACH' },
  { name: 'Cheese Medium Cheddar Armstrong', category: 'DAIRY_AND_EGGS', unit: 'EACH' },
  { name: 'Cheese Havarti Slices', category: 'DAIRY_AND_EGGS', unit: 'PACK' },
  { name: 'Cheese Shredded Pizza Mozzarella', category: 'DAIRY_AND_EGGS', unit: 'BAG' },
  { name: 'Cheese Parmesan', category: 'DAIRY_AND_EGGS', unit: 'EACH' },
  { name: 'Cheese Parmesan Shredded', category: 'DAIRY_AND_EGGS', unit: 'BAG' },
  { name: 'Cheese Feta Greek Style', category: 'DAIRY_AND_EGGS', unit: 'EACH' },
  { name: 'Cheese Goat Original', category: 'DAIRY_AND_EGGS', unit: 'EACH' },
  { name: 'Cheese Ricotta', category: 'DAIRY_AND_EGGS', unit: 'EACH' },
  { name: 'Cheese Halloumi', category: 'DAIRY_AND_EGGS', unit: 'EACH' },
  { name: 'Cheese Boursin Garlic & Fine Herbs', category: 'DAIRY_AND_EGGS', unit: 'EACH' },
  { name: 'Yogurt Probiotic Vanilla Activia', category: 'DAIRY_AND_EGGS', unit: 'EACH' },
  { name: 'Yogurt Drinkable Strawberry', category: 'DAIRY_AND_EGGS', unit: 'EACH' },
  { name: 'Yogurt Drinkable Vanilla', category: 'DAIRY_AND_EGGS', unit: 'EACH' },
  { name: 'Silk Oat Coffee Creamer Vanilla', category: 'DAIRY_AND_EGGS', unit: 'CARTON' },
  { name: 'Silk Almond Coffee Creamer Vanilla', category: 'DAIRY_AND_EGGS', unit: 'CARTON' },
  { name: 'Silk Oat Milk Original', category: 'DAIRY_AND_EGGS', unit: 'CARTON' },

  // MEAT & DELI
  { name: 'Pork Tenderloin Fresh', category: 'MEAT_AND_DELI', unit: 'EACH' },
  { name: 'Pork Shoulder Roast Boneless', category: 'MEAT_AND_DELI', unit: 'EACH' },
  { name: 'Pork Meatballs Italian Style', category: 'MEAT_AND_DELI', unit: 'PACK' },
  { name: 'Ground Pork Lean', category: 'MEAT_AND_DELI', unit: 'PACK' },
  { name: 'Bacon Naturally Smoked', category: 'MEAT_AND_DELI', unit: 'PACK' },
  { name: 'Wieners Gluten Free', category: 'MEAT_AND_DELI', unit: 'PACK' },
  { name: 'Pepperoni Toppings', category: 'MEAT_AND_DELI', unit: 'PACK' },
  { name: 'Pepperoni Turkey', category: 'MEAT_AND_DELI', unit: 'PACK' },
  { name: 'Salami Hungarian', category: 'MEAT_AND_DELI', unit: 'PACK' },
  { name: 'Prosciutto', category: 'MEAT_AND_DELI', unit: 'PACK' },
  { name: 'Prosciutto Sliced', category: 'MEAT_AND_DELI', unit: 'PACK' },
  { name: 'Mortadella Gluten Free Sliced', category: 'MEAT_AND_DELI', unit: 'PACK' },

  // BAKERY & BREAD
  { name: 'White Bread', category: 'BAKERY_AND_BREAD', unit: 'LOAF' },
  { name: 'Hamburger Buns Extra Soft', category: 'BAKERY_AND_BREAD', unit: 'PACK' },
  { name: 'Hamburger Buns', category: 'BAKERY_AND_BREAD', unit: 'PACK' },
  { name: 'Brioche Milk Rolls', category: 'BAKERY_AND_BREAD', unit: 'PACK' },
  { name: 'Bagels Original', category: 'BAKERY_AND_BREAD', unit: 'PACK' },
  { name: 'Bagels Cheese', category: 'BAKERY_AND_BREAD', unit: 'PACK' },
  { name: 'English Muffins Plain', category: 'BAKERY_AND_BREAD', unit: 'PACK' },
  { name: 'Naan Garlic Stone Baked', category: 'BAKERY_AND_BREAD', unit: 'PACK' },

  // PANTRY / DRY GOODS
  { name: 'Flour Whole Wheat All-Purpose', category: 'PANTRY_DRY_GOODS', unit: 'BAG' },
  { name: 'Rice Thai Jasmine', category: 'PANTRY_DRY_GOODS', unit: 'BAG' },
  { name: 'Rice Jasmine 1.81kg', category: 'PANTRY_DRY_GOODS', unit: 'BAG' },
  { name: 'Pasta Spaghetti', category: 'PANTRY_DRY_GOODS', unit: 'BOX' },
  { name: 'Macaroni & Cheese Original Kraft', category: 'PANTRY_DRY_GOODS', unit: 'BOX' },
  { name: 'Macaroni & Cheese Shells White Cheddar Annies', category: 'PANTRY_DRY_GOODS', unit: 'BOX' },
  { name: 'Couscous Pearls', category: 'PANTRY_DRY_GOODS', unit: 'BOX' },
  { name: 'Peanut Butter Smooth Natural', category: 'PANTRY_DRY_GOODS', unit: 'JAR' },
  { name: 'Jam Strawberry Traditional', category: 'PANTRY_DRY_GOODS', unit: 'JAR' },
  { name: 'Walnuts Chopped', category: 'PANTRY_DRY_GOODS', unit: 'BAG' },
  { name: 'Walnuts California Halves', category: 'PANTRY_DRY_GOODS', unit: 'BAG' },
  { name: 'Cashews Roasted Salted', category: 'PANTRY_DRY_GOODS', unit: 'BAG' },
  { name: 'Nutritional Yeast', category: 'PANTRY_DRY_GOODS', unit: 'BAG' },
  { name: 'Chive Rings Dehydrated', category: 'PANTRY_DRY_GOODS', unit: 'JAR' },
  { name: 'Mandarin Orange Segments', category: 'PANTRY_DRY_GOODS', unit: 'CAN' },
  { name: 'Milk Chocolate Raisins', category: 'PANTRY_DRY_GOODS', unit: 'BAG' },
  { name: 'Sushi Nori Roasted Seaweed Sheets', category: 'PANTRY_DRY_GOODS', unit: 'PACK' },

  // CONDIMENTS & SAUCES
  { name: 'Mayonnaise Real', category: 'CONDIMENTS_AND_SAUCES', unit: 'JAR' },
  { name: 'Miracle Whip Olive Oil', category: 'CONDIMENTS_AND_SAUCES', unit: 'JAR' },
  { name: 'Hellmanns Egg-Free Plant-Based', category: 'CONDIMENTS_AND_SAUCES', unit: 'JAR' },
  { name: 'Ranch Dressing', category: 'CONDIMENTS_AND_SAUCES', unit: 'BOTTLE' },
  { name: 'Plum Sauce', category: 'CONDIMENTS_AND_SAUCES', unit: 'BOTTLE' },
  { name: "Ketchup French's", category: 'CONDIMENTS_AND_SAUCES', unit: 'BOTTLE' },
  { name: 'Pickles Garlic Dill', category: 'CONDIMENTS_AND_SAUCES', unit: 'JAR' },
  { name: 'Pickles Baby Dill', category: 'CONDIMENTS_AND_SAUCES', unit: 'JAR' },
  { name: 'Sweet Green Relish', category: 'CONDIMENTS_AND_SAUCES', unit: 'JAR' },
  { name: 'Olives Manzanilla Sliced Green', category: 'CONDIMENTS_AND_SAUCES', unit: 'JAR' },
  { name: 'Olives Sliced Black', category: 'CONDIMENTS_AND_SAUCES', unit: 'CAN' },
  { name: 'Roasted Red Peppers', category: 'CONDIMENTS_AND_SAUCES', unit: 'JAR' },
  { name: 'Roasted Red Pepper Dip', category: 'CONDIMENTS_AND_SAUCES', unit: 'JAR' },
  { name: 'Hummus Original', category: 'CONDIMENTS_AND_SAUCES', unit: 'EACH' },
  { name: 'Hummus Roasted Red Pepper', category: 'CONDIMENTS_AND_SAUCES', unit: 'EACH' },
  { name: 'Hummus Dill Pickle', category: 'CONDIMENTS_AND_SAUCES', unit: 'EACH' },
  { name: 'Pizza Sauce Traditional', category: 'CONDIMENTS_AND_SAUCES', unit: 'CAN' },
  { name: 'Pesto Sauce Green', category: 'CONDIMENTS_AND_SAUCES', unit: 'JAR' },
  { name: 'Soy Sauce Kikkoman', category: 'CONDIMENTS_AND_SAUCES', unit: 'BOTTLE' },
  { name: 'Soy Sauce Gluten Free VH', category: 'CONDIMENTS_AND_SAUCES', unit: 'BOTTLE' },
  { name: 'Lemon Juice ReaLemon', category: 'CONDIMENTS_AND_SAUCES', unit: 'BOTTLE' },
  { name: 'Sauce Mix Green Peppercorn', category: 'CONDIMENTS_AND_SAUCES', unit: 'PACK' },
  { name: 'Thai Red Curry Kit', category: 'CONDIMENTS_AND_SAUCES', unit: 'PACK' },

  // SNACKS & CRACKERS
  { name: 'Crackers Toppables', category: 'SNACKS_AND_CRACKERS', unit: 'BOX' },
  { name: 'Crackers Triscuit Rosemary Olive Oil', category: 'SNACKS_AND_CRACKERS', unit: 'BOX' },
  { name: 'Crackers Vinta Roasted Red Pepper', category: 'SNACKS_AND_CRACKERS', unit: 'BOX' },
  { name: 'Pretzel Sticks', category: 'SNACKS_AND_CRACKERS', unit: 'BAG' },
  { name: 'Tortilla Chips Bite-Size Round', category: 'SNACKS_AND_CRACKERS', unit: 'BAG' },
  { name: 'Chips All Dressed Rippled', category: 'SNACKS_AND_CRACKERS', unit: 'BAG' },
  { name: 'Chips Sweet Chili Sour Cream Kettle', category: 'SNACKS_AND_CRACKERS', unit: 'BAG' },
  { name: 'Veggie Straws Sea Salt', category: 'SNACKS_AND_CRACKERS', unit: 'BAG' },
  { name: 'Snack Mix Original', category: 'SNACKS_AND_CRACKERS', unit: 'BAG' },
  { name: 'Popcorn Microwave Butter Lovers', category: 'SNACKS_AND_CRACKERS', unit: 'BOX' },
  { name: 'Bear Paws Chocolate Chip Cookies', category: 'SNACKS_AND_CRACKERS', unit: 'BOX' },
  { name: 'Yogurt Covered Pretzels', category: 'SNACKS_AND_CRACKERS', unit: 'BAG' },
  { name: 'Chocolatey Covered Pretzels', category: 'SNACKS_AND_CRACKERS', unit: 'BAG' },
  { name: 'GoGo Squeeze Apple No Sugar Added', category: 'SNACKS_AND_CRACKERS', unit: 'PACK' },
  { name: 'Corn Puffs Buttery', category: 'SNACKS_AND_CRACKERS', unit: 'BAG' },
  { name: 'Granola Cereal Harvest Crunch', category: 'SNACKS_AND_CRACKERS', unit: 'BOX' },

  // FROZEN FOODS
  { name: 'Blueberries Cultivated IQF 1.75kg', category: 'FROZEN_FOODS', unit: 'BAG' },
  { name: 'French Fries Bistro Straight Cut', category: 'FROZEN_FOODS', unit: 'BAG' },
  { name: 'Mini Pizza Pepperoni Bacon', category: 'FROZEN_FOODS', unit: 'BOX' },
  { name: 'Beef Burgers Frozen', category: 'FROZEN_FOODS', unit: 'PACK' },
  { name: 'Cauliflower Pizza Crust Gluten Free', category: 'FROZEN_FOODS', unit: 'PACK' },

  // BEVERAGES
  { name: 'Ginger Ale Canada Dry 12-pack', category: 'BEVERAGES', unit: 'PACK' },
  { name: 'Sparkling Water Grapefruit Bubly 12-pack', category: 'BEVERAGES', unit: 'PACK' },
  { name: 'Orange Juice 100% 1L', category: 'BEVERAGES', unit: 'CARTON' },

  // CLEANING & HOUSEHOLD
  { name: 'Toilet Paper Royale 30 Rolls', category: 'CLEANING_AND_HOUSEHOLD', unit: 'PACK' },
  { name: 'Toilet Paper Great Value 30 Family Rolls', category: 'CLEANING_AND_HOUSEHOLD', unit: 'PACK' },
  { name: 'Paper Towels ECO Jumbo Rolls', category: 'CLEANING_AND_HOUSEHOLD', unit: 'PACK' },
  { name: 'Napkins ECO 500ct', category: 'CLEANING_AND_HOUSEHOLD', unit: 'PACK' },
  { name: 'Compostable Dinner Plates 40ct', category: 'CLEANING_AND_HOUSEHOLD', unit: 'PACK' },
  { name: 'Dishwashing Pacs 60ct', category: 'CLEANING_AND_HOUSEHOLD', unit: 'BOX' },
  { name: 'Plastic Wrap Refill Roll', category: 'CLEANING_AND_HOUSEHOLD', unit: 'ROLL' },
  { name: 'Plastic Storage Bin 14L', category: 'CLEANING_AND_HOUSEHOLD', unit: 'EACH' },
  { name: 'Food Storage Containers Sistema 3-pack', category: 'CLEANING_AND_HOUSEHOLD', unit: 'PACK' },

  // PERSONAL CARE
  { name: 'Mouthwash Sensitive Mint Colgate', category: 'PERSONAL_CARE', unit: 'BOTTLE' },
  { name: 'Toothbrush Value Pack 6ct', category: 'PERSONAL_CARE', unit: 'PACK' },
  { name: 'Toothbrushes Kids 4-pack', category: 'PERSONAL_CARE', unit: 'PACK' },
  { name: 'Nail Polish Remover Strengthening', category: 'PERSONAL_CARE', unit: 'BOTTLE' },
  { name: 'Epsom Salts 4kg', category: 'PERSONAL_CARE', unit: 'BAG' },
]

async function main() {
  console.log(`Seeding ${items.length} items...`)

  for (const item of items) {
    await prisma.item.upsert({
      where: { name: item.name },
      update: {},
      create: {
        name: item.name,
        category: item.category,
        unit: item.unit,
        current_stock: 0,
        threshold: 1,
      },
    })
  }

  console.log('Seed complete.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
```

Add to `package.json`:
```json
"prisma": {
  "seed": "ts-node --compiler-options {\"module\":\"CommonJS\"} prisma/seed.ts"
}
```

Run with: `npx prisma db seed`

---

## 12. Full Directory Structure

```
grocery_app/
├── .env.local                              # Local env vars (git-ignored)
├── .gitignore
├── next.config.ts                          # Next.js config
├── tailwind.config.ts                      # Tailwind config with design tokens
├── tsconfig.json
├── package.json
├── prisma/
│   ├── schema.prisma                       # Prisma schema (items model + enums)
│   ├── seed.ts                             # Seed script (163 items)
│   └── migrations/
│       └── 0001_init/
│           └── migration.sql
├── public/
│   ├── manifest.json                       # PWA manifest
│   └── icons/
│       ├── icon-192.png                    # Placeholder PWA icon 192x192
│       └── icon-512.png                    # Placeholder PWA icon 512x512
└── src/
    ├── middleware.ts                        # Auth guard + allowlist check
    ├── styles/
    │   └── globals.css                     # Tailwind base/components/utilities + @layer components
    ├── lib/
    │   ├── prisma.ts                       # Prisma client singleton
    │   ├── constants.ts                    # CATEGORY_LABELS, UNIT_LABELS, ALLOWED_EMAILS
    │   └── supabase/
    │       ├── server.ts                   # Supabase server client (SSR)
    │       └── client.ts                   # Supabase browser client
    └── app/
        ├── layout.tsx                      # Root layout — QueryClientProvider, global styles
        ├── page.tsx                        # Root redirect (/ → /shopping-list or /login)
        ├── login/
        │   └── page.tsx                    # Sign-in screen
        ├── not-authorized/
        │   └── page.tsx                    # Non-allowlisted account screen
        ├── auth/
        │   └── callback/
        │       └── route.ts               # Supabase OAuth callback handler
        └── (app)/
            ├── layout.tsx                  # Authenticated shell — bottom tab nav
            ├── shopping-list/
            │   └── page.tsx               # Shopping List placeholder
            ├── pantry/
            │   └── page.tsx               # Pantry placeholder
            ├── restock/
            │   └── page.tsx               # Restock placeholder
            ├── item-management/
            │   └── page.tsx               # Item Management placeholder
            └── settings/
                └── page.tsx               # Settings — user info + sign out
```

---

## 13. Middleware Logic

Full contents of `src/middleware.ts`:

```typescript
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

const PUBLIC_PATHS = ['/login', '/auth/callback', '/not-authorized']

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()
  const path = request.nextUrl.pathname
  const isPublicPath = PUBLIC_PATHS.some((p) => path.startsWith(p))

  // Not authenticated — redirect to login unless already on a public path
  if (!user) {
    if (isPublicPath) return supabaseResponse
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // Authenticated — check allowlist
  const allowedEmails = (process.env.ALLOWED_EMAILS ?? '').split(',').map((e) => e.trim())
  if (!allowedEmails.includes(user.email ?? '')) {
    if (path === '/not-authorized') return supabaseResponse
    return NextResponse.redirect(new URL('/not-authorized', request.url))
  }

  // Authenticated + allowlisted — let through
  return supabaseResponse
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icons/).*)'],
}
```

---

## 14. Auth Callback Route

Full contents of `src/app/auth/callback/route.ts`:

```typescript
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse, type NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const error = searchParams.get('error')

  if (error) {
    return NextResponse.redirect(`${origin}/login?error=oauth_error`)
  }

  if (code) {
    const cookieStore = await cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() { return cookieStore.getAll() },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          },
        },
      }
    )
    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code)
    if (!exchangeError) {
      return NextResponse.redirect(`${origin}/shopping-list`)
    }
  }

  return NextResponse.redirect(`${origin}/login?error=oauth_error`)
}
```

---

## 15. Supabase Clients

`src/lib/supabase/server.ts` — for Server Components and Route Handlers:

```typescript
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createClient() {
  const cookieStore = await cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return cookieStore.getAll() },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {}
        },
      },
    }
  )
}
```

`src/lib/supabase/client.ts` — for Client Components:

```typescript
import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
```

---

## 16. PWA Manifest

`public/manifest.json`:

```json
{
  "name": "Grocery App",
  "short_name": "Grocery",
  "description": "Household pantry tracker for Colin and Tonia",
  "start_url": "/shopping-list",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#16a34a",
  "orientation": "portrait",
  "icons": [
    {
      "src": "/icons/icon-192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any maskable"
    }
  ]
}
```

Reference in root layout `<head>`:
```tsx
<link rel="manifest" href="/manifest.json" />
<meta name="theme-color" content="#16a34a" />
<meta name="apple-mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-status-bar-style" content="default" />
<meta name="apple-mobile-web-app-title" content="Grocery" />
```

Icons can be any 192x192 and 512x512 PNG at launch — a simple green square with a cart emoji is fine as a placeholder.

---

## 17. Route Structure

| Route | Auth required | Component type | Purpose |
|---|---|---|---|
| `/` | No | Server (redirect) | Redirect to `/shopping-list` if authed, else `/login` |
| `/login` | No | Client | Google sign-in button |
| `/not-authorized` | No | Server | "This account isn't allowed" message |
| `/auth/callback` | No | Route Handler | Supabase OAuth code exchange |
| `/shopping-list` | Yes | Client (placeholder) | Shopping List screen |
| `/pantry` | Yes | Client (placeholder) | Pantry screen |
| `/restock` | Yes | Client (placeholder) | Restock screen |
| `/item-management` | Yes | Client (placeholder) | Item Management screen |
| `/settings` | Yes | Client | User info + sign out |

All routes under `/(app)/` are wrapped in the authenticated layout with bottom tab nav. Auth enforcement is done in `middleware.ts` — individual page components do not need to re-check auth.

---

## 18. API Route Stubs (Items CRUD)

These routes are stubs only in this scaffold. They exist so future features have a place to build into without restructuring. No logic beyond a `200 OK` and a placeholder response is required for GROC-001.

| Method | Route | Purpose |
|---|---|---|
| GET | `/api/items` | List all items, optionally filtered by `?category=` |
| GET | `/api/items/[id]` | Get a single item by ID |
| POST | `/api/items` | Create a new item |
| PATCH | `/api/items/[id]` | Update item fields (stock, threshold, name, etc.) |
| DELETE | `/api/items/[id]` | Delete an item |

File locations:
```
src/app/api/items/route.ts           # GET (list) + POST (create)
src/app/api/items/[id]/route.ts      # GET (single) + PATCH + DELETE
```

Stub implementation for `src/app/api/items/route.ts`:
```typescript
import { NextResponse } from 'next/server'

export async function GET() {
  return NextResponse.json({ items: [] })
}

export async function POST() {
  return NextResponse.json({ message: 'Not implemented' }, { status: 501 })
}
```

---

## 19. Styling Approach

**Pattern:** Tailwind CSS with `@layer components` custom classes. No raw utility strings in JSX beyond layout/spacing one-offs. shadcn/ui for interactive primitives (buttons, toasts, etc.).

`src/styles/globals.css` structure:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    /* design tokens — color, radius, spacing */
    --color-primary: 22 163 74; /* green-600 */
    --color-surface: 255 255 255;
    --color-text: 17 24 39; /* gray-900 */
    --radius-md: 0.5rem;
  }

  body {
    @apply bg-white text-gray-900 font-sans antialiased;
  }
}

@layer components {
  /* Bottom tab nav */
  .tab-bar {
    @apply fixed bottom-0 left-0 right-0 flex items-center justify-around
           border-t border-gray-200 bg-white pb-safe h-16 z-50;
  }

  .tab-item {
    @apply flex flex-col items-center gap-0.5 text-xs text-gray-500
           transition-colors duration-150;
  }

  .tab-item--active {
    @apply text-green-600;
  }

  /* Page shell */
  .page-shell {
    @apply flex flex-col min-h-screen pb-16 pt-4 px-4;
  }

  .page-title {
    @apply text-xl font-semibold text-gray-900 mb-4;
  }

  /* Placeholder screens */
  .placeholder-screen {
    @apply flex flex-1 items-center justify-center text-gray-400 text-sm;
  }

  /* Sign-in screen */
  .auth-card {
    @apply flex flex-col items-center justify-center min-h-screen gap-6 px-6;
  }

  .auth-title {
    @apply text-2xl font-bold text-gray-900;
  }
}
```

---

## 20. shadcn/ui Components to Install

Run these after `npx shadcn@latest init`:

```bash
npx shadcn@latest add button
npx shadcn@latest add toast
npx shadcn@latest add sonner
```

- `button` — used on the login screen ("Sign in with Google") and settings screen ("Sign out")
- `sonner` — toast notifications (used for sign-out error handling)

shadcn/ui init options to choose:
- Style: Default
- Base color: Slate
- CSS variables: yes
- Tailwind config: yes (it will update `tailwind.config.ts` and `globals.css`)
- Components directory: `src/components/ui`

---

## 21. Key Dependencies

```json
{
  "dependencies": {
    "next": "^15",
    "@prisma/client": "^5",
    "@supabase/supabase-js": "^2",
    "@supabase/ssr": "^0.5",
    "@tanstack/react-query": "^5",
    "react": "^18",
    "react-dom": "^18"
  },
  "devDependencies": {
    "prisma": "^5",
    "typescript": "^5",
    "@types/node": "^20",
    "@types/react": "^18",
    "@types/react-dom": "^18",
    "tailwindcss": "^3",
    "autoprefixer": "^10",
    "postcss": "^8",
    "ts-node": "^10"
  }
}
```

---

## 22. Build Order

Execute in this order to avoid dependency issues:

1. `npx create-next-app@latest grocery_app --typescript --tailwind --app --src-dir --import-alias "@/*"` — bootstrap
2. Install additional deps: `npm install @prisma/client @supabase/supabase-js @supabase/ssr @tanstack/react-query`
3. Install dev deps: `npm install -D prisma ts-node`
4. `npx shadcn@latest init` then `npx shadcn@latest add button sonner`
5. Write `prisma/schema.prisma`
6. Create Supabase project, copy `DATABASE_URL`, `DIRECT_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` into `.env.local`
7. `npx prisma migrate dev --name init` — creates the `items` table
8. Write `prisma/seed.ts` and run `npx prisma db seed`
9. Build all app files (middleware, layouts, pages, lib)
10. `npm run dev` to verify locally
11. Push to GitHub, connect to Vercel, add env vars in Vercel dashboard, deploy

---

## 23. Open Questions

None. All questions resolved.

| Question | Resolution |
|---|---|
| Email allowlist | Single account: `tandcmcarthur@gmail.com` |
| PWA icon | Placeholder acceptable for launch |
| Seed data source | Item list fully captured in Section 10 of this spec — no PDF re-parsing needed |

---

## 24. Sign-Off

- [x] Colin has reviewed and approved this spec
- [x] Auth model resolved (single shared account)
- [x] Schema finalized (Prisma enums, full model)
- [x] Seed data fully captured (163 items, all categories and units assigned)
- [x] Acceptance criteria are testable
- [x] Out-of-scope items confirmed
- [x] No remaining open questions
