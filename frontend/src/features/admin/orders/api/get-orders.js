import { queryOptions, useQuery } from '@tanstack/react-query';
import { api } from '~/api/client.js';
import { mapBookingResponse } from '~/features/bookings/mappers/bookingMapper.js';

export const getOrders = ({ startDate, endDate, paymentMethod, status, keyword, page, size }) => {
  return api.get('/admin/bookings', {
    params: { startDate, endDate, paymentMethod, status, keyword, page, size },
  }).then((result) => ({ ...result, items: result.items.map(mapBookingResponse) }));
};

export const getOrderById = async (id) => mapBookingResponse(await api.get(`/admin/bookings/${id}`));

export const getOrderSlots = (id, date, totalDuration) => api.get(`/admin/bookings/${id}/slots`, {
  params: { date, totalDuration },
});

export const getOrderStaff = (id, date, startTime, endTime) => api.get(`/admin/bookings/${id}/staff`, {
  params: { date, startTime, endTime },
});

export const updateOrder = async (id, booking) => mapBookingResponse(
  await api.put(`/admin/bookings/${id}`, booking),
);

export const updateOrderStatus = async ({ id, status }) => mapBookingResponse(
  await api.put(`/admin/bookings/${id}/status`, { status }),
);

export const getOrdersQueryOptions = ({ startDate, endDate, paymentMethod, status, keyword, page, size }) => {
  return queryOptions({
    queryKey: ['use-orders', 'createdAt', { startDate, endDate, paymentMethod, status, keyword, page, size }],
    queryFn: () => getOrders({ startDate, endDate, paymentMethod, status, keyword, page, size }),
  });
};

export const useOrders = ({ queryConfig, startDate, endDate, paymentMethod, status, keyword, page, size }) => {
  return useQuery({
    ...getOrdersQueryOptions({ startDate, endDate, paymentMethod, status, keyword, page, size }),
    ...queryConfig,
  });
};
