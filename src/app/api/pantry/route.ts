import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// GET /api/pantry — return all pantry entries with their associated item
export async function GET() {
  try {
    const entries = await prisma.pantryEntry.findMany({
      include: { item: true },
      orderBy: { item: { name: 'asc' } },
    })
    return NextResponse.json({ entries })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// POST /api/pantry — create a new PantryEntry for an existing Item
// Body: { item_id, current_stock?, threshold? }
export async function POST(req: NextRequest) {
  const body = await req.json()
  const { item_id, current_stock, threshold } = body

  if (!item_id || typeof item_id !== 'string') {
    return NextResponse.json({ error: 'item_id is required' }, { status: 400 })
  }

  // Confirm the Item exists
  const item = await prisma.item.findUnique({ where: { id: item_id } })
  if (!item) {
    return NextResponse.json({ error: 'Item not found' }, { status: 404 })
  }

  try {
    const entry = await prisma.pantryEntry.create({
      data: {
        item_id,
        current_stock: Number(current_stock ?? 0),
        threshold: Number(threshold ?? 1),
      },
      include: { item: true },
    })
    return NextResponse.json({ entry }, { status: 201 })
  } catch (e: unknown) {
    if (e && typeof e === 'object' && 'code' in e && (e as { code: string }).code === 'P2002') {
      return NextResponse.json({ error: 'This item is already tracked in the pantry' }, { status: 409 })
    }
    throw e
  }
}
