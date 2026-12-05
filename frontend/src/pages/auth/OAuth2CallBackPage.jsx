import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../app/providers/AuthProvider.jsx'
import { authService } from '../../features/auth/api/authService.js'
import { loginDestination } from '../../features/auth/utils/loginDestination.js'
import { queryClient } from '../../lib/query-client.js'

export default function OAuth2CallbackPage() {
  const { setUser } = useAuth()
  const navigate = useNavigate()
  const [code] = useState(() => new URLSearchParams(window.location.hash.slice(1)).get('code'))
  const [verifier] = useState(() => sessionStorage.getItem('oauth2_verifier'))
  const [error, setError] = useState('')
  const exchange = useRef(null)

  useEffect(() => {
    window.history.replaceState(null, '', window.location.pathname)
    sessionStorage.removeItem('oauth2_verifier')
    if (!code || !verifier) {
      setError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập Google lại.')
      return
    }
    let active = true
    exchange.current ??= authService.exchangeOAuth2(code, verifier)
    exchange.current.then(user => {
      if (!active) return
      queryClient.clear()
      setUser(user)
      navigate(loginDestination(user), { replace: true })
    }).catch(err => {
      if (active) setError(err.message)
    })
    return () => { active = false }
  }, [code, verifier, navigate, setUser])

  return error
    ? <main className="wrap"><p role="alert">{error}</p><Link to="/login">{'Quay lại đăng nhập'}</Link></main>
    : <p role="status">{'Đang xử lý đăng nhập Google...'}</p>
}
