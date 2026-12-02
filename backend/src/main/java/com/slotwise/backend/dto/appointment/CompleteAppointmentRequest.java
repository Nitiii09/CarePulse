package com.slotwise.backend.dto.appointment;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class CompleteAppointmentRequest {

    @NotBlank(message = "Doctor consultation notes are required")
    private String doctorNotes;
}