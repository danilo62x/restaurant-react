import { useNavigate } from 'react-router-dom'
import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useCartStore } from '@/stores/cart'
import { useRestaurantStore } from '@/stores/restaurant'
import { useUiStore } from '@/stores/ui'
import { formatPrice } from '@/lib/format'
import type { PaymentMethod } from '@/data/types'
import { TextField } from '@/components/ui/FormikField'
import EmptyState from '@/components/ui/EmptyState'
import IconBase from '@/components/ui/IconBase'
import { Link } from 'react-router-dom'

const PAYMENTS: { id: PaymentMethod; icon: string }[] = [
  { id: 'pix', icon: 'zap' },
  { id: 'card', icon: 'credit-card' },
  { id: 'cash', icon: 'dollar' },
]

export default function CheckoutPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('checkout.title'))
  const navigate = useNavigate()
  const lang = i18n.language

  const items = useCartStore((s) => s.items)
  const orderType = useCartStore((s) => s.orderType)
  const subtotal = useCartStore((s) => s.subtotal())
  const discount = useCartStore((s) => s.discount())
  const deliveryFee = useCartStore((s) => s.deliveryFee())
  const total = useCartStore((s) => s.total())
  const clear = useCartStore((s) => s.clear)
  const placeOrder = useRestaurantStore((s) => s.placeOrder)
  const notify = useUiStore((s) => s.notifySuccess)

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20">
        <EmptyState
          icon="cart"
          title={t('cart.empty')}
          description={t('cart.emptyDesc')}
          action={
            <Link to="/cardapio" className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
              {t('cart.browseMenu')}
            </Link>
          }
        />
      </div>
    )
  }

  const schema = Yup.object({
    name: Yup.string().required(t('checkout.errors.name')),
    phone: Yup.string().required(t('checkout.errors.phone')),
    address: orderType === 'delivery' ? Yup.string().required(t('checkout.errors.address')) : Yup.string(),
  })

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-6 text-title-sm font-bold text-heading">{t('checkout.title')}</h1>

      <Formik
        initialValues={{ name: '', phone: '', address: '', payment: 'pix' as PaymentMethod }}
        validationSchema={schema}
        onSubmit={(values) => {
          const order = placeOrder({
            customer: values.name,
            phone: values.phone,
            address: orderType === 'delivery' ? values.address : undefined,
            type: orderType,
            lines: items,
            subtotal,
            deliveryFee,
            discount,
            total,
            paymentMethod: values.payment,
          })
          clear()
          notify(t('checkout.placed'))
          navigate(`/pedido/${order.code}`)
        }}
      >
        {({ values, setFieldValue }) => (
          <Form className="grid gap-6 lg:grid-cols-[1fr_360px]">
            <div className="space-y-6">
              {/* Customer */}
              <section className="surface-card rounded-2xl border p-6">
                <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-heading">
                  <IconBase name="user" size={20} /> {t('checkout.contactInfo')}
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField name="name" label={t('checkout.name')} placeholder={t('checkout.namePlaceholder')} />
                  <TextField name="phone" label={t('checkout.phone')} placeholder="(11) 90000-0000" />
                </div>
                {orderType === 'delivery' && (
                  <div className="mt-4">
                    <TextField name="address" label={t('checkout.address')} placeholder={t('checkout.addressPlaceholder')} />
                  </div>
                )}
                <p className="mt-3 flex items-center gap-2 text-xs text-muted">
                  <IconBase name={orderType === 'delivery' ? 'bike' : 'shopping-bag'} size={14} />
                  {orderType === 'delivery' ? t('checkout.deliveryNote') : t('checkout.pickupNote')}
                </p>
              </section>

              {/* Payment */}
              <section className="surface-card rounded-2xl border p-6">
                <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-heading">
                  <IconBase name="credit-card" size={20} /> {t('checkout.payment')}
                </h2>
                <div className="grid gap-3 sm:grid-cols-3">
                  {PAYMENTS.map((p) => {
                    const active = values.payment === p.id
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setFieldValue('payment', p.id)}
                        className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium transition ${
                          active ? 'border-brand-500 bg-brand-50/50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-300' : 'border-themed text-body'
                        }`}
                      >
                        <IconBase name={p.icon} size={18} /> {t(`payment.${p.id}`)}
                      </button>
                    )
                  })}
                </div>
                <p className="mt-3 text-xs text-muted">{t('checkout.paymentMock')}</p>
              </section>
            </div>

            {/* Review */}
            <aside className="surface-card h-fit rounded-2xl border p-6">
              <h2 className="text-lg font-semibold text-heading">{t('checkout.review')}</h2>
              <ul className="mt-4 space-y-2 text-sm">
                {items.map((it) => (
                  <li key={it.id} className="flex justify-between gap-2">
                    <span className="text-body">{it.qty}× {t(`menu.items.${it.nameKey}.name`)}</span>
                    <span className="font-medium text-heading">{formatPrice(it.unitPrice * it.qty, lang)}</span>
                  </li>
                ))}
              </ul>
              <dl className="mt-4 space-y-2 border-t border-themed pt-4 text-sm">
                <div className="flex justify-between"><dt className="text-muted">{t('cart.subtotal')}</dt><dd className="text-heading">{formatPrice(subtotal, lang)}</dd></div>
                {discount > 0 && <div className="flex justify-between text-success-600"><dt>{t('cart.discount')}</dt><dd>- {formatPrice(discount, lang)}</dd></div>}
                <div className="flex justify-between"><dt className="text-muted">{t('cart.deliveryFee')}</dt><dd className="text-heading">{deliveryFee === 0 ? t('cart.free') : formatPrice(deliveryFee, lang)}</dd></div>
              </dl>
              <div className="mt-4 flex items-center justify-between border-t border-themed pt-4">
                <span className="font-semibold text-heading">{t('cart.total')}</span>
                <span className="text-xl font-bold text-heading">{formatPrice(total, lang)}</span>
              </div>
              <button
                type="submit"
                className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-500 text-sm font-semibold text-white transition hover:bg-brand-600"
              >
                <IconBase name="check-circle" size={18} /> {t('checkout.confirm')}
              </button>
            </aside>
          </Form>
        )}
      </Formik>
    </div>
  )
}
