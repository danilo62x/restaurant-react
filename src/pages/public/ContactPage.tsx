import { Formik, Form } from 'formik'
import * as Yup from 'yup'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useUiStore } from '@/stores/ui'
import { TextField, TextAreaField } from '@/components/ui/FormikField'
import IconBase from '@/components/ui/IconBase'

const INFO = [
  { icon: 'map-pin', key: 'address' },
  { icon: 'phone', key: 'phone' },
  { icon: 'mail', key: 'email' },
  { icon: 'clock', key: 'hours' },
]

export default function ContactPage() {
  const { t } = useTranslation()
  usePageTitle(t('nav.contact'))
  const notify = useUiStore((s) => s.notifySuccess)

  const schema = Yup.object({
    name: Yup.string().required(t('contact.errors.name')),
    email: Yup.string().email(t('contact.errors.email')).required(t('contact.errors.email')),
    message: Yup.string().min(10, t('contact.errors.message')).required(t('contact.errors.message')),
  })

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 text-center">
        <h1 className="text-title-sm font-bold text-heading">{t('contact.title')}</h1>
        <p className="mt-2 text-sm text-muted">{t('contact.subtitle')}</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="surface-card rounded-2xl border p-6 sm:p-8">
          <Formik
            initialValues={{ name: '', email: '', subject: '', message: '' }}
            validationSchema={schema}
            onSubmit={(_v, { resetForm, setSubmitting }) => {
              notify(t('contact.success'))
              resetForm()
              setSubmitting(false)
            }}
          >
            {({ isSubmitting }) => (
              <Form className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField name="name" label={t('contact.form.name')} />
                  <TextField name="email" label={t('contact.form.email')} type="email" />
                </div>
                <TextField name="subject" label={t('contact.form.subject')} />
                <TextAreaField name="message" label={t('contact.form.message')} rows={5} />
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex h-11 items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 text-sm font-medium text-white transition hover:bg-brand-600 disabled:opacity-60"
                >
                  <IconBase name="mail" size={16} /> {isSubmitting ? t('contact.form.sending') : t('contact.form.send')}
                </button>
              </Form>
            )}
          </Formik>
        </div>

        <aside className="space-y-4">
          {INFO.map((i) => (
            <div key={i.key} className="surface-card flex gap-4 rounded-2xl border p-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <IconBase name={i.icon} size={20} />
              </span>
              <div>
                <p className="text-sm font-semibold text-heading">{t(`contact.info.${i.key}`)}</p>
                <p className="mt-0.5 text-sm text-muted">{t(`contact.info.${i.key}Value`)}</p>
              </div>
            </div>
          ))}
        </aside>
      </div>
    </div>
  )
}
