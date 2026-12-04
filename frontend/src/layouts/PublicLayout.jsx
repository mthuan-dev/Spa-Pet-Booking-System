import { Outlet } from 'react-router-dom'
import ScrollToTop from '../components/common/ScrollToTop.jsx'
import UserFooter from './components/UserFooter.jsx'
import UserHeader from './components/UserHeader.jsx'

export default function PublicLayout() {
  return (
    <div className="meomeo-home">
      <ScrollToTop />
      <UserHeader />
      <main>
        <Outlet />
      </main>
      <UserFooter />
    </div>
  )
}
