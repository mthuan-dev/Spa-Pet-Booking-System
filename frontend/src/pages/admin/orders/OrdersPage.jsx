import { DatePicker, Flex, Input, Select, Slider, Space } from 'antd';
import dayjs from 'dayjs';
import { useEffect, useState } from 'react';
import PageHeader from '~/components/ui/page-header.jsx';
import OrdersTable from '~/features/admin/orders/components/OrdersTable.jsx';
import {
  DATE_FILTER_OPTIONS,
  PAYMENT_METHOD_FILTER_OPTIONS,
  STATUS_FILTER_OPTIONS,
} from '~/features/admin/orders/utils/constants.js';

const { RangePicker } = DatePicker;

const OrdersPage = () => {
  const [keyword, setKeyword] = useState('');
  const [filter, setFilter] = useState(DATE_FILTER_OPTIONS[0].value);
  const [dateRange, setDateRange] = useState({
    startDate: dayjs().startOf('week').format('YYYY-MM-DD'),
    endDate: dayjs().endOf('week').format('YYYY-MM-DD'),
  });
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHOD_FILTER_OPTIONS[0].value);
  const [status, setStatus] = useState(STATUS_FILTER_OPTIONS[0].value);
  const [ratingRange, setRatingRange] = useState([0, 5]);

  useEffect(() => {
    switch (filter) {
      case 'WEEK':
        setDateRange({
          startDate: dayjs().startOf('week').format('YYYY-MM-DD'),
          endDate: dayjs().endOf('week').format('YYYY-MM-DD'),
        });
        break;
      case 'MONTH':
        setDateRange({
          startDate: dayjs().startOf('month').format('YYYY-MM-DD'),
          endDate: dayjs().endOf('month').format('YYYY-MM-DD'),
        });
        break;
      case 'CUSTOM':
        break;
      default:
        break;
    }
  }, [filter]);

  return (
    <section className="admin-orders-page">
      <Flex align="center" justify="space-between" wrap gap={12} className="mb-2 admin-orders-page__toolbar">
        <PageHeader heading="Xử lý đặt lịch" links={[{ title: 'Trang chủ', href: '/admin' }, { title: 'Xử lý đặt lịch' }]} />
        <Space className="admin-orders-page__filters">
          <Space wrap>
            <Input.Search
              placeholder="Tìm kiếm"
              style={{ width: 200 }}
              onSearch={(value) => {
                setKeyword(value);
              }}
            />
            <Select
              defaultValue={STATUS_FILTER_OPTIONS[0].value}
              style={{
                width: 160,
              }}
              options={STATUS_FILTER_OPTIONS}
              value={status}
              onChange={(value) => setStatus(value)}
            />
            <Select
              defaultValue={PAYMENT_METHOD_FILTER_OPTIONS[0].value}
              style={{
                width: 120,
              }}
              options={PAYMENT_METHOD_FILTER_OPTIONS}
              value={paymentMethod}
              onChange={(value) => setPaymentMethod(value)}
            />
            <Select
              style={{
                width: 120,
              }}
              options={DATE_FILTER_OPTIONS}
              value={filter}
              onChange={(value) => setFilter(value)}
            />
            <Flex align="center" gap={8}>
              <span>Đánh giá</span>
              <Slider
                range
                min={0}
                max={5}
                step={1}
                value={ratingRange}
                onChange={setRatingRange}
                style={{ width: 120, margin: '0 8px' }}
                aria-label="Lọc theo khoảng đánh giá"
              />
              <span>{ratingRange[0]}–{ratingRange[1]} sao</span>
            </Flex>
            <RangePicker
              format="DD/MM/YYYY"
              allowClear={false}
              value={[dayjs(dateRange.startDate), dayjs(dateRange.endDate)]}
              onChange={(dates) => {
                if (!dates?.[0] || !dates?.[1]) return;
                setFilter('CUSTOM');
                setDateRange({
                  startDate: dates[0].format('YYYY-MM-DD'),
                  endDate: dates[1].format('YYYY-MM-DD'),
                });
              }}
            />
          </Space>
        </Space>
      </Flex>
      <OrdersTable filters={{ dateRange, keyword, paymentMethod, status, ratingRange }} />
    </section>
  );
};

export default OrdersPage;
