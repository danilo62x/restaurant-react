import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { MenuItem } from '@/data/types'
import { useCartStore, computeUnitPrice } from '@/stores/cart'
import { useUiStore } from '@/stores/ui'
import { formatPrice } from '@/lib/format'
import ModalBase from '@/components/ui/ModalBase'
import QuantityStepper from '@/components/ui/QuantityStepper'
import IconBase from '@/components/ui/IconBase'

interface Props {
  item: MenuItem | null
  open: boolean
  onClose: () => void
}

function defaultOptions(item: MenuItem | null): Record<string, string> {
  if (!item) return {}
  const out: Record<string, string> = {}
  for (const g of item.options) {
    if (g.required && g.choices[0]) out[g.id] = g.choices[0].id
  }
  return out
}

export default function ItemModal({ item, open, onClose }: Props) {
  const { t, i18n } = useTranslation()
  const addConfigured = useCartStore((s) => s.addConfigured)
  const openCart = useUiStore((s) => s.openCartDrawer)
  const notify = useUiStore((s) => s.notifySuccess)

  const [options, setOptions] = useState<Record<string, string>>({})
  const [addOns, setAddOns] = useState<string[]>([])
  const [note, setNote] = useState('')
  const [qty, setQty] = useState(1)

  useEffect(() => {
    if (open && item) {
      setOptions(defaultOptions(item))
      setAddOns([])
      setNote('')
      setQty(1)
    }
  }, [open, item])

  const unitPrice = useMemo(() => (item ? computeUnitPrice(item, options, addOns) : 0), [item, options, addOns])

  if (!item) return null

  function toggleAddOn(id: string) {
    setAddOns((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  function handleAdd() {
    if (!item) return
    addConfigured({ item, options, addOns, note: note.trim(), qty })
    notify(t('menu.added', { name: t(`menu.items.${item.slug}.name`) }))
    onClose()
    openCart()
  }

  return (
    <ModalBase open={open} onClose={onClose} size="lg" title={t(`menu.items.${item.slug}.name`)}>
      <div className="grid gap-5 sm:grid-cols-[180px_1fr]">
        <img
          src={item.image}
          alt={t(`menu.items.${item.slug}.name`)}
          className="h-40 w-full rounded-xl border border-themed object-cover sm:h-44"
        />
        <div>
          <p className="text-sm text-muted">{t(`menu.items.${item.slug}.desc`)}</p>

          {item.options.map((group) => (
            <div key={group.id} className="mt-4">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-sm font-semibold text-heading">{t(`menu.options.${group.id}`)}</p>
                {group.required && (
                  <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-medium text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                    {t('menu.required')}
                  </span>
                )}
              </div>
              <div className="space-y-2">
                {group.choices.map((c) => {
                  const checked = options[group.id] === c.id
                  return (
                    <label
                      key={c.id}
                      className={`flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 text-sm transition ${
                        checked ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-500/10' : 'border-themed'
                      }`}
                    >
                      <span className="flex items-center gap-2 text-body">
                        <input
                          type="radio"
                          name={group.id}
                          checked={checked}
                          onChange={() => setOptions((o) => ({ ...o, [group.id]: c.id }))}
                          className="h-4 w-4 accent-brand-500"
                        />
                        {t(`menu.choices.${c.id}`)}
                      </span>
                      {c.priceDelta > 0 && (
                        <span className="text-xs font-medium text-muted">+ {formatPrice(c.priceDelta, i18n.language)}</span>
                      )}
                    </label>
                  )
                })}
              </div>
            </div>
          ))}

          {item.addOns.length > 0 && (
            <div className="mt-4">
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
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleAddOn(a.id)}
                          className="h-4 w-4 rounded accent-brand-500"
                        />
                        {t(`menu.addons.${a.id}`)}
                      </span>
                      <span className="text-xs font-medium text-muted">+ {formatPrice(a.price, i18n.language)}</span>
                    </label>
                  )
                })}
              </div>
            </div>
          )}

          <div className="mt-4">
            <label className="mb-1.5 block text-sm font-semibold text-heading" htmlFor="item-note">
              {t('menu.note')}
            </label>
            <textarea
              id="item-note"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t('menu.notePlaceholder')}
              className="focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body placeholder:text-muted"
            />
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-themed pt-4">
        <QuantityStepper value={qty} onChange={setQty} min={1} max={20} />
        <button
          type="button"
          onClick={handleAdd}
          className="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600 sm:flex-none"
        >
          <IconBase name="cart" size={16} />
          {t('menu.addForPrice', { price: formatPrice(unitPrice * qty, i18n.language) })}
        </button>
      </div>
    </ModalBase>
  )
}
