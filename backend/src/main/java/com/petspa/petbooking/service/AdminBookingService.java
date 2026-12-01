package com.petspa.petbooking.service;

import com.petspa.petbooking.dto.response.*;
import com.petspa.petbooking.dto.request.AdminBookingUpdateRequest;
import com.petspa.petbooking.dto.request.AdminBookingUpdateRequest.PaymentTransactionUpdate;
import com.petspa.petbooking.entity.*;
import com.petspa.petbooking.entity.enums.*;
import com.petspa.petbooking.repository.*;
import org.springframework.data.domain.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.math.BigDecimal;
import java.time.*;
import java.util.*;

@Service
@Transactional(readOnly = true)
public class AdminBookingService {
    private final DatLichRepository bookings;
    private final DatLichService mapper;
    private final BookingWorkflowService workflow;
    private final NguoiDungRepository users;
    private final DichVuRepository services;
    private final GiaDichVuRepository prices;
    private final ChiTietDatLichRepository details;
    private final ThanhToanRepository payments;

    public AdminBookingService(
            DatLichRepository bookings,
            DatLichService mapper,
            BookingWorkflowService workflow,
            NguoiDungRepository users,
            DichVuRepository services,
            GiaDichVuRepository prices,
            ChiTietDatLichRepository details,
            ThanhToanRepository payments) {
        this.bookings = bookings;
        this.mapper = mapper;
        this.workflow = workflow;
        this.users = users;
        this.services = services;
        this.prices = prices;
        this.details = details;
        this.payments = payments;
    }

    public AdminPageResponse<BookingResponse> getBookings(LocalDate startDate, LocalDate endDate,
            PhuongThucThanhToan paymentMethod, TrangThaiDatLich status, String keyword, int page, int size) {
        if (page < 1 || size < 1 || size > 100 || (startDate != null && endDate != null && startDate.isAfter(endDate))) {
            throw invalid("Tham số truy vấn lịch hẹn không hợp lệ.");
        }
        return AdminPageResponse.from(bookings.searchAdminBookings(
                startDate == null ? null : startDate.atStartOfDay(),
                endDate == null ? null : endDate.plusDays(1).atStartOfDay(), status, paymentMethod,
                keyword == null ? "" : keyword.trim(), PageRequest.of(page - 1, size,
                        Sort.by(Sort.Direction.DESC, "ngayTao", "maDatLich"))).map(mapper::toBookingResponse));
    }

    public List<BookingResponse> getSchedules() {
        return bookings.findAll(Sort.by("ngayHen", "gioBatDau", "maDatLich"))
                .stream().map(mapper::toBookingResponse).toList();
    }

    public BookingResponse getBooking(Integer id) {
        return bookings.findById(id)
                .map(mapper::toBookingResponse)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy lịch hẹn."));
    }

    public List<String> getAvailableSlots(Integer id, LocalDate date, int duration) {
        DatLich booking = findBooking(id);
        if (!workflow.isValidRescheduleDate(date)) {
            return List.of();
        }
        return workflow.slots(booking.getNguoiDung().getMaNguoiDung(), date, duration, id);
    }

