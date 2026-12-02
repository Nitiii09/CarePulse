package com.slotwise.backend.controller;

import com.slotwise.backend.dto.doctor.DoctorResponse;
import com.slotwise.backend.dto.doctor.OnboardDoctorRequest;
import com.slotwise.backend.service.DoctorManagementService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/doctors")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminDoctorController {

    private final DoctorManagementService doctorManagementService;

    @PostMapping
    public ResponseEntity<DoctorResponse> onboardDoctor(@Valid @RequestBody OnboardDoctorRequest request) {
        DoctorResponse response = doctorManagementService.onboardDoctor(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
}