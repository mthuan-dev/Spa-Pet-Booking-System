import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../app/providers/AuthProvider.jsx'
import { authService } from '~/features/auth/api/authService.js'
import {setSession} from '~/features/auth/utils/session.js'
import { loginDestination } from '~/features/auth/utils/loginDestination.js'
import { BACKEND_ENDPOINT } from '../../app/config/env.js'
export default function OAuth2CallbackPage() {
    const { setUser } = useAuth()
    const navigate = useNavigate()
    useEffect(() => {
        const exchange = async () => {
            const response = await fetch(
                `${BACKEND_ENDPOINT}/auth/oauth2/exchange`,
                {
                    method: "POST",
                    credentials: "include"
                }
            )

            if (!response.ok) {
                console.error("Không thể hoàn tất đăng nhập")
                return
            }

            const data = await response.json()
            setSession(data.token, data.user, false)
            setUser(data.user)
            navigate(loginDestination(data.user), { replace: true })
            console.log("Đã nhận token:", Boolean(data.token))
        }

        exchange()
    }, [])

    return <p>Đang xử lý đăng nhập Google...</p>
}
