package com.slotwise.backend.controller;

import com.slotwise.backend.entity.Department;
import com.slotwise.backend.entity.Doctor;
import com.slotwise.backend.entity.Specialization;
import com.slotwise.backend.entity.TimeSlot;
import com.slotwise.backend.repository.DepartmentRepository;
import com.slotwise.backend.repository.DoctorRepository;
import com.slotwise.backend.repository.SpecializationRepository;
import com.slotwise.backend.repository.TimeSlotRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/public")
@RequiredArgsConstructor
@SuppressWarnings({"rawtypes", "unchecked"})
public class PublicCatalogController {

    private final DepartmentRepository departmentRepository;
    private final SpecializationRepository specializationRepository;
    private final DoctorRepository doctorRepository;
    private final TimeSlotRepository timeSlotRepository;

    @GetMapping("/departments")
    @Transactional(readOnly = true)
    public ResponseEntity getDepartments() {
        List list = new ArrayList();
        for (Department d : departmentRepository.findAll()) {
            Map m = new LinkedHashMap();
            m.put("id", d.getId());
            m.put("name", d.getName());
            m.put("description", d.getDescription());
            list.add(m);
        }
        return ResponseEntity.ok(list);
    }

    @GetMapping("/specializations")
    @Transactional(readOnly = true)
    public ResponseEntity getSpecializations(@RequestParam(required = false) Long departmentId) {
        List list = new ArrayList();
        for (Specialization s : specializationRepository.findAll()) {
            if (departmentId == null || s.getDepartment().getId().equals(departmentId)) {
                Map m = new LinkedHashMap();
                m.put("id", s.getId());
                m.put("name", s.getName());
                m.put("description", s.getDescription());
                m.put("departmentId", s.getDepartment().getId());
                m.put("departmentName", s.getDepartment().getName());
                list.add(m);
            }
        }
        return ResponseEntity.ok(list);
    }

    @GetMapping("/doctors")
    @Transactional(readOnly = true)
    public ResponseEntity getDoctors(
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) Long specializationId
    ) {
        List list = new ArrayList();
        for (Doctor doc : doctorRepository.findAll()) {
            boolean matchDept = (departmentId == null || doc.getDepartment().getId().equals(departmentId));
            boolean matchSpec = (specializationId == null || doc.getSpecialization().getId().equals(specializationId));
            if (matchDept && matchSpec) {
                Map m = new LinkedHashMap();
                m.put("id", doc.getId());
                m.put("fullName", doc.getFullName());
                m.put("licenseNumber", doc.getLicenseNumber());
                m.put("phone", doc.getPhone());
                m.put("experienceYears", doc.getExperienceYears());
                m.put("bio", doc.getBio());
                m.put("consultationDurationMins", doc.getConsultationDurationMins());
                m.put("bufferTimeMins", doc.getBufferTimeMins());
                m.put("consultationFee", doc.getConsultationFee());
                m.put("departmentId", doc.getDepartment().getId());
                m.put("departmentName", doc.getDepartment().getName());
                m.put("specializationId", doc.getSpecialization().getId());
                m.put("specializationName", doc.getSpecialization().getName());
                list.add(m);
            }
        }
        return ResponseEntity.ok(list);
    }

    @GetMapping("/doctors/{doctorId}/slots")
    @Transactional(readOnly = true)
    public ResponseEntity getDoctorAvailableSlots(
            @PathVariable Long doctorId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        List list = new ArrayList();
        for (TimeSlot slot : timeSlotRepository.findAll()) {
            if (slot.getDoctor().getId().equals(doctorId)
                    && slot.getSlotDate().equals(date)
                    && slot.getStatus().name().equals("AVAILABLE")) {
                Map m = new LinkedHashMap();
                m.put("id", slot.getId());
                m.put("slotDate", slot.getSlotDate());
                m.put("startTime", slot.getStartTime());
                m.put("endTime", slot.getEndTime());
                m.put("status", slot.getStatus().name());
                list.add(m);
            }
        }
        return ResponseEntity.ok(list);
    }

    @GetMapping("/doctors/{doctorId}/available-dates")
    @Transactional(readOnly = true)
    public ResponseEntity getDoctorAvailableDates(@PathVariable Long doctorId) {
        List rows = timeSlotRepository.findAvailableDateCountsByDoctorId(doctorId);
        List result = new ArrayList();
        for (Object rowObj : rows) {
            Object[] row = (Object[]) rowObj;
            Map item = new LinkedHashMap();
            item.put("date", row[0].toString());
            item.put("availableCount", ((Number) row[1]).longValue());
            result.add(item);
        }
        return ResponseEntity.ok(result);
    }
}