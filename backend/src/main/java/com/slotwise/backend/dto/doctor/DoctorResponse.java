package com.slotwise.backend.dto.doctor;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DoctorResponse {
    private Long id;
    private Long userId;
    private String fullName;
    private String email;
    private String licenseNumber;
    private String phone;
    private Integer experienceYears;
    private String bio;
    private Integer consultationDurationMins;
    private Integer bufferTimeMins;
    private BigDecimal consultationFee;
    private Long departmentId;
    private String departmentName;
    private Long specializationId;
    private String specializationName;
}