import { Link } from 'react-router-dom'
import {
  PawPrint,
  Cat,
  Dog,
  Plus,
  Pencil,
  Weight,
  Camera,
  ArrowRight,
  Save,
  X,
  Heart,
} from 'lucide-react'

import { usePets } from '../../features/pets/hooks/usePets.js'
import PetAvatar from '../../features/bookings/components/create/PetAvatar.jsx'
import { defaultPetAvatar } from '../../features/pets/utils/defaultPetAvatar.js'
import AccountField from '../../features/auth/components/AccountField.jsx'
import CustomerAccountNav from '../../layouts/components/CustomerAccountNav.jsx'

import '../../styles/account.css'
import '../../styles/pets-meomeo.css'

export default function PetsPage() {
  const {
    pets,
    loading,
    editing,
    setEditing,
    form,
    setForm,
    busy,
    error,
    setError,
    message,
    removing,
    setRemoving,
    load,
    start,
    save,
    remove,
    image,
  } = usePets()
  return (
      <div className="customer-account customer-account--pets meomeo-pets">


        {/* ================= HEADER ================= */}

        <header className="mp-heading">
          <div>
            <h1>
              Thú cưng của <span>tôi</span>
            </h1>

            <p>Những người bạn nhỏ của sen.</p>
          </div>

          <LittleCat />
        </header>

        {/* ================= TOOLBAR ================= */}

        <div className="mp-toolbar">
          <div className="mp-count">
            <PawPrint size={18} strokeWidth={1.6} />
            <span>{pets.length} người bạn nhỏ</span>
          </div>

          <button
              type="button"
              className="mp-primary"
              disabled={!!editing || busy}
              onClick={() => start(null)}
          >
            <Plus size={18} />
            Thêm thú cưng
          </button>
        </div>

        {/* ================= NOTIFICATIONS ================= */}

        {message && (
            <p className="account-notice" role="status">
              {message}
            </p>
        )}

        {error && !editing && (
            <div className="account-error" role="alert">
              {error}

              <button
                  type="button"
                  className="mp-text-button"
                  onClick={load}
              >
                Tải lại danh sách
              </button>
            </div>
        )}

        {/* ================= PET EDITOR ================= */}

        {editing && (
            <section className="mp-editor">

              <div className="mp-editor-heading">
                <div>
                  <h2>
                    {editing === 'new' ? (
                        <>
                          Làm quen với{' '}
                          <span className="mp-editor-highlight">
                bé!
                    </span>
                        </>
                    ) : (
                        `Thông tin của ${form.name}`
                    )}
                  </h2>

                  <p>
                    Lưu một chút thông tin về người bạn nhỏ.
                  </p>
                </div>

                <button
                    type="button"
                    className="mp-close"
                    aria-label="Đóng chỉnh sửa"
                    disabled={busy}
                    onClick={() => {
                      setEditing(null)
                      setError('')
                    }}
                >
                  <X size={22} strokeWidth={1.6} />
                </button>
              </div>

              <form noValidate onSubmit={save}>
                <fieldset disabled={busy}>

                  <div className="mp-editor-grid">

                    {/* Ảnh thú cưng */}

                    <div className="mp-editor-photo">
                      <div className="mp-avatar-preview">
                        <PetAvatar pet={form} />
                      </div>

                      <label
                          className="mp-photo-label"
                          htmlFor="pet-photo"
                      >
                        <Camera size={16} strokeWidth={1.7} />
                        Chọn ảnh của bé
                      </label>

                      <input
                          id="pet-photo"
                          className="mp-file-input"
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={image}
                      />

                      <small>
                        Ảnh xem trước trong phiên này.
                        <br />
                        JPG, PNG, WebP · Tối đa 2 MB
                      </small>

                      {form.imageUrl && (
                          <button
                              type="button"
                              className="mp-text-button mp-remove"
                              onClick={() =>
                                  setForm(current => ({
                                    ...current,
                                    imageUrl: '',
                                  }))
                              }
                          >
                            Gỡ ảnh
                          </button>
                      )}
                    </div>

                    {/* Form thông tin */}

                    <div className="mp-form-grid">

                      <AccountField
                          label="Tên thú cưng"
                          name="pet-name"
                          value={form.name}
                          maxLength={100}
                          onChange={(e) =>
                              setForm(current => ({
                                ...current,
                                name: e.target.value,
                              }))
                          }
                      />

                      <div className="account-field">
                        <label htmlFor="pet-type">
                          Loại thú cưng
                        </label>

                        <select
                            id="pet-type"
                            value={form.type}
                            onChange={(e) =>
                                setForm(current => ({
                                  ...current,
                                  type: e.target.value,
                                }))
                            }
                        >
                          <option value="DOG">Chó</option>
                          <option value="CAT">Mèo</option>
                          <option value="OTHER">Khác</option>
                        </select>
                      </div>

                      <AccountField
                          label="Giống (không bắt buộc)"
                          name="pet-breed"
                          value={form.breed}
                          maxLength={100}
                          onChange={(e) =>
                              setForm(current => ({
                                ...current,
                                breed: e.target.value,
                              }))
                          }
                      />

                      <AccountField
                          label="Cân nặng (kg)"
                          name="pet-weight"
                          type="number"
                          min="0.01"
                          max="999.99"
                          step="0.01"
                          value={form.weightKg}
                          onChange={(e) =>
                              setForm(current => ({
                                ...current,
                                weightKg: e.target.value,
                              }))
                          }
                      />

                    </div>
                  </div>

                  {error && (
                      <p className="account-error" role="alert">
                        {error}
                      </p>
                  )}

                  <div className="mp-editor-actions">
                    <button
                        type="submit"
                        className="mp-primary"
                    >
                      <PawPrint size={18} strokeWidth={1.7} />

                      {busy
                          ? 'Đang lưu…'
                          : 'Lưu hồ sơ của bé'}
                    </button>

                    <button
                        type="button"
                        className="mp-text-button"
                        onClick={() => {
                          setEditing(null)
                          setError('')
                        }}
                    >
                      Hủy chỉnh sửa
                    </button>
                  </div>

                </fieldset>
              </form>
            </section>
        )}

        {/* ================= PET COLLECTION ================= */}

        {loading ? (
            <div className="mp-loading" role="status">
              <PawPrint size={24} strokeWidth={1.5} />
              <p>Đang tải hồ sơ các bé…</p>
            </div>
        ) : !pets.length && !editing && !error ? (

            /* Empty state */

            <section className="mp-empty">
              <EmptyCat />
              <h2>Chưa có người bạn nhỏ nào</h2>
              <p>
                Thêm hồ sơ của bé để những lần đặt lịch
                sau dễ dàng hơn nhé.
              </p>
              <button
                  type="button"
                  className="mp-primary"
                  onClick={() => start(null)}
              >
                <Plus size={18} />
                Thêm thú cưng đầu tiên
              </button>
            </section>
        ) : (
            <div className="mp-list">

              {pets.map((p) => {

                const species = String(
                    p.species || p.type || ''
                ).toLowerCase()

                const SpeciesIcon =
                    species === 'mèo' || species === 'cat'
                        ? Cat
                        : species === 'chó' || species === 'dog'
                            ? Dog
                            : PawPrint

                return (
                    <article className="mp-pet" key={p.id}>

                      {/* Ảnh của bé */}

                      <div className="mp-pet-photo">
                        <img
                            src={
                                p.imageUrl ||
                                defaultPetAvatar(p.species)
                            }
                            alt={p.imageUrl ? p.name : ''}
                            loading="lazy"
                            onError={(e) => {
                              const fallback =
                                  defaultPetAvatar(p.species)

                              if (
                                  fallback &&
                                  e.currentTarget.getAttribute('src')
                                  !== fallback
                              ) {
                                e.currentTarget.src = fallback
                              }
                            }}
                        />
                      </div>

                      {/* Thông tin */}

                      <div className="mp-pet-content">

                        <div className="mp-pet-species">
                          <SpeciesIcon
                              size={17}
                              strokeWidth={1.7}
                              aria-hidden="true"
                          />

                          {p.species}
                        </div>

                        <h2>{p.name}</h2>

                        <p className="mp-pet-breed">
                          {p.breed || 'Chưa bổ sung giống'}
                        </p>

                        <div className="mp-pet-weight">
                          <Weight
                              size={17}
                              strokeWidth={1.6}
                              aria-hidden="true"
                          />

                          {p.weightKg} kg
                        </div>

                        <details className="mp-pet-details">
                          <summary>Xem hồ sơ của bé</summary>

                          <dl>
                            <div>
                              <dt>Loại thú cưng</dt>
                              <dd>{p.species}</dd>
                            </div>

                            <div>
                              <dt>Trạng thái</dt>
                              <dd>Đang hoạt động</dd>
                            </div>
                          </dl>
                        </details>

                        {/* Xác nhận gỡ thú cưng */}

                        {removing === p.id ? (
                            <div className="mp-confirm">

                              <p>
                                Gỡ {p.name} khỏi danh sách?
                                Lịch hẹn cũ vẫn được giữ.
                              </p>

                              <div className="mp-confirm-actions">
                                <button
                                    type="button"
                                    className="mp-text-button mp-remove"
                                    disabled={busy}
                                    onClick={() => remove(p.id)}
                                >
                                  {busy
                                      ? 'Đang gỡ…'
                                      : 'Xác nhận gỡ'}
                                </button>

                                <button
                                    type="button"
                                    className="mp-text-button"
                                    disabled={busy}
                                    onClick={() => setRemoving(null)}
                                >
                                  Giữ lại bé
                                </button>
                              </div>
                            </div>

                        ) : (
                            <div className="mp-pet-actions">

                              <button
                                  type="button"
                                  className="mp-text-button mp-edit"
                                  disabled={!!editing || busy}
                                  onClick={() => start(p)}
                              >
                                <Pencil
                                    size={15}
                                    strokeWidth={1.7}
                                />

                                Chỉnh sửa hồ sơ
                              </button>

                              <span className="mp-action-dot" />

                              <button
                                  type="button"
                                  className="mp-text-button mp-remove"
                                  disabled={!!editing || busy}
                                  onClick={() => setRemoving(p.id)}
                              >
                                Gỡ thú cưng
                              </button>

                            </div>
                        )}

                      </div>
                    </article>
                )
              })}
            </div>
        )}

        {/* ================= BOOKING ================= */}

        {pets.length > 0 && (
            <div className="mp-booking">

              <div className="mp-booking-content">
                <Heart
                    size={28}
                    strokeWidth={1.5}
                    aria-hidden="true"
                />

                <div>
                  <h3>Boss đã sẵn sàng cho buổi spa?</h3>

                  <p>
                    Một cuộc hẹn nhỏ, thêm nhiều yêu thương.
                  </p>
                </div>
              </div>

              <Link className="mp-booking-link" to="/booking">
                <span>Đặt lịch chăm sóc</span>

                <ArrowRight size={18} strokeWidth={1.7} />
              </Link>

            </div>
        )}

      </div>
  )
}

