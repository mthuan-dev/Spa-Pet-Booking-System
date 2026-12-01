
import { Link } from 'react-router-dom'
import {
  PawPrint,
  UserRound,
  Mail,
  Phone,
  ShieldCheck,
  Pencil,
  CalendarDays,
  ChevronRight,
  Heart,
  Sparkles,
  CheckCircle2,
  Save,
  X,
} from 'lucide-react'

import { useProfile } from '~/features/profile/hooks/useProfile.js'
import AccountField from '../../features/auth/components/AccountField.jsx'
import CustomerAccountNav from '../../layouts/components/CustomerAccountNav.jsx'
import '../../styles/account.css'
import '../../styles/profile.css'

export default function ProfilePage() {
  const {
    profile,
    form,
    setForm,
    editing,
    setEditing,
    busy,
    message,
    setMessage,
    error,
    setError,
    save,
  } = useProfile()

  if (!profile)
    return (
        <div className="customer-account" role="status">
          {error || 'Đang tải hồ sơ của bạn…'}
        </div>
    )

  return (
      <div className="customer-account meomeo-profile">
        <CustomerAccountNav />

        {/* Banner */}
        <div className="profile-hero">
          <div className="profile-hero-content">
          <span className="profile-hero-label">
            <Sparkles size={15} />
            GÓC NHỎ CỦA BẠN
          </span>

            <h1>Trang cá nhân</h1>

            <p>
              Chăm chút thông tin, để mỗi cuộc hẹn cùng bé
              thêm trọn vẹn.
            </p>
          </div>

          <div className="profile-hero-decoration">
            <PawPrint className="hero-paw paw-one" />
            <PawPrint className="hero-paw paw-two" />
            <Heart className="hero-heart" />
          </div>
        </div>

        <div className="profile-layout">

          {/* Thông tin tổng quan */}
          <aside className="profile-overview">
            <div className="profile-cover">
              <PawPrint className="profile-cover-paw" />
            </div>

            <div className="profile-avatar-wrapper">
            <span className="profile-initial">
              {(profile.fullName || 'M')
                  .trim()
                  .charAt(0)
                  .toUpperCase()}
            </span>

              <span className="profile-avatar-badge">
              <PawPrint size={15} />
            </span>
            </div>

            <div className="profile-overview-content">
              <h2>{profile.fullName}</h2>
              <p className="profile-email">{profile.email}</p>

              <span className="account-tag">
              <Heart size={13} />
              Thành viên MEOMEO
            </span>

              <div className="profile-member-date">
                <CalendarDays size={16} />

                <span>
                Thành viên từ{' '}
                  {new Date(profile.createdAt)
                      .toLocaleDateString('vi-VN')}
              </span>
              </div>

              <Link className="profile-pets-link" to="/pets">
              <span className="profile-icon-box">
                <PawPrint size={19} />
              </span>

                <span>
                <strong>Thú cưng của tôi</strong>
                <small>Quản lý những người bạn nhỏ</small>
              </span>

                <ChevronRight size={17} />
              </Link>
            </div>
          </aside>

          {/* Thông tin liên hệ */}
          <section className="profile-information">
            <div className="account-section-heading">
              <div>
                <h2>Thông tin liên hệ</h2>
                <p className="profile-section-description">
                  Quản lý thông tin tài khoản của bạn.
                </p>
              </div>

              {!editing && (
                  <button
                      className="account-secondary profile-edit-button"
                      onClick={() => {
                        setEditing(true)
                        setMessage('')
                      }}
                  >
                    <Pencil size={15} />
                    Chỉnh sửa
                  </button>
              )}
            </div>

            <form onSubmit={save} noValidate>
              <fieldset disabled={busy}>
                {editing ? (
                    <div className="profile-edit-form">
                      <AccountField
                          label="Họ và tên"
                          name="fullName"
                          maxLength={100}
                          value={form.fullName}
                          onChange={(e) =>
                              setForm((current) => ({
                                ...current,
                                fullName: e.target.value,
                              }))
                          }
                      />

                      <AccountField
                          label="Số điện thoại (không bắt buộc)"
                          name="phone"
                          type="tel"
                          value={form.phone || ''}
                          onChange={(e) =>
                              setForm((current) => ({
                                ...current,
                                phone: e.target.value,
                              }))
                          }
                      />
                    </div>
                ) : (
                    <div className="profile-details">
                      <ProfileInfo
                          icon={UserRound}
                          label="Họ và tên"
                          value={profile.fullName}
                      />

                      <ProfileInfo
                          icon={Phone}
                          label="Số điện thoại"
                          value={profile.phone || 'Chưa bổ sung'}
                      />
                    </div>
                )}

                <div className="profile-details">
                  <ProfileInfo
                      icon={Mail}
                      label="Email tài khoản"
                      value={profile.email}
                      description="Email dùng để nhận diện tài khoản."
                  />

                  <ProfileInfo
                      icon={ShieldCheck}
                      label="Phương thức đăng nhập"
                      value={
                        profile.provider === 'GOOGLE'
                            ? 'Google'
                            : 'Email và mật khẩu'
                      }
                  />
                </div>

                <div className="profile-status">
                  <CheckCircle2 size={18} />
                  <span>Tài khoản đang hoạt động</span>
                </div>

                {error && (
                    <p className="account-error" role="alert">
                      {error}
                    </p>
                )}

                {message && (
                    <p className="account-notice" role="status">
                      {message}
                    </p>
                )}

                {editing && (
                    <div className="account-actions">
                      <button
                          type="submit"
                          className="account-primary"
                      >
                        <Save size={16} />
                        {busy ? 'Đang lưu…' : 'Lưu thay đổi'}
                      </button>

                      <button
                          className="account-secondary"
                          type="button"
                          onClick={() => {
                            setForm(profile)
                            setEditing(false)
                            setError('')
                          }}
                      >
                        <X size={16} />
                        Hủy chỉnh sửa
                      </button>
                    </div>
                )}
              </fieldset>
            </form>
          </section>
        </div>

        <div className="profile-footer-note">
          <Heart size={15} />
          Một chút yêu thương cho những người bạn nhỏ.
        </div>
      </div>
  )
}

function ProfileInfo({ icon: Icon, label, value, description }) {
  return (
      <div className="profile-info-item">
      <span className="profile-icon-box">
        <Icon size={20} strokeWidth={1.7} />
      </span>

        <div className="profile-info-content">
          <span className="profile-info-label">{label}</span>

          <strong>{value}</strong>

          {description && <small>{description}</small>}
        </div>
      </div>
  )
}
