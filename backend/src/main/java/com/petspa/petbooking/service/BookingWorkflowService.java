package com.petspa.petbooking.service;

import com.petspa.petbooking.dto.request.BookingCreateRequest;
import com.petspa.petbooking.dto.response.BookingResponse;
import com.petspa.petbooking.entity.*;
import com.petspa.petbooking.entity.enums.*;
import com.petspa.petbooking.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import java.time.*;
import java.math.BigDecimal;
import java.util.*;
import com.petspa.petbooking.mail.BookingCreatedEvent;
import org.springframework.context.ApplicationEventPublisher;

@Service
@Transactional(readOnly = true)
public class BookingWorkflowService {
    private final NguoiDungRepository users;
    private final ThuCungRepository pets;
    private final DichVuRepository services;
    private final GiaDichVuRepository prices;
    private final ChiTietComboRepository comboDetails;
    private final DatLichRepository bookings;
    private final ChiTietDatLichRepository details;
    private final ThanhToanRepository payments;
    private final DatLichService reader;
    private final DanhGiaRepository reviews;
    private final ApplicationEventPublisher eventPublisher;
    private final BookingHoldService holds;

    public BookingWorkflowService(
            NguoiDungRepository users,
            ThuCungRepository pets,
            DichVuRepository services,
            GiaDichVuRepository prices,
            ChiTietComboRepository comboDetails,
            DatLichRepository bookings,
            ChiTietDatLichRepository details,
            ThanhToanRepository payments,
            DatLichService reader,
            DanhGiaRepository reviews,
            ApplicationEventPublisher eventPublisher,
            BookingHoldService holds) {
        this.users = users;
        this.pets = pets;
        this.services = services;
        this.prices = prices;
        this.comboDetails = comboDetails;
        this.bookings = bookings;
        this.details = details;
        this.payments = payments;
        this.reader = reader;
        this.reviews = reviews;
        this.eventPublisher = eventPublisher;
        this.holds = holds;
    }

    private ResponseStatusException invalid(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }

    public List<Map<String, Object>> catalog() {
        var allPrices = prices.findAll();
        var componentsByCombo = comboDetails.findAll().stream()
                .collect(java.util.stream.Collectors.groupingBy(detail -> detail.getId().getMaCombo()));
        return services.findAll().stream()
                .filter(s -> Integer.valueOf(1).equals(s.getTrangThai()))
                .map(
                        s -> {
                            Map<String, Object> row = new LinkedHashMap<>();
                            row.put("madichvu", s.getMaDichVu());
                            row.put("ten", s.getTen());
                            row.put("loaidichvu", s.getLoaiDichVu());
                            row.put("thoiluongphut", s.getThoiLuongPhut());
                            row.put("hinhanh", s.getHinhAnh());
                            row.put("mota", s.getMoTa());
                            row.put("components", componentsByCombo
                                    .getOrDefault(s.getMaDichVu(), List.of()).stream()
                                    .sorted(Comparator.comparing(detail -> detail.getId().getMaDichVuCon()))
                                    .map(detail -> Map.of(
                                            "id", detail.getDichVuCon().getMaDichVu(),
                                            "name", detail.getDichVuCon().getTen()))
                                    .toList());
                            row.put(
                                    "prices",
                                    allPrices.stream()
                                            .filter(
                                                    p ->
                                                            p.getDichVu()
                                                                    .getMaDichVu()
                                                                    .equals(s.getMaDichVu()))
                                            .map(
                                                    p ->
                                                            Map.of(
                                                                    "madichvu",
                                                                    s.getMaDichVu(),
                                                                    "loaithucung",
                                                                    p.getLoaiThuCung(),
                                                                    "cannangtu",
                                                                    p.getCanNangTu(),
                                                                    "cannangden",
                                                                    p.getCanNangDen(),
                                                                    "gia",
                                                                    p.getGia()))
                                            .toList());
                            return row;
                        })
                .toList();
    }

