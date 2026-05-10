'use client'

import { useEffect, useState } from 'react'

type Category =
  | 'PRODUCE' | 'DAIRY_AND_EGGS' | 'MEAT_AND_DELI' | 'BAKERY_AND_BREAD'
  | 'PANTRY_DRY_GOODS' | 'CONDIMENTS_AND_SAUCES' | 'SNACKS_AND_CRACKERS'
  | 'FROZEN_FOODS' | 'BEVERAGES' | 'CLEANING_AND_HOUSEHOLD' | 'PERSONAL_CARE'

type Unit =
  | 'EACH' | 'BAG' | 'BOX' | 'BOTTLE' | 'CAN' | 'CARTON' | 'JAR' | 'PACK' | 'ROLL' | 'LOAF'

const CATEGORY_META: Record<Category, { label: string }> = {
  PRODUCE:               { label: 'Produce' },
  DAIRY_AND_EGGS:        { label: 'Dairy & Eggs' },
  MEAT_AND_DELI:         { label: 'Meat & Deli' },
  BAKERY_AND_BREAD:      { label: 'Bakery & Bread' },
  PANTRY_DRY_GOODS:      { label: 'Pantry / Dry Goods' },
  CONDIMENTS_AND_SAUCES: { label: 'Condiments & Sauces' },
  SNACKS_AND_CRACKERS:   { label: 'Snacks & Crackers' },
  FROZEN_FOODS:          { label: 'Frozen Foods' },
  BEVERAGES:             { label: 'Beverages' },
  CLEANING_AND_HOUSEHOLD:{ label: 'Cleaning & Household' },
  PERSONAL_CARE:         { label: 'Personal Care' },
}

const UNIT_LABELS: Record<Unit, string> = {
  EACH: 'each', BAG: 'bag', BOX: 'box', BOTTLE: 'bottle', CAN: 'can',
  CARTON: 'carton', JAR: 'jar', PACK: 'pack', ROLL: 'roll', LOAF: 'loaf',
}

interface ShopItem {
  id: string
  item_id: string
  name: string
  category: Category
  unit: Unit
  current_stock: number
  threshold: number
  suggested_qty: number
}

export default function ShopPage() {
  const [items, setItems] = useState<ShopItem[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState<Category | null>(null)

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
        <div className="filter-bar">
          <input
            className="filter-search"
            type="search"
            placeholder="Search shop list…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <div className="filter-chips">
            <button
              className={`filter-chip${activeCategory === null ? ' filter-chip--active' : ''}`}
              onClick={() => setActiveCategory(null)}
            >
              All
            </button>
            {(Object.keys(CATEGORY_META) as Category[]).map(cat => (
              <button
                key={cat}
                className={`filter-chip${activeCategory === cat ? ' filter-chip--active' : ''}`}
                onClick={() => setActiveCategory(prev => prev === cat ? null : cat)}
              >
                {CATEGORY_META[cat].label}
              </button>
            ))}
          </div>
        </div>
      )}

      {!loading && items.length > 0 && (() => {
        const filtered = items.filter(item => {
          const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase())
          const matchesCategory = activeCategory === null || item.category === activeCategory
          return matchesSearch && matchesCategory
        })
        return (
        <ul className="item-list">
          {filtered.map(item => (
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
        )
      })()}
    </main>
  )
}
