
import { useState } from 'react'
import { Link } from 'react-router-dom'

import {
    Cat,
    PawPrint,
    Clock3,
    ArrowRight,
} from 'lucide-react'

import { useServices } from '../../catalog/hooks/useServices.js'
import { servicePhoto } from '../../catalog/data/servicePhotos.js'
import { ROUTES } from '../../../app/routes/routePaths.js'

import '../../../styles/home-services.css'

export default function ServicesSection() {
    const { data, loading, error, retry } = useServices()

    const services = (data ?? []).slice(0, 4)

    return (
        <section
            className="services-section page-gutter home-services"
            id="services"
            aria-labelledby="services-title"
        >
            {/* Heading */}

            <div className="section-heading home-services__heading">
                <div className="home-services__title">
                    <h2 id="services-title">
                        Dịch vụ cho <span>boss</span>
                    </h2>

                    <Cat
                        className="home-services__cat"
                        size={42}
                        strokeWidth={1.5}
                        aria-hidden="true"
                    />
                </div>

                <p className="home-services__intro">
                    Chọn buổi chăm vừa với bộ lông, tính cách
                    và lịch sinh hoạt của thú cưng.
                </p>
            </div>

            {/* Loading */}

            {loading && (
                <p className="home-services__status" role="status">
                    Đang tải dịch vụ...
                </p>
            )}

            {/* Error */}

            {error && (
                <div className="home-services__status" role="alert">
                    <p>{error}</p>

                    <button type="button" onClick={retry}>
                        Thử lại
                    </button>
                </div>
            )}

            {/* Empty */}

            {!loading && !error && !services.length && (
                <div className="home-services__status">
                    <PawPrint size={32} strokeWidth={1.5} />

                    <p>Chưa có dịch vụ đang mở đặt lịch.</p>
                </div>
            )}

            {/* Services */}

            {!loading && !error && services.length > 0 && (
                <>
                    <div className="home-services__grid">
                        {services.map((service) => (
                            <article
                                className="home-service-item"
                                key={service.id}
                            >
                                {/* Hình ảnh */}

                                <Link
                                    className="home-service-photo"
                                    to={ROUTES.SERVICE_DETAIL(service.id)}
                                    aria-label={`Xem ${service.name}`}
                                >
                                    <ServiceImage
                                        key={servicePhoto(service)}
                                        src={servicePhoto(service)}
                                        alt={service.name}
                                    />
                                </Link>

                                {/* Nội dung */}

                                <div className="home-service-content">
                  <span className="home-service-category">
                    {service.category === 'COMBO'
                        ? 'Gói kết hợp'
                        : 'Dịch vụ lẻ'}
                  </span>

                                    <h3 className="home-service-name">
                                        <Link
                                            to={ROUTES.SERVICE_DETAIL(service.id)}
                                        >
                                            {service.name}
                                        </Link>
                                    </h3>

                                    <p className="home-service-description">
                                        {service.description}
                                    </p>

                                    {/* Thời gian và giá */}

                                    <div className="home-service-meta">
                    <span>
                      <Clock3
                          size={15}
                          strokeWidth={1.7}
                          aria-hidden="true"
                      />

                        {service.durationMinutes} phút
                    </span>

                                        <span className="home-service-meta-dot" />

                                        <span>Giá theo cân nặng</span>
                                    </div>

                                    {/* Xem chi tiết */}

                                    <Link
                                        className="home-service-link"
                                        to={ROUTES.SERVICE_DETAIL(service.id)}
                                    >
                                        <PawPrint
                                            size={18}
                                            strokeWidth={1.6}
                                            aria-hidden="true"
                                        />

                                        <span>Xem chi tiết</span>

                                        <ArrowRight
                                            size={16}
                                            strokeWidth={1.7}
                                            aria-hidden="true"
                                        />
                                    </Link>
                                </div>
                            </article>
                        ))}
                    </div>

                    {/* Xem tất cả */}

                    <div className="home-services__footer">
                        <Link
                            className="home-services__all"
                            to={ROUTES.SERVICES}
                        >
                            Khám phá tất cả dịch vụ

                            <ArrowRight
                                size={19}
                                strokeWidth={1.7}
                                aria-hidden="true"
                            />
                        </Link>
                    </div>
                </>
            )}
        </section>
    )
}

/* Ảnh dự phòng khi hình dịch vụ bị lỗi */

function ServiceImage({ src, alt }) {
    const [failed, setFailed] = useState(false)

    if (!src || failed) {
        return (
            <div
                className="home-service-placeholder"
                role="img"
                aria-label={`Chưa có ảnh: ${alt}`}
            >
                <Cat size={64} strokeWidth={1.2} aria-hidden="true" />
                <PawPrint
                    size={23}
                    strokeWidth={1.4}
                    aria-hidden="true"
                />
            </div>
        )
    }

    return (
        <img
            src={src}
            alt={alt}
            loading="lazy"
            decoding="async"
            width="1280"
            height="850"
            onError={() => setFailed(true)}
        />
    )
}
