import { useEffect, lazy, Suspense, type ReactNode } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import PublicLayout from '@/components/layout/PublicLayout'
import AppLayout from '@/components/layout/AppLayout'
import { useUiStore } from '@/stores/ui'
import { useAuthStore } from '@/stores/auth'

// Public site (navbar + footer)
const HomePage = lazy(() => import('@/pages/public/HomePage'))
const MenuPage = lazy(() => import('@/pages/public/MenuPage'))
const ItemPage = lazy(() => import('@/pages/public/ItemPage'))
const CartPage = lazy(() => import('@/pages/public/CartPage'))
const CheckoutPage = lazy(() => import('@/pages/public/CheckoutPage'))
const TrackOrderPage = lazy(() => import('@/pages/public/TrackOrderPage'))
const AboutPage = lazy(() => import('@/pages/public/AboutPage'))
const ContactPage = lazy(() => import('@/pages/public/ContactPage'))

// Auth (blank)
const LoginPage = lazy(() => import('@/pages/public/LoginPage'))

// App (authenticated — admin / kitchen)
const DashboardPage = lazy(() => import('@/pages/app/DashboardPage'))
const KitchenPage = lazy(() => import('@/pages/app/KitchenPage'))
const ManageMenuPage = lazy(() => import('@/pages/app/ManageMenuPage'))
const SettingsPage = lazy(() => import('@/pages/app/SettingsPage'))
const NotFoundPage = lazy(() => import('@/pages/app/NotFoundPage'))

function RequireAuth({ children }: { children: ReactNode }) {
  const isAuth = useAuthStore((s) => s.isAuthenticated())
  const location = useLocation()
  if (!isAuth) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />
  }
  return <>{children}</>
}

function PageLoader() {
  return (
    <div className="flex h-screen w-full items-center justify-center" style={{ backgroundColor: 'var(--tx-body-bg)' }}>
      <span className="h-8 w-8 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
    </div>
  )
}

export default function App() {
  const applyTheme = useUiStore((s) => s.applyTheme)

  useEffect(() => {
    applyTheme()
    document.title = 'Restaurante — Cardápio & Delivery'
  }, [applyTheme])

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public site */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/cardapio" element={<MenuPage />} />
          <Route path="/item/:slug" element={<ItemPage />} />
          <Route path="/carrinho" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/pedido/:code" element={<TrackOrderPage />} />
          <Route path="/sobre" element={<AboutPage />} />
          <Route path="/contato" element={<ContactPage />} />
        </Route>

        {/* Auth (blank layout) */}
        <Route path="/login" element={<LoginPage />} />

        {/* App (guarded, sidebar layout) */}
        <Route
          path="/app"
          element={
            <RequireAuth>
              <AppLayout />
            </RequireAuth>
          }
        >
          <Route index element={<DashboardPage />} />
          <Route path="pedidos" element={<KitchenPage />} />
          <Route path="cardapio" element={<ManageMenuPage />} />
          <Route path="configuracoes" element={<SettingsPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  )
}
