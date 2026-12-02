package com.slotwise.backend.service;

import com.slotwise.backend.dto.auth.AuthResponse;
import com.slotwise.backend.dto.auth.LoginRequest;
import com.slotwise.backend.dto.auth.RegisterPatientRequest;
import com.slotwise.backend.entity.Doctor;
import com.slotwise.backend.entity.Patient;
import com.slotwise.backend.entity.Role;
import com.slotwise.backend.entity.User;
import com.slotwise.backend.repository.DoctorRepository;
import com.slotwise.backend.repository.PatientRepository;
import com.slotwise.backend.repository.UserRepository;
import com.slotwise.backend.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    @Transactional
    public AuthResponse registerPatient(RegisterPatientRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();

        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalArgumentException("An account with this email already exists");
        }

        User user = User.builder()
                .email(normalizedEmail)
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role(Role.PATIENT)
                .isActive(true)
                .build();

        User savedUser = userRepository.save(user);

        Patient patient = Patient.builder()
                .user(savedUser)
                .fullName(request.getFullName().trim())
                .phone(request.getPhone().trim())
                .dateOfBirth(request.getDateOfBirth())
                .gender(request.getGender())
                .bloodGroup(request.getBloodGroup())
                .emergencyContact(request.getEmergencyContact())
                .build();

        patientRepository.save(patient);

        String jwtToken = jwtService.generateToken(savedUser, savedUser.getRole().name());

        return AuthResponse.builder()
                .token(jwtToken)
                .email(savedUser.getEmail())
                .role(savedUser.getRole().name())
                .fullName(patient.getFullName())
                .userId(savedUser.getId())
                .build();
    }

    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(normalizedEmail, request.getPassword())
        );

        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        String fullName = resolveFullName(user);
        String jwtToken = jwtService.generateToken(user, user.getRole().name());

        return AuthResponse.builder()
                .token(jwtToken)
                .email(user.getEmail())
                .role(user.getRole().name())
                .fullName(fullName)
                .userId(user.getId())
                .build();
    }

    private String resolveFullName(User user) {
        if (user.getRole() == Role.PATIENT) {
            return patientRepository.findByUserId(user.getId())
                    .map(Patient::getFullName)
                    .orElse("Patient");
        } else if (user.getRole() == Role.DOCTOR) {
            return doctorRepository.findByUserId(user.getId())
                    .map(Doctor::getFullName)
                    .orElse("Doctor");
        }
        return "Hospital Admin";
    }
}