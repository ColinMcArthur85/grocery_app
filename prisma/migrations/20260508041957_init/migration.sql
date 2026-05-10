-- CreateEnum
CREATE TYPE "Category" AS ENUM ('PRODUCE', 'DAIRY_AND_EGGS', 'MEAT_AND_DELI', 'BAKERY_AND_BREAD', 'PANTRY_DRY_GOODS', 'CONDIMENTS_AND_SAUCES', 'SNACKS_AND_CRACKERS', 'FROZEN_FOODS', 'BEVERAGES', 'CLEANING_AND_HOUSEHOLD', 'PERSONAL_CARE');

-- CreateEnum
CREATE TYPE "Unit" AS ENUM ('EACH', 'BAG', 'BOX', 'BOTTLE', 'CAN', 'CARTON', 'JAR', 'PACK', 'ROLL', 'LOAF');

-- CreateTable
CREATE TABLE "items" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "category" "Category" NOT NULL,
    "unit" "Unit" NOT NULL,
    "current_stock" INTEGER NOT NULL DEFAULT 0,
    "threshold" INTEGER NOT NULL DEFAULT 1,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "items_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "items_name_key" ON "items"("name");

-- CreateIndex
CREATE INDEX "items_category_idx" ON "items"("category");

-- CreateIndex
CREATE INDEX "items_name_idx" ON "items"("name");
