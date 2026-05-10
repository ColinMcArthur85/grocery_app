import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { Category, Unit } from '@prisma/client'

export async function GET() {
  try {
    const items = await prisma.item.findMany({
      orderBy: { name: 'asc' },
      include: { pantryEntry: true },
    })
    return NextResponse.json({ items })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { name, category, unit } = body

  if (!name || !category || !unit) {
    return NextResponse.json({ error: 'name, category, and unit are required' }, { status: 400 })
  }

  if (!(category in Category)) {
    return NextResponse.json({ error: 'Invalid category' }, { status: 400 })
  }

  if (!(unit in Unit)) {
    return NextResponse.json({ error: 'Invalid unit' }, { status: 400 })
  }

  try {
    const item = await prisma.item.create({
      data: {
        name: String(name).trim(),
        category: category as Category,
        unit: unit as Unit,
      },
    })
    return NextResponse.json({ item }, { status: 201 })
  } catch (e: unknown) {
    if (e && typeof e === 'object' && 'code' in e && (e as { code: string }).code === 'P2002') {
      return NextResponse.json({ error: 'An item with this name already exists' }, { status: 409 })
    }
    throw e
  }
}
