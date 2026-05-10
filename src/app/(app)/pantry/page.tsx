'use client'

import { useEffect, useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { toast } from 'sonner'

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
  EACH: 'Each', BAG: 'Bag', BOX: 'Box', BOTTLE: 'Bottle', CAN: 'Can',
  CARTON: 'Carton', JAR: 'Jar', PACK: 'Pack', ROLL: 'Roll', LOAF: 'Loaf',
}

interface PantryEntry {
  id: string
  item_id: string
  current_stock: number
  threshold: number
  item: {
    id: string
    name: string
    unit: Unit
    category: Category
  }
}

export default function PantryPage() {
  const [entries, setEntries] = useState<PantryEntry[]>([])
  const [loading, setLoading] = useState(true)
  // Track which entry is currently being updated to disable buttons during the request
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState<Category | null>(null)

  async function fetchEntries() {
    const res = await fetch('/api/pantry')
    if (!res.ok) {
      setLoading(false)
      return
    }
    const data = await res.json()
    setEntries(data.entries)
    setLoading(false)
  }

  useEffect(() => { fetchEntries() }, [])

  async function updateThreshold(entry: PantryEntry, value: string) {
    const parsed = parseInt(value, 10)
    if (isNaN(parsed) || parsed < 0 || parsed === entry.threshold) return

    setEntries(prev =>
      prev.map(e => e.id === entry.id ? { ...e, threshold: parsed } : e)
    )

    const res = await fetch(`/api/pantry/${entry.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ threshold: parsed }),
    })

    if (!res.ok) {
      setEntries(prev =>
        prev.map(e => e.id === entry.id ? { ...e, threshold: entry.threshold } : e)
      )
      toast.error('Something went wrong — please try again')
    }
  }

  async function updateStock(entry: PantryEntry, delta: number) {
    const newStock = entry.current_stock + delta
    if (newStock < 0) return // clamp at zero — button is disabled below zero anyway

    setUpdatingId(entry.id)

    // Optimistically update UI before the server confirms
    setEntries(prev =>
      prev.map(e => e.id === entry.id ? { ...e, current_stock: newStock } : e)
    )

    const res = await fetch(`/api/pantry/${entry.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ current_stock: newStock }),
    })

    setUpdatingId(null)

    if (!res.ok) {
      // Roll back optimistic update on error
      setEntries(prev =>
        prev.map(e => e.id === entry.id ? { ...e, current_stock: entry.current_stock } : e)
      )
      toast.error('Something went wrong — please try again')
    }
  }

  return (
    <main className="page-shell">
      <header className="flex-between mb-4">
        <h1 className="page-title mb-0">Pantry</h1>
      </header>

      {loading && (
        <div className="placeholder-screen">Loading…</div>
      )}

      {!loading && entries.length === 0 && (
        <div className="placeholder-screen flex-col gap-2">
          <p>Nothing tracked yet.</p>
          <p className="text-xs text-muted-foreground">Add items from the Items tab.</p>
        </div>
      )}

      {!loading && entries.length > 0 && (
        <div className="filter-bar">
          <input
            className="filter-search"
            type="search"
            placeholder="Search pantry…"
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

      {!loading && entries.length > 0 && (() => {
        const filtered = entries.filter(e => {
          const matchesSearch = e.item.name.toLowerCase().includes(search.toLowerCase())
          const matchesCategory = activeCategory === null || e.item.category === activeCategory
          return matchesSearch && matchesCategory
        })
        return (
        <ul className="item-list">
          {filtered.map(entry => {
            const isLow = entry.current_stock < entry.threshold
            return (
              <li key={entry.id} className="pantry-row">
                <div className="pantry-row__info">
                  <span className="item-card__name">{entry.item.name}</span>
                  <span className="item-card__meta">
                    {UNIT_LABELS[entry.item.unit]}
                    {isLow && <span className="item-card__low-badge ml-1">Low</span>}
                  </span>
                  <span className="threshold-row">
                    <label className="threshold-label" htmlFor={`threshold-${entry.id}`}>
                      Order when below
                    </label>
                    <input
                      id={`threshold-${entry.id}`}
                      type="number"
                      min={0}
                      className="threshold-input"
                      defaultValue={entry.threshold}
                      onBlur={e => updateThreshold(entry, e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter') (e.target as HTMLInputElement).blur()
                      }}
                    />
                  </span>
                </div>

                <div className="stock-controls-wrapper">
                  <span className="stock-controls__label">In house</span>
                  <div className="stock-controls">
                    <button
                      className="stock-btn"
                      onClick={() => updateStock(entry, -1)}
                      disabled={entry.current_stock <= 0 || updatingId === entry.id}
                      aria-label={`Decrease ${entry.item.name}`}
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className={`stock-controls__value ${isLow ? 'text-amber-600' : ''}`}>
                      {entry.current_stock}
                    </span>
                    <button
                      className="stock-btn"
                      onClick={() => updateStock(entry, 1)}
                      disabled={updatingId === entry.id}
                      aria-label={`Increase ${entry.item.name}`}
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
        )
      })()}
    </main>
  )
}
