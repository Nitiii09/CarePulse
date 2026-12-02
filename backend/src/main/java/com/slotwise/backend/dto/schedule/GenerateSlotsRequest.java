package com.slotwise.backend.dto.schedule;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;

@Data
public class GenerateSlotsRequest {

    @NotNull(message = "Start date is required (YYYY-MM-DD)")
    private LocalDate startDate;

    @NotNull(message = "End date is required (YYYY-MM-DD)")
    private LocalDate endDate;
}