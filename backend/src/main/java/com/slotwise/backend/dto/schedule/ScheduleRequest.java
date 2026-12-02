package com.slotwise.backend.dto.schedule;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.DayOfWeek;
import java.time.LocalTime;

@Data
public class ScheduleRequest {

    @NotNull(message = "Day of week is required (e.g., MONDAY)")
    private DayOfWeek dayOfWeek;

    @NotNull(message = "Start time is required (e.g., 09:00)")
    private LocalTime startTime;

    @NotNull(message = "End time is required (e.g., 13:00)")
    private LocalTime endTime;
}