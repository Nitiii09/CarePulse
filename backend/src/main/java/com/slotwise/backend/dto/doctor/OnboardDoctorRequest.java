package com.slotwise.backend.dto.doctor;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class OnboardDoctorRequest {

    @NotBlank(message = "Doctor full name is required")
    @Size(min = 2, max = 150, message = "Full name must be between 2 and 150 characters")
    private String fullName;

    @NotBlank(message = "Email is required")
    @Email(message = "Please provide a valid email address")
    private String email;

    @NotBlank(message = "Temporary password is required")
    @Size(min = 8, message = "Password must be at least 8 characters long")
    private String password;

    @NotNull(message = "Department ID is required")
    private Long departmentId;

    @NotNull(message = "Specialization ID is required")
    private Long specializationId;

    @NotBlank(message = "Medical license number is required")
    @Size(max = 50, message = "License number must not exceed 50 characters")
    private String licenseNumber;

    @Size(max = 20, message = "Phone number must not exceed 20 characters")
    private String phone;

    @Min(value = 0, message = "Experience years cannot be negative")
    private Integer experienceYears;

    private String bio;

    @Min(value = 5, message = "Consultation duration must be at least 5 minutes")
    @Max(value = 120, message = "Consultation duration cannot exceed 120 minutes")
    private Integer consultationDurationMins = 30;

    @Min(value = 0, message = "Buffer time cannot be negative")
    @Max(value = 60, message = "Buffer time cannot exceed 60 minutes")
    private Integer bufferTimeMins = 5;

    @DecimalMin(value = "0.0", inclusive = true, message = "Consultation fee cannot be negative")
    private BigDecimal consultationFee;
}