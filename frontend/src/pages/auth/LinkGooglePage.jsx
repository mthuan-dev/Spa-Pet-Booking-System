import { useEffect, useState } from 'react'
import {Link, useNavigate} from 'react-router-dom'
import AccountField from '../../features/auth/components/AccountField.jsx'
import UserHeader from '../../layouts/components/UserHeader.jsx'
import photo from '../../assets/images/editorial/portrait.jpg'
import '../../styles/account.css'
import {loginDestination} from "~/features/auth/utils/loginDestination.js";
import {useAuth} from "~/app/providers/AuthProvider.jsx";

export default function LinkGooglePage() {
    const { linkaccount } = useAuth()
    const navigate = useNavigate()
    const [password, setPassword] = useState('')
    const [code] = useState(() => new URLSearchParams(window.location.hash.slice(1)).get('code'))
    const [verifier] = useState(() => sessionStorage.getItem('oauth2_verifier'))
    const [busy, setBusy] = useState(false)
    const [error, setError] = useState('')
    const [message, setMessage] = useState('')
    useEffect(() => {
        window.history.replaceState(null, '', window.location.pathname)
        sessionStorage.removeItem('oauth2_verifier')
        if (!code || !verifier) setError('Phiên liên kết đã hết hạn. Vui lòng đăng nhập Google lại.')
    }, [code, verifier])

    const update = (e) => {
        setPassword(e.target.value)
        setError('')
        setMessage('')
    }

    const submit = async (e) => {
        e.preventDefault()

        if (!password.trim()) {
            setError('Vui lòng nhập mật khẩu hiện tại')
            return
        }
        setBusy(true)
        try {
            const authenticatedUser = await linkaccount(password, code, verifier);
            navigate(
                loginDestination(authenticatedUser),
                {replace: true}
            );
        } catch (err) {
            setError(err.message || 'Không thể liên kết tài khoản. Vui lòng đăng nhập Google lại.')
        } finally {
            setBusy(false)
        }
    }

    return (
        <div className="meomeo-home">
            <UserHeader />

            <main className="access-page wrap">

                <aside className="access-story">
                    <p>
                        Kết nối tài khoản, tiếp tục chăm sóc
                        những người bạn nhỏ.
                    </p>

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
                        Tiếp tục cùng MEOMEO
                    </p>

                    <h1>Liên kết tài khoản</h1>

                    <p className="account-link-description">
                        Email Google của bạn đã được đăng ký
                        trên MEOMEO. Vui lòng nhập mật khẩu
                        hiện tại để xác minh và liên kết tài khoản.
                    </p>

                    <div className="account-divider">
                        <span>Xác minh tài khoản</span>
                    </div>

                    <form noValidate onSubmit={submit}>
                        <fieldset disabled={busy || !code || !verifier}>

                            <AccountField
                                name="password"
                                label="Mật khẩu hiện tại"
                                type="password"
                                autoComplete="current-password"
                                value={password}
                                onChange={update}
                                error={error}
                            />

                            <Link
                                className="access-forgot-link"
                                to="/forgot-password"
                            >
                                Quên mật khẩu?
                            </Link>

                            {message && (
                                <p className="account-notice" role="status">
                                    {message}
                                </p>
                            )}

                            <button
                                type="submit"
                                className="account-primary"
                            >
                                {busy ? 'Đang xác minh…' : 'Xác minh và liên kết'}
                            </button>

                        </fieldset>
                    </form>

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
