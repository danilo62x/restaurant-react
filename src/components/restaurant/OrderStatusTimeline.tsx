import { useTranslation } from 'react-i18next'
import type { OrderStatus, OrderType } from '@/data/types'
import { ORDER_FLOW, STATUS_META } from '@/data/orders'
import IconBase from '@/components/ui/IconBase'

interface Props {
  status: OrderStatus
  type: OrderType
}

export default function OrderStatusTimeline({ status, type }: Props) {
  const { t } = useTranslation()
  const flow = type === 'pickup' ? ORDER_FLOW.filter((s) => s !== 'on_the_way') : ORDER_FLOW
  const currentIdx = flow.indexOf(status)

  return (
    <ol className="relative space-y-6">
      {flow.map((s, i) => {
        const done = i < currentIdx
        const active = i === currentIdx
        const meta = STATUS_META[s]
        const reached = done || active
        const isLast = i === flow.length - 1
        return (
          <li key={s} className="relative flex gap-4">
            {!isLast && (
              <span
                className={`absolute left-[19px] top-10 h-[calc(100%-8px)] w-0.5 ${
                  done ? 'bg-brand-500' : 'bg-gray-200 dark:bg-gray-700'
                }`}
              />
            )}
            <span
              className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 transition ${
                reached
                  ? 'border-brand-500 bg-brand-500 text-white'
                  : 'border-gray-300 bg-card-bg text-gray-400 dark:border-gray-700'
              } ${active ? 'ring-4 ring-brand-500/20' : ''}`}
            >
              <IconBase name={done ? 'check' : meta.icon} size={18} strokeWidth={2.2} />
            </span>
            <div className="pt-1.5">
              <p className={`text-sm font-semibold ${reached ? 'text-heading' : 'text-muted'}`}>
                {t(`orderStatus.${s}`)}
              </p>
              <p className="text-xs text-muted">{t(`orderStatusDesc.${s}`)}</p>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
