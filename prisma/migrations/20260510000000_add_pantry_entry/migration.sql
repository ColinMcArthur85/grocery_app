-- Step 1: Create pantry_entries table
CREATE TABLE "pantry_entries" (
    "id"            UUID NOT NULL DEFAULT gen_random_uuid(),
    "item_id"       UUID NOT NULL,
    "current_stock" INTEGER NOT NULL DEFAULT 0,
    "threshold"     INTEGER NOT NULL DEFAULT 1,
    "created_at"    TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at"    TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pantry_entries_pkey" PRIMARY KEY ("id")
);

-- Step 2: Unique constraint (one PantryEntry per Item)
CREATE UNIQUE INDEX "pantry_entries_item_id_key" ON "pantry_entries"("item_id");

-- Step 3: Foreign key — cascade deletes so removing an Item also removes its PantryEntry
ALTER TABLE "pantry_entries"
    ADD CONSTRAINT "pantry_entries_item_id_fkey"
    FOREIGN KEY ("item_id") REFERENCES "items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Step 4: Copy existing stock/threshold data from items into pantry_entries
-- Only rows where current_stock > 0 OR threshold != 1 have meaningful pantry data.
-- We copy ALL rows so nothing is silently lost — users can clean up from the UI.
INSERT INTO "pantry_entries" ("item_id", "current_stock", "threshold", "created_at", "updated_at")
SELECT "id", "current_stock", "threshold", "created_at", "updated_at"
FROM "items";

-- Step 5: Drop the now-redundant columns from items
ALTER TABLE "items" DROP COLUMN "current_stock";
ALTER TABLE "items" DROP COLUMN "threshold";