    private boolean validWindow(LocalDate date, LocalTime start, int duration) {
        if (duration <= 0 || duration > 600) {
            return false;
        }
        return !LocalDateTime.of(date, start)
                        .isBefore(LocalDateTime.now(ZoneId.of("Asia/Ho_Chi_Minh")))
                && !start.isBefore(LocalTime.of(8, 0))
                && start.plusMinutes(duration).isAfter(start)
                && !start.plusMinutes(duration).isAfter(LocalTime.of(18, 0));
    }

    public boolean isValidRescheduleDate(LocalDate date) {
        LocalDate today = LocalDate.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        return date != null && !date.isBefore(today.plusDays(1)) && !date.isAfter(today.plusDays(14));
    }

    public void validateReschedule(DatLich booking, LocalDate date, LocalTime start, int duration) {
        if (booking.getTrangThaiDatLich() != TrangThaiDatLich.PENDING) {
            throw invalid("Chỉ lịch chờ xác nhận mới được đổi.");
        }
        LocalDateTime now = LocalDateTime.now(ZoneId.of("Asia/Ho_Chi_Minh"));
        if (!LocalDateTime.of(booking.getNgayHen(), booking.getGioBatDau()).isAfter(now)) {
            throw invalid("Lịch đã đến giờ hẹn.");
        }
        if (booking.getTrangThaiThanhToan() == TrangThaiThanhToan.UNPAID
                && booking.getHanThanhToan() != null
                && !booking.getHanThanhToan().isAfter(now)) {
            throw invalid("Lịch hẹn đã hết hạn thanh toán. Vui lòng đặt lịch mới.");
        }
        if (!isValidRescheduleDate(date) || !validWindow(date, start, duration)) {
            throw invalid("Ngày hoặc giờ hẹn không hợp lệ.");
        }
    }

    public List<Map<String, Object>> staff(
            LocalDate date, LocalTime start, int duration, Integer exclude) {
        if (!validWindow(date, start, duration)) {
            return List.of();
        }
        LocalTime end = start.plusMinutes(duration);
        var busy =
                bookings.findBusyEmployeeIds(
                        date,
                        start,
                        end,
                        exclude,
                        List.of(TrangThaiDatLich.PENDING, TrangThaiDatLich.CONFIRMED));
        return users.findByVaiTro(VaiTro.ADMIN).stream()
                .filter(
                        u ->
                                Integer.valueOf(1).equals(u.getTrangThai())
                                        && !busy.contains(u.getMaNguoiDung()))
                .map(
                        u ->
                                Map.<String, Object>of(
                                        "id",
                                        u.getMaNguoiDung(),
                                        "name",
                                        u.getHoTen(),
                                        "role",
                                        "Nhân viên spa",
                                        "specialties",
                                        List.of(),
                                        "avatarTone",
                                        "honey"))
                .toList();
    }

