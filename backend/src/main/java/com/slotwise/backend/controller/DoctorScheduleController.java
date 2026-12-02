package com.slotwise.backend.controller;

import com.slotwise.backend.dto.schedule.GenerateSlotsRequest;
import com.slotwise.backend.dto.schedule.ScheduleRequest;
import com.slotwise.backend.dto.schedule.ScheduleResponse;
import com.slotwise.backend.dto.schedule.TimeSlotResponse;
import com.slotwise.backend.service.DoctorScheduleService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/doctor")
@PreAuthorize("hasRole('DOCTOR')")
@RequiredArgsConstructor
public class DoctorScheduleController {

    private final DoctorScheduleService scheduleService;

    @PostMapping("/schedules")
    public ResponseEntity<ScheduleResponse> addSchedule(
            Authentication authentication,
            @Valid @RequestBody ScheduleRequest request
    ) {
        ScheduleResponse response = scheduleService.addSchedule(authentication.getName(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/schedules")
    public ResponseEntity<List<ScheduleResponse>> getMySchedules(Authentication authentication) {
        return ResponseEntity.ok(scheduleService.getMySchedules(authentication.getName()));
    }

    @PostMapping("/slots/generate")
    public ResponseEntity<List<TimeSlotResponse>> generateSlots(
            Authentication authentication,
            @Valid @RequestBody GenerateSlotsRequest request
    ) {
        List<TimeSlotResponse> slots = scheduleService.generateSlots(authentication.getName(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(slots);
    }
}