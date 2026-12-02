package com.slotwise.backend.dto.appointment;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AppointmentResponse {
    private Long id;
    private String bookingReference;
    private String status;
    private String symptoms;
    private String doctorNotes;

    private Long patientId;
    private String patientName;

    private Long doctorId;
    private String doctorName;
    private String departmentName;
    private String specializationName;
    private BigDecimal consultationFee;

    private Long timeSlotId;
    private LocalDate slotDate;
    private LocalTime startTime;
    private LocalTime endTime;
}