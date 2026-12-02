package com.slotwise.backend.service;

import com.slotwise.backend.dto.schedule.GenerateSlotsRequest;
import com.slotwise.backend.dto.schedule.ScheduleRequest;
import com.slotwise.backend.dto.schedule.ScheduleResponse;
import com.slotwise.backend.dto.schedule.TimeSlotResponse;
import com.slotwise.backend.entity.*;
import com.slotwise.backend.repository.DoctorRepository;
import com.slotwise.backend.repository.DoctorScheduleRepository;
import com.slotwise.backend.repository.TimeSlotRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DoctorScheduleService {

    private final DoctorRepository doctorRepository;
    private final DoctorScheduleRepository scheduleRepository;
    private final TimeSlotRepository timeSlotRepository;

    @Transactional
    public ScheduleResponse addSchedule(String doctorEmail, ScheduleRequest request) {
        if (!request.getEndTime().isAfter(request.getStartTime())) {
            throw new IllegalArgumentException("End time must be after start time");
        }

        Doctor doctor = getDoctorByEmail(doctorEmail);

        // Check overlap on the same day
        List<DoctorSchedule> existingSchedules = scheduleRepository
                .findByDoctorIdAndDayOfWeekAndIsActiveTrue(doctor.getId(), request.getDayOfWeek());

        for (DoctorSchedule existing : existingSchedules) {
            boolean overlaps = request.getStartTime().isBefore(existing.getEndTime())
                    && request.getEndTime().isAfter(existing.getStartTime());
            if (overlaps) {
                throw new IllegalArgumentException("Schedule overlaps with an existing shift on " + request.getDayOfWeek());
            }
        }

        DoctorSchedule schedule = DoctorSchedule.builder()
                .doctor(doctor)
                .dayOfWeek(request.getDayOfWeek())
                .startTime(request.getStartTime())
                .endTime(request.getEndTime())
                .isActive(true)
                .build();

        DoctorSchedule saved = scheduleRepository.save(schedule);
        return mapToScheduleResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<ScheduleResponse> getMySchedules(String doctorEmail) {
        Doctor doctor = getDoctorByEmail(doctorEmail);
        List<DoctorSchedule> schedules = scheduleRepository.findByDoctorIdAndIsActiveTrue(doctor.getId());
        List<ScheduleResponse> responses = new ArrayList<>();
        for (DoctorSchedule s : schedules) {
            responses.add(mapToScheduleResponse(s));
        }
        return responses;
    }

    @Transactional
    public List<TimeSlotResponse> generateSlots(String doctorEmail, GenerateSlotsRequest request) {
        if (request.getEndDate().isBefore(request.getStartDate())) {
            throw new IllegalArgumentException("End date cannot be before start date");
        }
        if (request.getStartDate().isBefore(LocalDate.now())) {
            throw new IllegalArgumentException("Cannot generate slots for past dates");
        }

        Doctor doctor = getDoctorByEmail(doctorEmail);
        int duration = doctor.getConsultationDurationMins();
        int buffer = doctor.getBufferTimeMins();

        List<TimeSlotResponse> createdSlots = new ArrayList<>();
        LocalDate currentDate = request.getStartDate();

        while (!currentDate.isAfter(request.getEndDate())) {
            List<DoctorSchedule> daySchedules = scheduleRepository
                    .findByDoctorIdAndDayOfWeekAndIsActiveTrue(doctor.getId(), currentDate.getDayOfWeek());

            for (DoctorSchedule shift : daySchedules) {
                LocalTime cursor = shift.getStartTime();
                while (!cursor.plusMinutes(duration).isAfter(shift.getEndTime())) {
                    LocalTime slotEnd = cursor.plusMinutes(duration);

                    // Skip if slot already exists (idempotent generation)
                    if (!timeSlotRepository.existsByDoctorIdAndSlotDateAndStartTime(doctor.getId(), currentDate, cursor)) {
                        TimeSlot slot = TimeSlot.builder()
                                .doctor(doctor)
                                .slotDate(currentDate)
                                .startTime(cursor)
                                .endTime(slotEnd)
                                .status(SlotStatus.AVAILABLE)
                                .build();

                        TimeSlot savedSlot = timeSlotRepository.save(slot);
                        createdSlots.add(mapToSlotResponse(savedSlot));
                    }

                    cursor = slotEnd.plusMinutes(buffer);
                }
            }
            currentDate = currentDate.plusDays(1);
        }

        return createdSlots;
    }

    @Transactional(readOnly = true)
    public List<TimeSlotResponse> getAvailableSlotsForDoctor(Long doctorId, LocalDate date) {
        List<TimeSlot> slots = timeSlotRepository
                .findByDoctorIdAndSlotDateAndStatusOrderByStartTimeAsc(doctorId, date, SlotStatus.AVAILABLE);

        List<TimeSlotResponse> responses = new ArrayList<>();
        for (TimeSlot slot : slots) {
            responses.add(mapToSlotResponse(slot));
        }
        return responses;
    }

    private Doctor getDoctorByEmail(String email) {
        return doctorRepository.findByUserEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("Doctor profile not found for logged-in user"));
    }

    private ScheduleResponse mapToScheduleResponse(DoctorSchedule s) {
        return ScheduleResponse.builder()
                .id(s.getId())
                .doctorId(s.getDoctor().getId())
                .dayOfWeek(s.getDayOfWeek())
                .startTime(s.getStartTime())
                .endTime(s.getEndTime())
                .isActive(s.isActive())
                .build();
    }

    private TimeSlotResponse mapToSlotResponse(TimeSlot slot) {
        return TimeSlotResponse.builder()
                .id(slot.getId())
                .doctorId(slot.getDoctor().getId())
                .slotDate(slot.getSlotDate())
                .startTime(slot.getStartTime())
                .endTime(slot.getEndTime())
                .status(slot.getStatus().name())
                .build();
    }
}