    public List<Map<String, Object>> getAvailableStaff(
            Integer id, LocalDate date, LocalTime start, LocalTime end) {
        DatLich booking = findBooking(id);
        if (!workflow.isValidRescheduleDate(date) || !end.isAfter(start)) {
            return List.of();
        }
        int duration = (int) Duration.between(start, end).toMinutes();
        return workflow.availableStaff(booking.getNguoiDung().getMaNguoiDung(), date, start, duration, id);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public BookingResponse updateBooking(Integer id, AdminBookingUpdateRequest request) {
        DatLich booking = bookings.lockById(id).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy lịch hẹn."));
        List<ChiTietDatLich> existingDetails = details.findAllByDatLich_MaDatLich(id);
        List<ChiTietDatLich> updatedDetails = existingDetails;
        List<ThanhToan> bookingPayments = payments.findAllByDatLich_MaDatLich(id);
        boolean paid = booking.getTrangThaiThanhToan() == TrangThaiThanhToan.PAID
                || bookingPayments.stream().anyMatch(payment -> payment.getTrangThai() == TrangThaiGiaoDich.SUCCESS);
        List<PaymentTransactionUpdate> paymentUpdates = request.paymentUpdates() == null
                ? List.of() : request.paymentUpdates();
        List<Integer> requestedServiceIds = request.serviceIds();
        List<Integer> requestedCancelledIds = request.cancelledServiceIds() == null
                ? List.of() : request.cancelledServiceIds();
        boolean serviceChanged;

        if (paid) {
            Set<Integer> existingIds = new HashSet<>();
            Set<Integer> alreadyCancelledIds = new HashSet<>();
            existingDetails.forEach(detail -> {
                existingIds.add(detail.getDichVu().getMaDichVu());
                if (detail.isCancelled()) alreadyCancelledIds.add(detail.getDichVu().getMaDichVu());
            });
            if (new HashSet<>(requestedServiceIds).size() != requestedServiceIds.size()
                    || !existingIds.equals(new HashSet<>(requestedServiceIds))) {
                throw invalid("Không thể thêm hoặc thay đổi dịch vụ đã thanh toán.");
            }
            Set<Integer> cancelledIds = new HashSet<>(requestedCancelledIds);
            if (cancelledIds.size() != requestedCancelledIds.size()
                    || !existingIds.containsAll(cancelledIds)
                    || !cancelledIds.containsAll(alreadyCancelledIds)) {
                throw invalid("Chỉ có thể hủy dịch vụ hiện có và chưa bị hủy.");
            }
            serviceChanged = !cancelledIds.equals(alreadyCancelledIds);
            if (serviceChanged) {
                if (booking.getTrangThaiDatLich() == TrangThaiDatLich.COMPLETED
                        || booking.getTrangThaiDatLich() == TrangThaiDatLich.CANCELLED
                        || !LocalDateTime.of(booking.getNgayHen(), booking.getGioBatDau())
                                .isAfter(LocalDateTime.now(ZoneId.of("Asia/Ho_Chi_Minh")))) {
                    throw invalid("Không thể hủy dịch vụ của lịch đã kết thúc hoặc đã đến giờ hẹn.");
                }
                existingDetails.forEach(detail ->
                        detail.setCancelled(cancelledIds.contains(detail.getDichVu().getMaDichVu())));
            }
        } else {
            List<Integer> existingIds = existingDetails.stream()
                    .map(detail -> detail.getDichVu().getMaDichVu()).toList();
            Set<Integer> activeExistingIds = new HashSet<>();
            existingDetails.stream()
                    .filter(detail -> !detail.isCancelled())
                    .forEach(detail -> activeExistingIds.add(detail.getDichVu().getMaDichVu()));
            Set<Integer> requestedIds = new HashSet<>(requestedServiceIds);
            serviceChanged = requestedIds.size() != requestedServiceIds.size()
                    || !activeExistingIds.equals(requestedIds);
            if (!requestedCancelledIds.isEmpty()) {
                throw invalid("Danh sách dịch vụ hủy không hợp lệ.");
            }
            if (serviceChanged) {
                if (booking.getTrangThaiDatLich() != TrangThaiDatLich.PENDING
                        && booking.getTrangThaiDatLich() != TrangThaiDatLich.CONFIRMED) {
                    throw invalid("Chỉ lịch chờ xác nhận hoặc đã xác nhận mới được thay đổi dịch vụ.");
                }
                if (booking.getTrangThaiDatLich() == TrangThaiDatLich.CONFIRMED
                        && (booking.getTrangThaiThanhToan() != TrangThaiThanhToan.UNPAID
                                || bookingPayments.isEmpty()
                                || bookingPayments.stream().anyMatch(
                                        payment -> payment.getPhuongThuc() != PhuongThucThanhToan.CASH))) {
                    throw invalid("Chỉ lịch đã xác nhận, chưa thanh toán và dùng tiền mặt mới được thay đổi dịch vụ.");
                }
                Set<Integer> addedServiceIds = new HashSet<>(requestedIds);
                addedServiceIds.removeAll(activeExistingIds);
                ThanhToan latestPayment = bookingPayments.stream()
                        .max(Comparator.comparing(ThanhToan::getMaThanhToan))
                        .orElse(null);
                if (!addedServiceIds.isEmpty()
                        && (booking.getTrangThaiThanhToan() != TrangThaiThanhToan.UNPAID
                                || latestPayment == null
                                || latestPayment.getPhuongThuc() != PhuongThucThanhToan.CASH)) {
                    throw invalid("Chỉ được thêm dịch vụ khi lịch chưa thanh toán và dùng phương thức tiền mặt.");
                }
                boolean activeVnpayAttempt = bookingPayments.stream()
                        .anyMatch(payment -> payment.getPhuongThuc() == PhuongThucThanhToan.VNPAY
                                && payment.getTrangThai() == TrangThaiGiaoDich.PENDING
                                && (payment.getVnpTxnRef() != null || payment.getVnpPaymentUrl() != null));
                if (activeVnpayAttempt) {
                    throw invalid("Không thể thay đổi dịch vụ khi đang chờ thanh toán VNPay.");
                }
                updateUnpaidServices(booking, existingDetails, requestedServiceIds);
                bookingPayments.stream()
                        .filter(payment -> payment.getPhuongThuc() == PhuongThucThanhToan.CASH
                                && payment.getTrangThai() == TrangThaiGiaoDich.PENDING)
                        .forEach(payment -> payment.setSoTien(booking.getTongTien()));
                updatedDetails = details.findAllByDatLich_MaDatLich(id);
            }
        }

        if (!paymentUpdates.isEmpty() && serviceChanged) {
            throw invalid("Hãy lưu trạng thái giao dịch riêng trước khi thay đổi dịch vụ.");
        }
        if (!paymentUpdates.isEmpty() && request.status() == TrangThaiDatLich.CANCELLED) {
            throw invalid("Không thể chỉnh giao dịch riêng khi hủy lịch hẹn.");
        }
        if (!paymentUpdates.isEmpty()) {
            updatePaymentTransactions(booking, bookingPayments, paymentUpdates);
        }

        boolean dateChanged = !booking.getNgayHen().equals(request.date());
        boolean timeChanged = !booking.getGioBatDau().equals(request.startTime());
        boolean employeeChanged = !booking.getNhanVien().getMaNguoiDung().equals(request.employeeId());
        boolean scheduleChanged = dateChanged || timeChanged || employeeChanged;
        boolean statusChanged = request.status() != booking.getTrangThaiDatLich();

        if (scheduleChanged || (serviceChanged && !paid)) {
            int duration = activeDuration(updatedDetails);
            boolean confirmedServiceOnlyChange = serviceChanged && !scheduleChanged
                    && booking.getTrangThaiDatLich() == TrangThaiDatLich.CONFIRMED;
            if (confirmedServiceOnlyChange) {
                if (!LocalDateTime.of(booking.getNgayHen(), booking.getGioBatDau())
                        .isAfter(LocalDateTime.now(ZoneId.of("Asia/Ho_Chi_Minh")))) {
                    throw invalid("Không thể thay đổi dịch vụ sau khi lịch đã đến giờ hẹn.");
                }
                if (workflow.availableStaff(
                                booking.getNguoiDung().getMaNguoiDung(),
                                booking.getNgayHen(),
                                booking.getGioBatDau(),
                                duration,
                                id)
                        .stream().noneMatch(member ->
                                member.get("id").equals(booking.getNhanVien().getMaNguoiDung()))) {
                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT, "Nhân viên không còn trống trong thời lượng dịch vụ mới.");
                }
                booking.setGioKetThuc(booking.getGioBatDau().plusMinutes(duration));
            } else {
                workflow.validateReschedule(booking, request.date(), request.startTime(), duration);
                NguoiDung employee = users.lockById(request.employeeId()).orElseThrow(() ->
                        invalid("Nhân viên không tồn tại."));
                if (workflow.availableStaff(
                                booking.getNguoiDung().getMaNguoiDung(),
                                request.date(),
                                request.startTime(),
                                duration,
                                id)
                        .stream().noneMatch(member -> member.get("id").equals(request.employeeId()))) {
                    throw new ResponseStatusException(
                            HttpStatus.CONFLICT, "Nhân viên không còn trống ở khung giờ này.");
                }
                booking.setNgayHen(request.date());
                booking.setGioBatDau(request.startTime());
                booking.setGioKetThuc(request.startTime().plusMinutes(duration));
                booking.setNhanVien(employee);
            }
        } else if (serviceChanged && paid) {
            int duration = activeDuration(updatedDetails);
            if (duration <= 0 || duration > 600) {
                throw invalid("Lịch hẹn phải còn ít nhất một dịch vụ đang thực hiện.");
            }
            booking.setGioKetThuc(booking.getGioBatDau().plusMinutes(duration));
        }

        if (statusChanged) {
            updateStatusValue(booking, request.status());
        }
        if (request.status() == TrangThaiDatLich.CANCELLED) {
            cancelBookingContents(booking, existingDetails, bookingPayments);
        }
        booking.setGhiChu(request.note());
        bookings.flush();
        return mapper.toBookingResponse(booking);
    }

