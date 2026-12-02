package com.slotwise.backend.dto.appointment;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class BookAppointmentRequest {

    @NotNull(message = "Time slot ID is required")
    private Long timeSlotId;

    private String symptoms;
}