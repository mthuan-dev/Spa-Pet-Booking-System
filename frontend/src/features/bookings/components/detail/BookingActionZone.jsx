import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import arrowRightIcon from '../../../../assets/icons/booking/arrow-right.svg'
import { ROUTES } from '../../../../app/routes/routePaths.js'
import { getBookingActions, getPaymentDeadline } from '../../utils/bookingDetail.js'
import { bookingService } from '../../api/bookingService.js'
import { redirectToVnpay } from '../../utils/vnpayPayment.js'

function formatDate(value) {
  if (!value) return 'Ngày hẹn chưa được cập nhật'
  const date = new Date(`${value}T12:00:00`)
  if (Number.isNaN(date.getTime())) return 'Ngày hẹn chưa được cập nhật'
  return new Intl.DateTimeFormat('vi-VN', { day: 'numeric', month: 'long', year: 'numeric' }).format(date)
}

export default function BookingActionZone({ booking, onCancel, onRefresh }) {
  const [cancelExpanded, setCancelExpanded] = useState(false)
  const [cancelReason, setCancelReason] = useState('')
  const [paymentNotice, setPaymentNotice] = useState('')
  const [cancelling, setCancelling] = useState(false)
  const [cancelError, setCancelError] = useState('')
  const [paying, setPaying] = useState(false)
  const [now, setNow] = useState(() => Date.now())
  const paymentDeadline = getPaymentDeadline(booking)
  const holdExpired = Boolean(paymentDeadline && paymentDeadline.getTime() <= now)
  const actions = getBookingActions(booking, now)
  const paymentLock = useRef(false)

  // Tự ẩn nút thanh toán khi tới hạn giữ chỗ mà không cần tải lại trang.
  useEffect(() => {
    if (!paymentDeadline) return undefined
    const remaining = paymentDeadline.getTime() - Date.now()
    if (remaining <= 0) return undefined
    const timer = setTimeout(() => setNow(Date.now()), Math.min(remaining + 500, 2 ** 31 - 1))
    return () => clearTimeout(timer)
  }, [paymentDeadline?.getTime()])

  useEffect(() => {
    function resumePage() {
      paymentLock.current = false
      setPaying(false)
      onRefresh?.().catch(() => {})
    }
    window.addEventListener('pageshow', resumePage)
    return () => window.removeEventListener('pageshow', resumePage)
  }, [onRefresh])

  async function submitCancellation(event) {
    event.preventDefault()
    if (cancelling) return
    setCancelling(true)
    setCancelError('')
    try {
      await onCancel(cancelReason.trim() || null)
      setCancelExpanded(false)
      setCancelReason('')
    } catch {
      setCancelError('Chưa hủy được lịch hẹn. Bạn thử lại nhé.')
    } finally {
      setCancelling(false)
    }
  }

  async function startVnpayPayment() {
    if (paymentLock.current) return
    paymentLock.current = true

    setPaying(true)
    setPaymentNotice('')

    try {
      const result = await bookingService.createVnpayPaymentUrl(
        booking.id
      )

      redirectToVnpay(booking.id, result.paymentUrl)
    } catch (error) {
      setPaymentNotice(
        error.message ||
        'Chưa mở được thanh toán VNPay. Vui lòng thử lại.'
      )

      setPaying(false)
      paymentLock.current = false
      onRefresh?.().catch(() => {})
    }
  }

  if (booking.bookingStatus === 'CONFIRMED') return null

  return (
    <section className="booking-detail-page__actions" aria-labelledby="booking-detail-actions-title">
      <div className="booking-detail-page__action-heading">
        <div>
          <p className="booking-detail-page__field-label">Lịch hẹn của bạn</p>
          <h2 id="booking-detail-actions-title">Quản lý lịch hẹn</h2>
        </div>
      </div>

      {actions.canReschedule || actions.canPay || actions.canCancel ? (
        <div className="booking-detail-page__action-list">
          {actions.canReschedule && (
            <Link className="booking-detail-page__button booking-detail-page__button--primary booking-detail-page__button--reschedule" to={ROUTES.BOOKING_RESCHEDULE(booking.id)}>
              <span className="booking-detail-page__reschedule-label">Đổi lịch</span> <img className="booking-detail-page__action-arrow" src={arrowRightIcon} alt="" />
            </Link>
          )}
          {actions.canPay && (
            <button
              className="booking-detail-page__button booking-detail-page__button--secondary"
              type="button"
              onClick={startVnpayPayment}
              disabled={paying}
            >
              {paying ? 'Đang mở VNPay…' : booking.payment?.transactionStatus === 'FAILED' ? 'Thanh toán lại' : 'Thanh toán VNPay'}
            </button>
          )}

          {actions.canCancel && (
            <button
              className="booking-detail-page__button booking-detail-page__cancel-trigger"
              type="button"
              aria-expanded={cancelExpanded}
              aria-controls={`booking-cancel-${booking.id}`}
              onClick={() => setCancelExpanded((expanded) => !expanded)}
            >
              {cancelExpanded ? 'Đóng biểu mẫu hủy' : 'Hủy lịch'}
            </button>
          )}
        </div>
      ) : (
        <p className="booking-detail-page__action-message">
          {booking.bookingStatus === 'PENDING' && booking.paymentStatus === 'PAID'
            ? 'Lịch hẹn đã được thanh toán. Nếu cần hủy, vui lòng liên hệ MEOMEO để được hỗ trợ.'
            : booking.bookingStatus === 'CONFIRMED'
              ? 'Lịch hẹn đã được MEOMEO xác nhận.'
              : booking.bookingStatus === 'COMPLETED'
                ? 'Cảm ơn bạn đã để MEOMEO chăm sóc bé.'
                : booking.bookingStatus === 'CANCELLED'
                  ? 'Lịch hẹn này đã kết thúc.'
                  : holdExpired
                    ? 'Đã hết hạn thanh toán. Hệ thống đang kiểm tra kết quả với VNPay và vẫn giữ khung giờ cho bạn.'
                    : 'Các thao tác sẽ hiển thị khi trạng thái lịch hẹn được cập nhật.'}
        </p>
      )}

      {booking.bookingStatus === 'PENDING' && !actions.canCancel && !holdExpired && (
        <p className="booking-detail-page__payment-notice">
          Chỉ lịch chưa thanh toán và chọn thanh toán tại spa mới được tự hủy. Nếu cần hủy lịch này, vui lòng liên hệ MEOMEO để được hỗ trợ.
        </p>
      )}
      {paymentDeadline && (
        <p className="booking-detail-page__payment-notice" role="status">
          {holdExpired
            ? 'Hệ thống sẽ tự hủy và giải phóng khung giờ sau khi xác nhận chưa thanh toán. Nếu kết quả chưa rõ, lịch vẫn được giữ để kiểm tra tiếp. Nếu đã trả tiền, vui lòng không thanh toán thêm.'
            : `Vui lòng thanh toán trước ${new Intl.DateTimeFormat('vi-VN', { hour: '2-digit', minute: '2-digit' }).format(paymentDeadline)}, quá hạn lịch sẽ tự hủy.`}
        </p>
      )}
      {paymentNotice && <p className="booking-detail-page__payment-notice" role="status">{paymentNotice}</p>}

      {cancelExpanded && actions.canCancel && (
        <form className="booking-detail-page__cancel-form" id={`booking-cancel-${booking.id}`} onSubmit={submitCancellation}>
          <h3>Bạn muốn hủy lịch này?</h3>
          <p className="booking-detail-page__cancel-summary">
            <strong>{booking.pet.name || 'Bé yêu'}</strong>
            <span>{formatDate(booking.appointment.date)} · {booking.appointment.startTime}–{booking.appointment.endTime}</span>
          </p>
          <label htmlFor={`booking-cancel-reason-${booking.id}`}>Lý do hủy <span>(không bắt buộc)</span></label>
          <textarea
            id={`booking-cancel-reason-${booking.id}`}
            rows="3"
            value={cancelReason}
            onChange={(event) => setCancelReason(event.target.value)}
            placeholder="Chia sẻ lý do để MEOMEO hỗ trợ bạn tốt hơn"
          />
          <p className="booking-detail-page__cancel-warning">Hành động này không thể hoàn tác.</p>
          {cancelError && <p role="alert">{cancelError}</p>}
          <div className="booking-detail-page__cancel-actions">
            <button className="booking-detail-page__button booking-detail-page__button--quiet" type="button" onClick={() => setCancelExpanded(false)}>Giữ lịch</button>
            <button className="booking-detail-page__button booking-detail-page__button--danger" type="submit" disabled={cancelling}>Xác nhận hủy</button>
          </div>
        </form>
      )}
    </section>
  )
}
