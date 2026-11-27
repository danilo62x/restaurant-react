import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useRestaurantStore } from '@/stores/restaurant'
import { CATEGORIES } from '@/data/categories'
import { popularItems } from '@/data/query'
import type { MenuItem } from '@/data/types'
import MenuItemCard from '@/components/restaurant/MenuItemCard'
import ItemModal from '@/components/restaurant/ItemModal'
import IconBase from '@/components/ui/IconBase'

const TESTIMONIALS = ['t1', 't2', 't3']

export default function HomePage() {
  const { t } = useTranslation()
  usePageTitle()
  const items = useRestaurantStore((s) => s.items)
  const popular = popularItems(items, 6)
  const [configItem, setConfigItem] = useState<MenuItem | null>(null)
  const [modalOpen, setModalOpen] = useState(false)

  function configure(item: MenuItem) {
    setConfigItem(item)
    setModalOpen(true)
  }

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-brand-50 via-white to-brand-100 dark:from-gray-900 dark:via-gray-dark dark:to-gray-900" />
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-brand-500/10 px-3 py-1 text-xs font-medium text-brand-600 dark:text-brand-400">
              <IconBase name="bike" size={14} /> {t('home.hero.badge')}
            </span>
            <h1 className="mt-5 text-title-md font-bold leading-tight text-heading sm:text-title-lg">
              {t('home.hero.title')}
            </h1>
            <p className="mt-4 max-w-lg text-base text-muted">{t('home.hero.subtitle')}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/cardapio"
                className="flex h-12 items-center gap-2 rounded-xl bg-brand-500 px-6 text-sm font-semibold text-white shadow-theme-md transition hover:bg-brand-600"
              >
                <IconBase name="utensils" size={18} /> {t('home.hero.ctaPrimary')}
              </Link>
              <Link
                to="/cardapio"
                className="flex h-12 items-center gap-2 rounded-xl border border-themed px-6 text-sm font-semibold text-body transition hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                <IconBase name="cart" size={18} /> {t('home.hero.ctaSecondary')}
              </Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-6 text-sm text-muted">
              <span className="flex items-center gap-2"><IconBase name="clock" size={16} className="text-brand-500" /> {t('home.hero.fastDelivery')}</span>
              <span className="flex items-center gap-2"><IconBase name="star" size={16} className="text-warning-500" /> {t('home.hero.rated')}</span>
            </div>
          </div>
          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=720&h=560&fit=crop&q=70&auto=format"
              alt={t('brand')}
              className="aspect-[5/4] w-full rounded-3xl object-cover shadow-theme-xl"
            />
            <div className="surface-card absolute -bottom-5 -left-5 hidden items-center gap-3 rounded-2xl border p-4 shadow-theme-lg sm:flex">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-success-50 text-success-600 dark:bg-success-500/15">
                <IconBase name="check-circle" size={22} />
              </span>
              <div>
                <p className="text-sm font-bold text-heading">+12k</p>
                <p className="text-xs text-muted">{t('home.hero.ordersDelivered')}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <h2 className="text-title-sm font-bold text-heading">{t('home.categories.title')}</h2>
          <p className="mt-2 text-sm text-muted">{t('home.categories.subtitle')}</p>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {CATEGORIES.map((c) => (
            <Link
              key={c.id}
              to={`/cardapio?cat=${c.id}`}
              className="surface-card group flex flex-col items-center gap-3 rounded-2xl border p-5 text-center transition hover:shadow-theme-md"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 transition group-hover:bg-brand-500 group-hover:text-white dark:bg-brand-500/15">
                <IconBase name={c.icon} size={26} />
              </span>
              <span className="text-sm font-medium text-heading">{t(`categories.${c.id}`)}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Popular items */}
      <section className="border-y border-themed surface-card">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <h2 className="text-title-sm font-bold text-heading">{t('home.popular.title')}</h2>
              <p className="mt-2 text-sm text-muted">{t('home.popular.subtitle')}</p>
            </div>
            <Link to="/cardapio" className="hidden text-sm font-medium text-brand-600 hover:text-brand-700 sm:block">
              {t('common.viewAll')}
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {popular.map((item) => (
              <MenuItemCard key={item.id} item={item} onConfigure={configure} />
            ))}
          </div>
        </div>
      </section>

      {/* Hours & address */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-3">
          {[
            { icon: 'clock', title: 'home.info.hoursTitle', lines: ['home.info.hoursWeek', 'home.info.hoursWeekend'] },
            { icon: 'map-pin', title: 'home.info.addressTitle', lines: ['home.info.address', 'home.info.addressCity'] },
            { icon: 'phone', title: 'home.info.contactTitle', lines: ['home.info.phone', 'home.info.email'] },
          ].map((block) => (
            <div key={block.title} className="surface-card flex gap-4 rounded-2xl border p-6">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <IconBase name={block.icon} size={24} />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-heading">{t(block.title)}</h3>
                {block.lines.map((l) => (
                  <p key={l} className="mt-1 text-sm text-muted">{t(l)}</p>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section className="border-t border-themed surface-card">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <h2 className="text-title-sm font-bold text-heading">{t('home.testimonials.title')}</h2>
          </div>
          <div className="grid gap-5 lg:grid-cols-3">
            {TESTIMONIALS.map((id) => (
              <figure key={id} className="rounded-2xl border border-themed p-6">
                <div className="flex gap-0.5 text-warning-500">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <IconBase key={i} name="star" size={16} className="fill-current" />
                  ))}
                </div>
                <blockquote className="mt-3 text-sm text-body">“{t(`home.testimonials.${id}.text`)}”</blockquote>
                <figcaption className="mt-4 text-sm font-semibold text-heading">{t(`home.testimonials.${id}.name`)}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-brand-500 px-8 py-14 text-center text-white">
          <h2 className="text-title-sm font-bold">{t('home.cta.title')}</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-white/80">{t('home.cta.subtitle')}</p>
          <Link
            to="/cardapio"
            className="mt-7 inline-flex h-12 items-center gap-2 rounded-xl bg-white px-7 text-sm font-semibold text-brand-600 transition hover:bg-brand-50"
          >
            <IconBase name="utensils" size={18} /> {t('home.cta.button')}
          </Link>
        </div>
      </section>

      <ItemModal item={configItem} open={modalOpen} onClose={() => setModalOpen(false)} />
    </>
  )
}
