import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { MenuItem } from '@/data/types'
import { useCartStore } from '@/stores/cart'
import { useUiStore } from '@/stores/ui'
import { formatPrice } from '@/lib/format'
import IconBase from '@/components/ui/IconBase'

const TAG_STYLE: Record<string, { icon: string; cls: string }> = {
  veg: { icon: 'leaf', cls: 'bg-success-500' },
  picante: { icon: 'flame', cls: 'bg-error-500' },
  novo: { icon: 'sparkles', cls: 'bg-brand-500' },
}

interface Props {
  item: MenuItem
  /** Called when the item needs configuration (options/add-ons). */
  onConfigure: (item: MenuItem) => void
}

export default function MenuItemCard({ item, onConfigure }: Props) {
  const { t, i18n } = useTranslation()
  const addConfigured = useCartStore((s) => s.addConfigured)
  const openCart = useUiStore((s) => s.openCartDrawer)
  const notify = useUiStore((s) => s.notifySuccess)

  const needsConfig = item.options.length > 0 || item.addOns.length > 0
  const unavailable = !item.available

  function handleAdd(e: React.MouseEvent) {
    e.preventDefault()
    if (unavailable) return
    if (needsConfig) {
      onConfigure(item)
      return
    }
    addConfigured({ item, options: {}, addOns: [], note: '', qty: 1 })
    notify(t('menu.added', { name: t(`menu.items.${item.slug}.name`) }))
    openCart()
  }

  return (
    <div className="surface-card group flex flex-col overflow-hidden rounded-2xl border transition hover:shadow-theme-md">
      <Link to={`/item/${item.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-gray-100 dark:bg-gray-800">
        <img
          src={item.image}
          alt={t(`menu.items.${item.slug}.name`)}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {item.tags.map((tag) => {
            const s = TAG_STYLE[tag]
            return (
              <span key={tag} className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold text-white ${s.cls}`}>
                <IconBase name={s.icon} size={11} strokeWidth={2.4} />
                {t(`tags.${tag}`)}
              </span>
            )
          })}
        </div>
        {unavailable && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/60 dark:bg-gray-900/60">
            <span className="rounded-full bg-gray-900/80 px-3 py-1 text-xs font-semibold text-white">
              {t('menu.unavailable')}
            </span>
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <Link to={`/item/${item.slug}`} className="text-sm font-semibold text-heading hover:text-brand-600">
            {t(`menu.items.${item.slug}.name`)}
          </Link>
          <span className="flex items-center gap-1 text-xs font-medium text-warning-500">
            <IconBase name="star" size={13} className="fill-current" /> {item.rating.toFixed(1)}
          </span>
        </div>
        <p className="mt-1 line-clamp-2 text-xs text-muted">{t(`menu.items.${item.slug}.desc`)}</p>

        <div className="mt-auto flex items-center justify-between pt-4">
          <div>
            {needsConfig && <span className="block text-[11px] text-muted">{t('menu.from')}</span>}
            <span className="text-base font-bold text-heading">{formatPrice(item.price, i18n.language)}</span>
          </div>
          <button
            type="button"
            onClick={handleAdd}
            disabled={unavailable}
            className="flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-50"
          >
            <IconBase name={needsConfig ? 'plus' : 'cart'} size={16} />
            {needsConfig ? t('menu.choose') : t('menu.add')}
          </button>
        </div>
      </div>
    </div>
  )
}
