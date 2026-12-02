package com.slotwise.backend.service;

import com.slotwise.backend.dto.appointment.AppointmentResponse;
import com.slotwise.backend.dto.appointment.BookAppointmentRequest;
import com.slotwise.backend.dto.appointment.CompleteAppointmentRequest;
import com.slotwise.backend.entity.*;
import com.slotwise.backend.repository.AppointmentRepository;
import com.slotwise.backend.repository.DoctorRepository;
import com.slotwise.backend.repository.PatientRepository;
import com.slotwise.backend.repository.TimeSlotRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final TimeSlotRepository timeSlotRepository;

    @Transactional
    public AppointmentResponse bookAppointment(String patientEmail, BookAppointmentRequest request) {
        Patient patient = patientRepository.findByUserEmail(patientEmail)
                .orElseThrow(() -> new IllegalArgumentException("Patient profile not found"));

        TimeSlot slot = timeSlotRepository.findById(request.getTimeSlotId())
                .orElseThrow(() -> new IllegalArgumentException("Time slot not found with ID: " + request.getTimeSlotId()));

        if (slot.getStatus() != SlotStatus.AVAILABLE) {
            throw new IllegalArgumentException("This time slot is no longer available");
        }

        if (slot.getSlotDate().isBefore(LocalDate.now())) {
            throw new IllegalArgumentException("Cannot book a slot in the past");
        }

        try {
            slot.setStatus(SlotStatus.BOOKED);
            timeSlotRepository.saveAndFlush(slot);
        } catch (ObjectOptimisticLockingFailureException ex) {
            throw new IllegalArgumentException("Slot was just booked by another patient. Please pick another slot.");
        }

        String bookingRef = "SW-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();

        Appointment appointment = Appointment.builder()
                .bookingReference(bookingRef)
                .patient(patient)
                .doctor(slot.getDoctor())
                .timeSlot(slot)
                .status(AppointmentStatus.CONFIRMED)
                .symptoms(request.getSymptoms())
                .build();

        Appointment saved = appointmentRepository.save(appointment);
        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<AppointmentResponse> getPatientAppointments(String patientEmail) {
        Patient patient = patientRepository.findByUserEmail(patientEmail)
                .orElseThrow(() -> new IllegalArgumentException("Patient profile not found"));

        List<Appointment> appointments = appointmentRepository.findByPatientIdOrderByCreatedAtDesc(patient.getId());
        List<AppointmentResponse> responses = new ArrayList<>();
        for (Appointment app : appointments) {
            responses.add(mapToResponse(app));
        }
        return responses;
    }

    @Transactional(readOnly = true)
    public List<AppointmentResponse> getDoctorAppointments(String doctorEmail) {
        Doctor doctor = doctorRepository.findByUserEmail(doctorEmail)
                .orElseThrow(() -> new IllegalArgumentException("Doctor profile not found"));

        List<Appointment> appointments = appointmentRepository.findByDoctorIdOrderByCreatedAtDesc(doctor.getId());
        List<AppointmentResponse> responses = new ArrayList<>();
        for (Appointment app : appointments) {
            responses.add(mapToResponse(app));
        }
        return responses;
    }

    @Transactional(readOnly = true)
    public List<AppointmentResponse> getAllAppointmentsForAdmin() {
        List<Appointment> appointments = appointmentRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"));
        List<AppointmentResponse> responses = new ArrayList<>();
        for (Appointment app : appointments) {
            responses.add(mapToResponse(app));
        }
        return responses;
    }

    @Transactional
    public AppointmentResponse cancelAppointmentByPatient(String patientEmail, Long appointmentId) {
        Patient patient = patientRepository.findByUserEmail(patientEmail)
                .orElseThrow(() -> new IllegalArgumentException("Patient profile not found"));

        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new IllegalArgumentException("Appointment not found with ID: " + appointmentId));

        if (!appointment.getPatient().getId().equals(patient.getId())) {
            throw new IllegalArgumentException("You are not authorized to cancel this appointment");
        }

        if (appointment.getStatus() != AppointmentStatus.CONFIRMED) {
            throw new IllegalArgumentException("Only confirmed appointments can be cancelled");
        }

        appointment.setStatus(AppointmentStatus.CANCELLED);
        TimeSlot slot = appointment.getTimeSlot();
        slot.setStatus(SlotStatus.AVAILABLE);
        timeSlotRepository.save(slot);

        Appointment saved = appointmentRepository.save(appointment);
        return mapToResponse(saved);
    }

    @Transactional
    public AppointmentResponse completeAppointmentByDoctor(
            String doctorEmail,
            Long appointmentId,
            CompleteAppointmentRequest request
    ) {
        Doctor doctor = doctorRepository.findByUserEmail(doctorEmail)
                .orElseThrow(() -> new IllegalArgumentException("Doctor profile not found"));

        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new IllegalArgumentException("Appointment not found with ID: " + appointmentId));

        if (!appointment.getDoctor().getId().equals(doctor.getId())) {
            throw new IllegalArgumentException("You are not authorized to update this appointment");
        }

        if (appointment.getStatus() != AppointmentStatus.CONFIRMED) {
            throw new IllegalArgumentException("Only confirmed appointments can be marked as completed");
        }

        appointment.setStatus(AppointmentStatus.COMPLETED);
        appointment.setDoctorNotes(request.getDoctorNotes().trim());

        Appointment saved = appointmentRepository.save(appointment);
        return mapToResponse(saved);
    }

    private AppointmentResponse mapToResponse(Appointment app) {
        Doctor doc = app.getDoctor();
        TimeSlot slot = app.getTimeSlot();

        return AppointmentResponse.builder()
                .id(app.getId())
                .bookingReference(app.getBookingReference())
                .status(app.getStatus().name())
                .symptoms(app.getSymptoms())
                .doctorNotes(app.getDoctorNotes())
                .patientId(app.getPatient().getId())
                .patientName(app.getPatient().getFullName())
                .doctorId(doc.getId())
                .doctorName(doc.getFullName())
                .departmentName(doc.getDepartment().getName())
                .specializationName(doc.getSpecialization().getName())
                .consultationFee(doc.getConsultationFee())
                .timeSlotId(slot.getId())
                .slotDate(slot.getSlotDate())
                .startTime(slot.getStartTime())
                .endTime(slot.getEndTime())
                .build();
    }
}