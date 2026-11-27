import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { ApexOptions } from 'apexcharts'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useRestaurantStore } from '@/stores/restaurant'
import { SALES_SERIES, TOP_ITEMS } from '@/data/orders'
import { computeMetrics } from '@/data/query'
import { formatPrice, formatCompact, formatTime } from '@/lib/format'
import PageHeader from '@/components/app/PageHeader'
import StatsCard from '@/components/ui/StatsCard'
import ApexChart from '@/components/ui/ApexChart'
import StatusPill from '@/components/restaurant/StatusPill'
import IconBase from '@/components/ui/IconBase'

export default function DashboardPage() {
  const { t, i18n } = useTranslation()
  usePageTitle(t('dashboard.title'))
  const lang = i18n.language
  const user = useAuthStore((s) => s.user)
  const orders = useRestaurantStore((s) => s.orders)

  const m = computeMetrics(orders)
  const recent = [...orders].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 6)

  const salesOptions: ApexOptions = {
    chart: { type: 'area' },
    xaxis: { categories: SALES_SERIES.categories },
    yaxis: { labels: { formatter: (v) => formatCompact(v, lang) } },
    fill: { type: 'gradient', gradient: { opacityFrom: 0.4, opacityTo: 0.05 } },
    legend: { show: true, position: 'top' },
    colors: ['#465fff', '#12b76a'],
  }

  const topOptions: ApexOptions = {
    chart: { type: 'bar' },
    plotOptions: { bar: { horizontal: true, borderRadius: 4, distributed: true, barHeight: '62%' } },
    xaxis: { categories: TOP_ITEMS.map((i) => t(`menu.items.${i.nameKey}.name`)) },
    colors: ['#465fff', '#12b76a', '#f79009', '#0ba5ec', '#f04438'],
    legend: { show: false },
    dataLabels: { enabled: true },
  }

  return (
    <>
      <PageHeader title={t('dashboard.title')} subtitle={t('dashboard.welcome', { name: user?.name ?? '' })} />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard title={t('dashboard.kpis.revenue')} value={formatPrice(m.revenueToday, lang)} icon="dollar" accent="brand" trend="up" trendValue="14%" />
        <StatsCard title={t('dashboard.kpis.orders')} value={m.ordersToday} icon="inbox" accent="info" trend="up" trendValue="8%" />
        <StatsCard title={t('dashboard.kpis.avgTicket')} value={formatPrice(m.avgTicket, lang)} icon="ticket" accent="success" trend="up" trendValue="3%" />
        <StatsCard title={t('dashboard.kpis.items')} value={m.itemsSold} icon="utensils" accent="warning" />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="surface-card rounded-2xl border p-5 xl:col-span-2">
          <h3 className="text-base font-semibold text-heading">{t('dashboard.salesTitle')}</h3>
          <div className="mt-4">
            <ApexChart
              type="area"
              height={300}
              series={[
                { name: t('dashboard.revenueLegend'), data: SALES_SERIES.revenue },
                { name: t('dashboard.ordersLegend'), data: SALES_SERIES.orders },
              ]}
              options={salesOptions}
            />
          </div>
        </div>

        <div className="surface-card rounded-2xl border p-5">
          <h3 className="text-base font-semibold text-heading">{t('dashboard.topTitle')}</h3>
          <div className="mt-4">
            <ApexChart type="bar" height={300} series={[{ name: t('dashboard.soldLegend'), data: TOP_ITEMS.map((i) => i.sold) }]} options={topOptions} />
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="surface-card rounded-2xl border p-5 xl:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-heading">{t('dashboard.recentOrders')}</h3>
            <Link to="/app/pedidos" className="text-sm font-medium text-brand-600 hover:text-brand-700">{t('common.viewAll')}</Link>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-themed text-muted">
                  <th className="pb-2 pr-4 font-medium">{t('kds.columns.code')}</th>
                  <th className="pb-2 pr-4 font-medium">{t('kds.columns.customer')}</th>
                  <th className="pb-2 pr-4 font-medium">{t('kds.columns.status')}</th>
                  <th className="pb-2 pr-4 font-medium">{t('kds.columns.time')}</th>
                  <th className="pb-2 text-right font-medium">{t('kds.columns.total')}</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((o) => (
                  <tr key={o.code} className="border-b border-themed last:border-0">
                    <td className="py-3 pr-4 font-medium text-heading">{o.code}</td>
                    <td className="py-3 pr-4 text-muted">{o.customer}</td>
                    <td className="py-3 pr-4"><StatusPill status={o.status} size="sm" /></td>
                    <td className="py-3 pr-4 text-muted">{formatTime(o.createdAt, lang)}</td>
                    <td className="py-3 text-right font-semibold text-heading">{formatPrice(o.total, lang)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="surface-card rounded-2xl border p-5">
          <h3 className="text-base font-semibold text-heading">{t('dashboard.topRanking')}</h3>
          <ul className="mt-4 space-y-4">
            {TOP_ITEMS.map((item, i) => (
              <li key={item.itemId} className="flex items-center gap-3">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-xs font-bold text-brand-600 dark:bg-brand-500/15">{i + 1}</span>
                <div className="flex-1">
                  <p className="text-sm font-medium text-heading">{t(`menu.items.${item.nameKey}.name`)}</p>
                  <p className="text-xs text-muted">{t('dashboard.unitsSold', { count: item.sold })}</p>
                </div>
                <span className="text-sm font-semibold text-brand-600 dark:text-brand-400">{formatCompact(item.revenue, lang)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex items-center gap-2 rounded-xl bg-success-50 p-3 text-sm dark:bg-success-500/10">
            <IconBase name="check-circle" size={18} className="text-success-600" />
            <span className="text-success-700 dark:text-success-500">{t('dashboard.kitchenOk', { count: m.activeOrders })}</span>
          </div>
        </div>
      </div>
    </>
  )
}
