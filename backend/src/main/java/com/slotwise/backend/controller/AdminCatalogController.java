package com.slotwise.backend.controller;

import com.slotwise.backend.dto.hospital.DepartmentRequest;
import com.slotwise.backend.dto.hospital.DepartmentResponse;
import com.slotwise.backend.dto.hospital.SpecializationRequest;
import com.slotwise.backend.dto.hospital.SpecializationResponse;
import com.slotwise.backend.service.HospitalCatalogService;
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
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminCatalogController {

    private final HospitalCatalogService catalogService;

    @PostMapping("/departments")
    public ResponseEntity createDepartment(@Valid @RequestBody DepartmentRequest request) {
        DepartmentResponse response = catalogService.createDepartment(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/specializations")
    public ResponseEntity createSpecialization(@Valid @RequestBody SpecializationRequest request) {
        SpecializationResponse response = catalogService.createSpecialization(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
}