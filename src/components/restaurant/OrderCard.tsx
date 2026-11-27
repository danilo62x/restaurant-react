import { useTranslation } from 'react-i18next'
import type { Order } from '@/data/types'
import { nextStatus } from '@/data/orders'
import { formatPrice, formatTime } from '@/lib/format'
import { describeLine } from '@/lib/cartLabels'
import IconBase from '@/components/ui/IconBase'
import StatusPill from './StatusPill'

interface Props {
  order: Order
  onAdvance: (code: string) => void
}

export default function OrderCard({ order, onAdvance }: Props) {
  const { t, i18n } = useTranslation()
  const next = nextStatus(order.status, order.type)

  return (
    <div className="surface-card rounded-xl border p-4 shadow-theme-xs">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-heading">{order.code}</span>
          <span className="flex items-center gap-1 text-xs text-muted">
            <IconBase name={order.type === 'delivery' ? 'bike' : 'shopping-bag'} size={13} />
            {t(`orderType.${order.type}`)}
          </span>
        </div>
        <span className="text-xs text-muted">{formatTime(order.createdAt, i18n.language)}</span>
      </div>

      <p className="mt-1 text-xs text-muted">{order.customer}</p>

      <ul className="mt-3 space-y-1.5">
        {order.lines.map((line, i) => {
          const config = describeLine(t, line)
          return (
            <li key={i} className="text-sm text-body">
              <span className="font-medium text-heading">{line.qty}×</span> {t(`menu.items.${line.nameKey}.name`)}
              {config && <span className="block pl-5 text-xs text-muted">{config}</span>}
              {line.note && <span className="block pl-5 text-xs italic text-muted">“{line.note}”</span>}
            </li>
          )
        })}
      </ul>

      <div className="mt-3 flex items-center justify-between border-t border-themed pt-3">
        <StatusPill status={order.status} size="sm" />
        <span className="text-sm font-bold text-heading">{formatPrice(order.total, i18n.language)}</span>
      </div>

      {next && (
        <button
          type="button"
          onClick={() => onAdvance(order.code)}
          className="mt-3 flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600"
        >
          {t('kds.advanceTo', { status: t(`orderStatus.${next}`) })}
          <IconBase name="arrow-right" size={15} />
        </button>
      )}
    </div>
  )
}