    private void updatePaymentTransactions(
            DatLich booking,
            List<ThanhToan> bookingPayments,
            List<PaymentTransactionUpdate> paymentUpdates) {
        if ((booking.getTrangThaiDatLich() != TrangThaiDatLich.PENDING
                        && booking.getTrangThaiDatLich() != TrangThaiDatLich.CONFIRMED)
                || bookingPayments.isEmpty()) {
            throw invalid("Chỉ có thể chỉnh giao dịch của lịch đang chờ xác nhận hoặc đã xác nhận.");
        }

        Set<Integer> updatedIds = new HashSet<>();
        for (PaymentTransactionUpdate update : paymentUpdates) {
            if (!updatedIds.add(update.paymentId())) {
                throw invalid("Giao dịch thanh toán bị lặp.");
            }
            ThanhToan payment = bookingPayments.stream()
                    .filter(item -> item.getMaThanhToan().equals(update.paymentId()))
                    .findFirst()
                    .orElseThrow(() -> invalid("Giao dịch thanh toán không thuộc lịch hẹn này."));
            if (update.status() != TrangThaiGiaoDich.FAILED
                    && update.status() != TrangThaiGiaoDich.SUCCESS) {
                throw invalid("Chỉ được chuyển giao dịch đang chờ sang thất bại hoặc thành công.");
            }
            if (payment.getTrangThai() == update.status()) {
                continue;
            }
            if (payment.getTrangThai() != TrangThaiGiaoDich.PENDING) {
                throw invalid("Chỉ giao dịch đang chờ mới có thể chuyển sang thất bại hoặc thành công.");
            }
            if (update.status() == TrangThaiGiaoDich.SUCCESS) {
                boolean anotherSuccessfulPayment = bookingPayments.stream()
                        .anyMatch(item -> !item.getMaThanhToan().equals(payment.getMaThanhToan())
                                && item.getTrangThai() == TrangThaiGiaoDich.SUCCESS);
                if (anotherSuccessfulPayment) {
                    throw invalid("Lịch hẹn đã có giao dịch thanh toán thành công.");
                }
                payment.setSoTien(booking.getTongTien());
                payment.setThoiGianThanhToan(LocalDateTime.now(ZoneId.of("Asia/Ho_Chi_Minh")));
            } else {
                payment.setThoiGianThanhToan(null);
            }
            payment.setTrangThai(update.status());
        }
        boolean paid = bookingPayments.stream()
                .anyMatch(payment -> payment.getTrangThai() == TrangThaiGiaoDich.SUCCESS);
        booking.setTrangThaiThanhToan(paid ? TrangThaiThanhToan.PAID : TrangThaiThanhToan.UNPAID);
    }

