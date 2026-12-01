import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import AddPetModal from '../../features/bookings/components/create/AddPetModal.jsx'
import arrowLeftIcon from '../../assets/icons/booking/arrow-left.svg'
import arrowRightIcon from '../../assets/icons/booking/arrow-right.svg'
import BookingStepper from '../../features/bookings/components/create/BookingStepper.jsx'
import BookingSummary from '../../features/bookings/components/create/BookingSummary.jsx'
import BookingSuccess from '../../features/bookings/components/create/BookingSuccess.jsx'
import BookingReviewStep from '../../features/bookings/components/create/BookingReviewStep.jsx'
import PetSelectionStep from '../../features/bookings/components/create/PetSelectionStep.jsx'
import ScheduleSelectionStep from '../../features/bookings/components/create/ScheduleSelectionStep.jsx'
import ServiceSelectionStep from '../../features/bookings/components/create/ServiceSelectionStep.jsx'
import { ROUTES } from '../../app/routes/routePaths.js'
import { bookingService } from '../../features/bookings/api/bookingService.js'
import { redirectToVnpay } from '../../features/bookings/utils/vnpayPayment.js'
import { customerService } from '../../features/profile/api/customerService.js'
import { petService } from '../../features/pets/api/petService.js'
import { serviceService } from '../../features/catalog/api/serviceService.js'
import { isServiceAvailableForPet } from '../../features/bookings/utils/serviceAvailability.js'
import { getTotalDuration, addMinutesToTime, formatDuration } from '../../features/bookings/utils/bookingDuration.js'
import { todayIsoDate } from '../../features/bookings/utils/bookingDate.js'
import { getBookingTotalPrice, getServicePrice } from '../../features/bookings/utils/bookingPrice.js'
import '../../features/bookings/styles/booking.css'

const INITIAL_DRAFT = {
  petId: null,
  selectedServiceIds: [],
  date: todayIsoDate(),
  startTime: null,
  endTime: null,
  employeeId: null,
  note: '',
  paymentMethod: null,
}

function createPayload({ draft }) {
  return {
    petId: draft.petId,
    employeeId: draft.employeeId,
    appointmentDate: draft.date,
    startTime: draft.startTime,
    serviceIds: [...draft.selectedServiceIds],
    note: draft.note.trim(),
    paymentMethod: draft.paymentMethod,
  }
}

