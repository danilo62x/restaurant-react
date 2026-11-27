import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useRestaurantStore } from '@/stores/restaurant'
import { useCartStore, computeUnitPrice } from '@/stores/cart'
import { useUiStore } from '@/stores/ui'
import { relatedItems } from '@/data/query'
import { getItem } from '@/data/menu'
import { formatPrice } from '@/lib/format'
import type { MenuItem } from '@/data/types'
import Breadcrumb from '@/components/ui/Breadcrumb'
import QuantityStepper from '@/components/ui/QuantityStepper'
import MenuItemCard from '@/components/restaurant/MenuItemCard'
import ItemModal from '@/components/restaurant/ItemModal'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'

export default function ItemPage() {
  const { t, i18n } = useTranslation()
  const { slug } = useParams<{ slug: string }>()
  const items = useRestaurantStore((s) => s.items)
  const item = items.find((i) => i.slug === slug) ?? (slug ? getItem(slug) : undefined)

  usePageTitle(item ? t(`menu.items.${item.slug}.name`) : t('menu.title'))

  const addConfigured = useCartStore((s) => s.addConfigured)
  const openCart = useUiStore((s) => s.openCartDrawer)
  const notify = useUiStore((s) => s.notifySuccess)

  const [options, setOptions] = useState<Record<string, string>>({})
  const [addOns, setAddOns] = useState<string[]>([])
  const [note, setNote] = useState('')
  const [qty, setQty] = useState(1)
  const [configItem, setConfigItem] = useState<MenuItem | null>(null)
  const [modalOpen, setModalOpen] = useState(false)

  useEffect(() => {
    if (!item) return
    const init: Record<string, string> = {}
    for (const g of item.options) if (g.required && g.choices[0]) init[g.id] = g.choices[0].id
    setOptions(init)
    setAddOns([])
    setNote('')
    setQty(1)
  }, [item])

  const related = useMemo(() => (item ? relatedItems(item, items, 3) : []), [item, items])
  const unitPrice = useMemo(() => (item ? computeUnitPrice(item, options, addOns) : 0), [item, options, addOns])

  if (!item) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20">
        <EmptyState
          icon="search"
          title={t('menu.notFound')}
          action={
            <Link to="/cardapio" className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
              {t('nav.menu')}
            </Link>
          }
        />
      </div>
    )
  }

  function toggleAddOn(id: string) {
    setAddOns((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  function handleAdd() {
    if (!item) return
    addConfigured({ item, options, addOns, note: note.trim(), qty })
    notify(t('menu.added', { name: t(`menu.items.${item.slug}.name`) }))
    openCart()
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumb
        items={[
          { label: t('nav.home'), href: '/' },
          { label: t('nav.menu'), href: '/cardapio' },
          { label: t(`menu.items.${item.slug}.name`) },
        ]}
      />

      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <div className="relative overflow-hidden rounded-3xl bg-gray-100 dark:bg-gray-800">
          <img src={item.image} alt={t(`menu.items.${item.slug}.name`)} className="aspect-[4/3] w-full object-cover" />
          <div className="absolute left-4 top-4 flex gap-1.5">
            {item.tags.map((tag) => (
              <span key={tag} className="rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-gray-700 dark:bg-gray-dark/90 dark:text-gray-200">
                {t(`tags.${tag}`)}
              </span>
            ))}
          </div>
        </div>

        <div>
          <h1 className="text-title-sm font-bold text-heading">{t(`menu.items.${item.slug}.name`)}</h1>
          <div className="mt-2 flex items-center gap-4 text-sm text-muted">
            <span className="flex items-center gap-1 text-warning-500">
              <IconBase name="star" size={15} className="fill-current" /> {item.rating.toFixed(1)}
            </span>
            <span className="flex items-center gap-1"><IconBase name="clock" size={15} /> {item.prepMinutes} min</span>
          </div>
          <p className="mt-4 text-sm text-body">{t(`menu.items.${item.slug}.desc`)}</p>
          <p className="mt-4 text-2xl font-bold text-heading">{formatPrice(item.price, i18n.language)}</p>

          {/* Options */}
          {item.options.map((group) => (
            <div key={group.id} className="mt-6">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-sm font-semibold text-heading">{t(`menu.options.${group.id}`)}</p>
                {group.required && (
                  <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-medium text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                    {t('menu.required')}
                  </span>
                )}
              </div>
              <div className="grid gap-2 sm:grid-cols-3">
                {group.choices.map((c) => {
                  const checked = options[group.id] === c.id
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setOptions((o) => ({ ...o, [group.id]: c.id }))}
                      className={`rounded-lg border px-3 py-2 text-sm transition ${
                        checked ? 'border-brand-500 bg-brand-50/50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300' : 'border-themed text-body'
                      }`}
                    >
                      {t(`menu.choices.${c.id}`)}
                      {c.priceDelta > 0 && <span className="block text-xs text-muted">+ {formatPrice(c.priceDelta, i18n.language)}</span>}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}

          {/* Add-ons */}
          {item.addOns.length > 0 && (
            <div className="mt-6">
              <p className="mb-2 text-sm font-semibold text-heading">{t('menu.addOnsTitle')}</p>
              <div className="space-y-2">
                {item.addOns.map((a) => {
                  const checked = addOns.includes(a.id)
                  return (
                    <label
                      key={a.id}
                      className={`flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 text-sm transition ${
                        checked ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-500/10' : 'border-themed'
                      }`}
                    >
                      <span className="flex items-center gap-2 text-body">
                        <input type="checkbox" checked={checked} onChange={() => toggleAddOn(a.id)} className="h-4 w-4 rounded accent-brand-500" />
                        {t(`menu.addons.${a.id}`)}
                      </span>
                      <span className="text-xs font-medium text-muted">+ {formatPrice(a.price, i18n.language)}</span>
                    </label>
                  )
                })}
              </div>
            </div>
          )}

          {/* Note */}
          <div className="mt-6">
            <label htmlFor="note" className="mb-1.5 block text-sm font-semibold text-heading">{t('menu.note')}</label>
            <textarea
              id="note"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t('menu.notePlaceholder')}
              className="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body placeholder:text-muted"
            />
          </div>

          {/* Add to cart */}
          <div className="mt-6 flex items-center gap-3">
            <QuantityStepper value={qty} onChange={setQty} min={1} max={20} />
            <button
              type="button"
              onClick={handleAdd}
              disabled={!item.available}
              className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-brand-500 px-6 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:opacity-50"
            >
              <IconBase name="cart" size={18} />
              {item.available ? t('menu.addForPrice', { price: formatPrice(unitPrice * qty, i18n.language) }) : t('menu.unavailable')}
            </button>
          </div>
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-5 text-lg font-bold text-heading">{t('menu.related')}</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => (
              <MenuItemCard
                key={r.id}
                item={r}
                onConfigure={(it) => {
                  setConfigItem(it)
                  setModalOpen(true)
                }}
              />
            ))}
          </div>
        </section>
      )}

      <ItemModal item={configItem} open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  )
}
