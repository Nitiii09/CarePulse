package com.slotwise.backend.repository;

import com.slotwise.backend.entity.SlotStatus;
import com.slotwise.backend.entity.TimeSlot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Repository
public interface TimeSlotRepository extends JpaRepository<TimeSlot, Long> {
    @org.springframework.data.jpa.repository.Query("SELECT t.slotDate, COUNT(t) FROM TimeSlot t WHERE t.doctor.id = :doctorId AND t.status = 'AVAILABLE' AND t.slotDate >= CURRENT_DATE GROUP BY t.slotDate ORDER BY t.slotDate ASC")
    java.util.List findAvailableDateCountsByDoctorId(@org.springframework.data.repository.query.Param("doctorId") Long doctorId);

    boolean existsByDoctorIdAndSlotDateAndStartTime(Long doctorId, LocalDate slotDate, LocalTime startTime);
    List<TimeSlot> findByDoctorIdAndSlotDateOrderByStartTimeAsc(Long doctorId, LocalDate slotDate);
    List<TimeSlot> findByDoctorIdAndSlotDateAndStatusOrderByStartTimeAsc(Long doctorId, LocalDate slotDate, SlotStatus status);
}
