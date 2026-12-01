import { App, Button, Collapse, Dropdown, Empty, Flex, Rate, Spin, Table, Tag } from 'antd';
import { EditOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '~/app/routes/routePaths.js';
import { convertToVnCurrency } from '~/utils/convert.js';
import { updateOrderStatus, useOrders } from '../api/get-orders.js';
import './orders-table.css';

const STATUS_COLORS = { PENDING: 'blue', CONFIRMED: 'purple', COMPLETED: 'green', CANCELLED: 'red' };
const expandColumns = [
  { title: 'Mã dịch vụ', dataIndex: 'serviceId', key: 'serviceId' },
  { title: 'Dịch vụ', key: 'service', render: (item) => <div><p>{item.name}</p><p>{item.durationMinutes} phút</p></div> },
  { title: 'Thú cưng', key: 'pet', render: ({ pet }) => <div><p>{pet.name}</p><p>{pet.species} · {pet.weight} kg</p></div> },
  { title: 'Lịch hẹn', key: 'appointment', render: ({ appointment, employee }) => <div><p>{dayjs(appointment.date).format('DD/MM/YYYY')} · {appointment.startTime}–{appointment.endTime}</p><p>Nhân viên: {employee.name}</p></div> },
  { title: 'Giá', dataIndex: 'price', key: 'price', render: (value) => <strong className="text-red-500">{convertToVnCurrency(value)}</strong> },
];
export default function OrdersTable({ filters }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { message } = App.useApp();
  const updateStatus = useMutation({
    mutationFn: updateOrderStatus,
    onSuccess: (updatedBooking) => {
      queryClient.invalidateQueries({ queryKey: ['use-orders'] });
      queryClient.setQueryData(['admin-booking-schedules'], (current) => current?.map(
        (booking) => booking.id === updatedBooking.id ? updatedBooking : booking,
      ));
      queryClient.setQueryData(['admin-order', String(updatedBooking.id)], updatedBooking);
      message.success('Đã đổi trạng thái đặt lịch thành ' + updatedBooking.bookingStatus + '.');
    },
    onError: (error) => message.error(error.response?.data?.detail || error.message),
  });

  const { data, isLoading } = useOrders({
    startDate: filters?.dateRange?.startDate, endDate: filters?.dateRange?.endDate, keyword: filters?.keyword || '',
    paymentMethod: filters?.paymentMethod, status: filters?.status, page: 1, size: 10,
  });

  const ratingRange = filters?.ratingRange ?? [0, 5];
  const items = (data?.items ?? [])
    .filter((booking) => {
      const rating = booking.review?.rating ?? 0;
      return rating >= ratingRange[0] && rating <= ratingRange[1];
    })
    .map((booking) => {
    const statusActions = booking.bookingStatus === 'PENDING'
      ? [{ key: 'CONFIRMED', label: 'CONFIRMED' }, { key: 'CANCELLED', label: 'CANCELLED', danger: true }]
      : booking.bookingStatus === 'CONFIRMED'
        ? [
          { key: 'COMPLETED', label: 'COMPLETED', disabled: booking.paymentStatus !== 'PAID' },
          { key: 'CANCELLED', label: 'CANCELLED', danger: true },
        ]
        : [];
    const statusControl = (
      <Flex align="center" gap={4} className="admin-orders-table__status">
        <Tag color={STATUS_COLORS[booking.bookingStatus]}>{booking.bookingStatus}</Tag>
        {statusActions.length > 0 && (
          <Dropdown
            trigger={['click']}
            disabled={updateStatus.isPending}
            menu={{
              items: statusActions,
              onClick: ({ key }) => updateStatus.mutate({ id: booking.id, status: key }),
            }}
          >
            <Button
              type="text"
              size="small"
              icon={<EditOutlined />}
              aria-label={'Chỉnh sửa trạng thái đơn ' + booking.code}
              disabled={updateStatus.isPending}
              onClick={(event) => event.stopPropagation()}
            />
          </Dropdown>
        )}
      </Flex>
    );
    const detailButton = (
      <Button
        size="small"
        onClick={(event) => {
          event.stopPropagation();
          navigate(ROUTES.ADMIN_BOOKING_DETAIL(booking.id));
        }}
      >
        Xem chi tiết
      </Button>
    );

    return {
      key: String(booking.id),
      label: (
        <div className="admin-orders-table__row">
          <div className="admin-orders-table__identity">
            <span className="admin-orders-table__eyebrow">Mã đặt lịch</span>
            <strong>{booking.code}</strong>
            <span className="admin-orders-table__muted">
              {dayjs(booking.createdAt).format('HH:mm · DD/MM/YYYY')}
            </span>
          </div>
          <div className="admin-orders-table__contact">
            <span className="admin-orders-table__eyebrow">Khách hàng</span>
            <strong>{booking.contact.name}</strong>
            <span>{booking.contact.phone}</span>
            {booking.contact.email && <span className="admin-orders-table__muted">{booking.contact.email}</span>}
          </div>
          <div className="admin-orders-table__facts">
            <div className="admin-orders-table__fact">
              <span className="admin-orders-table__eyebrow">Thanh toán</span>
              <Tag color={booking.payment.method === 'VNPAY' ? 'purple' : 'green'}>
                {booking.payment.method === 'CASH' ? 'Tiền mặt' : booking.payment.method || '—'}
              </Tag>
            </div>
            <div className="admin-orders-table__fact">
              <span className="admin-orders-table__eyebrow">Tổng giá</span>
              <strong className="admin-orders-table__price">{convertToVnCurrency(booking.totalPrice)}</strong>
            </div>
            <div className="admin-orders-table__fact">
              <span className="admin-orders-table__eyebrow">Trạng thái</span>
              {statusControl}
            </div>
            <div className="admin-orders-table__fact">
              <span className="admin-orders-table__eyebrow">Đánh giá</span>
              {booking.review ? (
                <Flex align="center" gap={4} className="admin-orders-table__rating">
                  <Rate disabled value={booking.review.rating} />
                  <span>{booking.review.rating}/5</span>
                </Flex>
              ) : <span className="admin-orders-table__muted">Chưa đánh giá</span>}
            </div>
            <div className="admin-orders-table__fact admin-orders-table__fact--action">
              {detailButton}
            </div>
          </div>
        </div>
      ),
      children: (
        <Table
          rowKey="bookingDetailId"
          columns={expandColumns}
          dataSource={booking.services.map((service) => ({
            ...service, pet: booking.pet, appointment: booking.appointment, employee: booking.employee,
          }))}
          pagination={false}
          size="small"
        />
      ),
    };
  });

  return (
    <div className="admin-orders-table">
      <div className="admin-orders-table__scroll">
        {isLoading ? (
          <div className="admin-orders-table__loading"><Spin /></div>
        ) : items.length === 0 ? (
          <Empty description="Không có đơn đặt lịch phù hợp." />
        ) : (
          <Collapse
            className="admin-orders-table__collapse"
            bordered={false}
            collapsible="icon"
            expandIcon={({ isActive }) => (
              <span className={`admin-orders-table__expand-toggle${isActive ? ' is-expanded' : ''}`}>
                <span className="sr-only">{isActive ? 'Thu gọn chi tiết' : 'Mở rộng chi tiết'}</span>
              </span>
            )}
            items={items}
          />
        )}
      </div>
    </div>
  );
}
