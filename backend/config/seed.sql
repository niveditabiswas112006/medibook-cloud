-- Seed script for medibook_db
-- Default passwords are all 'password123' (bcrypt hash: $2b$10$MZKFXVUl5Ugc67B00ICwyubfHsWupDQA6W.YAWjKgv8Z1rz8CawZi)

-- 1. Insert Users
-- Insert Admin
INSERT INTO users (id, name, email, password, role)
VALUES ('11111111-1111-1111-1111-111111111111', 'Admin User', 'admin@medibook.com', '$2b$10$MZKFXVUl5Ugc67B00ICwyubfHsWupDQA6W.YAWjKgv8Z1rz8CawZi', 'ADMIN');

-- Insert Doctors
INSERT INTO users (id, name, email, password, role)
VALUES 
('22222222-2222-2222-2222-222222222222', 'Dr. Sarah Connor', 'sarah.connor@medibook.com', '$2b$10$MZKFXVUl5Ugc67B00ICwyubfHsWupDQA6W.YAWjKgv8Z1rz8CawZi', 'DOCTOR'),
('33333333-3333-3333-3333-333333333333', 'Dr. Gregory House', 'gregory.house@medibook.com', '$2b$10$MZKFXVUl5Ugc67B00ICwyubfHsWupDQA6W.YAWjKgv8Z1rz8CawZi', 'DOCTOR'),
('44444444-4444-4444-4444-444444444444', 'Dr. Meredith Grey', 'meredith.grey@medibook.com', '$2b$10$MZKFXVUl5Ugc67B00ICwyubfHsWupDQA6W.YAWjKgv8Z1rz8CawZi', 'DOCTOR'),
('55555555-5555-5555-5555-555555555555', 'Dr. Stephen Strange', 'stephen.strange@medibook.com', '$2b$10$MZKFXVUl5Ugc67B00ICwyubfHsWupDQA6W.YAWjKgv8Z1rz8CawZi', 'DOCTOR');

-- Insert Patients
INSERT INTO users (id, name, email, password, role)
VALUES
('66666666-6666-6666-6666-666666666666', 'John Doe', 'john.doe@email.com', '$2b$10$MZKFXVUl5Ugc67B00ICwyubfHsWupDQA6W.YAWjKgv8Z1rz8CawZi', 'PATIENT'),
('77777777-7777-7777-7777-777777777777', 'Jane Smith', 'jane.smith@email.com', '$2b$10$MZKFXVUl5Ugc67B00ICwyubfHsWupDQA6W.YAWjKgv8Z1rz8CawZi', 'PATIENT');

-- 2. Insert Doctor Details
INSERT INTO doctors (id, user_id, specialization, experience, available_days, available_time_start, available_time_end)
VALUES
('22222222-2222-2222-2222-aaaaaaaaaaaa', '22222222-2222-2222-2222-222222222222', 'Cardiology', 12, 'Monday, Wednesday, Friday', '09:00:00', '16:00:00'),
('33333333-3333-3333-3333-bbbbbbbbbbbb', '33333333-3333-3333-3333-333333333333', 'Neurology', 18, 'Tuesday, Thursday', '10:00:00', '15:00:00'),
('44444444-4444-4444-4444-cccccccccccc', '44444444-4444-4444-4444-444444444444', 'Pediatrics', 8, 'Monday, Tuesday, Wednesday, Thursday', '08:30:00', '17:00:00'),
('55555555-5555-5555-5555-dddddddddddd', '55555555-5555-5555-5555-555555555555', 'Orthopedics', 15, 'Monday, Tuesday, Thursday, Friday', '09:00:00', '17:00:00');

-- 3. Insert Appointments
INSERT INTO appointments (id, patient_id, doctor_id, appointment_date, appointment_time, status)
VALUES
('88888888-8888-8888-8888-888888888888', '66666666-6666-6666-6666-666666666666', '22222222-2222-2222-2222-aaaaaaaaaaaa', CURRENT_DATE + INTERVAL '1 day', '10:30:00', 'PENDING'),
('99999999-9999-9999-9999-999999999999', '77777777-7777-7777-7777-777777777777', '33333333-3333-3333-3333-bbbbbbbbbbbb', CURRENT_DATE + INTERVAL '2 days', '14:00:00', 'ACCEPTED');
