import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { MENU_ITEMS, photoUrl } from '@/data/menu'
import { ORDERS, nextStatus } from '@/data/orders'
import type { CartItem, MenuItem, Order, OrderType, PaymentMethod } from '@/data/types'

const img = (seed: string) => photoUrl(seed, 0)

export interface PlaceOrderInput {
  customer: string
  phone: string
  address?: string
  type: OrderType
  lines: CartItem[]
  subtotal: number
  deliveryFee: number
  discount: number
  total: number
  paymentMethod: PaymentMethod
}

interface RestaurantState {
  items: MenuItem[]
  orders: Order[]

  // Menu management
  addItem: (data: Omit<MenuItem, 'id' | 'image' | 'options' | 'addOns' | 'related' | 'rating' | 'prepMinutes'>) => MenuItem
  updateItem: (id: number, patch: Partial<MenuItem>) => void
  toggleAvailable: (id: number) => void
  removeItem: (id: number) => void

  // Orders / KDS
  /** Advance an order to the next status in the flow (KDS "próximo" button). */
  advanceOrderStatus: (code: string) => void
  placeOrder: (input: PlaceOrderInput) => Order

  reset: () => void
}

let itemSeq = 1000
let orderSeq = 4826

export const useRestaurantStore = create<RestaurantState>()(
  persist(
    (set, get) => ({
      items: MENU_ITEMS,
      orders: ORDERS,

      addItem(data) {
        const id = ++itemSeq
        const item: MenuItem = {
          ...data,
          id,
          image: img(data.slug || `item${id}`),
          rating: 4.5,
          prepMinutes: 20,
          options: [],
          addOns: [],
          related: [],
        }
        set({ items: [item, ...get().items] })
        return item
      },
      updateItem(id, patch) {
        set({ items: get().items.map((i) => (i.id === id ? { ...i, ...patch } : i)) })
      },
      toggleAvailable(id) {
        set({ items: get().items.map((i) => (i.id === id ? { ...i, available: !i.available } : i)) })
      },
      removeItem(id) {
        set({ items: get().items.filter((i) => i.id !== id) })
      },

      advanceOrderStatus(code) {
        set({
          orders: get().orders.map((o) => {
            if (o.code !== code) return o
            const next = nextStatus(o.status, o.type)
            return next ? { ...o, status: next } : o
          }),
        })
      },
      placeOrder(input) {
        const code = `RT-${++orderSeq}`
        const order: Order = {
          code,
          type: input.type,
          status: 'received',
          customer: input.customer,
          phone: input.phone,
          address: input.address,
          lines: input.lines.map((l) => ({
            itemId: l.itemId,
            nameKey: l.nameKey,
            qty: l.qty,
            unitPrice: l.unitPrice,
            options: l.options,
            addOns: l.addOns,
            note: l.note,
          })),
          subtotal: input.subtotal,
          deliveryFee: input.deliveryFee,
          discount: input.discount,
          total: input.total,
          createdAt: new Date().toISOString(),
          etaMinutes: input.type === 'delivery' ? 45 : 25,
          paymentMethod: input.paymentMethod,
        }
        set({ orders: [order, ...get().orders] })
        return order
      },

      reset() {
        set({ items: MENU_ITEMS, orders: ORDERS })
      },
    }),
    { name: 'rt-data' }
  )
)
