package com.petspa.petbooking.dto.request;

import com.petspa.petbooking.entity.enums.TrangThaiDatLich;
import com.petspa.petbooking.entity.enums.TrangThaiGiaoDich;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public record AdminBookingUpdateRequest(
        @NotNull TrangThaiDatLich status,
        @NotNull LocalDate date,
        @NotNull LocalTime startTime,
        @NotNull Integer employeeId,
        @NotEmpty List<@NotNull Integer> serviceIds,
        List<@NotNull Integer> cancelledServiceIds,
        List<@Valid PaymentTransactionUpdate> paymentUpdates,
        @Size(max = 2000) String note) {

    public record PaymentTransactionUpdate(
            @NotNull Integer paymentId,
            @NotNull TrangThaiGiaoDich status) {}
}
