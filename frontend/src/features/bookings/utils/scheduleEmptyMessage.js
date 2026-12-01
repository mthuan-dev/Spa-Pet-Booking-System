export function scheduleEmptyMessage(date, duration, now = new Date()) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
  }).formatToParts(now).map(({ type, value }) => [type, value]))
  const today = `${parts.year}-${parts.month}-${parts.day}`
  const isToday = date === today
  const minutes = Number(parts.hour) * 60 + Number(parts.minute) + Number(parts.second) / 60
  if (isToday && minutes >= 18 * 60) {
    return { isToday, title: 'MEOMEO đã hết giờ làm việc hôm nay.',
      description: 'Giờ làm việc: 08:00–18:00. Bạn chọn ngày mai hoặc một ngày khác để đặt lịch cho bé nhé.' }
  }
  // Keep these start times aligned with BookingWorkflowService.slots.
  const starts = [480, 540, 600, 660, 780, 840, 900, 960]
  if (isToday && !starts.some((start) => start >= minutes && start + duration <= 1080)) {
    return { isToday, title: 'Hôm nay không còn giờ phù hợp để nhận bé.',
      description: 'Các giờ nhận lịch phù hợp đã qua hoặc không còn đủ thời gian hoàn tất dịch vụ trước 18:00. Bạn chọn ngày khác nhé.' }
  }
  return { isToday, title: isToday ? 'Hôm nay không còn lịch trống phù hợp.' : 'Ngày này không còn lịch trống phù hợp.',
    description: 'Chưa có khung giờ và chuyên viên phù hợp với thời lượng dịch vụ bạn chọn. Bạn thử chọn ngày khác nhé.' }
}
