import { Outlet, useLocation } from 'react-router-dom'
import ScrollToTop from '../components/common/ScrollToTop.jsx'
import CustomerAccountNav from './components/CustomerAccountNav.jsx'
import UserFooter from './components/UserFooter.jsx'
import UserHeader from './components/UserHeader.jsx'

export default function CustomerLayout() {
  const { pathname } = useLocation()
  const hasAccountNav = ['/profile', '/pets', '/bookings'].includes(pathname)
  return (
    <div className="meomeo-home">
      <ScrollToTop />
      <UserHeader />
      <main className={hasAccountNav ? 'customer-account-main' : undefined}>
        {hasAccountNav && <CustomerAccountNav />}
        <Outlet />
      </main>
      <UserFooter />
    </div>
  )
}
