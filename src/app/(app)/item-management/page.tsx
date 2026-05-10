'use client'

import { useEffect, useState } from 'react'
import {
  Apple, Egg, Beef, Croissant, Package, Flame, Cookie, Snowflake,
  Coffee, SprayCan, Sparkles, Plus, Trash2
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter,
} from '@/components/ui/sheet'
import { toast } from 'sonner'

type Category =
  | 'PRODUCE' | 'DAIRY_AND_EGGS' | 'MEAT_AND_DELI' | 'BAKERY_AND_BREAD'
  | 'PANTRY_DRY_GOODS' | 'CONDIMENTS_AND_SAUCES' | 'SNACKS_AND_CRACKERS'
  | 'FROZEN_FOODS' | 'BEVERAGES' | 'CLEANING_AND_HOUSEHOLD' | 'PERSONAL_CARE'

type Unit =
  | 'EACH' | 'BAG' | 'BOX' | 'BOTTLE' | 'CAN' | 'CARTON' | 'JAR' | 'PACK' | 'ROLL' | 'LOAF'

interface Item {
  id: string
  name: string
  category: Category
  unit: Unit
  pantryEntry: { id: string } | null
}

const CATEGORY_META: Record<Category, { label: string; icon: React.ReactNode }> = {
  PRODUCE:               { label: 'Produce',               icon: <Apple className="w-4 h-4" /> },
  DAIRY_AND_EGGS:        { label: 'Dairy & Eggs',          icon: <Egg className="w-4 h-4" /> },
  MEAT_AND_DELI:         { label: 'Meat & Deli',           icon: <Beef className="w-4 h-4" /> },
  BAKERY_AND_BREAD:      { label: 'Bakery & Bread',        icon: <Croissant className="w-4 h-4" /> },
  PANTRY_DRY_GOODS:      { label: 'Pantry / Dry Goods',    icon: <Package className="w-4 h-4" /> },
  CONDIMENTS_AND_SAUCES: { label: 'Condiments & Sauces',   icon: <Flame className="w-4 h-4" /> },
  SNACKS_AND_CRACKERS:   { label: 'Snacks & Crackers',     icon: <Cookie className="w-4 h-4" /> },
  FROZEN_FOODS:          { label: 'Frozen Foods',          icon: <Snowflake className="w-4 h-4" /> },
  BEVERAGES:             { label: 'Beverages',             icon: <Coffee className="w-4 h-4" /> },
  CLEANING_AND_HOUSEHOLD:{ label: 'Cleaning & Household',  icon: <SprayCan className="w-4 h-4" /> },
  PERSONAL_CARE:         { label: 'Personal Care',         icon: <Sparkles className="w-4 h-4" /> },
}

const UNIT_LABELS: Record<Unit, string> = {
  EACH: 'Each', BAG: 'Bag', BOX: 'Box', BOTTLE: 'Bottle', CAN: 'Can',
  CARTON: 'Carton', JAR: 'Jar', PACK: 'Pack', ROLL: 'Roll', LOAF: 'Loaf',
}

const EMPTY_FORM = {
  name: '',
  category: '' as Category | '',
  unit: '' as Unit | '',
}

