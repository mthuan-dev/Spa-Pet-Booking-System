
import {
  setSession,
  getSession,
  getStoredUser,
  clearSession
} from '../utils/session.js'

import { BACKEND_ENDPOINT as API_URL, BACKEND_ORIGIN } from '../../../app/config/env.js'

async function responseError(response, fallback) {
  const data = await response.json().catch(() => ({}))
  return new Error(data.detail || data.message || fallback)
}

export const authService = {
  async startGoogleLogin() {
    const encode = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes)))
      .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
    const verifier = encode(crypto.getRandomValues(new Uint8Array(32)))
    const challenge = encode(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)))
    sessionStorage.setItem('oauth2_verifier', verifier)
    window.location.assign(`${BACKEND_ORIGIN}/oauth2/authorization/google?app_challenge=${challenge}`)
  },

  async login(input) {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: input.email.trim(),
        password: input.password
      })
    })

    if (!response.ok) {
      throw await responseError(response, response.status === 401
        ? 'Email hoặc mật khẩu không chính xác'
        : 'Không thể đăng nhập. Vui lòng thử lại sau.')
    }

    const data = await response.json()

    if (!data.authentication || !data.token || !data.user) {
      throw new Error('Đăng nhập thất bại')
    }

    setSession(data.token, data.user, input.remember)

    return data.user
  },
  async register(input){
    const phone = input.phone?.trim() || null
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        fullname: input.fullname.trim(),
        phone,
        email: input.email.trim(),
        password: input.password
      })
    })

    if (!response.ok) {
      let errorMessage = 'Thông tin không chính xác'
      try {
        const errorData = await response.json()
        errorMessage = errorData.detail || errorData.message || errorMessage
      } catch {
        // Giữ thông báo mặc định nếu response không phải JSON
      }
      throw new Error(errorMessage)
    }

    const data = await response.json()

    return data
  },

  async getCurrentUser() {
    const token = getSession()

    if (!token) return null

    // API này dùng để xác minh JWT có còn hợp lệ không
    const response = await fetch(`${API_URL}/auth/introspect`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ token })
    })

    if (!response.ok) {
      clearSession()
      return null
    }

    const result = await response.json()

    if (!result.valid) {
      clearSession()
      return null
    }

    // Token hợp lệ thì khôi phục User đã lưu
    return getStoredUser()
  },

  async logout() {
    clearSession()
  },
  async forgotPassword(email){
    const response = await fetch(`${API_URL}/auth/forgot-password`,{
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ email })
    }
    )
    if (!response.ok) {
      throw new Error("Không thể gửi OTP");
    }
    return response.text();

  },
  async exchangeOAuth2(code, verifier) {
    const response = await fetch(`${API_URL}/auth/oauth2/exchange`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, verifier }),
    })
    if (!response.ok) {
      throw await responseError(response, 'Không thể hoàn tất đăng nhập Google. Vui lòng thử lại.')
    }
    const data = await response.json()
    if (!data.authentication || !data.token || !data.user) {
      throw new Error('Thông tin đăng nhập Google không hợp lệ.')
    }
    setSession(data.token, data.user, false)
    return data.user
  },
  async link(password, code, verifier){

    const response = await fetch(`${API_URL}/auth/link-account`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({password, code, verifier})
    });
    if (!response.ok) {
      throw await responseError(response, 'Không thể liên kết tài khoản. Vui lòng đăng nhập Google lại.')
    }
    const data = await response.json()
    if (!data.authentication || !data.token || !data.user) {
      throw new Error('Thông tin đăng nhập không hợp lệ.')
    }
    setSession(data.token, data.user, false)
    return data.user
  }

}
