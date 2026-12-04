
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowUpRight,
  Clock3,
  PawPrint,
  Check,
  Cat,
} from 'lucide-react'

import { useServices } from '../../features/catalog/hooks/useServices.js'
import ServiceState from '../../features/catalog/components/ServiceState.jsx'
import { ROUTES } from '../../app/routes/routePaths.js'
import { formatVnd } from '../../features/bookings/utils/bookingPrice.js'
import { servicePhoto } from '../../features/catalog/data/servicePhotos.js'

import '../../features/catalog/styles/service-catalog.css'
import '../../styles/service-detail.css'

function bandLabel(bands, index) {
  const upper = bands[index].maxWeightKg
  const lower = index ? bands[index - 1].maxWeightKg : 0

  return upper === null
      ? `Trên ${lower} kg`
      : index === 0
          ? `Đến ${upper} kg`
          : `Trên ${lower} đến ${upper} kg`
}

export default function ServiceDetailPage() {
  const { serviceId } = useParams()

  const {
    data: service,
    loading,
    error,
    retry,
  } = useServices(serviceId)

  const [selectedBand, setSelectedBand] = useState(0)

  useEffect(() => {
    setSelectedBand(0)
  }, [serviceId])

  if (loading || error) {
    return (
        <div className="service-catalog meomeo-detail">
          <ServiceState
              loading={loading}
              error={error}
              retry={retry}
          />
        </div>
    )
  }

  if (!service) {
    return (
        <div className="service-catalog meomeo-detail">
          <div className="catalog-state">
            <Cat size={64} strokeWidth={1.3} />

            <h1>Không tìm thấy dịch vụ</h1>

            <p>
              Dịch vụ này có thể đã ngừng cung cấp.
              Bạn xem các lựa chọn khác nhé.
            </p>

            <Link
                className="catalog-button"
                to={ROUTES.SERVICES}
            >
              <ArrowLeft size={17} />
              Xem danh sách dịch vụ
            </Link>
          </div>
        </div>
    )
  }

  const bands = service.priceBands ?? []
  const components = service.components ?? []

  const activeBandIndex =
      selectedBand < bands.length ? selectedBand : 0

  const currentPrice =
      bands[activeBandIndex]?.priceVnd

  return (
      <div className="service-catalog meomeo-detail">

        {/* Breadcrumb */}
        <nav
            className="catalog-breadcrumb"
            aria-label="Đường dẫn"
        >
          <Link to={ROUTES.SERVICES}>
            <ArrowLeft size={16} />
            Dịch vụ
          </Link>

          <span aria-hidden="true">/</span>

          <span aria-current="page">
          {service.name}
        </span>
        </nav>

        <div className="service-detail-layout">

          {/* Hình ảnh dịch vụ */}
          <div className="service-detail-visual">
            <div className="service-detail-photo">
              <img
                  src={servicePhoto(service)}
                  alt={service.name}
                  width="1280"
                  height="850"
              />
            </div>

            <div className="service-photo-caption">
              <PawPrint size={18} strokeWidth={1.6} />

              <span>
              Chăm sóc bé bằng cả yêu thương.
            </span>
            </div>
          </div>

          {/* Thông tin dịch vụ */}
          <section className="service-detail-information">

            {/* Loại dịch vụ */}
            <span className="service-detail-category">
            {service.category === 'COMBO'
                ? 'Gói kết hợp'
                : 'Dịch vụ lẻ'}
          </span>

            {/* Tên dịch vụ */}
            <h1>{service.name}</h1>

            <p className="service-detail-description">
              {service.description}
            </p>

            {/* Thời lượng */}
            <div className="service-detail-facts">
              <Clock3 size={19} strokeWidth={1.6} />

              <span>Thời lượng dự kiến</span>

              <strong>
                {service.durationMinutes} phút
              </strong>
            </div>

            {/* Dịch vụ thành phần của combo */}
            {service.category === 'COMBO' && (
                <section
                    className="service-detail-components"
                    aria-labelledby="combo-components-heading"
                >
                  <h2 id="combo-components-heading">
                    Trong gói có gì?
                  </h2>

                  {components.length ? (
                      <ul>
                        {components.map((component) => (
                            <li key={component.id}>
                      <span
                          className="service-component-check"
                          aria-hidden="true"
                      >
                        <Check
                            size={17}
                            strokeWidth={2}
                        />
                      </span>

                              <span>{component.name}</span>
                            </li>
                        ))}
                      </ul>
                  ) : (
                      <p className="service-detail-hint">
                        Chưa có thông tin dịch vụ thành phần.
                      </p>
                  )}
                </section>
            )}

            {/* Chọn mức cân nặng */}
            <section
                className="service-weight-section"
                aria-labelledby="weight-heading"
            >
              <h2 id="weight-heading">
                Bé nặng bao nhiêu?
              </h2>

              <p className="service-detail-hint">
                Chọn mức cân nặng của bé để xem giá.
              </p>

              {bands.length > 0 ? (
                  <fieldset className="service-price-options">
                    <legend className="catalog-sr-only">
                      Mức cân nặng của thú cưng
                    </legend>

                    {bands.map((band, index) => (
                        <label
                            key={index}
                            className={
                              activeBandIndex === index
                                  ? 'is-selected'
                                  : ''
                            }
                        >
                          <input
                              type="radio"
                              name="weight-band"
                              checked={activeBandIndex === index}
                              onChange={() =>
                                  setSelectedBand(index)
                              }
                          />

                          <span className="service-weight-label">
                      {bandLabel(bands, index)}
                    </span>

                          <strong>
                            {formatVnd(band.priceVnd)}
                          </strong>
                        </label>
                    ))}
                  </fieldset>
              ) : (
                  <p className="service-detail-hint">
                    Dịch vụ chưa có bảng giá theo cân nặng.
                  </p>
              )}
            </section>

            {/* Tổng tiền và nút đặt lịch */}
            <div className="service-booking-panel">
              <div
                  className="service-detail-total"
                  aria-live="polite"
              >
                <div>
                  <span>Chi phí chăm sóc</span>

                  <strong>
                    {currentPrice != null
                        ? formatVnd(currentPrice)
                        : 'Liên hệ'}
                  </strong>
                </div>

                <PawPrint
                    className="service-total-paw"
                    size={40}
                    strokeWidth={1.3}
                    aria-hidden="true"
                />
              </div>

              <Link
                  className="catalog-button service-booking-button"
                  to={`${ROUTES.BOOKING}?serviceId=${service.id}`}
              >
                <span>Đặt lịch cho bé</span>

                <ArrowUpRight
                    size={21}
                    strokeWidth={1.8}
                />
              </Link>
            </div>

            <p className="service-detail-note">
              Giá khi đặt lịch được tính theo cân nặng
              trong hồ sơ thú cưng của bạn.
            </p>
          </section>
        </div>

        {/* Hướng dẫn trước khi đặt lịch */}
        <div className="service-detail-after">
          <div className="service-after-mascot">
            <LittleCat />
          </div>

          <div className="service-after-content">
            <h2>Chuẩn bị cho cuộc hẹn của bé</h2>

            <p>
              Bạn sẽ chọn thú cưng, ngày giờ và chuyên viên
              ở bước đặt lịch. Có thể thêm hồ sơ thú cưng
              ngay trong form.
            </p>
          </div>

          <Link
              className="catalog-link"
              to={ROUTES.SERVICES}
          >
            Xem dịch vụ khác
            <ArrowUpRight size={17} />
          </Link>
        </div>
      </div>
  )
}

/* Mascot mèo nhỏ */

function LittleCat() {
  return (
      <svg
          viewBox="0 0 100 90"
          className="service-little-cat"
          aria-hidden="true"
      >
        <g
            stroke="#2f2e27"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
        >
          <path
              d="M17 40 L16 12
             Q16 5 23 10
             L39 25 Q50 21 61 25
             L78 10 Q85 5 85 13
             L84 40
             Q98 60 79 72
             Q50 89 21 72
             Q4 60 17 40Z"
              fill="#fbc551"
          />

          <path
              d="M25 20 L27 32 L35 27
             M76 20 L74 32 L66 27"
              fill="#fff0cc"
              stroke="none"
          />

          <path
              d="M32 47 Q37 41 42 47
             M60 47 Q65 41 70 47"
              fill="none"
          />

          <path
              d="M46 53 L54 53 L50 57Z"
              fill="#2f2e27"
          />

          <path
              d="M50 56 Q45 64 40 59
             M50 56 Q55 64 60 59"
              fill="none"
          />

          <path
              d="M8 49 L23 53
             M8 61 L23 60
             M78 53 L93 49
             M78 60 L93 61"
              fill="none"
          />
        </g>
      </svg>
  )
}
