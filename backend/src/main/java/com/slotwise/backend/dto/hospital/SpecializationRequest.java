package com.slotwise.backend.dto.hospital;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class SpecializationRequest {

    @NotBlank(message = "Specialization name is required")
    @Size(max = 120, message = "Specialization name must not exceed 120 characters")
    private String name;

    private String description;

    @NotNull(message = "Department ID is required")
    private Long departmentId;
}