export default function BookingPage() {
  const navigate = useNavigate()
  const submissionLock = useRef(false)
  const checkoutRef = useRef(null)
  const holdRef = useRef(null)
  const mounted = useRef(false)
  const [searchParams] = useSearchParams()
  const [activeStep, setActiveStep] = useState(0)
  const [draft, setDraft] = useState(INITIAL_DRAFT)
  const [pets, setPets] = useState([])
  const [services, setServices] = useState([])
  const [customer, setCustomer] = useState(null)
  const [resourceState, setResourceState] = useState('loading')
  const [resourceError, setResourceError] = useState('')
  const [stepError, setStepError] = useState('')
  const [isPetModalOpen, setIsPetModalOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [holdDeadline, setHoldDeadline] = useState(null)
  const [bookingResult, setBookingResult] = useState(null)
  const [availableEmployees, setAvailableEmployees] = useState([])
  const stepContentRef = useRef(null)
  const preselectedService = searchParams.get('serviceId')
  const preselectedServiceId = preselectedService?.trim() ? Number(preselectedService) : null

  const releaseHold = useCallback(() => {
    const hold = holdRef.current
    holdRef.current = null
    if (hold) bookingService.releaseSchedule(hold).catch(() => {})
  }, [])

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      if (!submissionLock.current) releaseHold()
    }
  }, [releaseHold])

  useEffect(() => {
    if (!holdDeadline || activeStep !== 3 || isSubmitting || bookingResult) return
    const timer = window.setTimeout(() => {
      releaseHold()
      setHoldDeadline(null)
      setAvailableEmployees([])
      setDraft((current) => ({ ...current, startTime: null, endTime: null, employeeId: null }))
      setActiveStep(2)
      setStepError('Lượt giữ chỗ đã hết hạn. Bạn chọn lại lịch nhé.')
    }, Math.max(0, holdDeadline - Date.now()))
    return () => window.clearTimeout(timer)
  }, [activeStep, bookingResult, holdDeadline, isSubmitting, releaseHold])

  useEffect(() => {
    function resumePage(event) {
      if (!event.persisted) return
      submissionLock.current = false
      setIsSubmitting(false)
      // Returning from the gateway must not present a form that creates a second booking.
      if (checkoutRef.current) navigate(ROUTES.BOOKING_DETAIL(checkoutRef.current), { replace: true })
    }
    window.addEventListener('pageshow', resumePage)
    return () => window.removeEventListener('pageshow', resumePage)
  }, [navigate])

  useEffect(() => {
    let current = true
    Promise.all([
      petService.getMyPets(),
      serviceService.getAvailableServices(),
      customerService.getCurrentCustomer(),
    ]).then(([petList, serviceList, currentCustomer]) => {
      if (!current) return
      setPets(petList)
      setServices(serviceList)
      setCustomer(currentCustomer)
      setDraft((existing) => ({
        ...existing,
        petId: existing.petId ?? petList[0]?.id ?? null,
        selectedServiceIds: existing.selectedServiceIds.length
          ? existing.selectedServiceIds
          : Number.isSafeInteger(preselectedServiceId) && serviceList.some((service) => service.id === preselectedServiceId
            && isServiceAvailableForPet(service, petList.find((item) => item.id === existing.petId) ?? petList[0]))
            ? [preselectedServiceId]
            : [],
      }))
      setResourceState('ready')
    }).catch(() => {
      if (!current) return
      setResourceError('Chưa tải được thông tin đặt lịch. Bạn thử tải lại trang nhé.')
      setResourceState('error')
    })
    return () => { current = false }
  }, [preselectedService])

  const pet = pets.find((item) => item.id === draft.petId) ?? null
  const selectedItems = useMemo(() => services
    .filter((service) => draft.selectedServiceIds.includes(service.id))
    .map((service) => ({ ...service, priceVnd: getServicePrice(service, pet) })), [services, draft.selectedServiceIds, pet])
  const totalDuration = getTotalDuration(selectedItems)
  const totalPrice = getBookingTotalPrice(selectedItems, pet)
  const selectedEmployee = availableEmployees.find((item) => item.id === draft.employeeId) ?? null

  const updateDraft = useCallback((updates) => {
    setDraft((current) => ({ ...current, ...updates }))
    setStepError('')
  }, [])

  const applyTime = useCallback((time) => {
    setAvailableEmployees([])
    updateDraft({
      startTime: time,
      endTime: time ? addMinutesToTime(time, totalDuration) : null,
      employeeId: null,
    })
  }, [totalDuration, updateDraft])

  const selectTime = useCallback((time) => {
    if (!submissionLock.current) applyTime(time)
  }, [applyTime])
  const selectEmployee = useCallback((employeeId) => {
    if (!submissionLock.current) updateDraft({ employeeId })
  }, [updateDraft])
  const closePetModal = useCallback(() => setIsPetModalOpen(false), [])

  useEffect(() => {
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
    if (bookingResult) {
      const root = document.documentElement
      const previousScrollBehavior = root.style.scrollBehavior
      root.style.scrollBehavior = 'auto'
      const resetScroll = () => {
        root.scrollTop = 0
        document.body.scrollTop = 0
        window.scrollTo(0, 0)
      }
      resetScroll()
      window.requestAnimationFrame(() => {
        resetScroll()
        window.requestAnimationFrame(() => { root.style.scrollBehavior = previousScrollBehavior })
      })
      return
    }
    if (activeStep === 0) return
    stepContentRef.current?.scrollIntoView({ behavior, block: 'start' })
  }, [activeStep, bookingResult])

  function toggleService(service) {
    setDraft((current) => {
      const alreadySelected = current.selectedServiceIds.includes(service.id)
      const chosenServices = current.selectedServiceIds
        .map((id) => services.find((item) => item.id === id))
        .filter(Boolean)
      let nextIds
      if (alreadySelected) {
        nextIds = current.selectedServiceIds.filter((id) => id !== service.id)
      } else if (service.category === 'COMBO') {
        nextIds = [service.id]
      } else {
        nextIds = [
          ...current.selectedServiceIds.filter((id) => chosenServices.find((item) => item.id === id)?.category !== 'COMBO'),
          service.id,
        ]
      }
      return { ...current, selectedServiceIds: [...new Set(nextIds)] }
    })
    setStepError('')
  }

  function selectPet(petId) {
    if (petId === draft.petId) return
    const nextPet = pets.find((item) => item.id === petId)
    updateDraft({ petId, selectedServiceIds: servicesForPet(nextPet), startTime: null, endTime: null, employeeId: null })
  }

  function servicesForPet(nextPet) {
    const candidates = draft.selectedServiceIds.length
      ? draft.selectedServiceIds
      : Number.isSafeInteger(preselectedServiceId) ? [preselectedServiceId] : []
    return candidates.filter((id) => isServiceAvailableForPet(services.find((service) => service.id === id), nextPet))
  }

  function selectDate(date) {
    if (submissionLock.current) return
    setAvailableEmployees([])
    updateDraft({ date, startTime: null, endTime: null, employeeId: null })
  }

  async function savePet(input) {
    const newPet = await petService.createPet(input)
    setPets((current) => [...current, newPet])
    setDraft((current) => ({ ...current, petId: newPet.id, selectedServiceIds: servicesForPet(newPet), startTime: null, endTime: null, employeeId: null }))
    setStepError('')
    setIsPetModalOpen(false)
  }

  async function continueToNextStep() {
    if (submissionLock.current) return
    if (activeStep === 0 && !pet) return setStepError('Bạn chọn một bạn nhỏ hoặc thêm hồ sơ mới nhé.')
    if (activeStep === 1 && selectedItems.length === 0) return setStepError('Chọn ít nhất một dịch vụ để tiếp tục nhé.')
    if (activeStep === 2 && (!draft.date || !draft.startTime || !selectedEmployee)) {
      return setStepError(!draft.startTime ? 'Bạn chọn một khung giờ phù hợp nhé.' : !selectedEmployee ? 'Bạn chọn chuyên viên đồng hành nhé.' : 'Bạn chọn ngày hẹn nhé.')
    }
    if (activeStep === 2) {
      submissionLock.current = true
      setIsSubmitting(true)
      setStepError('')
      const { appointmentDate, startTime, employeeId, serviceIds } = createPayload({ draft })
      const requestedAt = Date.now()
      try {
        const hold = await bookingService.holdSchedule({ appointmentDate, startTime, employeeId, serviceIds })
        if (hold.token) {
          holdRef.current = { appointmentDate, token: hold.token }
          if (!mounted.current) return releaseHold()
          setHoldDeadline(requestedAt + hold.expiresInSeconds * 1000)
        }
        if (mounted.current) setActiveStep(3)
      } catch (error) {
        if (!mounted.current) return
        if (error.status === 409) applyTime(null)
        setStepError(error.message)
      } finally {
        submissionLock.current = false
        if (mounted.current) setIsSubmitting(false)
      }
      return
    }
    if (activeStep < 3) {
      setStepError('')
      setActiveStep((current) => current + 1)
      return
    }
    if (!draft.paymentMethod) return setStepError('Bạn chọn phương thức thanh toán nhé.')
    submitBooking()
  }

  async function submitBooking() {
    if (submissionLock.current) return
    submissionLock.current = true
    setIsSubmitting(true)
    setStepError('')
    const submissionDraft = {
      ...draft,
      pet,
      selectedItems,
      employee: selectedEmployee,
      totalDuration,
      totalPrice,
    }
    try {
      const result = await bookingService.checkout({
        ...createPayload({ draft }),
        holdToken: holdRef.current?.token,
      })
      holdRef.current = null
      setHoldDeadline(null)
      checkoutRef.current = result.booking.id
      if (draft.paymentMethod === 'VNPAY') {
        try {
          redirectToVnpay(result.booking.id, result.paymentUrl)
        } catch (redirectError) {
          navigate(ROUTES.BOOKING_DETAIL(result.booking.id), {
            replace: true, state: { paymentNotice: redirectError.message },
          })
        }
        return
      }
      setBookingResult({ booking: result.booking, draft: submissionDraft })
    } catch (error) {
      if (error.status === 409 && holdRef.current) {
        releaseHold()
        setHoldDeadline(null)
        applyTime(null)
        setActiveStep(2)
      }
      setStepError(error.message || 'Chưa gửi được lịch hẹn. Bạn thử lại sau ít phút nhé.')
    } finally {
      submissionLock.current = false
      if (!mounted.current) releaseHold()
      setIsSubmitting(false)
    }
  }

  function changeStep(step) {
    if (submissionLock.current) return
    if (step < activeStep) {
      if (activeStep === 3) {
        releaseHold()
        setHoldDeadline(null)
      }
      if (step < 2) selectTime(null)
      setStepError('')
      setActiveStep(step)
    }
  }

  const currentStepContent = () => {
    if (activeStep === 0) {
      return <PetSelectionStep pets={pets} selectedPetId={draft.petId} onSelectPet={selectPet} onAddPet={() => setIsPetModalOpen(true)} error={stepError} />
    }
    if (activeStep === 1) {
      return <ServiceSelectionStep pet={pet} services={services} selectedServiceIds={draft.selectedServiceIds} onToggleService={toggleService} priceFor={(service) => getServicePrice(service, pet)} error={stepError} />
    }
    if (activeStep === 2) {
      return <ScheduleSelectionStep date={draft.date} totalDuration={totalDuration} startTime={draft.startTime} endTime={draft.endTime} employeeId={draft.employeeId} onSelectDate={selectDate} onSelectTime={selectTime} onSelectEmployee={selectEmployee} onAvailableEmployees={setAvailableEmployees} error={stepError} />
    }
    return <BookingReviewStep customer={customer} pet={pet} items={selectedItems} employee={selectedEmployee} date={draft.date} startTime={draft.startTime} endTime={draft.endTime} totalDuration={totalDuration} totalPrice={totalPrice} note={draft.note} paymentMethod={draft.paymentMethod} onNoteChange={(note) => updateDraft({ note })} onPaymentChange={(paymentMethod) => updateDraft({ paymentMethod })} error={stepError} />
  }

  if (bookingResult) return <div className="booking-page"><div className="booking-container"><BookingSuccess booking={bookingResult.booking} draft={bookingResult.draft} /></div></div>

  return (
    <div className="booking-page">
      <div className="booking-container">
        <header className="booking-page-heading">
          <div>
            <p className="booking-page-heading__eyebrow">Đặt lịch tại MEOMEO</p>
            <h1>Đặt lịch chăm sóc</h1>
            <p>Chọn dịch vụ và thời gian hợp với bạn cùng người bạn nhỏ.</p>
          </div>
          <span className="booking-page-heading__note">Chỉ mất vài phút</span>
        </header>

        {resourceState === 'ready' && <BookingStepper activeStep={activeStep} onSelectStep={changeStep} />}

        <div className="booking-layout">
          <main className="booking-stage" ref={stepContentRef}>
            {resourceState === 'loading' && (
              <div className="booking-loading-page" role="status"><span className="booking-loading-line"><span />Đang chuẩn bị lịch hẹn của bạn…</span></div>
            )}
            {resourceState === 'error' && (
              <div className="booking-error-page" role="alert"><h2>Chưa mở được lịch hẹn</h2><p>{resourceError}</p><button className="button button--primary booking-action-button" type="button" onClick={() => window.location.assign(ROUTES.BOOKING)}>Tải lại trang</button></div>
            )}
            {resourceState === 'ready' && (
              <>
                {currentStepContent()}
                {activeStep === 3 && holdDeadline && (
                  <p role="status">Lịch được giữ tạm đến {new Date(holdDeadline).toLocaleTimeString('vi-VN')}.</p>
                )}
                {activeStep === 2 && isSubmitting && <p role="status">Đang giữ chỗ…</p>}
                <div className="booking-stage-actions">
                  {activeStep > 0 ? (
                    <button className="booking-text-button booking-stage-actions__back" type="button" onClick={() => changeStep(activeStep - 1)} disabled={isSubmitting}><img src={arrowLeftIcon} alt="" aria-hidden="true" /> Quay lại</button>
                  ) : <span />}
                  <button className="button button--primary booking-action-button booking-stage-actions__next" type="button" onClick={continueToNextStep} disabled={isSubmitting}>
                    {activeStep === 3 ? (isSubmitting ? 'Đang xác nhận…' : 'Xác nhận đặt lịch') : 'Tiếp tục'}
                    {activeStep < 3 && <img src={arrowRightIcon} alt="" aria-hidden="true" />}
                  </button>
                </div>
                <p className="booking-stage-footnote">{activeStep === 3 ? 'Bạn sẽ nhận được mã lịch hẹn ngay sau khi xác nhận.' : `Bước ${activeStep + 1} trên 4 · ${formatDuration(totalDuration) ? `Dự kiến ${formatDuration(totalDuration)}` : 'Chưa cần thanh toán'}`}</p>
              </>
            )}
          </main>

          {resourceState === 'ready' && (
            <aside className="booking-aside" aria-label="Tóm tắt lịch hẹn">
              <BookingSummary pet={pet} items={selectedItems} date={draft.date} startTime={draft.startTime} endTime={draft.endTime} employee={selectedEmployee} totalDuration={totalDuration} totalPrice={totalPrice} />
            </aside>
          )}
        </div>
      </div>
      {isPetModalOpen && <AddPetModal onClose={closePetModal} onSave={savePet} />}
    </div>
  )
}
