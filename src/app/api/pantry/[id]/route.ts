import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

type Params = { params: Promise<{ id: string }> }

// PATCH /api/pantry/[id]
// Accepts: { current_stock?, threshold? }
// current_stock is an absolute value (the UI sends the result after +/−, not a delta)
export async function PATCH(req: NextRequest, { params }: Params) {
  const { id } = await params
  const body = await req.json()
  const { current_stock, threshold } = body

  // At least one field must be present
  if (current_stock === undefined && threshold === undefined) {
    return NextResponse.json({ error: 'current_stock or threshold is required' }, { status: 400 })
  }

  // Stock cannot go below zero
  if (current_stock !== undefined && Number(current_stock) < 0) {
    return NextResponse.json({ error: 'current_stock cannot be negative' }, { status: 400 })
  }

  try {
    const entry = await prisma.pantryEntry.update({
      where: { id },
      data: {
        ...(current_stock !== undefined && { current_stock: Number(current_stock) }),
        ...(threshold !== undefined && { threshold: Number(threshold) }),
      },
      include: { item: true },
    })
    return NextResponse.json({ entry })
  } catch (e: unknown) {
    if (e && typeof e === 'object' && 'code' in e && (e as { code: string }).code === 'P2025') {
      return NextResponse.json({ error: 'Pantry entry not found' }, { status: 404 })
    }
    throw e
  }
}
