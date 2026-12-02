package com.slotwise.backend.service;

import com.slotwise.backend.dto.doctor.DoctorResponse;
import com.slotwise.backend.dto.doctor.OnboardDoctorRequest;
import com.slotwise.backend.entity.*;
import com.slotwise.backend.repository.DepartmentRepository;
import com.slotwise.backend.repository.DoctorRepository;
import com.slotwise.backend.repository.SpecializationRepository;
import com.slotwise.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DoctorManagementService {

    private final UserRepository userRepository;
    private final DoctorRepository doctorRepository;
    private final DepartmentRepository departmentRepository;
    private final SpecializationRepository specializationRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public DoctorResponse onboardDoctor(OnboardDoctorRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        String cleanLicense = request.getLicenseNumber().trim().toUpperCase();

        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalArgumentException("An account with this email already exists: " + normalizedEmail);
        }

        if (doctorRepository.existsByLicenseNumber(cleanLicense)) {
            throw new IllegalArgumentException("A doctor with this license number already exists: " + cleanLicense);
        }

        Department department = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new IllegalArgumentException("Department not found with ID: " + request.getDepartmentId()));

        Specialization specialization = specializationRepository.findById(request.getSpecializationId())
                .orElseThrow(() -> new IllegalArgumentException("Specialization not found with ID: " + request.getSpecializationId()));

        if (!specialization.getDepartment().getId().equals(department.getId())) {
            throw new IllegalArgumentException("Selected specialization does not belong to the selected department");
        }

        User doctorUser = User.builder()
                .email(normalizedEmail)
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role(Role.DOCTOR)
                .isActive(true)
                .build();

        User savedUser = userRepository.save(doctorUser);

        Doctor doctor = Doctor.builder()
                .user(savedUser)
                .department(department)
                .specialization(specialization)
                .fullName(request.getFullName().trim())
                .licenseNumber(cleanLicense)
                .phone(request.getPhone())
                .experienceYears(request.getExperienceYears())
                .bio(request.getBio())
                .consultationDurationMins(request.getConsultationDurationMins() != null ? request.getConsultationDurationMins() : 30)
                .bufferTimeMins(request.getBufferTimeMins() != null ? request.getBufferTimeMins() : 5)
                .consultationFee(request.getConsultationFee())
                .build();

        Doctor savedDoctor = doctorRepository.save(doctor);
        return mapToDoctorResponse(savedDoctor);
    }

    @Transactional(readOnly = true)
    public List<DoctorResponse> getDoctors(Long departmentId, Long specializationId) {
        List<Doctor> doctors;
        if (specializationId != null) {
            doctors = doctorRepository.findBySpecializationId(specializationId);
        } else if (departmentId != null) {
            doctors = doctorRepository.findByDepartmentId(departmentId);
        } else {
            doctors = doctorRepository.findAll();
        }

        List<DoctorResponse> responses = new ArrayList<>();
        for (Doctor doc : doctors) {
            responses.add(mapToDoctorResponse(doc));
        }
        return responses;
    }

    private DoctorResponse mapToDoctorResponse(Doctor doc) {
        return DoctorResponse.builder()
                .id(doc.getId())
                .userId(doc.getUser().getId())
                .fullName(doc.getFullName())
                .email(doc.getUser().getEmail())
                .licenseNumber(doc.getLicenseNumber())
                .phone(doc.getPhone())
                .experienceYears(doc.getExperienceYears())
                .bio(doc.getBio())
                .consultationDurationMins(doc.getConsultationDurationMins())
                .bufferTimeMins(doc.getBufferTimeMins())
                .consultationFee(doc.getConsultationFee())
                .departmentId(doc.getDepartment().getId())
                .departmentName(doc.getDepartment().getName())
                .specializationId(doc.getSpecialization().getId())
                .specializationName(doc.getSpecialization().getName())
                .build();
    }
}