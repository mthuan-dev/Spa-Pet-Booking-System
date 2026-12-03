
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

        {/* Page heading */}
        <div className="profile-hero">
          <div className="profile-hero-content">
            <h1>Trang cá nhân</h1>

            <p>Quản lý thông tin tài khoản của bạn.</p>

            <span className="profile-heading-line" />
          </div>

          <div className="profile-hero-decoration">
            <svg
                viewBox="0 0 125 100"
                fill="none"
                aria-hidden="true"
                className="profile-cat"
            >
              <g
                  stroke="#2F2E27"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
              >
                <path
                    d="M24 48 L21 15 Q20 7 29 12
             L48 29 Q62 24 76 29
             L96 12 Q104 7 103 16
             L100 48 Q115 70 95 83
             Q63 100 30 83 Q10 71 24 48Z"
                    fill="#FBC551"
                />

                <path
                    d="M30 22 L32 35 L42 30
             M94 22 L92 35 L82 30"
                    fill="#FFF0C8"
                />

                <path
                    d="M41 54 Q46 48 51 54
             M74 54 Q79 48 84 54"
                />

                <path
                    d="M58 63 Q63 59 68 63 L63 68Z"
                    fill="#2F2E27"
                />

                <path
                    d="M63 68 Q58 77 52 70
             M63 68 Q68 77 74 70"
                />

                <path
                    d="M13 58 L32 63
             M12 72 L31 70
             M94 63 L112 58
             M94 70 L113 72"
                />

                <path
                    d="M55 29 L58 41
             M63 28 L64 42
             M71 29 L70 40"
                    strokeWidth="4"
                    opacity=".55"
                />
              </g>
            </svg>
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
