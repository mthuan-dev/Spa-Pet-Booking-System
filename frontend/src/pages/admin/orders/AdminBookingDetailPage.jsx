import { Alert, Button, Card, Descriptions, Empty, Flex, Rate, Table, Tag } from 'antd';
import { EditOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import PageHeader from '~/components/ui/page-header.jsx';
import AdminBookingEditor from '~/features/admin/orders/components/AdminBookingEditor.jsx';
import { getOrderById } from '~/features/admin/orders/api/get-orders.js';
import { convertToVnCurrency } from '~/utils/convert.js';
import { ROUTES } from '~/app/routes/routePaths.js';
import './admin-order-detail.css';

const STATUS_COLORS = { PENDING: 'blue', CONFIRMED: 'purple', COMPLETED: 'green', CANCELLED: 'red' };

const serviceColumns = [
  { title: 'Mã dịch vụ', dataIndex: 'serviceId', key: 'serviceId' },
  { title: 'Dịch vụ', dataIndex: 'name', key: 'name' },
  { title: 'Thời lượng', dataIndex: 'durationMinutes', key: 'duration', render: (value) => `${value} phút` },
  { title: 'Giá', dataIndex: 'price', key: 'price', render: (value) => convertToVnCurrency(value) },
];

const paymentColumns = [
  { title: 'Phương thức', dataIndex: 'method', key: 'method', render: (value) => value === 'CASH' ? 'Tiền mặt' : value },
  { title: 'Số tiền', dataIndex: 'amount', key: 'amount', render: (value) => convertToVnCurrency(value) },
  { title: 'Trạng thái', dataIndex: 'transactionStatus', key: 'status' },
  { title: 'Thời gian thanh toán', dataIndex: 'paidAt', key: 'paidAt', render: (value) => value ? dayjs(value).format('HH:mm:ss DD/MM/YYYY') : '—' },
];

export default function AdminBookingDetailPage() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(false);
  const { data: booking, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['admin-order', bookingId],
    queryFn: () => getOrderById(bookingId),
  });
  const notFound = error?.response?.status === 404;

  return (
    <>
      <Flex align="center" justify="space-between" gap={16} className="admin-order-detail__header">
        <PageHeader
          heading={booking ? `Chi tiết đặt lịch ${booking.code}` : 'Chi tiết đặt lịch'}
          links={[
            { title: 'Trang chủ', href: ROUTES.ADMIN },
            { title: 'Xử lý đặt lịch', href: ROUTES.ADMIN_ORDERS },
            { title: booking?.code || 'Chi tiết' },
          ]}
        />
        {booking && !editing && booking.bookingStatus !== 'CANCELLED' && (
          <Button type="primary" icon={<EditOutlined />} onClick={() => setEditing(true)}>
            Chỉnh sửa
          </Button>
        )}
      </Flex>
      {isError ? (
        <Alert
          type={notFound ? 'warning' : 'error'}
          title={notFound ? 'Không tìm thấy lịch đặt này.' : 'Chưa tải được chi tiết lịch đặt.'}
          action={notFound
            ? <Button type="link" onClick={() => navigate(ROUTES.ADMIN_ORDERS)}>Về danh sách đặt lịch</Button>
            : <Button size="small" onClick={() => refetch()}>Thử lại</Button>}
        />
      ) : (
        <>
          {editing && booking ? (
            <AdminBookingEditor
              booking={booking}
              onCancel={() => setEditing(false)}
              onSaved={(updated) => {
                queryClient.setQueryData(['admin-order', bookingId], updated);
                queryClient.invalidateQueries({ queryKey: ['use-orders'] });
                setEditing(false);
              }}
            />
          ) : (
            <Card loading={isLoading} className="admin-order-detail__card">
              {booking && (
                <>
                  <Descriptions bordered column={{ xs: 1, sm: 2 }} className="mb-4">
                    <Descriptions.Item label="Mã đặt lịch">{booking.code}</Descriptions.Item>
                    <Descriptions.Item label="Trạng thái">
                      <Tag color={STATUS_COLORS[booking.bookingStatus]}>{booking.bookingStatus}</Tag>
                    </Descriptions.Item>
                    <Descriptions.Item label="Khách hàng">{booking.contact.name}</Descriptions.Item>
                    <Descriptions.Item label="Số điện thoại">{booking.contact.phone}</Descriptions.Item>
                    <Descriptions.Item label="Email">{booking.contact.email || '—'}</Descriptions.Item>
                    <Descriptions.Item label="Thú cưng">
                      {[booking.pet.name, booking.pet.species, booking.pet.breed, booking.pet.weight ? `${booking.pet.weight} kg` : null]
                        .filter(Boolean).join(' · ')}
                    </Descriptions.Item>
                    <Descriptions.Item label="Ngày & giờ hẹn">
                      {dayjs(booking.appointment.date).format('DD/MM/YYYY')} · {booking.appointment.startTime}–{booking.appointment.endTime}
                    </Descriptions.Item>
                    <Descriptions.Item label="Nhân viên">{booking.employee.name || '—'}</Descriptions.Item>
                    <Descriptions.Item label="Phương thức thanh toán">
                      {booking.payment.method === 'CASH' ? 'Tiền mặt' : booking.payment.method || '—'}
                    </Descriptions.Item>
                    <Descriptions.Item label="Trạng thái thanh toán">{booking.paymentStatus}</Descriptions.Item>
                    <Descriptions.Item label="Tổng giá">{convertToVnCurrency(booking.totalPrice)}</Descriptions.Item>
                    <Descriptions.Item label="Ghi chú" span={2}>{booking.note || '—'}</Descriptions.Item>
                    {booking.bookingStatus === 'CANCELLED' && (
                      <Descriptions.Item label="Lý do hủy" span={2}>{booking.cancellationReason || '—'}</Descriptions.Item>
                    )}
                  </Descriptions>
                  <h3 className="mb-2 text-base font-semibold">Dịch vụ đặt</h3>
                  <Table
                    rowKey={(service) => service.bookingDetailId ?? service.serviceId}
                    columns={[
                      ...serviceColumns,
                      {
                        title: 'Trạng thái dịch vụ',
                        key: 'cancelled',
                        render: (_, service) => service.cancelled
                          ? <Tag color="red">Đã hủy · không hoàn tiền</Tag>
                          : <Tag color="green">Đang thực hiện</Tag>,
                      },
                    ]}
                    dataSource={booking.services}
                    pagination={false}
                    size="small"
                    rowClassName={(service) => service.cancelled ? 'admin-order-detail__cancelled-service' : ''}
                    locale={{ emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Không có dịch vụ." /> }}
                  />
                  <h3 className="mb-2 mt-6 text-base font-semibold">Giao dịch thanh toán</h3>
                  <Table
                    rowKey={(payment) => payment.id}
                    columns={paymentColumns}
                    dataSource={booking.payments}
                    pagination={false}
                    size="small"
                    locale={{ emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa có giao dịch." /> }}
                  />
                  <Card size="small" title="Đánh giá của khách hàng" className="mt-6">
                    {booking.review ? (
                      <>
                        <Flex align="center" gap={12} wrap="wrap">
                          <Rate disabled value={booking.review.rating} />
                          <strong>{booking.review.rating}/5 sao</strong>
                          {booking.review.hidden && <Tag color="orange">Đang ẩn</Tag>}
                          {booking.review.createdAt && (
                            <span className="admin-order-detail__review-date">
                              {dayjs(booking.review.createdAt).format('HH:mm · DD/MM/YYYY')}
                            </span>
                          )}
                        </Flex>
                        <p className="admin-order-detail__review-comment">
                          {booking.review.comment || 'Khách hàng không để lại bình luận.'}
                        </p>
                      </>
                    ) : (
                      <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Khách hàng chưa đánh giá." />
                    )}
                  </Card>
                </>
              )}
            </Card>
          )}
        </>
      )}
    </>
  );
}
