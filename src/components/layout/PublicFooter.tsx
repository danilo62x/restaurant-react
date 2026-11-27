import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'

export default function PublicFooter() {
  const { t } = useTranslation()
  const year = new Date().getFullYear()
  return (
    <footer className="border-t border-themed surface-card">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-4">
          <div className="max-w-sm">
            <Link to="/" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white">
                <IconBase name="utensils" size={18} />
              </span>
              <span className="text-lg font-bold text-heading">{t('brand')}</span>
            </Link>
            <p className="mt-4 text-sm text-muted">{t('footer.tagline')}</p>
            <div className="mt-4 flex items-center gap-3">
              {['instagram', 'facebook', 'globe'].map((icon) => (
                <a
                  key={icon}
                  href="#"
                  aria-label={icon}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-themed text-muted transition hover:text-brand-500"
                >
                  <IconBase name={icon} size={16} />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-heading">{t('footer.menu')}</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link to="/cardapio" className="text-muted transition hover:text-brand-600">{t('nav.menu')}</Link></li>
              <li><Link to="/carrinho" className="text-muted transition hover:text-brand-600">{t('nav.cart')}</Link></li>
              <li><Link to="/sobre" className="text-muted transition hover:text-brand-600">{t('nav.about')}</Link></li>
              <li><Link to="/contato" className="text-muted transition hover:text-brand-600">{t('nav.contact')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-heading">{t('footer.hours')}</h4>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              <li>{t('footer.weekdays')}: 11h – 23h</li>
              <li>{t('footer.weekend')}: 11h – 00h</li>
              <li className="flex items-center gap-1.5 text-success-600">
                <span className="h-2 w-2 rounded-full bg-success-500" /> {t('footer.openNow')}
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-heading">{t('footer.contact')}</h4>
            <ul className="mt-3 space-y-2 text-sm text-muted">
              <li className="flex items-center gap-2"><IconBase name="map-pin" size={15} /> {t('footer.address')}</li>
              <li className="flex items-center gap-2"><IconBase name="phone" size={15} /> (11) 4002-8922</li>
              <li className="flex items-center gap-2"><IconBase name="mail" size={15} /> contato@cantinabella.com</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-themed pt-6 sm:flex-row">
          <p className="text-xs text-muted">© {year} {t('brand')}. {t('footer.rights')}</p>
          <p className="text-xs text-muted">{t('footer.madeWith')}</p>
        </div>
      </div>
    </footer>
  )
}
