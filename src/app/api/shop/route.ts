import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/shop — returns PantryEntries where current_stock < threshold, sorted alphabetically.
// Each row includes the item name and a suggested_qty (threshold - current_stock).
export async function GET() {
  try {
    // Prisma does not support filtering on a computed value (threshold - current_stock),
    // so we fetch all entries and filter in JS. Pantry sizes are small (< 200 rows),
    // so this is intentionally simple (DTSTTCPW).
    const entries = await prisma.pantryEntry.findMany({
      include: { item: true },
      orderBy: { item: { name: 'asc' } },
    })

    const needsShopping = entries
      .filter(e => e.current_stock < e.threshold)
      .map(e => ({
        id: e.id,
        item_id: e.item_id,
        name: e.item.name,
        category: e.item.category,
        unit: e.item.unit,
        current_stock: e.current_stock,
        threshold: e.threshold,
        suggested_qty: e.threshold - e.current_stock,
      }))

    return NextResponse.json({ items: needsShopping })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
