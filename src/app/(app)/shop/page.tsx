'use client'

import { useEffect, useState } from 'react'

type Unit =
  | 'EACH' | 'BAG' | 'BOX' | 'BOTTLE' | 'CAN' | 'CARTON' | 'JAR' | 'PACK' | 'ROLL' | 'LOAF'

const UNIT_LABELS: Record<Unit, string> = {
  EACH: 'each', BAG: 'bag', BOX: 'box', BOTTLE: 'bottle', CAN: 'can',
  CARTON: 'carton', JAR: 'jar', PACK: 'pack', ROLL: 'roll', LOAF: 'loaf',
}

interface ShopItem {
  id: string
  item_id: string
  name: string
  unit: Unit
  current_stock: number
  threshold: number
  suggested_qty: number
}

export default function ShopPage() {
  const [items, setItems] = useState<ShopItem[]>([])
  const [loading, setLoading] = useState(true)

  async function fetchShopList() {
    const res = await fetch('/api/shop')
    if (!res.ok) {
      setLoading(false)
      return
    }
    const data = await res.json()
    setItems(data.items)
    setLoading(false)
  }

  useEffect(() => { fetchShopList() }, [])

  return (
    <main className="page-shell">
      <header className="flex-between mb-4">
        <h1 className="page-title mb-0">Shop</h1>
      </header>

      {loading && (
        <div className="placeholder-screen">Loading…</div>
      )}

      {!loading && items.length === 0 && (
        <div className="placeholder-screen flex-col gap-2">
          <p>You&apos;re all stocked up.</p>
          <p className="text-xs text-muted-foreground">Items will appear here when stock falls below the threshold.</p>
        </div>
      )}

      {!loading && items.length > 0 && (
        <ul className="item-list">
          {items.map(item => (
            <li key={item.id} className="item-card">
              <div className="item-card__body" style={{ cursor: 'default' }}>
                <span className="item-card__info">
                  <span className="item-card__name">{item.name}</span>
                  <span className="item-card__meta">
                    Have {item.current_stock} · need {item.threshold}
                  </span>
                </span>
                <span className="shop-row__qty">
                  Buy {item.suggested_qty} {UNIT_LABELS[item.unit]}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
