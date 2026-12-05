
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Clock3, ArrowUpRight } from 'lucide-react'

import { useServices } from '../../features/catalog/hooks/useServices.js'
import ServiceState from '../../features/catalog/components/ServiceState.jsx'
import { ROUTES } from '../../app/routes/routePaths.js'
import { formatVnd } from '../../features/bookings/utils/bookingPrice.js'
import { servicePhoto } from '../../features/catalog/data/servicePhotos.js'


import '../../styles/services-meomeo.css'

function normalizeSearch(value) {
    return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim()
}

export default function ServicesPage() {
    const [searchParams, setSearchParams] = useSearchParams()
    const query = (searchParams.get('q') ?? '').trim()
    const normalizedQuery = normalizeSearch(query)
    const { data, loading, error, retry } = useServices()

    const [category, setCategory] = useState('ALL')

    const services = (data ?? []).filter(
        (service) =>
            (category === 'ALL' || service.category === category) &&
            normalizeSearch(service.name ?? '').includes(normalizedQuery),
    )

    return (
        <div className="service-catalog meomeo-services">

            {/* Heading */}
            <header className="catalog-heading">
                <div className="catalog-heading-content">
                    <h1>
                        Tắm thơm, tỉa xinh
                        <br />
                        cho <span>bé yêu!</span>
                    </h1>

                    <p>
                        Các dịch vụ chăm sóc dành cho chó và mèo
                        tại MEOMEO.
                    </p>
                </div>

                <div className="catalog-mascot">
                    <CatMascot />
                </div>
            </header>

            {/* Bộ lọc dịch vụ */}
            {query && (
                <p className="catalog-search-summary" role="status">
                    Kết quả tìm kiếm cho: <strong>“{query}”</strong>{' '}
                    <button type="button" onClick={() => {
                        setCategory('ALL')
                        setSearchParams((params) => { params.delete('q'); return params })
                    }}>Xóa tìm kiếm</button>
                </p>
            )}

            <div className="catalog-toolbar">
                <div
                    className="catalog-filters"
                    role="group"
                    aria-label="Lọc loại dịch vụ"
                >
                    {[
                        ['ALL', 'Tất cả'],
                        ['SINGLE', 'Dịch vụ lẻ'],
                        ['COMBO', 'Gói kết hợp'],
                    ].map(([value, label]) => (
                        <button
                            type="button"
                            key={value}
                            aria-pressed={category === value}
                            onClick={() => setCategory(value)}
                        >
                            {label}
                        </button>
                    ))}
                </div>

                {!loading && !error && (
                    <span
                        className="catalog-count"
                        role="status"
                    >
            {services.length} dịch vụ
          </span>
                )}
            </div>

            {/* Danh sách dịch vụ */}
            {loading || error ? (
                <ServiceState
                    loading={loading}
                    error={error}
                    retry={retry}
                />
            ) : services.length ? (
                <div className="catalog-grid">
                    {services.map((service, index) => {
                        const prices = (service.priceBands ?? [])
                            .map((band) => band.priceVnd)
                            .filter(
                                (price) =>
                                    Number.isFinite(price) && price >= 0,
                            )

                        const minPrice = prices.length
                            ? Math.min(...prices)
                            : null

                        return (
                            <article
                                className="catalog-item"
                                key={service.id}
                            >
                                {/* Hình ảnh dịch vụ */}
                                <Link
                                    className="catalog-photo"
                                    to={ROUTES.SERVICE_DETAIL(service.id)}
                                    aria-label={`Xem ${service.name}`}
                                >
                                    <img
                                        src={servicePhoto(service)}
                                        alt={service.name}
                                        width="1280"
                                        height="850"
                                        loading={
                                            index > 1 ? 'lazy' : 'eager'
                                        }
                                    />
                                </Link>

                                <div className="catalog-item-content">

                                    {/* Danh mục và thời gian */}
                                    <div className="catalog-item-meta">
                    <span className="catalog-category">
                      {service.category === 'COMBO'
                          ? 'Gói kết hợp'
                          : 'Dịch vụ lẻ'}
                    </span>

                                        <span className="catalog-duration">
                      <Clock3
                          size={15}
                          strokeWidth={1.6}
                      />

                                            {service.durationMinutes} phút
                    </span>
                                    </div>

                                    {/* Tên dịch vụ */}
                                    <div className="catalog-item-heading">
                                        <h2>
                                            <Link
                                                to={ROUTES.SERVICE_DETAIL(
                                                    service.id,
                                                )}
                                            >
                                                {service.name}
                                            </Link>
                                        </h2>
                                    </div>

                                    {/* Mô tả */}
                                    <p className="catalog-description">
                                        {service.description}
                                    </p>

                                    {/* Giá và nút chi tiết */}
                                    <div className="catalog-item-bottom">
                                        <div className="catalog-price">
                                            {minPrice !== null ? (
                                                <>
                                                    <span>Giá từ</span>

                                                    <strong>
                                                        {formatVnd(minPrice)}
                                                    </strong>
                                                </>
                                            ) : (
                                                <strong>Liên hệ</strong>
                                            )}
                                        </div>

                                        <Link
                                            className="catalog-link"
                                            to={ROUTES.SERVICE_DETAIL(
                                                service.id,
                                            )}
                                        >
                                            Xem chi tiết

                                            <ArrowUpRight
                                                size={17}
                                                strokeWidth={1.8}
                                            />
                                        </Link>
                                    </div>
                                </div>
                            </article>
                        )
                    })}
                </div>
            ) : (
                /* Không có dịch vụ */
                <div className="catalog-state catalog-empty">
                    <div className="catalog-empty-mascot">
                        <CatMascot />
                    </div>

                    <h2>Chưa có dịch vụ phù hợp</h2>

                    <p>
                        Bạn thử xem loại dịch vụ khác nhé.
                    </p>

                    <button
                        type="button"
                        className="catalog-button catalog-button--secondary"
                        onClick={() => {
                            setCategory('ALL')
                            setSearchParams((params) => { params.delete('q'); return params })
                        }}
                    >
                        Xem tất cả dịch vụ
                    </button>
                </div>
            )}
        </div>
    )
}

