import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ROUTES } from '../../app/routes/routePaths.js'
import { serviceService } from '../../features/catalog/api/serviceService.js'
import { servicePhoto } from '../../features/catalog/data/servicePhotos.js'

function normalize(value) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().trim()
}

export default function ServiceSearch({ onNavigate }) {
  const location = useLocation()
  const navigate = useNavigate()
  const rootRef = useRef(null)
  const [query, setQuery] = useState(() => new URLSearchParams(location.search).get('q') ?? '')
  const [open, setOpen] = useState(false)
  const [requested, setRequested] = useState(false)
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [activeIndex, setActiveIndex] = useState(-1)
  const search = normalize(query)
  const matches = search ? services.filter(service => normalize(service.name ?? '').includes(search)) : []
  const expanded = open && Boolean(search)

  useEffect(() => {
    setQuery(new URLSearchParams(location.search).get('q') ?? '')
    setOpen(false)
    setActiveIndex(-1)
  }, [location.pathname, location.search])

  useEffect(() => {
    if (!requested) return undefined
    let active = true
    setLoading(true)
    setError(false)
    serviceService.getAvailableServices()
      .then(data => { if (active) setServices(data) })
      .catch(() => { if (active) setError(true) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [requested, attempt])

  useEffect(() => {
    if (!open) return undefined
    const dismiss = event => {
      if (!rootRef.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [open])

  useEffect(() => {
    if (expanded && activeIndex >= 0) {
      document.getElementById(`service-search-option-${activeIndex}`)?.scrollIntoView({ block: 'nearest' })
    }
  }, [activeIndex, expanded])

  function close() {
    setOpen(false)
    setActiveIndex(-1)
    onNavigate?.()
  }

  function submit(event) {
    event.preventDefault()
    close()
    navigate(query.trim() ? `${ROUTES.SERVICES}?${new URLSearchParams({ q: query.trim() })}` : ROUTES.SERVICES)
  }

  function onKeyDown(event) {
    if (event.key === 'Escape') {
      setOpen(false)
      setActiveIndex(-1)
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      setOpen(true)
      if (matches.length) setActiveIndex(index => event.key === 'ArrowDown'
        ? (index + 1) % matches.length
        : (index <= 0 ? matches.length - 1 : index - 1))
    } else if (event.key === 'Enter' && expanded && activeIndex >= 0 && matches[activeIndex]) {
      event.preventDefault()
      navigate(ROUTES.SERVICE_DETAIL(matches[activeIndex].id))
      close()
    }
  }

  return (
    <form className="header-search" role="search" aria-label="Tìm dịch vụ" onSubmit={submit} ref={rootRef}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false) }}>
      <input type="search" name="q" role="combobox" aria-label="Tên dịch vụ cần tìm"
        aria-autocomplete="list" aria-expanded={expanded} aria-controls="service-search-results"
        aria-activedescendant={expanded && activeIndex >= 0 ? `service-search-option-${activeIndex}` : undefined}
        autoComplete="off" placeholder="Tìm kiếm dịch vụ..." value={query}
        onFocus={() => { setRequested(true); setOpen(true) }}
        onChange={event => { setQuery(event.target.value); setOpen(true); setActiveIndex(-1) }}
        onKeyDown={onKeyDown} />
      <button type="submit" aria-label="Tìm kiếm dịch vụ">
        <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 4 4" />
        </svg>
      </button>
      {expanded && <div className="header-search__dropdown">
        <p className="header-search__status" role="status">
          {loading ? 'Đang tìm dịch vụ…' : error ? 'Chưa tải được dịch vụ.' : matches.length ? `${matches.length} dịch vụ phù hợp` : 'Không tìm thấy dịch vụ phù hợp.'}
        </p>
        {error && <button className="header-search__retry" type="button" onClick={() => setAttempt(value => value + 1)}>Thử lại</button>}
        <ul id="service-search-results" role="listbox" aria-label="Dịch vụ phù hợp" aria-busy={loading}>
          {!loading && !error && matches.map((service, index) => (
            <li key={service.id} role="presentation">
              <Link id={`service-search-option-${index}`} role="option" aria-selected={activeIndex === index}
                className="header-search__result" to={ROUTES.SERVICE_DETAIL(service.id)} onClick={close}>
                <span className="header-search__image">
                  {servicePhoto(service) && <img src={servicePhoto(service)} alt="" loading="lazy" onError={event => { event.currentTarget.hidden = true }} />}
                </span>
                <span>{service.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>}
    </form>
  )
}
