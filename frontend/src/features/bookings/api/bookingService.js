import { bookingApi } from '../../../api/bookingApi.js'
import { mapBookingResponse } from '../mappers/bookingMapper.js'
import { imageUrl } from '../../../api/imageUrl.js'
function model(row) {
  if (row.pet?.imageUrl) row.pet.imageUrl = imageUrl(row.pet.imageUrl)
  const payment = row.payments?.findLast(p => p.transactionStatus === 'SUCCESS') || row.payments?.at(-1)
  return mapBookingResponse({ ...row, payment })
}
export const bookingService = {
  holdSchedule(draft) {
    return bookingApi('/holds', { method: 'POST', body: JSON.stringify(draft) })
  },
  releaseSchedule({ appointmentDate, token }) {
    return bookingApi('/holds', {
      method: 'DELETE', body: JSON.stringify({ appointmentDate, token }), keepalive: true,
    })
  },
  async checkout(draft) {
    const result = await bookingApi('/checkout', { method: 'POST', body: JSON.stringify(draft) })
    return { booking: model(result.booking), paymentUrl: result.paymentUrl }
  },
  async confirmVnpayReturn(parameters) {
    return model(await bookingApi('/vnpay/return', { method: 'POST', body: JSON.stringify(parameters) }))
  },
  async getMyBookings() { return (await bookingApi('/bookings')).map(model) },
  async getBookingById(id) {
    try { return model(await bookingApi('/bookings/' + id)) }
    catch (error) { if (error.status === 404) return null; throw error }
  },
  async createBooking(draft) { return model(await bookingApi('/bookings', { method: 'POST', body: JSON.stringify(draft) })) },
  async cancelBooking(id, reason) { return model(await bookingApi(`/bookings/${id}/cancel`, { method: 'POST', body: JSON.stringify({ reason }) })) },
  async rescheduleBooking(id, request) { return model(await bookingApi(`/bookings/${id}/reschedule`, { method: 'PUT', body: JSON.stringify(request) })) },
  async reviewBooking(id, review) { return model(await bookingApi(`/bookings/${id}/review`, { method: 'POST', body: JSON.stringify(review) })) },
  async createVnpayPaymentUrl(id) {
    return bookingApi(`/bookings/${id}/vnpay`, {
      method: 'POST',
    })
  },
  async reconcileVnpayPayment(id) {
    return bookingApi(`/bookings/${id}/vnpay/reconcile`, {
      method: 'POST',
    })
  },
}
