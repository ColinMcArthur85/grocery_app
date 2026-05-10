import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { Category, Unit } from '@prisma/client'

type Params = { params: Promise<{ id: string }> }

export async function GET(_req: NextRequest, { params }: Params) {
  const { id } = await params
  const item = await prisma.item.findUnique({ where: { id } })
  if (!item) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json({ item })
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const { id } = await params
  const body = await req.json()
  const { name, category, unit } = body

  if (category && !(category in Category)) {
    return NextResponse.json({ error: 'Invalid category' }, { status: 400 })
  }
  if (unit && !(unit in Unit)) {
    return NextResponse.json({ error: 'Invalid unit' }, { status: 400 })
  }

  try {
    const item = await prisma.item.update({
      where: { id },
      data: {
        ...(name !== undefined && { name: String(name).trim() }),
        ...(category !== undefined && { category: category as Category }),
        ...(unit !== undefined && { unit: unit as Unit }),
      },
    })
    return NextResponse.json({ item })
  } catch (e: unknown) {
    if (e && typeof e === 'object' && 'code' in e) {
      const code = (e as { code: string }).code
      if (code === 'P2025') return NextResponse.json({ error: 'Not found' }, { status: 404 })
      if (code === 'P2002') return NextResponse.json({ error: 'An item with this name already exists' }, { status: 409 })
    }
    throw e
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const { id } = await params
  try {
    await prisma.item.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (e: unknown) {
    if (e && typeof e === 'object' && 'code' in e && (e as { code: string }).code === 'P2025') {
      return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }
    throw e
  }
}