/* Mascot mèo vàng MEOMEO */

function CatMascot() {
    return (
        <svg
            viewBox="0 0 180 170"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="catalog-cat"
        >
            {/* Bóng dưới chân mèo */}
            <ellipse
                cx="91"
                cy="157"
                rx="57"
                ry="6"
                fill="#f1e4c6"
            />

            <g
                stroke="#2F2E27"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                {/* Đuôi */}
                <path
                    d="M126 144
             C168 145 172 111 156 109
             C144 107 146 119 153 121"
                    fill="none"
                    strokeWidth="10"
                />

                <path
                    d="M126 144
             C168 145 172 111 156 109
             C144 107 146 119 153 121"
                    fill="none"
                    stroke="#FBC551"
                    strokeWidth="6"
                />

                {/* Thân */}
                <path
                    d="M55 106
             Q39 146 61 154
             L120 154
             Q142 146 125 106Z"
                    fill="#FBC551"
                />

                {/* Đầu */}
                <path
                    d="M32 65
             L29 19
             Q29 8 38 15
             L65 36
             Q90 28 115 36
             L142 15
             Q151 8 151 19
             L148 65
             Q168 94 142 113
             Q90 141 38 113
             Q12 94 32 65Z"
                    fill="#FBC551"
                />

                {/* Bên trong tai */}
                <path
                    d="M39 26
             L42 48
             L56 39Z
             M141 26
             L138 48
             L124 39Z"
                    fill="#FFF0CC"
                    stroke="none"
                />

                {/* Vằn trên trán */}
                <path
                    d="M75 36 L78 51
             M90 34 L90 53
             M105 36 L102 51"
                    stroke="#B77B25"
                    strokeWidth="6"
                    fill="none"
                />

                {/* Mắt */}
                <path
                    d="M51 78 Q59 68 67 78
             M113 78 Q121 68 129 78"
                    fill="none"
                    strokeWidth="3"
                />

                {/* Mũi */}
                <path
                    d="M84 87 Q90 83 96 87
             L90 92Z"
                    fill="#2F2E27"
                />

                {/* Miệng */}
                <path
                    d="M90 92 Q84 101 77 95
             M90 92 Q96 101 103 95"
                    fill="none"
                />

                {/* Râu */}
                <path
                    d="M19 84 L41 89
             M18 99 L41 98
             M139 89 L161 84
             M139 98 L162 99"
                    fill="none"
                />

                {/* Chân */}
                <path
                    d="M76 133 L76 153
             M104 133 L104 153"
                    fill="none"
                />

                <path
                    d="M60 148 L60 153
             M67 148 L67 153
             M113 148 L113 153
             M120 148 L120 153"
                    fill="none"
                    strokeWidth="1.8"
                />
            </g>
        </svg>
    )
}
