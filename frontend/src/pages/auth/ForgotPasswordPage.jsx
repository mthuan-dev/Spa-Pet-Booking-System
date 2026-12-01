import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AccountField from '../../features/auth/components/AccountField.jsx'
import UserHeader from '../../layouts/components/UserHeader.jsx'
import photo from '../../assets/images/editorial/portrait.jpg'
import '../../styles/account.css'

export default function ForgotPasswordPage() {
  const navigate = useNavigate()

  const [form, setForm] = useState({
    email: '',
    otp: '',
    newPassword: '',
    confirmPassword: ''
  })

  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const [message, setMessage] = useState('')

  const base = (
      import.meta.env.VITE_BACKEND_ENDPOINT ||
      'http://localhost:8080/api'
  ).replace(/\/$/, '')

  function update(e) {
    setForm(v => ({
      ...v,
      [e.target.name]: e.target.value
    }))

    setMessage('')
  }

  // Bước 1: Gửi OTP
  async function sendOtp(e) {
    e.preventDefault()
    setBusy(true)
    setMessage('')

    try {
      const response = await fetch(`${base}/auth/forgot-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: form.email.trim().toLowerCase()
        })
      })

      if (!response.ok) {
        throw new Error('Không thể gửi mã OTP')
      }

      setSent(true)

    } catch (error) {
      setMessage(error.message)
    } finally {
      setBusy(false)
    }
  }

  // Bước 2: Đổi mật khẩu
  async function resetPassword(e) {
    e.preventDefault()
    setMessage('')

    if (form.newPassword.length < 8) {
      setMessage('Mật khẩu phải có ít nhất 8 ký tự')
      return
    }

    if (form.newPassword !== form.confirmPassword) {
      setMessage('Mật khẩu xác nhận không khớp')
      return
    }

    setBusy(true)

    try {
      const response = await fetch(`${base}/auth/reset-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: form.email.trim().toLowerCase(),
          otp: form.otp.trim(),
          newPassword: form.newPassword
        })
      })

      if (!response.ok) {
        throw new Error('OTP không hợp lệ hoặc đã hết hạn')
      }

      alert('Đổi mật khẩu thành công')

      navigate('/login', {
        state: { email: form.email }
      })

    } catch (error) {
      setMessage(error.message)
    } finally {
      setBusy(false)
    }
  }

  return (
      <div className="meomeo-home">
        <UserHeader />

        <main className="access-page wrap access-page--recovery">

          <aside className="access-story">
            <div className="access-photo">
              <img
                  src={photo}
                  alt="Chú chó Pug trên nền vàng"
                  width="1400"
                  height="1867"
              />
            </div>

            <span className="access-wordmark">
            MEOMEO
          </span>
          </aside>

          <section className="access-form">

            <p className="account-eyebrow">
              Trở lại cùng MEOMEO
            </p>

            <h1>
              {sent ? 'Đặt lại mật khẩu' : 'Quên mật khẩu?'}
            </h1>

            {!sent ? (
                <>
                  <p>
                    Nhập email đã đăng ký để nhận mã OTP.
                  </p>

                  <form onSubmit={sendOtp}>
                    <fieldset disabled={busy}>

                      <AccountField
                          name="email"
                          label="Email đã đăng ký"
                          type="email"
                          autoComplete="email"
                          value={form.email}
                          onChange={update}
                          required
                      />

                      {message && (
                          <p className="account-error" role="alert">
                            {message}
                          </p>
                      )}

                      <button
                          className="account-primary"
                          disabled={busy}
                      >
                        {busy ? 'Đang gửi OTP…' : 'Gửi mã OTP'}
                      </button>

                    </fieldset>
                  </form>
                </>
            ) : (
                <>
                  <p>
                    Nếu tài khoản hợp lệ, mã OTP sẽ được gửi đến
                    {' '}<strong>{form.email}</strong>.
                    Mã có hiệu lực trong 5 phút.
                  </p>

                  <form onSubmit={resetPassword}>
                    <fieldset disabled={busy}>

                      <AccountField
                          name="otp"
                          label="Mã OTP"
                          type="text"
                          autoComplete="one-time-code"
                          value={form.otp}
                          onChange={update}
                          required
                      />

                      <AccountField
                          name="newPassword"
                          label="Mật khẩu mới"
                          type="password"
                          autoComplete="new-password"
                          value={form.newPassword}
                          onChange={update}
                          required
                      />

                      <AccountField
                          name="confirmPassword"
                          label="Xác nhận mật khẩu"
                          type="password"
                          autoComplete="new-password"
                          value={form.confirmPassword}
                          onChange={update}
                          required
                      />

                      {message && (
                          <p className="account-error" role="alert">
                            {message}
                          </p>
                      )}

                      <button
                          className="account-primary"
                          disabled={busy}
                      >
                        {busy ? 'Đang xử lý…' : 'Đổi mật khẩu'}
                      </button>

                    </fieldset>
                  </form>

                  <p className="access-switch">
                    <button
                        type="button"
                        className="access-forgot-link"
                        disabled={busy}
                        onClick={() => {
                          setSent(false)
                          setMessage('')
                          setForm(v => ({
                            ...v,
                            otp: '',
                            newPassword: '',
                            confirmPassword: ''
                          }))
                        }}
                    >
                      Thay đổi email
                    </button>
                  </p>
                </>
            )}

            <p className="access-switch">
              <Link to="/login">
                Quay lại đăng nhập
              </Link>
            </p>

          </section>
        </main>
      </div>
  )
}