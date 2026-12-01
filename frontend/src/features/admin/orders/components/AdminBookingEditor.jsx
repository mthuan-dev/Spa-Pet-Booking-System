import { Alert, Button, Card, DatePicker, Descriptions, Empty, Form, Input, Select, Space, Table, Tag, Typography } from 'antd';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { useState } from 'react';
import { getBookingActions } from '~/features/bookings/utils/bookingDetail.js';
import { getTotalDuration, addMinutesToTime } from '~/features/bookings/utils/bookingDuration.js';
import { getServicePrice, formatVnd } from '~/features/bookings/utils/bookingPrice.js';
import { serviceService } from '~/features/catalog/api/serviceService.js';
import { convertToVnCurrency } from '~/utils/convert.js';
import { getOrderSlots, getOrderStaff, updateOrder } from '../api/get-orders.js';

function isFutureAppointment(booking) {
  const appointment = new Date(`${booking.appointment.date}T${booking.appointment.startTime}:00+07:00`);
  return !Number.isNaN(appointment.getTime()) && appointment.getTime() > Date.now();
}

export default function AdminBookingEditor({ booking, onCancel, onSaved }) {
  const [date, setDate] = useState(() => dayjs(booking.appointment.date));
  const [startTime, setStartTime] = useState(booking.appointment.startTime);
  const [employeeId, setEmployeeId] = useState(booking.employee.id);
  const [serviceIds, setServiceIds] = useState(() => booking.paymentStatus === 'PAID'
    ? booking.services.map((service) => service.serviceId)
    : booking.services.filter((service) => !service.cancelled).map((service) => service.serviceId));
  const [cancelledServiceIds, setCancelledServiceIds] = useState(
    booking.services.filter((service) => service.cancelled).map((service) => service.serviceId),
  );
  const [paymentStatuses, setPaymentStatuses] = useState(() => Object.fromEntries(
    booking.payments.map((payment) => [payment.id, payment.transactionStatus]),
  ));
  const [status, setStatus] = useState(booking.bookingStatus);
  const [note, setNote] = useState(booking.note || '');
  const [saveError, setSaveError] = useState('');
  const [saving, setSaving] = useState(false);
  const paid = booking.paymentStatus === 'PAID';
  const originalCancelledIds = booking.services
    .filter((service) => service.cancelled)
    .map((service) => service.serviceId);
  const originalServiceIds = paid
    ? booking.services.map((service) => service.serviceId)
    : booking.services.filter((service) => !service.cancelled).map((service) => service.serviceId);
  const serviceChanged = paid
    ? cancelledServiceIds.length !== originalCancelledIds.length
      || cancelledServiceIds.some((id) => !originalCancelledIds.includes(id))
    : serviceIds.length !== originalServiceIds.length
      || serviceIds.some((id) => !originalServiceIds.includes(id));
  const isCashPayment = booking.payment?.method === 'CASH'
    && booking.payments.length > 0
    && booking.payments.every((payment) => payment.method === 'CASH');
  const canEditPaymentStatus = ['PENDING', 'CONFIRMED'].includes(booking.bookingStatus)
    && booking.payments.length > 0
    && status !== 'CANCELLED'
    && !serviceChanged;
  const paymentUpdates = booking.payments
    .filter((payment) => paymentStatuses[payment.id] !== payment.transactionStatus)
    .map((payment) => ({ paymentId: payment.id, status: paymentStatuses[payment.id] }));
  const paymentStatusChanged = paymentUpdates.length > 0;
  const canEditSchedule = getBookingActions(booking).canReschedule
    && isFutureAppointment(booking);
  const canEditConfirmedServices = booking.bookingStatus === 'CONFIRMED'
    && booking.paymentStatus === 'UNPAID'
    && isCashPayment
    && isFutureAppointment(booking);
  const canCancelPaidServices = paid
    && ['PENDING', 'CONFIRMED'].includes(booking.bookingStatus)
    && isFutureAppointment(booking);
  const canEditServices = (paid ? canCancelPaidServices : canEditSchedule || canEditConfirmedServices)
    && !paymentStatusChanged;
  const canAddServices = booking.paymentStatus === 'UNPAID' && isCashPayment;

  const catalogQuery = useQuery({
    queryKey: ['admin-order-service-catalog'],
    queryFn: () => serviceService.getAvailableServices(),
    enabled: canEditServices && !paid,
  });
  const catalog = catalogQuery.data ?? [];
  const petForPricing = {
    type: booking.pet.type,
    species: booking.pet.species,
    weightKg: booking.pet.weight,
  };
  const serviceById = new Map(catalog.map((service) => [service.id, service]));
  const bookingServiceById = new Map(booking.services.map((service) => [service.serviceId, service]));
  const currentDate = date?.format('YYYY-MM-DD');
  const startOfToday = dayjs().startOf('day');
  const firstAllowedDate = startOfToday.add(1, 'day');
  const lastAllowedDate = startOfToday.add(14, 'day');
  const dateIsInWindow = date
    && !date.isBefore(firstAllowedDate, 'day')
    && !date.isAfter(lastAllowedDate, 'day');

  const selectedServices = serviceIds.map((id) => {
    const catalogService = serviceById.get(id);
    if (catalogService) return catalogService;
    const existing = bookingServiceById.get(id);
    return existing ? { id, name: existing.name, durationMinutes: existing.durationMinutes } : null;
  }).filter(Boolean);
  const cancelledSet = new Set(cancelledServiceIds);
  const activeServices = paid
    ? booking.services.filter((service) => !service.cancelled && !cancelledSet.has(service.serviceId))
    : selectedServices;
  const duration = getTotalDuration(activeServices);
  const endTime = startTime ? addMinutesToTime(startTime, duration) : '';
  const slotsQuery = useQuery({
    queryKey: ['admin-order-slots', booking.id, currentDate, duration],
    queryFn: () => getOrderSlots(booking.id, currentDate, duration),
    enabled: canEditSchedule && Boolean(dateIsInWindow) && duration > 0,
  });
  const staffQuery = useQuery({
    queryKey: ['admin-order-staff', booking.id, currentDate, startTime, endTime],
    queryFn: () => getOrderStaff(booking.id, currentDate, startTime, endTime),
    enabled: canEditSchedule && Boolean(dateIsInWindow) && Boolean(startTime) && duration > 0,
  });
  const slots = slotsQuery.data ?? [];
  const staff = staffQuery.data ?? [];
  const currentEmployee = { id: booking.employee.id, name: booking.employee.name };
  const isOriginalSlot = currentDate === booking.appointment.date
    && startTime === booking.appointment.startTime
    && endTime === booking.appointment.endTime;
  const employees = staff.some((member) => member.id === currentEmployee.id)
    ? staff
    : isOriginalSlot ? [...staff, currentEmployee] : staff;
  const serviceOptions = catalog
    .filter((service) => service.prices?.some((price) => (
      price.loaithucung === petForPricing.type
      && petForPricing.weightKg > price.cannangtu
      && petForPricing.weightKg <= price.cannangden
    )))
    .filter((service) => canAddServices || serviceIds.includes(service.id))
    .map((service) => ({
      value: service.id,
      label: `${service.name} · ${service.durationMinutes} phút · ${formatVnd(getServicePrice(service, petForPricing))}`,
      category: service.category,
    }));
  const unavailableOptions = booking.services
    .filter((service) => !serviceOptions.some((option) => option.value === service.serviceId))
    .filter((service) => canAddServices || !service.cancelled || serviceIds.includes(service.serviceId))
    .map((service) => ({ value: service.serviceId, label: `${service.name} (không còn phục vụ)` }));
  const estimatedTotal = selectedServices.reduce((total, service) => {
    const existing = bookingServiceById.get(service.id);
    return total + (existing ? existing.price : getServicePrice(service, petForPricing));
  }, 0);
  const displayedServices = paid
    ? booking.services
    : [
      ...booking.services,
      ...selectedServices
        .filter((service) => !bookingServiceById.has(service.id))
        .map((service) => ({
          bookingDetailId: `new-${service.id}`,
          serviceId: service.id,
          name: service.name,
          durationMinutes: service.durationMinutes,
          price: getServicePrice(service, petForPricing),
          cancelled: false,
        })),
    ].map((service) => ({
      ...service,
      cancelled: !serviceIds.includes(service.serviceId),
    }));
  const statusOptions = [
    { value: booking.bookingStatus, label: booking.bookingStatus },
    ...(booking.bookingStatus === 'PENDING'
      ? [{ value: 'CONFIRMED', label: 'CONFIRMED' }]
      : []),
    ...(booking.bookingStatus === 'CONFIRMED'
      ? [{ value: 'COMPLETED', label: 'COMPLETED', disabled: booking.paymentStatus !== 'PAID' }]
      : []),
    ...(['PENDING', 'CONFIRMED'].includes(booking.bookingStatus)
      ? [{ value: 'CANCELLED', label: 'CANCELLED' }]
      : []),
  ];

  const updateServices = (nextIds) => {
    if (!nextIds.length) {
      setSaveError('Lịch hẹn phải có ít nhất một dịch vụ.');
      return;
    }
    const nextOptions = nextIds.map((id) => serviceOptions.find((option) => option.value === id));
    if (nextIds.length > 1 && nextOptions.some((option) => option?.category === 'COMBO')) {
      setSaveError('Combo phải được đặt riêng, không thể ghép với dịch vụ khác.');
      return;
    }
    setSaveError('');
    setServiceIds(nextIds);
  };

  const changeDate = (nextDate) => {
    setDate(nextDate);
    setStartTime(null);
    setEmployeeId(null);
    setSaveError('');
  };

  const changeTime = (nextTime) => {
    setStartTime(nextTime);
    setEmployeeId(null);
    setSaveError('');
  };

  async function save() {
    setSaving(true);
    setSaveError('');
    try {
      const updated = await updateOrder(booking.id, {
        status,
        date: currentDate,
        startTime,
        employeeId,
        serviceIds,
        cancelledServiceIds: paid ? cancelledServiceIds : [],
        paymentUpdates,
        note,
      });
      onSaved(updated);
    } catch (error) {
      setSaveError(error.response?.data?.detail || error.message || 'Không thể lưu thay đổi.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card className="admin-order-editor">
      <Form layout="vertical">
        <Descriptions bordered column={{ xs: 1, sm: 2 }} className="mb-4">
          <Descriptions.Item label="Mã đặt lịch">{booking.code}</Descriptions.Item>
          <Descriptions.Item label="Trạng thái">
            <Select
              className="admin-order-editor__field"
              value={status}
              options={statusOptions}
              onChange={setStatus}
              disabled={['COMPLETED', 'CANCELLED'].includes(booking.bookingStatus)}
            />
          </Descriptions.Item>
          <Descriptions.Item label="Khách hàng">{booking.contact.name}</Descriptions.Item>
          <Descriptions.Item label="Số điện thoại">{booking.contact.phone}</Descriptions.Item>
          <Descriptions.Item label="Email">{booking.contact.email || '—'}</Descriptions.Item>
          <Descriptions.Item label="Thú cưng">
            {[booking.pet.name, booking.pet.species, booking.pet.breed, booking.pet.weight ? `${booking.pet.weight} kg` : null]
              .filter(Boolean).join(' · ')}
          </Descriptions.Item>
          <Descriptions.Item label="Ngày hẹn">
            <DatePicker
              className="admin-order-editor__field"
              format="DD/MM/YYYY"
              allowClear={false}
              value={date}
              onChange={changeDate}
              disabled={!canEditSchedule}
              disabledDate={(value) => value.isBefore(firstAllowedDate, 'day') || value.isAfter(lastAllowedDate, 'day')}
            />
          </Descriptions.Item>
          <Descriptions.Item label={`Giờ hẹn${endTime ? ` · kết thúc ${endTime}` : ''}`}>
            <Select
              className="admin-order-editor__field"
              value={startTime || undefined}
              placeholder="Chọn khung giờ"
              loading={slotsQuery.isFetching}
              disabled={!canEditSchedule || !dateIsInWindow || slotsQuery.isError}
              options={Array.from(new Set([...slots, ...(startTime ? [startTime] : [])])).map((time) => ({ value: time, label: time }))}
              onChange={changeTime}
            />
          </Descriptions.Item>
          <Descriptions.Item label="Nhân viên">
            <Select
              className="admin-order-editor__field"
              value={employeeId || undefined}
              placeholder="Chọn nhân viên"
              loading={staffQuery.isFetching}
              disabled={!canEditSchedule || !startTime || staffQuery.isError}
              options={employees.map((employee) => ({ value: employee.id, label: employee.name }))}
              onChange={setEmployeeId}
            />
          </Descriptions.Item>
          <Descriptions.Item label="Phương thức thanh toán">
            {booking.payment?.method === 'CASH' ? 'Tiền mặt' : booking.payment?.method || '—'}
          </Descriptions.Item>
          <Descriptions.Item label="Trạng thái thanh toán">{booking.paymentStatus}</Descriptions.Item>
          <Descriptions.Item label="Tổng giá">
            {convertToVnCurrency(!paid ? estimatedTotal : booking.totalPrice)}
          </Descriptions.Item>
          <Descriptions.Item label="Ghi chú" span={2}>
            <Input.TextArea
              value={note}
              onChange={(event) => setNote(event.target.value)}
              maxLength={2000}
              rows={3}
              showCount
              disabled={saving}
            />
          </Descriptions.Item>
          {booking.cancellationReason && (
            <Descriptions.Item label="Lý do hủy" span={2}>{booking.cancellationReason}</Descriptions.Item>
          )}
        </Descriptions>
        {!canEditSchedule && (
          <Alert
            className="mb-4"
            type="info"
            showIcon
            message="Chỉ lịch đang chờ xác nhận, chưa đến giờ hẹn và chưa hết hạn thanh toán mới được đổi lịch."
          />
        )}
        {slotsQuery.isError && <Alert className="mb-4" type="error" showIcon message="Không tải được khung giờ trống." />}
        {staffQuery.isError && <Alert className="mb-4" type="error" showIcon message="Không tải được nhân viên còn trống." />}
        <h3 className="mb-2 text-base font-semibold">Dịch vụ đặt</h3>
        <Table
          rowKey={(service) => service.bookingDetailId ?? service.serviceId}
          columns={[
            { title: 'Mã dịch vụ', dataIndex: 'serviceId', key: 'serviceId' },
            { title: 'Dịch vụ', dataIndex: 'name', key: 'name' },
            { title: 'Thời lượng', dataIndex: 'durationMinutes', key: 'duration', render: (value) => `${value} phút` },
            { title: 'Giá', dataIndex: 'price', key: 'price', render: (value) => convertToVnCurrency(value) },
            {
              title: 'Trạng thái dịch vụ',
              key: 'cancelled',
              render: (_, service) => service.cancelled || (paid && cancelledSet.has(service.serviceId))
                ? <Tag color="red">Đã hủy · không hoàn tiền</Tag>
                : paid
                  ? (
                    <Button
                      danger
                      size="small"
                      disabled={!canEditServices || activeServices.length <= 1}
                      onClick={() => setCancelledServiceIds((current) => [...current, service.serviceId])}
                    >
                      Hủy dịch vụ
                    </Button>
                  )
                  : <Tag color="green">Đang thực hiện</Tag>,
            },
          ]}
          dataSource={displayedServices}
          pagination={false}
          size="small"
          rowClassName={(service) => service.cancelled ? 'admin-order-detail__cancelled-service' : ''}
          locale={{ emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Không có dịch vụ." /> }}
        />
        {!paid && (
          <div className="admin-order-editor__services-control">
            <Form.Item label="Dịch vụ đã chọn">
              <Select
                mode="multiple"
                className="w-full"
                value={serviceIds}
                options={[...serviceOptions, ...unavailableOptions]}
                loading={catalogQuery.isFetching}
                disabled={!canEditServices || catalogQuery.isError}
                allowClear={false}
                onChange={updateServices}
                placeholder="Chọn dịch vụ"
              />
            </Form.Item>
            {catalogQuery.isError && <Alert className="mb-2" type="error" showIcon message="Không tải được danh sách dịch vụ." />}
            <Typography.Text type="secondary">
              {canAddServices
                ? 'Có thể thêm dịch vụ chưa thanh toán bằng tiền mặt; tổng tiền và khoản thu tiền mặt sẽ được cập nhật khi lưu.'
                : 'Chỉ có thể điều chỉnh dịch vụ theo các lựa chọn hiện có.'}
              {' '}Tổng tạm tính: {formatVnd(estimatedTotal)}. Combo phải được đặt riêng.
            </Typography.Text>
          </div>
        )}
        {paid && (
          <Typography.Paragraph type="secondary" className="mt-2">
            Dịch vụ đã thanh toán không thể thay thế hoặc thêm mới. Hủy dịch vụ không thay đổi khoản đã thanh toán; lịch cần còn ít nhất một dịch vụ.
          </Typography.Paragraph>
        )}
        <h3 className="mb-2 mt-6 text-base font-semibold">Giao dịch thanh toán</h3>
        <Table
          rowKey={(payment) => payment.id}
          columns={[
            { title: 'Phương thức', dataIndex: 'method', key: 'method', render: (value) => value === 'CASH' ? 'Tiền mặt' : value },
            { title: 'Số tiền', dataIndex: 'amount', key: 'amount', render: (value) => convertToVnCurrency(value) },
            {
              title: 'Trạng thái',
              dataIndex: 'transactionStatus',
              key: 'status',
              render: (value, payment) => canEditPaymentStatus
                && value === 'PENDING' ? (
                  <Select
                    value={paymentStatuses[payment.id]}
                    options={[
                      { value: 'PENDING', label: 'PENDING' },
                      { value: 'FAILED', label: 'FAILED' },
                      { value: 'SUCCESS', label: 'SUCCESS' },
                    ]}
                    onChange={(nextStatus) => setPaymentStatuses((current) => ({
                      ...current,
                      [payment.id]: nextStatus,
                    }))}
                    disabled={saving}
                    style={{ minWidth: 130 }}
                  />
                ) : value,
            },
            { title: 'Thời gian thanh toán', dataIndex: 'paidAt', key: 'paidAt', render: (value) => value ? dayjs(value).format('HH:mm:ss DD/MM/YYYY') : '—' },
          ]}
          dataSource={booking.payments}
          pagination={false}
          size="small"
          locale={{ emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa có giao dịch." /> }}
        />
        <Space className="mt-5">
          <Button
            type="primary"
            onClick={save}
            loading={saving}
            disabled={saving || (canEditSchedule && (!date || !startTime || !employeeId))}
          >
            Lưu thay đổi
          </Button>
          <Button onClick={onCancel} disabled={saving}>Hủy chỉnh sửa</Button>
        </Space>
        {saveError && <Alert className="mt-4" type="error" showIcon message={saveError} />}
      </Form>
    </Card>
  );
}
