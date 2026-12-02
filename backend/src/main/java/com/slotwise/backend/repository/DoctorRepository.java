package com.slotwise.backend.repository;

import com.slotwise.backend.entity.Doctor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DoctorRepository extends JpaRepository<Doctor, Long> {
    Optional<Doctor> findByUserId(Long userId);
    Optional<Doctor> findByUserEmail(String email);
    boolean existsByLicenseNumber(String licenseNumber);
    List<Doctor> findByDepartmentId(Long departmentId);
    List<Doctor> findBySpecializationId(Long specializationId);
}
