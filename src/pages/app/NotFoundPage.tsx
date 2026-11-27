import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import IconBase from '@/components/ui/IconBase'

export default function NotFoundPage() {
  const { t } = useTranslation()
  usePageTitle('404')
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center" style={{ backgroundColor: 'var(--tx-body-bg)' }}>
      <span className="flex h-20 w-20 items-center justify-center rounded-3xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
        <IconBase name="utensils" size={40} />
      </span>
      <h1 className="mt-8 text-title-xl font-bold text-heading">404</h1>
      <p className="mt-2 text-lg font-semibold text-heading">{t('notFound.title')}</p>
      <p className="mt-2 max-w-sm text-sm text-muted">{t('notFound.desc')}</p>
      <div className="mt-7 flex gap-3">
        <Link to="/" className="flex h-11 items-center gap-2 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600">
          <IconBase name="home" size={16} /> {t('notFound.home')}
        </Link>
        <Link to="/app" className="flex h-11 items-center gap-2 rounded-lg border border-themed px-5 text-sm font-medium text-body transition hover:bg-gray-50 dark:hover:bg-gray-800">
          {t('notFound.dashboard')}
        </Link>
      </div>
    </div>
  )
}
