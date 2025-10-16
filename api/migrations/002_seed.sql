-- Insert some sample data for testing
INSERT INTO patients (name) VALUES 
('John Doe'),
('Jane Smith'),
('Robert Johnson'),
('Emily Davis')
ON CONFLICT DO NOTHING;

INSERT INTO physicians (name) VALUES 
('Dr. Sarah Wilson'),
('Dr. Michael Brown'),
('Dr. Lisa Anderson')
ON CONFLICT DO NOTHING;

INSERT INTO drugs (name) VALUES 
('Ibuprofen'),
('Acetaminophen'),
('Amoxicillin'),
('Lisinopril'),
('Metformin')
ON CONFLICT DO NOTHING;

-- Create physician-patient relationships
INSERT INTO physician_patients (physician_id, patient_id) VALUES 
(1, 1),
(1, 2),
(2, 3),
(3, 4)
ON CONFLICT DO NOTHING;

-- Create test users (password is 'password123' for all)
-- Hash generated with bcrypt cost 10: $2a$10$8K1p/a0dhrxSM4MDVX4Vye7SvZWoB3ylvWGZ4Z4.YE0FS0hq.3eP6
INSERT INTO users (email, password_hash, role, role_id) VALUES 
('admin@healthcare.com', '$2a$10$8K1p/a0dhrxSM4MDVX4Vye7SvZWoB3ylvWGZ4Z4.YE0FS0hq.3eP6', 'admin', NULL),
('dr.wilson@healthcare.com', '$2a$10$8K1p/a0dhrxSM4MDVX4Vye7SvZWoB3ylvWGZ4Z4.YE0FS0hq.3eP6', 'physician', 1),
('dr.brown@healthcare.com', '$2a$10$8K1p/a0dhrxSM4MDVX4Vye7SvZWoB3ylvWGZ4Z4.YE0FS0hq.3eP6', 'physician', 2),
('john.doe@healthcare.com', '$2a$10$8K1p/a0dhrxSM4MDVX4Vye7SvZWoB3ylvWGZ4Z4.YE0FS0hq.3eP6', 'patient', 1),
('jane.smith@healthcare.com', '$2a$10$8K1p/a0dhrxSM4MDVX4Vye7SvZWoB3ylvWGZ4Z4.YE0FS0hq.3eP6', 'patient', 2)
ON CONFLICT (email) DO NOTHING;