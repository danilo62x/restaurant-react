import { useState } from 'react'
import { Formik, Form } from 'formik'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import PageHeader from '@/components/app/PageHeader'
import Tabs from '@/components/ui/Tabs'
import Avatar from '@/components/ui/Avatar'
import SwitchToggle from '@/components/ui/SwitchToggle'
import { TextField } from '@/components/ui/FormikField'

export default function SettingsPage() {
  const { t } = useTranslation()
  usePageTitle(t('settings.title'))
  const user = useAuthStore((s) => s.user)
  const updateProfile = useAuthStore((s) => s.updateProfile)
  const notify = useUiStore((s) => s.notifySuccess)
  const [tab, setTab] = useState(0)

  const [notif, setNotif] = useState({ newOrders: true, ready: true, daily: false, marketing: false })

  const profile = (
    <Formik
      initialValues={{ name: user?.name ?? '', email: user?.email ?? '', role: user?.role ?? '' }}
      enableReinitialize
      onSubmit={(values, { setSubmitting }) => {
        updateProfile(values)
        notify(t('settings.profile.saved'))
        setSubmitting(false)
      }}
    >
      <Form className="max-w-xl space-y-4">
        <div className="flex items-center gap-4">
          <Avatar name={user?.name} size="lg" />
          <button type="button" className="rounded-lg border border-themed px-4 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800">
            {t('settings.profile.changePhoto')}
          </button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField name="name" label={t('settings.profile.name')} />
          <TextField name="email" label={t('settings.profile.email')} type="email" />
        </div>
        <TextField name="role" label={t('settings.profile.role')} />
        <button type="submit" className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
          {t('settings.profile.save')}
        </button>
      </Form>
    </Formik>
  )

  const restaurant = (
    <Formik
      initialValues={{ name: user?.restaurant ?? 'Cantina Bella', phone: '(11) 4002-8922', address: 'Av. Paulista, 1000 — São Paulo, SP', fee: 9.9, minOrder: 30, radius: 8 }}
      onSubmit={(_v, { setSubmitting }) => {
        notify(t('settings.restaurant.saved'))
        setSubmitting(false)
      }}
    >
      <Form className="max-w-xl space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField name="name" label={t('settings.restaurant.name')} />
          <TextField name="phone" label={t('settings.restaurant.phone')} />
        </div>
        <TextField name="address" label={t('settings.restaurant.address')} />
        <div className="grid gap-4 sm:grid-cols-3">
          <TextField name="fee" label={t('settings.restaurant.fee')} type="number" step="0.5" />
          <TextField name="minOrder" label={t('settings.restaurant.minOrder')} type="number" />
          <TextField name="radius" label={t('settings.restaurant.radius')} type="number" />
        </div>
        <button type="submit" className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
          {t('common.save')}
        </button>
      </Form>
    </Formik>
  )

  const Row = ({ k, val, onChange }: { k: string; val: boolean; onChange: (v: boolean) => void }) => (
    <div className="flex items-center justify-between border-b border-themed py-4 last:border-0">
      <div>
        <p className="text-sm font-medium text-heading">{t(`settings.notifications.${k}`)}</p>
        <p className="text-xs text-muted">{t(`settings.notifications.${k}Desc`)}</p>
      </div>
      <SwitchToggle checked={val} onChange={onChange} />
    </div>
  )

  const notifications = (
    <div className="max-w-xl">
      <Row k="newOrders" val={notif.newOrders} onChange={(v) => setNotif({ ...notif, newOrders: v })} />
      <Row k="ready" val={notif.ready} onChange={(v) => setNotif({ ...notif, ready: v })} />
      <Row k="daily" val={notif.daily} onChange={(v) => setNotif({ ...notif, daily: v })} />
      <Row k="marketing" val={notif.marketing} onChange={(v) => setNotif({ ...notif, marketing: v })} />
      <button type="button" onClick={() => notify(t('settings.notifications.saved'))} className="mt-5 rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-600">
        {t('common.save')}
      </button>
    </div>
  )

  return (
    <>
      <PageHeader title={t('settings.title')} subtitle={t('settings.subtitle')} />
      <div className="surface-card rounded-2xl border p-6">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { label: t('settings.tabs.profile'), icon: 'user', content: profile },
            { label: t('settings.tabs.restaurant'), icon: 'utensils', content: restaurant },
            { label: t('settings.tabs.notifications'), icon: 'bell', content: notifications },
          ]}
        />
      </div>
    </>
  )
}
