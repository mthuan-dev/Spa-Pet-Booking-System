
import {
  setSession,
  getSession,
  getStoredUser,
  clearSession
} from '../utils/session.js'

const API_URL = 'http://localhost:8080/api'

export const authService = {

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
      throw new Error('Email hoặc mật khẩu không chính xác')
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
  async forgotPassword(){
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
  async resetPassword(email, otp, newPassword) {
    const response = await fetch(`${BASE_URL}/reset-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        email,
        otp,
        newPassword
      })
    });

    if (!response.ok) {
      throw new Error("OTP hoặc mật khẩu không hợp lệ");
    }

    return response.text();
  }
}
