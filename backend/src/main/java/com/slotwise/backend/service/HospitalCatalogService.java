package com.slotwise.backend.service;

import com.slotwise.backend.dto.hospital.DepartmentRequest;
import com.slotwise.backend.dto.hospital.DepartmentResponse;
import com.slotwise.backend.dto.hospital.SpecializationRequest;
import com.slotwise.backend.dto.hospital.SpecializationResponse;
import com.slotwise.backend.entity.Department;
import com.slotwise.backend.entity.Specialization;
import com.slotwise.backend.repository.DepartmentRepository;
import com.slotwise.backend.repository.SpecializationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class HospitalCatalogService {

    private final DepartmentRepository departmentRepository;
    private final SpecializationRepository specializationRepository;

    @Transactional
    public DepartmentResponse createDepartment(DepartmentRequest request) {
        String cleanName = request.getName().trim();
        if (departmentRepository.existsByNameIgnoreCase(cleanName)) {
            throw new IllegalArgumentException("Department already exists: " + cleanName);
        }

        Department department = Department.builder()
                .name(cleanName)
                .description(request.getDescription())
                .floorNumber(request.getFloorNumber())
                .isActive(true)
                .build();

        Department saved = departmentRepository.save(department);
        return mapToDepartmentResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<DepartmentResponse> getAllActiveDepartments() {
        List<Department> departments = departmentRepository.findByIsActiveTrue();
        List<DepartmentResponse> responses = new ArrayList<>();
        for (Department dept : departments) {
            responses.add(mapToDepartmentResponse(dept));
        }
        return responses;
    }

    @Transactional
    public SpecializationResponse createSpecialization(SpecializationRequest request) {
        String cleanName = request.getName().trim();
        if (specializationRepository.existsByNameIgnoreCase(cleanName)) {
            throw new IllegalArgumentException("Specialization already exists: " + cleanName);
        }

        Department department = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new IllegalArgumentException("Department not found with ID: " + request.getDepartmentId()));

        Specialization specialization = Specialization.builder()
                .name(cleanName)
                .description(request.getDescription())
                .department(department)
                .build();

        Specialization saved = specializationRepository.save(specialization);
        return mapToSpecializationResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<SpecializationResponse> getSpecializationsByDepartment(Long departmentId) {
        List<Specialization> list = (departmentId != null)
                ? specializationRepository.findByDepartmentId(departmentId)
                : specializationRepository.findAll();

        List<SpecializationResponse> responses = new ArrayList<>();
        for (Specialization spec : list) {
            responses.add(mapToSpecializationResponse(spec));
        }
        return responses;
    }

    private DepartmentResponse mapToDepartmentResponse(Department dept) {
        return DepartmentResponse.builder()
                .id(dept.getId())
                .name(dept.getName())
                .description(dept.getDescription())
                .floorNumber(dept.getFloorNumber())
                .isActive(dept.isActive())
                .build();
    }

    private SpecializationResponse mapToSpecializationResponse(Specialization spec) {
        return SpecializationResponse.builder()
                .id(spec.getId())
                .name(spec.getName())
                .description(spec.getDescription())
                .departmentId(spec.getDepartment().getId())
                .departmentName(spec.getDepartment().getName())
                .build();
    }
}