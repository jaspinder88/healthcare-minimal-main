CREATE TABLE IF NOT EXISTS patients (
id SERIAL PRIMARY KEY,
name TEXT NOT NULL
);


CREATE TABLE IF NOT EXISTS physicians (
id SERIAL PRIMARY KEY,
name TEXT NOT NULL
);


CREATE TABLE IF NOT EXISTS users (
id SERIAL PRIMARY KEY,
email TEXT UNIQUE NOT NULL,
password_hash TEXT NOT NULL,
role TEXT NOT NULL CHECK (role IN ('patient', 'physician', 'admin')),
role_id INTEGER, -- References patients.id or physicians.id depending on role
created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT now(),
updated_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT now()
);


CREATE TABLE IF NOT EXISTS drugs (
id SERIAL PRIMARY KEY,
name TEXT NOT NULL
);


CREATE TABLE IF NOT EXISTS physician_patients (
physician_id INTEGER NOT NULL REFERENCES physicians(id) ON DELETE CASCADE,
patient_id INTEGER NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
PRIMARY KEY (physician_id, patient_id)
);


CREATE TABLE IF NOT EXISTS prescriptions (
id SERIAL PRIMARY KEY,
patient_id INTEGER NOT NULL REFERENCES patients(id),
physician_id INTEGER NOT NULL REFERENCES physicians(id),
drug_id INTEGER NOT NULL REFERENCES drugs(id),
quantity INTEGER NOT NULL CHECK (quantity > 0),
sig TEXT NOT NULL,
created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT now()
);


-- index to make the top-drugs query fast
CREATE INDEX IF NOT EXISTS idx_prescriptions_created_drug ON prescriptions (created_at, drug_id);
CREATE INDEX IF NOT EXISTS idx_prescriptions_physician ON prescriptions (physician_id);
CREATE INDEX IF NOT EXISTS idx_prescriptions_patient ON prescriptions (patient_id);