/* ================= CAT MASCOT ================= */

function LittleCat() {
  return (
      <svg
          className="mp-cat"
          viewBox="0 0 100 85"
          fill="none"
          aria-hidden="true"
      >
        <g
            stroke="#2f2e27"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
          <path
              d="M17 40 L15 8
             Q14 3 21 8
             L36 24
             Q50 19 64 24
             L79 8
             Q86 3 85 10
             L83 40
             Q99 64 74 73
             Q50 83 26 73
             Q1 64 17 40Z"
              fill="#fbc551"
          />

          <path
              d="M22 18 L25 33 L32 27
             M78 18 L75 33 L68 27"
              fill="#fff0cc"
              stroke="none"
          />

          <path
              d="M40 25 L42 35
             M50 23 L50 35
             M60 25 L58 35"
              stroke="#b7802b"
              strokeWidth="4"
          />

          <path
              d="M30 46 Q35 40 40 46
             M60 46 Q65 40 70 46"
          />

          <path
              d="M46 53 Q50 50 54 53 L50 57Z"
              fill="#2f2e27"
          />

          <path
              d="M50 57 Q44 65 39 59
             M50 57 Q56 65 61 59"
          />

          <path
              d="M5 48 L24 52
             M5 59 L24 58
             M76 52 L95 48
             M76 58 L95 59"
          />
        </g>
      </svg>
  )

}
function EmptyCat() {
  return (
      <svg
          className="mp-cat"
          viewBox="0 0 100 90"
          fill="none"
          aria-hidden="true"
      >
        <g
            stroke="#2f2e27"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
          {/* Đầu mèo */}
          <path
              d="M17 40 L15 8
             Q14 3 21 8
             L36 24
             Q50 19 64 24
             L79 8
             Q86 3 85 10
             L83 40
             Q99 64 74 73
             Q50 83 26 73
             Q1 64 17 40Z"
              fill="#fbc551"
          />

          {/* Tai */}
          <path
              d="M22 18 L25 33 L32 27
             M78 18 L75 33 L68 27"
              fill="#fff0cc"
              stroke="none"
          />

          {/* Vằn trên trán */}
          <path
              d="M40 25 L42 35
             M50 23 L50 35
             M60 25 L58 35"
              stroke="#b7802b"
              strokeWidth="4"
          />

          {/* Mắt nhắm tịt */}
          <path
              d="M29 43 L40 48 L29 51
             M71 43 L60 48 L71 51"
              strokeWidth="2.6"
          />

          {/* Mũi */}
          <path
              d="M46 53 Q50 50 54 53 L50 57Z"
              fill="#2f2e27"
          />

          {/* Miệng mếu */}
          <path d="M42 63 Q50 55 58 63" />

          {/* Râu mèo */}
          <path
              d="M5 48 L24 52
             M5 59 L24 58
             M76 52 L95 48
             M76 58 L95 59"
          />

          {/* Hai giọt nước mắt */}
          <path
              d="M32 53
             Q24 65 26 69
             Q32 77 38 69
             Q40 65 32 53Z

             M68 53
             Q60 65 62 69
             Q68 77 74 69
             Q76 65 68 53Z"
              fill="#a7dbf5"
              stroke="#659cbe"
              strokeWidth="1.4"
          />

          {/* Ánh sáng trên nước mắt */}
          <path
              d="M30 62 L29 66
             M66 62 L65 66"
              stroke="#ffffff"
              strokeWidth="2"
          />
        </g>
      </svg>
  )
}
