import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { usePageTitle } from '@/hooks/usePageTitle'
import IconBase from '@/components/ui/IconBase'

const VALUES = [
  { icon: 'leaf', key: 'fresh' },
  { icon: 'flame', key: 'craft' },
  { icon: 'bike', key: 'fast' },
  { icon: 'heart', key: 'care' },
]

const STATS = [
  { value: '12k+', key: 'orders' },
  { value: '4.9', key: 'rating' },
  { value: '35min', key: 'avgTime' },
  { value: '24', key: 'dishes' },
]

export default function AboutPage() {
  const { t } = useTranslation()
  usePageTitle(t('nav.about'))

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-brand-500/10 px-3 py-1 text-xs font-medium text-brand-600 dark:text-brand-400">
            <IconBase name="utensils" size={14} /> {t('brand')}
          </span>
          <h1 className="mt-5 text-title-md font-bold text-heading">{t('about.title')}</h1>
          <p className="mt-4 text-base text-muted">{t('about.p1')}</p>
          <p className="mt-3 text-base text-muted">{t('about.p2')}</p>
          <Link to="/cardapio" className="mt-7 inline-flex h-12 items-center gap-2 rounded-xl bg-brand-500 px-6 text-sm font-semibold text-white transition hover:bg-brand-600">
            <IconBase name="utensils" size={18} /> {t('home.hero.ctaPrimary')}
          </Link>
        </div>
        <img src="https://images.unsplash.com/photo-1559339352-11d035aa65de?w=720&h=560&fit=crop&q=70&auto=format" alt={t('about.title')} className="aspect-[5/4] w-full rounded-3xl object-cover shadow-theme-lg" />
      </div>

      <div className="mt-14 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {STATS.map((s) => (
          <div key={s.key} className="surface-card rounded-2xl border p-6 text-center">
            <p className="text-title-sm font-bold text-brand-600">{s.value}</p>
            <p className="mt-1 text-sm text-muted">{t(`about.stats.${s.key}`)}</p>
          </div>
        ))}
      </div>

      <div className="mt-14">
        <h2 className="mb-8 text-center text-title-sm font-bold text-heading">{t('about.valuesTitle')}</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((v) => (
            <div key={v.key} className="surface-card rounded-2xl border p-6">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <IconBase name={v.icon} size={24} />
              </span>
              <h3 className="mt-4 text-sm font-semibold text-heading">{t(`about.values.${v.key}.title`)}</h3>
              <p className="mt-1 text-sm text-muted">{t(`about.values.${v.key}.desc`)}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