    private void cancelBookingContents(
            DatLich booking, List<ChiTietDatLich> bookingDetails, List<ThanhToan> bookingPayments) {
        bookingDetails.forEach(detail -> detail.setCancelled(true));
        bookingPayments.forEach(payment -> {
            payment.setTrangThai(TrangThaiGiaoDich.CANCELLED);
            payment.setThoiGianThanhToan(null);
        });
        booking.setTrangThaiThanhToan(TrangThaiThanhToan.UNPAID);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public BookingResponse updateStatus(Integer id, TrangThaiDatLich status) {
        DatLich booking = bookings.lockById(id).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy lịch hẹn."));
        updateStatusValue(booking, status);
        if (status == TrangThaiDatLich.CANCELLED) {
            cancelBookingContents(
                    booking,
                    details.findAllByDatLich_MaDatLich(id),
                    payments.findAllByDatLich_MaDatLich(id));
        }
        bookings.flush();
        return mapper.toBookingResponse(booking);
    }

    private DatLich findBooking(Integer id) {
        return bookings.findById(id).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy lịch hẹn."));
    }

    private void updateStatusValue(DatLich booking, TrangThaiDatLich status) {
        TrangThaiDatLich current = booking.getTrangThaiDatLich();
        boolean validTransition = switch (current) {
            case PENDING -> status == TrangThaiDatLich.CONFIRMED || status == TrangThaiDatLich.CANCELLED;
            case CONFIRMED -> status == TrangThaiDatLich.COMPLETED || status == TrangThaiDatLich.CANCELLED;
            case COMPLETED, CANCELLED -> false;
        };
        if (current == status) {
            return;
        }
        if (!validTransition) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Trạng thái lịch hẹn không hợp lệ.");
        }
        if (status == TrangThaiDatLich.COMPLETED
                && booking.getTrangThaiThanhToan() != TrangThaiThanhToan.PAID) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Không thể hoàn tất lịch chưa thanh toán.");
        }
        booking.setTrangThaiDatLich(status);
    }

    private void updateUnpaidServices(
            DatLich booking, List<ChiTietDatLich> existingDetails, List<Integer> serviceIds) {
        if (serviceIds.isEmpty() || new HashSet<>(serviceIds).size() != serviceIds.size()) {
            throw invalid("Chọn ít nhất một dịch vụ, không lặp lại dịch vụ.");
        }
        List<DichVu> selected = services.findAllById(serviceIds);
        if (selected.size() != serviceIds.size()) {
            throw invalid("Dịch vụ không tồn tại.");
        }
        Map<Integer, ChiTietDatLich> existingByService = new HashMap<>();
        existingDetails.forEach(detail ->
                existingByService.put(detail.getDichVu().getMaDichVu(), detail));
        if (selected.size() > 1 && selected.stream().anyMatch(
                service -> service.getLoaiDichVu() == LoaiDichVu.COMBO)) {
            throw invalid("Combo phải được đặt riêng.");
        }

        Set<Integer> selectedIds = new HashSet<>(serviceIds);
        existingDetails.forEach(detail ->
                detail.setCancelled(!selectedIds.contains(detail.getDichVu().getMaDichVu())));

        List<ChiTietDatLich> additions = new ArrayList<>();
        for (DichVu service : selected) {
            ChiTietDatLich existing = existingByService.get(service.getMaDichVu());
            if (existing != null) {
                existing.setCancelled(false);
                continue;
            }
            if (!Integer.valueOf(1).equals(service.getTrangThai())) {
                throw invalid("Dịch vụ không còn hoạt động.");
            }
            List<GiaDichVu> matchingPrices = prices
                    .findByDichVu_MaDichVuAndLoaiThuCung(
                            service.getMaDichVu(), booking.getLoaiThuCung())
                    .stream()
                    .filter(price -> booking.getCanNangThuCung().compareTo(price.getCanNangTu()) > 0
                            && booking.getCanNangThuCung().compareTo(price.getCanNangDen()) <= 0)
                    .toList();
            if (matchingPrices.size() != 1) {
                throw invalid("Dịch vụ chưa có mức giá phù hợp với thú cưng.");
            }
            ChiTietDatLich detail = new ChiTietDatLich();
            detail.setDatLich(booking);
            detail.setDichVu(service);
            detail.setTenDichVu(service.getTen());
            detail.setGia(matchingPrices.get(0).getGia());
            detail.setThoiLuongPhut(service.getThoiLuongPhut());
            additions.add(detail);
        }
        details.saveAll(additions);
        BigDecimal total = existingDetails.stream()
                .filter(detail -> !detail.isCancelled())
                .map(ChiTietDatLich::getGia)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .add(additions.stream().map(ChiTietDatLich::getGia)
                        .reduce(BigDecimal.ZERO, BigDecimal::add));
        booking.setTongTien(total);
    }

    private int activeDuration(List<ChiTietDatLich> bookingDetails) {
        long duration = bookingDetails.stream()
                .filter(detail -> !detail.isCancelled())
                .mapToLong(ChiTietDatLich::getThoiLuongPhut)
                .sum();
        if (duration <= 0 || duration > 600) {
            throw invalid("Tổng thời lượng dịch vụ phải từ 1 đến 600 phút.");
        }
        return (int) duration;
    }

    private ResponseStatusException invalid(String message) { return new ResponseStatusException(HttpStatus.BAD_REQUEST, message); }
}
