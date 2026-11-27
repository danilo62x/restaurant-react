import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useRestaurantStore } from '@/stores/restaurant'
import { filterMenu } from '@/data/query'
import type { CategoryId, MenuItem } from '@/data/types'
import CategoryTabs from '@/components/restaurant/CategoryTabs'
import MenuItemCard from '@/components/restaurant/MenuItemCard'
import ItemModal from '@/components/restaurant/ItemModal'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'

export default function MenuPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('nav.menu'))
  const [params, setParams] = useSearchParams()
  const items = useRestaurantStore((s) => s.items)

  const initialCat = (params.get('cat') as CategoryId) || 'all'
  const [category, setCategory] = useState<CategoryId | 'all'>(initialCat)
  const [query, setQuery] = useState('')
  const [vegOnly, setVegOnly] = useState(false)
  const [maxPrice, setMaxPrice] = useState(120)

  const [configItem, setConfigItem] = useState<MenuItem | null>(null)
  const [modalOpen, setModalOpen] = useState(false)

  // Localized name map for search
  const names = useMemo(() => {
    const m: Record<string, string> = {}
    for (const it of items) m[it.slug] = t(`menu.items.${it.slug}.name`)
    return m
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, i18n.language])

  const filtered = useMemo(
    () => filterMenu(items, { category, query, veg: vegOnly, maxPrice }, names),
    [items, category, query, vegOnly, maxPrice, names]
  )

  function configure(item: MenuItem) {
    setConfigItem(item)
    setModalOpen(true)
  }

  function changeCategory(c: CategoryId | 'all') {
    setCategory(c)
    if (c === 'all') params.delete('cat')
    else params.set('cat', c)
    setParams(params, { replace: true })
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-title-sm font-bold text-heading">{t('menu.title')}</h1>
        <p className="mt-1 text-sm text-muted">{t('menu.subtitle')}</p>
      </div>

      {/* Search + filters */}
      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400">
            <IconBase name="search" size={18} />
          </span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('menu.searchPlaceholder')}
            className="h-11 w-full rounded-full border border-themed bg-gray-50 pl-11 pr-4 text-sm text-body placeholder:text-muted outline-none focus:border-brand-300 focus-ring dark:bg-gray-900"
          />
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setVegOnly((v) => !v)}
            className={`flex h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium transition ${
              vegOnly ? 'border-success-500 bg-success-50 text-success-700 dark:bg-success-500/15' : 'border-themed text-body'
            }`}
          >
            <IconBase name="leaf" size={16} /> {t('tags.veg')}
          </button>
          <label className="flex items-center gap-2 text-sm text-muted">
            <span className="hidden sm:block">{t('menu.maxPrice')}</span>
            <input
              type="range"
              min={20}
              max={120}
              step={10}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-28"
            />
            <span className="w-16 text-right font-medium text-heading">
              {new Intl.NumberFormat(i18n.language, { style: 'currency', currency: i18n.language === 'pt-BR' ? 'BRL' : i18n.language === 'en' ? 'USD' : 'EUR', maximumFractionDigits: 0 }).format(maxPrice)}
            </span>
          </label>
        </div>
      </div>

      <CategoryTabs value={category} onChange={changeCategory} />

      <div className="mt-6">
        {filtered.length === 0 ? (
          <EmptyState icon="search" title={t('menu.noResults')} description={t('menu.noResultsDesc')} />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((item) => (
              <MenuItemCard key={item.id} item={item} onConfigure={configure} />
            ))}
          </div>
        )}
      </div>

      <ItemModal item={configItem} open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  )
}
