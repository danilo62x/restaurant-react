import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useRestaurantStore } from '@/stores/restaurant'
import { useUiStore } from '@/stores/ui'
import { ordersByStatus } from '@/data/query'
import { STATUS_META } from '@/data/orders'
import type { OrderStatus, OrderType } from '@/data/types'
import PageHeader from '@/components/app/PageHeader'
import OrderCard from '@/components/restaurant/OrderCard'
import IconBase from '@/components/ui/IconBase'

const COLUMNS: OrderStatus[] = ['received', 'preparing', 'ready', 'on_the_way', 'delivered']

export default function KitchenPage() {
  const { t } = useTranslation()
  usePageTitle(t('kds.title'))
  const orders = useRestaurantStore((s) => s.orders)
  const advance = useRestaurantStore((s) => s.advanceOrderStatus)
  const notify = useUiStore((s) => s.notifySuccess)

  const [typeFilter, setTypeFilter] = useState<OrderType | 'all'>('all')

  const filtered = useMemo(
    () => (typeFilter === 'all' ? orders : orders.filter((o) => o.type === typeFilter)),
    [orders, typeFilter]
  )
  const grouped = useMemo(() => ordersByStatus(filtered), [filtered])

  function handleAdvance(code: string) {
    const order = orders.find((o) => o.code === code)
    advance(code)
    if (order) notify(t('kds.advanced', { code }))
  }

  const filters: (OrderType | 'all')[] = ['all', 'delivery', 'pickup']

  return (
    <>
      <PageHeader
        title={t('kds.title')}
        subtitle={t('kds.subtitle')}
        action={
          <div className="flex gap-1 rounded-lg border border-themed p-1">
            {filters.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setTypeFilter(f)}
                className={`rounded-md px-3 py-1.5 text-sm font-medium transition ${
                  typeFilter === f ? 'bg-brand-500 text-white' : 'text-body hover:bg-gray-50 dark:hover:bg-gray-800'
                }`}
              >
                {f === 'all' ? t('kds.allTypes') : t(`orderType.${f}`)}
              </button>
            ))}
          </div>
        }
      />

      <div className="flex gap-4 overflow-x-auto pb-4">
        {COLUMNS.map((status) => {
          const list = grouped[status] ?? []
          const meta = STATUS_META[status]
          return (
            <div key={status} className="flex w-80 shrink-0 flex-col rounded-2xl border border-themed bg-card-bg surface-card p-3">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg" style={{ backgroundColor: `${meta.color}1a`, color: meta.color }}>
                    <IconBase name={meta.icon} size={15} />
                  </span>
                  <span className="text-sm font-semibold text-heading">{t(`orderStatus.${status}`)}</span>
                </div>
                <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-muted dark:bg-gray-800">{list.length}</span>
              </div>

              <div className="flex flex-1 flex-col gap-3 overflow-y-auto no-scrollbar" style={{ minHeight: 80 }}>
                {list.map((order) => (
                  <OrderCard key={order.code} order={order} onAdvance={handleAdvance} />
                ))}
                {list.length === 0 && (
                  <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-themed py-8 text-xs text-muted">
                    {t('kds.emptyColumn')}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}
