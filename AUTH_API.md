# Authentication API Documentation

## Overview
The Healthcare API now includes JWT-based authentication with role-based access control.

## Authentication Endpoints

### 1. Register User
```http
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepassword",
  "role": "admin|physician|patient",
  "name": "User Name",
  "role_id": 123  // optional, required for physician/patient roles
}
```

**Response:**
```json
{
  "id": 1,
  "email": "user@example.com",
  "role": "admin",
  "name": "User Name"
}
```

### 2. Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepassword"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "role": "admin",
    "name": "User Name"
  }
}
```

### 3. Get Current User
```http
GET /auth/me
Authorization: Bearer <token>
```

**Response:**
```json
{
  "id": 1,
  "email": "user@example.com",
  "role": "admin",
  "name": "User Name",
  "role_id": null
}
```

## Protected Endpoints

All protected endpoints require the `Authorization: Bearer <token>` header.

### Prescriptions
```http
POST /prescriptions
Authorization: Bearer <token>
Content-Type: application/json

{
  "patient_id": 1,
  "physician_id": 1,
  "drug_id": 1,
  "quantity": 30,
  "sig": "Take twice daily"
}
```

### Analytics
```http
GET /analytics/top-drugs?from=2024-01-01&to=2024-12-31&limit=10
Authorization: Bearer <token>
```

## Roles and Permissions

### Admin
- Full access to all endpoints
- Can create prescriptions for any physician-patient combination
- Can view analytics for all data

### Physician
- Can create prescriptions only for their assigned patients
- Can view analytics for their own prescriptions only
- Must have `role_id` set to their physician ID in the database

### Patient
- Cannot create prescriptions
- Can view analytics for their own prescriptions only
- Must have `role_id` set to their patient ID in the database

## JWT Token Details

- **Algorithm**: HS256
- **Expiration**: 24 hours from issuance
- **Claims included**:
  - `user_id`: User ID from database
  - `email`: User email
  - `role`: User role (admin/physician/patient)
  - `role_id`: Role-specific ID (physician_id or patient_id)
  - Standard JWT claims (exp, iat, nbf)

## Security Features

1. **Password Hashing**: Uses bcrypt with cost factor 12
2. **JWT Validation**: Tokens are validated on every protected request
3. **Role-Based Access Control**: Endpoints check user roles and IDs
4. **Parameter Sanitization**: SQL injection protection via parameterized queries
5. **Input Validation**: Comprehensive validation of all input data

## Error Responses

### Authentication Errors
```json
{
  "error": "invalid credentials"
}
```

### Authorization Errors
```json
{
  "error": "insufficient permissions"
}
```

### Validation Errors
```json
{
  "error": "missing required fields"
}
```

## Example Usage

```bash
# 1. Register a physician
curl -X POST http://localhost:8080/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "dr.smith@hospital.com",
    "password": "securepass123",
    "role": "physician",
    "name": "Dr. Smith",
    "role_id": 1
  }'

# 2. Login
TOKEN=$(curl -X POST http://localhost:8080/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "dr.smith@hospital.com",
    "password": "securepass123"
  }' | jq -r '.token')

# 3. Create prescription
curl -X POST http://localhost:8080/prescriptions \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "patient_id": 1,
    "physician_id": 1,
    "drug_id": 1,
    "quantity": 30,
    "sig": "Take with meals"
  }'

# 4. Get analytics
curl -H "Authorization: Bearer $TOKEN" \
  "http://localhost:8080/analytics/top-drugs?limit=5"
```

## Database Schema Changes

The authentication system adds a new `users` table:

```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role VARCHAR(50) NOT NULL CHECK (role IN ('admin', 'physician', 'patient')),
  role_id INTEGER, -- References physicians.id or patients.id based on role
  name TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```