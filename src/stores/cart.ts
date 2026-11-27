import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CartItem, Coupon, MenuItem, OrderType } from '@/data/types'

/** Demo coupons. A converter should keep these visible in the cart help text. */
export const COUPONS: Record<string, Coupon> = {
  RESTA10: { code: 'RESTA10', percent: 0.1 },
  DELIVERY20: { code: 'DELIVERY20', percent: 0.2 },
}

export const DELIVERY_FEE = 9.9

/** Unit price for a configured item: base + option deltas + add-on prices. */
export function computeUnitPrice(item: MenuItem, options: Record<string, string>, addOns: string[]): number {
  let price = item.price
  for (const group of item.options) {
    const chosen = options[group.id]
    const choice = group.choices.find((c) => c.id === chosen)
    if (choice) price += choice.priceDelta
  }
  for (const id of addOns) {
    const add = item.addOns.find((a) => a.id === id)
    if (add) price += add.price
  }
  return price
}

/** Stable key so identical configurations stack into one line. */
function lineKey(itemId: number, options: Record<string, string>, addOns: string[], note: string): string {
  const opt = Object.entries(options).sort().map(([k, v]) => `${k}:${v}`).join(',')
  const add = [...addOns].sort().join(',')
  return [itemId, opt, add, note.trim().toLowerCase()].join('|')
}

export interface AddInput {
  item: MenuItem
  options: Record<string, string>
  addOns: string[]
  note: string
  qty: number
}

interface CartState {
  items: CartItem[]
  orderType: OrderType
  coupon: Coupon | null

  addConfigured: (input: AddInput) => void
  removeItem: (id: string) => void
  setQty: (id: string, qty: number) => void
  increment: (id: string) => void
  decrement: (id: string) => void
  clear: () => void
  setOrderType: (type: OrderType) => void
  applyCoupon: (code: string) => boolean
  removeCoupon: () => void

  count: () => number
  subtotal: () => number
  discount: () => number
  deliveryFee: () => number
  total: () => number
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      orderType: 'delivery',
      coupon: null,

      addConfigured({ item, options, addOns, note, qty }) {
        const unitPrice = computeUnitPrice(item, options, addOns)
        const id = lineKey(item.id, options, addOns, note)
        const existing = get().items.find((i) => i.id === id)
        if (existing) {
          set({ items: get().items.map((i) => (i.id === id ? { ...i, qty: i.qty + qty } : i)) })
        } else {
          const line: CartItem = {
            id,
            itemId: item.id,
            slug: item.slug,
            nameKey: item.slug,
            image: item.image,
            basePrice: item.price,
            options,
            addOns,
            note,
            qty,
            unitPrice,
          }
          set({ items: [...get().items, line] })
        }
      },
      removeItem(id) {
        set({ items: get().items.filter((i) => i.id !== id) })
      },
      setQty(id, qty) {
        set({ items: get().items.map((i) => (i.id === id ? { ...i, qty: Math.max(1, qty) } : i)) })
      },
      increment(id) {
        const i = get().items.find((x) => x.id === id)
        if (i) get().setQty(id, i.qty + 1)
      },
      decrement(id) {
        const i = get().items.find((x) => x.id === id)
        if (i) get().setQty(id, i.qty - 1)
      },
      clear() {
        set({ items: [], coupon: null })
      },
      setOrderType(type) {
        set({ orderType: type })
      },
      applyCoupon(code) {
        const found = COUPONS[code.trim().toUpperCase()]
        if (!found) return false
        set({ coupon: found })
        return true
      },
      removeCoupon() {
        set({ coupon: null })
      },

      count() {
        return get().items.reduce((s, i) => s + i.qty, 0)
      },
      subtotal() {
        return get().items.reduce((s, i) => s + i.unitPrice * i.qty, 0)
      },
      discount() {
        const c = get().coupon
        return c ? get().subtotal() * c.percent : 0
      },
      deliveryFee() {
        if (get().orderType === 'pickup') return 0
        return get().items.length ? DELIVERY_FEE : 0
      },
      total() {
        return Math.max(0, get().subtotal() - get().discount() + get().deliveryFee())
      },
    }),
    {
      name: 'rt-cart',
      partialize: (s) => ({ items: s.items, orderType: s.orderType, coupon: s.coupon }),
    }
  )
)
