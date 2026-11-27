import { useTranslation } from 'react-i18next'
import type { OrderStatus } from '@/data/types'
import { STATUS_META } from '@/data/orders'
import IconBase from '@/components/ui/IconBase'

interface Props {
  status: OrderStatus
  size?: 'sm' | 'md'
}

export default function StatusPill({ status, size = 'md' }: Props) {
  const { t } = useTranslation()
  const meta = STATUS_META[status]
  const pad = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-sm'
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium ${pad}`}
      style={{ backgroundColor: `${meta.color}1a`, color: meta.color }}
    >
      <IconBase name={meta.icon} size={size === 'sm' ? 12 : 14} strokeWidth={2.2} />
      {t(`orderStatus.${status}`)}
    </span>
  )
}