    public BookingHoldService.Hold hold(NguoiDung customer, LocalDate date, LocalTime start,
            Integer employee, List<Integer> serviceIds) {
        if (!holds.enabled()) return new BookingHoldService.Hold(null, 0);
        var selected = services.findAllById(serviceIds);
        if (selected.size() != serviceIds.size()
                || selected.stream().anyMatch(s -> !Integer.valueOf(1).equals(s.getTrangThai()))
                || (selected.size() > 1 && selected.stream().anyMatch(s -> s.getLoaiDichVu() == LoaiDichVu.COMBO))) {
            throw invalid("Dịch vụ không hợp lệ.");
        }
        long duration = selected.stream().mapToLong(DichVu::getThoiLuongPhut).sum();
        if (duration <= 0 || duration > 600 || !validWindow(date, start, (int) duration)) {
            throw invalid("Ngày hoặc giờ hẹn không hợp lệ.");
        }
        if (staff(date, start, (int) duration, null).stream().noneMatch(s -> employee.equals(s.get("id")))) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Khung giờ vừa được đặt. Bạn chọn lại nhé.");
        }
        return holds.acquire(customer.getMaNguoiDung(), date, start, (int) duration, employee);
    }

    public List<Map<String, Object>> availableStaff(
            int customerId, LocalDate date, LocalTime start, int duration, Integer exclude) {
        var available = staff(date, start, duration, exclude);
        if (available.isEmpty()) return available;
        var held = holds.busy(customerId, date, start, duration);
        return available.stream().filter(s -> !held.contains(s.get("id"))).toList();
    }

    public List<String> slots(int customerId, LocalDate date, int duration, Integer exclude) {
        return List.of("08:00", "09:00", "10:00", "11:00", "13:00", "14:00", "15:00", "16:00")
                .stream()
                .filter(t -> !availableStaff(customerId, date, LocalTime.parse(t), duration, exclude).isEmpty())
                .toList();
    }

    private DatLich owned(Integer id, NguoiDung customer) {
        var booking =
                bookings.lockById(id)
                        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        if (!booking.getNguoiDung().getMaNguoiDung().equals(customer.getMaNguoiDung())) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }
        return booking;
    }

    @Transactional
    public BookingResponse review(NguoiDung customer, Integer id, int rating, String comment) {
        var booking = owned(id, customer);
        if (booking.getTrangThaiDatLich() != TrangThaiDatLich.COMPLETED
                || booking.getTrangThaiThanhToan() != TrangThaiThanhToan.PAID
                || reviews.findByDatLich_MaDatLich(id).isPresent()) {
            throw invalid("Lịch này không thể đánh giá.");
        }
        var review = new DanhGia();
        review.setDatLich(booking);
        review.setSoSao(rating);
        review.setBinhLuan(comment);
        reviews.saveAndFlush(review);
        return reader.getBookingsByUserId(customer.getMaNguoiDung()).stream()
                .filter(b -> b.id().equals(id))
                .findFirst()
                .orElseThrow();
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public BookingResponse reschedule(
            NguoiDung customer, Integer id, LocalDate date, LocalTime start, Integer employeeId) {
        var booking = owned(id, customer);
        var bookingPayments = payments.findAllByDatLich_MaDatLich(id);
        if (booking.getTrangThaiThanhToan() != TrangThaiThanhToan.UNPAID
                || bookingPayments.isEmpty()
                || bookingPayments.stream().anyMatch(payment ->
                        payment.getPhuongThuc() != PhuongThucThanhToan.CASH
                                || payment.getTrangThai() == TrangThaiGiaoDich.SUCCESS)) {
            throw invalid(
                    "Chỉ lịch chưa thanh toán và chọn thanh toán tại spa mới được tự đổi. Vui lòng liên hệ spa để được hỗ trợ.");
        }
        int duration =
                details.findAllByDatLich_MaDatLich(id).stream()
                        .filter(detail -> !detail.isCancelled())
                        .mapToInt(ChiTietDatLich::getThoiLuongPhut)
                        .sum();
        validateReschedule(booking, date, start, duration);
        var employee =
                users.lockById(employeeId).orElseThrow(() -> invalid("Nhân viên không tồn tại."));
        if (availableStaff(customer.getMaNguoiDung(), date, start, duration, id).stream()
                .noneMatch(s -> s.get("id").equals(employeeId))) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Nhân viên không còn trống ở khung giờ này.");
        }
        booking.setNgayHen(date);
        booking.setGioBatDau(start);
        booking.setGioKetThuc(start.plusMinutes(duration));
        booking.setNhanVien(employee);
        bookings.saveAndFlush(booking);
        return reader.getBookingsByUserId(customer.getMaNguoiDung()).stream()
                .filter(b -> b.id().equals(id))
                .findFirst()
                .orElseThrow();
    }

    @Transactional
    public BookingResponse cancel(NguoiDung customer, Integer id, String reason) {
        var booking = owned(id, customer);
        if (booking.getTrangThaiDatLich() != TrangThaiDatLich.PENDING
                || booking.getTrangThaiThanhToan() != TrangThaiThanhToan.UNPAID) {
            throw invalid("Lịch này không thể hủy.");
        }
        var bookingPayments = payments.findAllByDatLich_MaDatLich(id);
        // Fail closed for missing payment data or any online payment attempt.
        if (bookingPayments.isEmpty()
                || bookingPayments.stream()
                        .anyMatch(
                                p ->
                                        p.getPhuongThuc() != PhuongThucThanhToan.CASH
                                                || p.getTrangThai() == TrangThaiGiaoDich.SUCCESS)) {
            throw invalid(
                    "Chỉ lịch chưa thanh toán và chọn thanh toán tại spa mới được tự hủy. Vui lòng liên hệ spa để được hỗ trợ.");
        }
        booking.setTrangThaiDatLich(TrangThaiDatLich.CANCELLED);
        booking.setLyDoHuy(reason);
        details.findAllByDatLich_MaDatLich(id).forEach(detail -> detail.setCancelled(true));
        for (var payment : bookingPayments) {
            payment.setTrangThai(TrangThaiGiaoDich.CANCELLED);
            payment.setThoiGianThanhToan(null);
        }
        booking.setTrangThaiThanhToan(TrangThaiThanhToan.UNPAID);
        bookings.saveAndFlush(booking);
        return reader.getBookingsByUserId(customer.getMaNguoiDung()).stream()
                .filter(b -> b.id().equals(id))
                .findFirst()
                .orElseThrow();
    }

    // Fresh reads after waiting for the employee lock must see the winner's commit.
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public BookingResponse create(NguoiDung customer, BookingCreateRequest request) {
        PhuongThucThanhToan paymentMethod;
        if ("CASH".equals(request.paymentMethod())) {
            paymentMethod = PhuongThucThanhToan.CASH;
        } else if ("VNPAY".equals(request.paymentMethod())) {
            paymentMethod = PhuongThucThanhToan.VNPAY;
        } else {
            throw invalid("Phương thức thanh toán không hợp lệ.");
        }
        var pet =
                pets.findByMaThuCungAndNguoiDung_MaNguoiDung(
                                request.petId(), customer.getMaNguoiDung())
                        .orElseThrow(() -> invalid("Thú cưng không thuộc tài khoản của bạn."));
        if (!Integer.valueOf(1).equals(pet.getTrangThai())) {
            throw invalid("Thú cưng không hoạt động.");
        }
        if (new HashSet<>(request.serviceIds()).size() != request.serviceIds().size()) {
            throw invalid("Dịch vụ bị trùng.");
        }
        var selected = services.findAllById(request.serviceIds());
        if (selected.size() != request.serviceIds().size()
                || selected.stream().anyMatch(s -> !Integer.valueOf(1).equals(s.getTrangThai()))) {
            throw invalid("Dịch vụ không hợp lệ.");
        }
        if (selected.size() > 1
                && selected.stream().anyMatch(s -> s.getLoaiDichVu() == LoaiDichVu.COMBO)) {
            throw invalid("Combo phải được đặt riêng.");
        }
        long combinedDuration = selected.stream().mapToLong(DichVu::getThoiLuongPhut).sum();
        if (combinedDuration <= 0 || combinedDuration > 600) {
            throw invalid("Tổng thời lượng dịch vụ phải từ 1 đến 600 phút.");
        }
        int duration = (int) combinedDuration;
        if (!validWindow(request.appointmentDate(), request.startTime(), duration)) {
            throw invalid("Ngày hoặc giờ hẹn không hợp lệ.");
        }
        // Serialize bookings for the same employee, then recheck availability inside the
        // transaction.
        var employee =
                users.lockById(request.employeeId())
                        .orElseThrow(() -> invalid("Không tìm thấy nhân viên."));
        if (staff(request.appointmentDate(), request.startTime(), duration, null).stream()
                .noneMatch(s -> s.get("id").equals(employee.getMaNguoiDung()))) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT, "Khung giờ vừa được đặt. Vui lòng chọn lại.");
        }
        holds.verifyAndReleaseAfterCommit(customer.getMaNguoiDung(), request.appointmentDate(),
                request.startTime(), duration, request.employeeId(), request.holdToken());
        var allPrices = prices.findAll();
        List<ChiTietDatLich> lines = new ArrayList<>();
        BigDecimal total = BigDecimal.ZERO;
        for (var service : selected) {
            var matches =
                    allPrices.stream()
                            .filter(
                                    p ->
                                            p.getDichVu()
                                                            .getMaDichVu()
                                                            .equals(service.getMaDichVu())
                                                    && p.getLoaiThuCung() == pet.getLoaiThuCung()
                                                    && pet.getCanNang().compareTo(p.getCanNangTu())
                                                            > 0
                                                    && pet.getCanNang().compareTo(p.getCanNangDen())
                                                            <= 0)
                            .toList();
            if (matches.size() != 1) {
                throw invalid("Dịch vụ chưa có mức giá phù hợp với thú cưng.");
            }
            var line = new ChiTietDatLich();
            line.setDichVu(service);
            line.setTenDichVu(service.getTen());
            line.setGia(matches.get(0).getGia());
            line.setThoiLuongPhut(service.getThoiLuongPhut());
            lines.add(line);
            total = total.add(line.getGia());
        }
        var booking = new DatLich();
        booking.setCodeDatLich(
                "MEO-" + UUID.randomUUID().toString().replace("-", "").substring(0, 20));
        booking.setNguoiDung(customer);
        booking.setTenLienHe(customer.getHoTen());
        booking.setSdtLienHe(
                customer.getSoDienThoai() == null ? "" : customer.getSoDienThoai());
        booking.setEmailLienHe(customer.getEmail());
        booking.setThuCung(pet);
        booking.setTenThuCung(pet.getTenThuCung());
        booking.setLoaiThuCung(pet.getLoaiThuCung());
        booking.setCanNangThuCung(pet.getCanNang());
        booking.setNhanVien(employee);
        booking.setNgayHen(request.appointmentDate());
        booking.setGioBatDau(request.startTime());
        booking.setGioKetThuc(request.startTime().plusMinutes(duration));
        booking.setGhiChu(request.note());
        booking.setTongTien(total);
        if (paymentMethod == PhuongThucThanhToan.VNPAY) {
            // Giữ chỗ 15 phút (khớp hạn URL VNPay), không vượt quá giờ hẹn.
            LocalDateTime hold = LocalDateTime.now(ZoneId.of("Asia/Ho_Chi_Minh")).plusMinutes(15);
            LocalDateTime appointment =
                    LocalDateTime.of(request.appointmentDate(), request.startTime());
            booking.setHanThanhToan(hold.isAfter(appointment) ? appointment : hold);
        }
        bookings.save(booking);
        for (var line : lines) {
            line.setDatLich(booking);
        }
        details.saveAll(lines);
        var payment = new ThanhToan();
        payment.setDatLich(booking);
        payment.setPhuongThuc(paymentMethod);
        payment.setSoTien(total);
        payments.save(payment);
        BookingResponse response =
                reader.getBookingsByUserId(customer.getMaNguoiDung()).stream()
                        .filter(item -> item.id().equals(booking.getMaDatLich()))
                        .findFirst()
                        .orElseThrow();

        // Online bookings keep their slot, but receive confirmation only after payment.
        if (paymentMethod == PhuongThucThanhToan.CASH) {
            eventPublisher.publishEvent(new BookingCreatedEvent(response));
        }

        return response;
    }
}
