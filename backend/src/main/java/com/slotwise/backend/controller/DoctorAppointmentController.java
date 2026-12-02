package com.slotwise.backend.controller;

import com.slotwise.backend.dto.appointment.AppointmentResponse;
import com.slotwise.backend.dto.appointment.CompleteAppointmentRequest;
import com.slotwise.backend.service.AppointmentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/doctor/appointments")
@PreAuthorize("hasRole('DOCTOR')")
@RequiredArgsConstructor
public class DoctorAppointmentController {

    private final AppointmentService appointmentService;

    @GetMapping
    public ResponseEntity<List<AppointmentResponse>> getMyAppointments(Authentication authentication) {
        return ResponseEntity.ok(appointmentService.getDoctorAppointments(authentication.getName()));
    }

    @PatchMapping("/{appointmentId}/complete")
    public ResponseEntity<AppointmentResponse> completeAppointment(
            Authentication authentication,
            @PathVariable Long appointmentId,
            @Valid @RequestBody CompleteAppointmentRequest request
    ) {
        return ResponseEntity.ok(
                appointmentService.completeAppointmentByDoctor(authentication.getName(), appointmentId, request)
        );
    }
}