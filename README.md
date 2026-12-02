# CarePulse - Hospital Appointment & Scheduling System

CarePulse is a full-stack hospital appointment booking and clinical scheduling platform built with **Spring Boot 3 (Java 17+)**, **PostgreSQL**, and **React (Vite + Tailwind CSS)** with stateless **JWT Role-Based Access Control (RBAC)**.

## Key Features

- **Role-Based Portals (`PATIENT`, `DOCTOR`, `ADMIN`)**
  - **Patient Portal:** Browse hospital departments and specialists, inspect doctor clinical profiles, view upcoming available dates with live open slot counts, book appointments, read doctor consultation notes, and cancel confirmed bookings (automatically releasing slots).
  - **Doctor Clinical Dashboard:** Manage scheduled patient appointments, view patient medical profiles (blood group, DOB, gender), complete consultations with clinical notes, configure recurring weekly shifts, and run the **Smart Slot Generator** with automatic consultation duration and buffer time splitting.
  - **Hospital Admin Portal:** Create departments and specializations, onboard doctors with credentials and fee/slot configurations, monitor hospital-wide bookings, and inspect doctor/patient directories.
- **Unified Profile Management:** All roles can view and edit their profile details directly from the top navigation bar.
- **Concurrency-Safe Slot Booking:** Prevents double-booking on identical time slots and enforces strict ownership validation on cancellations and consultations.

## Tech Stack

- **Backend:** Java, Spring Boot, Spring Security (JWT), Spring Data JPA / Hibernate, PostgreSQL
- **Frontend:** React, Vite, Tailwind CSS, Axios, Lucide Icons

## Local Setup

### 1. Backend (`backend/`)
1. Create a PostgreSQL database named `slotwise_db`.
2. Update database credentials in `backend/src/main/resources/application.properties`.
3. Run `SlotWiseBackendApplication.java` — starts on `http://localhost:8080`.

### 2. Frontend (`frontend/`)
```bash
cd frontend
npm install
npm run dev