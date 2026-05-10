# Ubiquitous Language

One word, one meaning, used everywhere — code, conversation, specs, schemas, and commit messages. This is the canonical vocabulary for the Grocery App. Use the **bolded** terms. Avoid the listed aliases.

---

## Core Entities

### **Item**
A food product being tracked in the Pantry.

- Canonical: **Item**
- Avoid: product, food, grocery, thing, entry
- Properties: name, category, unit, current stock, threshold

### **Pantry**
The full in-home inventory — the complete list of all Items and their current stock levels.

- Canonical: **Pantry**
- Avoid: inventory, fridge, cupboard, stock, home stock

### **Stock Level**
How much of an Item is currently on hand. A number paired with a unit (e.g., "2 cans", "500g", "1 bottle").

- Canonical: **Stock Level**
- Avoid: quantity, amount, count, how many, level

### **Threshold**
The minimum Stock Level for an Item below which it gets automatically added to the Shopping List.

- Canonical: **Threshold**
- Avoid: minimum, limit, cutoff, reorder point, alert level

### **Consumption Event**
A recorded action where an Item's Stock Level was decremented — meaning someone used some of the Item.

- Canonical: **Consumption Event**
- Avoid: use, usage, depletion event, removal, decrement record

### **Shopping List**
The list of Items that need to be restocked, auto-populated when an Item's Stock Level falls below its Threshold.

- Canonical: **Shopping List**
- Avoid: grocery list, buy list, restock list, cart

### **Click-and-Collect**
Walmart's order-online, pick-up-in-store service. The Shopping List is designed to feed into this flow.

- Canonical: **Click-and-Collect**
- Avoid: pickup order, curbside, Walmart cart, online order

### **Household**
The two users of the app — Colin and his wife — treated as a single unit for data purposes.

- Canonical: **Household**
- Avoid: family, users, couple, account, home

---

## User Roles

### **Owner** (Colin)
The primary admin. Manages Items, Thresholds, and categories. Can do everything.

- Canonical: **Owner**
- Avoid: admin, Colin, user 1, primary user

### **Shopper** (Colin's wife)
The primary consumer of the Shopping List. Can mark Items as consumed and action the Shopping List.

- Canonical: **Shopper**
- Avoid: wife, user 2, partner, secondary user

> **Note:** Both users can perform both roles in practice — the distinction just describes who does what most often. Don't hard-code role restrictions unless explicitly discussed.

---

## Actions & Events

### **Consume**
The act of using an Item, which triggers a Consumption Event and decrements the Stock Level.

- Canonical: **Consume** / **Consumed**
- Avoid: use, eat, open, deplete, mark as used

### **Restock**
The act of refilling an Item's Stock Level after a Click-and-Collect pickup — or any other way stock comes in.

- Canonical: **Restock** / **Restocked**
- Avoid: refill, add stock, received, update quantity

### **Fulfill**
Marking a Shopping List item as purchased/picked up — removing it from the active Shopping List.

- Canonical: **Fulfill** / **Fulfilled**
- Avoid: purchased, done, check off, remove from list, bought

---

## Status Values

### **In Stock**
An Item whose Stock Level is at or above its Threshold.

### **Low Stock**
An Item whose Stock Level has fallen below its Threshold — it is on the Shopping List.

### **Out of Stock**
An Item whose Stock Level has reached zero.

---

## Glossary of Technical Terms (for specs and schemas)

| Canonical Term | What it maps to in code |
|---|---|
| Item | `items` table / `Item` model |
| Pantry | The set of all Items with their current stock |
| Stock Level | `items.current_stock` column |
| Threshold | `items.threshold` column |
| Consumption Event | `consumption_events` table |
| Shopping List | Derived view / `shopping_list_items` table (TBD) |
| Owner | `users.role = 'owner'` (if roles are implemented) |
| Shopper | `users.role = 'shopper'` (if roles are implemented) |

> Update this table as the schema is designed.
