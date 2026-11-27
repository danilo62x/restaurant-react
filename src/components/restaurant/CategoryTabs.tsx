import { useTranslation } from 'react-i18next'
import { CATEGORIES } from '@/data/categories'
import type { CategoryId } from '@/data/types'
import IconBase from '@/components/ui/IconBase'

interface Props {
  value: CategoryId | 'all'
  onChange: (value: CategoryId | 'all') => void
  showAll?: boolean
}

export default function CategoryTabs({ value, onChange, showAll = true }: Props) {
  const { t } = useTranslation()
  const tabs: { id: CategoryId | 'all'; icon: string; label: string }[] = [
    ...(showAll ? [{ id: 'all' as const, icon: 'list', label: t('menu.allCategories') }] : []),
    ...CATEGORIES.map((c) => ({ id: c.id, icon: c.icon, label: t(`categories.${c.id}`) })),
  ]

  return (
    <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar" role="tablist">
      {tabs.map((tab) => {
        const active = value === tab.id
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition ${
              active
                ? 'border-brand-500 bg-brand-500 text-white'
                : 'border-themed text-body hover:border-brand-300 hover:text-brand-600'
            }`}
          >
            <IconBase name={tab.icon} size={16} />
            {tab.label}
          </button>
        )
      })}
    </div>
  )
}
