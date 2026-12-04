import { NavLink } from 'react-router-dom'
import './customer-account-nav.css'
export default function CustomerAccountNav() {
  return (
    <div className="customer-account-switcher">
      <nav className="customer-account-nav" aria-label="Tài khoản của bạn">
        <NavLink to="/profile" end>Thông tin cá nhân</NavLink>
        <NavLink to="/pets" end>Thú cưng của tôi</NavLink>
        <NavLink to="/bookings" end>Lịch hẹn của tôi</NavLink>
      </nav>
    </div>
  )
}