export default function ItemManagementPage() {
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<Item | null>(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [addingToPantryId, setAddingToPantryId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState<Category | null>(null)

  async function fetchItems() {
    const res = await fetch('/api/items')
    if (!res.ok) {
      setLoading(false)
      return
    }
    const data = await res.json()
    setItems(data.items)
    setLoading(false)
  }

  useEffect(() => { fetchItems() }, [])

  function openAdd() {
    setEditingItem(null)
    setForm(EMPTY_FORM)
    setSheetOpen(true)
  }

  function openEdit(item: Item) {
    setEditingItem(item)
    setForm({
      name: item.name,
      category: item.category,
      unit: item.unit,
    })
    setSheetOpen(true)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!form.category || !form.unit) return
    setSaving(true)

    const payload = {
      name: form.name.trim(),
      category: form.category,
      unit: form.unit,
    }

    const url = editingItem ? `/api/items/${editingItem.id}` : '/api/items'
    const method = editingItem ? 'PATCH' : 'POST'

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    setSaving(false)

    if (!res.ok) {
      const data = await res.json()
      toast.error(data.error ?? 'Something went wrong — please try again')
      return
    }

    setSheetOpen(false)
    fetchItems()
    toast.success(editingItem ? 'Item updated' : 'Item added')
  }

  async function handleDelete(id: string) {
    setDeletingId(id)
    const res = await fetch(`/api/items/${id}`, { method: 'DELETE' })
    setDeletingId(null)
    setConfirmDeleteId(null)

    if (!res.ok) {
      toast.error('Something went wrong — please try again')
      return
    }

    setItems(prev => prev.filter(i => i.id !== id))
    toast.success('Item removed')
  }

  async function handleAddToPantry(item: Item) {
    setAddingToPantryId(item.id)
    const res = await fetch('/api/pantry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ item_id: item.id }),
    })
    setAddingToPantryId(null)

    if (!res.ok) {
      const data = await res.json()
      toast.error(data.error ?? 'Something went wrong — please try again')
      return
    }

    // Optimistically mark this item as tracked so the button swaps immediately
    setItems(prev =>
      prev.map(i => (i.id === item.id ? { ...i, pantryEntry: { id: '' } } : i))
    )
    toast.success(`${item.name} added to Pantry`)
    fetchItems() // re-fetch to get real pantryEntry id
  }

  return (
    <main className="page-shell">
      <header className="flex-between mb-4">
        <h1 className="page-title mb-0">Items</h1>
        <Button size="sm" onClick={openAdd}>
          <Plus className="w-4 h-4" />
          Add Item
        </Button>
      </header>

      {loading && (
        <div className="placeholder-screen">Loading…</div>
      )}

      {!loading && items.length === 0 && (
        <div className="placeholder-screen flex-col gap-2">
          <p>No items yet.</p>
          <Button variant="outline" size="sm" onClick={openAdd}>Add your first item</Button>
        </div>
      )}

      {!loading && items.length > 0 && (
        <div className="filter-bar">
          <input
            className="filter-search"
            type="search"
            placeholder="Search items…"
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
          {filtered.map(item => {
            const meta = CATEGORY_META[item.category]
            const inPantry = item.pantryEntry !== null
            return (
              <li key={item.id} className="item-card">
                <button className="item-card__body" onClick={() => openEdit(item)}>
                  <span className="item-card__icon">{meta.icon}</span>
                  <span className="item-card__info">
                    <span className="item-card__name">{item.name}</span>
                    <span className="item-card__meta">
                      {meta.label} · {UNIT_LABELS[item.unit]}
                    </span>
                  </span>
                </button>

                {!inPantry && (
                  <Button
                    variant="outline"
                    size="xs"
                    onClick={() => handleAddToPantry(item)}
                    disabled={addingToPantryId === item.id}
                    className="flex-shrink-0"
                  >
                    {addingToPantryId === item.id ? '…' : '+ Pantry'}
                  </Button>
                )}

                {confirmDeleteId === item.id ? (
                  <div className="item-card__confirm">
                    <span className="text-xs text-muted-foreground">Remove?</span>
                    <Button
                      variant="destructive"
                      size="xs"
                      onClick={() => handleDelete(item.id)}
                      disabled={deletingId === item.id}
                    >
                      {deletingId === item.id ? '…' : 'Yes'}
                    </Button>
                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={() => setConfirmDeleteId(null)}
                    >
                      Cancel
                    </Button>
                  </div>
                ) : (
                  <button
                    className="item-card__delete"
                    onClick={() => setConfirmDeleteId(item.id)}
                    aria-label={`Delete ${item.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </li>
            )
          })}
        </ul>
        )
      })()}

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="bottom">
          <SheetHeader>
            <SheetTitle>{editingItem ? 'Edit Item' : 'Add Item'}</SheetTitle>
          </SheetHeader>

          <form onSubmit={handleSave} className="item-form">
            <div className="item-form__field">
              <label className="item-form__label" htmlFor="name">Name</label>
              <input
                id="name"
                className="item-form__input"
                type="text"
                required
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="e.g. Whole Milk"
              />
            </div>

            <div className="item-form__field">
              <label className="item-form__label" htmlFor="category">Category</label>
              <select
                id="category"
                className="item-form__input"
                required
                value={form.category}
                onChange={e => setForm(f => ({ ...f, category: e.target.value as Category }))}
              >
                <option value="" disabled>Select a category</option>
                {(Object.keys(CATEGORY_META) as Category[]).map(key => (
                  <option key={key} value={key}>{CATEGORY_META[key].label}</option>
                ))}
              </select>
            </div>

            <div className="item-form__field">
              <label className="item-form__label" htmlFor="unit">Unit</label>
              <select
                id="unit"
                className="item-form__input"
                required
                value={form.unit}
                onChange={e => setForm(f => ({ ...f, unit: e.target.value as Unit }))}
              >
                <option value="" disabled>Select a unit</option>
                {(Object.keys(UNIT_LABELS) as Unit[]).map(key => (
                  <option key={key} value={key}>{UNIT_LABELS[key]}</option>
                ))}
              </select>
            </div>

            <SheetFooter>
              <Button type="submit" className="w-full" disabled={saving}>
                {saving ? 'Saving…' : editingItem ? 'Save Changes' : 'Add Item'}
              </Button>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>
    </main>
  )
}
