package com.slotwise.backend.controller;

import com.slotwise.backend.entity.Doctor;
import com.slotwise.backend.entity.Patient;
import com.slotwise.backend.entity.User;
import com.slotwise.backend.repository.DoctorRepository;
import com.slotwise.backend.repository.PatientRepository;
import com.slotwise.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/profile")
@RequiredArgsConstructor
@SuppressWarnings({"rawtypes", "unchecked"})
public class ProfileController {

    private final UserRepository userRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;

    @GetMapping("/me")
    @Transactional(readOnly = true)
    public ResponseEntity getMyProfile(Authentication authentication) {
        String email = authentication.getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        Map profile = new LinkedHashMap();
        profile.put("userId", user.getId());
        profile.put("email", user.getEmail());
        profile.put("role", user.getRole().name());

        if (user.getRole().name().equals("DOCTOR")) {
            Doctor doc = doctorRepository.findByUserEmail(email)
                    .orElseThrow(() -> new IllegalArgumentException("Doctor profile not found"));
            profile.put("doctorId", doc.getId());
            profile.put("fullName", doc.getFullName());
            profile.put("licenseNumber", doc.getLicenseNumber());
            profile.put("phone", doc.getPhone());
            profile.put("experienceYears", doc.getExperienceYears());
            profile.put("bio", doc.getBio());
            profile.put("consultationDurationMins", doc.getConsultationDurationMins());
            profile.put("bufferTimeMins", doc.getBufferTimeMins());
            profile.put("consultationFee", doc.getConsultationFee());
            profile.put("departmentName", doc.getDepartment().getName());
            profile.put("specializationName", doc.getSpecialization().getName());
        } else if (user.getRole().name().equals("PATIENT")) {
            Patient pat = patientRepository.findByUserEmail(email)
                    .orElseThrow(() -> new IllegalArgumentException("Patient profile not found"));
            profile.putAll(mapPatient(pat));
        } else {
            profile.put("fullName", "Hospital Administrator");
            profile.put("departmentName", "Hospital Operations & Governance");
            profile.put("totalDoctors", doctorRepository.count());
            profile.put("totalPatients", patientRepository.count());
        }

        return ResponseEntity.ok(profile);
    }

    @PutMapping("/me")
    @Transactional
    public ResponseEntity updateMyProfile(
            Authentication authentication,
            @RequestBody Map updates
    ) {
        String email = authentication.getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        if (user.getRole().name().equals("DOCTOR")) {
            Doctor doc = doctorRepository.findByUserEmail(email)
                    .orElseThrow(() -> new IllegalArgumentException("Doctor profile not found"));
            if (updates.get("fullName") != null && !updates.get("fullName").toString().isBlank()) {
                doc.setFullName(updates.get("fullName").toString().trim());
            }
            if (updates.get("licenseNumber") != null && !updates.get("licenseNumber").toString().isBlank()) {
                doc.setLicenseNumber(updates.get("licenseNumber").toString().trim());
            }
            if (updates.get("phone") != null && !updates.get("phone").toString().isBlank()) {
                doc.setPhone(updates.get("phone").toString().trim());
            }
            if (updates.get("bio") != null) {
                doc.setBio(updates.get("bio").toString().trim());
            }
            if (updates.get("experienceYears") != null && !updates.get("experienceYears").toString().isBlank()) {
                doc.setExperienceYears(Integer.parseInt(updates.get("experienceYears").toString()));
            }
            if (updates.get("consultationDurationMins") != null && !updates.get("consultationDurationMins").toString().isBlank()) {
                doc.setConsultationDurationMins(Integer.parseInt(updates.get("consultationDurationMins").toString()));
            }
            if (updates.get("bufferTimeMins") != null && !updates.get("bufferTimeMins").toString().isBlank()) {
                doc.setBufferTimeMins(Integer.parseInt(updates.get("bufferTimeMins").toString()));
            }
            if (updates.get("consultationFee") != null && !updates.get("consultationFee").toString().isBlank()) {
                doc.setConsultationFee(new BigDecimal(updates.get("consultationFee").toString()));
            }
            doctorRepository.save(doc);
        } else if (user.getRole().name().equals("PATIENT")) {
            Patient pat = patientRepository.findByUserEmail(email)
                    .orElseThrow(() -> new IllegalArgumentException("Patient profile not found"));
            if (updates.get("fullName") != null) pat.setFullName(updates.get("fullName").toString().trim());
            if (updates.get("phone") != null) pat.setPhone(updates.get("phone").toString().trim());
            if (updates.get("gender") != null) pat.setGender(updates.get("gender").toString().trim());
            if (updates.get("bloodGroup") != null) pat.setBloodGroup(updates.get("bloodGroup").toString().trim());
            if (updates.get("dateOfBirth") != null && !updates.get("dateOfBirth").toString().isBlank()) {
                pat.setDateOfBirth(LocalDate.parse(updates.get("dateOfBirth").toString()));
            }
            patientRepository.save(pat);
        } else if (updates.get("email") != null && !updates.get("email").toString().isBlank()) {
            user.setEmail(updates.get("email").toString().trim());
            userRepository.save(user);
        }

        return getMyProfile(authentication);
    }

    @GetMapping("/patients")
    @PreAuthorize("hasAnyRole('ADMIN', 'DOCTOR')")
    @Transactional(readOnly = true)
    public ResponseEntity getAllPatients() {
        List list = new ArrayList();
        for (Patient pat : patientRepository.findAll()) {
            list.add(mapPatient(pat));
        }
        return ResponseEntity.ok(list);
    }

    private Map mapPatient(Patient pat) {
        Map map = new LinkedHashMap();
        map.put("patientId", pat.getId());
        map.put("email", pat.getUser().getEmail());
        map.put("fullName", pat.getFullName());
        map.put("phone", pat.getPhone());
        map.put("dateOfBirth", pat.getDateOfBirth());
        map.put("gender", pat.getGender());
        map.put("bloodGroup", pat.getBloodGroup());
        return map;
    }
}