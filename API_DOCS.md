# Healthcare API Documentation

## Authentication Endpoints

### POST /auth/register
Register a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "role": "patient", // or "physician" or "admin"
  "name": "John Doe", // Required when creating new patient/physician
  "role_id": 1 // Optional: existing patient/physician ID
}
```

**Response (201):**
```json
{
  "token": "jwt_token_here",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "role": "patient",
    "role_id": 1,
    "created_at": "2023-10-16T10:30:00Z",
    "updated_at": "2023-10-16T10:30:00Z"
  }
}
```

### POST /auth/login
Login with existing credentials.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "token": "jwt_token_here",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "role": "patient",
    "role_id": 1,
    "created_at": "2023-10-16T10:30:00Z",
    "updated_at": "2023-10-16T10:30:00Z"
  }
}
```

### GET /auth/me
Get current user information (requires authentication).

**Headers:**
```
Authorization: Bearer jwt_token_here
```

**Response (200):**
```json
{
  "id": 1,
  "email": "user@example.com",
  "role": "patient",
  "role_id": 1,
  "created_at": "2023-10-16T10:30:00Z",
  "updated_at": "2023-10-16T10:30:00Z"
}
```

## Protected Endpoints (Require Authentication)

### POST /prescriptions
Create a new prescription (physicians and admins only).

**Headers:**
```
Authorization: Bearer jwt_token_here
```

**Request Body:**
```json
{
  "patient_id": 1,
  "physician_id": 1,
  "drug_id": 1,
  "quantity": 30,
  "sig": "Take one tablet twice daily with meals"
}
```

**Response (201):**
```json
{
  "id": 123
}
```

### GET /analytics/top-drugs
Get top prescribed drugs analytics.

**Headers:**
```
Authorization: Bearer jwt_token_here
```

**Query Parameters:**
- `from`: Start date (YYYY-MM-DD, default: 2020-01-01)
- `to`: End date (YYYY-MM-DD, default: current date)
- `limit`: Number of results (default: 10)

**Response (200):**
```json
{
  "drugs": [
    {
      "id": 1,
      "name": "Ibuprofen",
      "total": 150
    },
    {
      "id": 2,
      "name": "Acetaminophen", 
      "total": 120
    }
  ],
  "from": "2020-01-01",
  "to": "2023-10-16",
  "limit": 10
}
```

## Public Endpoints

### GET /health
Health check endpoint.

**Response (200):**
```
OK
```

## Test Users (Password: password123)

- **Admin**: admin@healthcare.com
- **Physician 1**: dr.wilson@healthcare.com
- **Physician 2**: dr.brown@healthcare.com  
- **Patient 1**: john.doe@healthcare.com
- **Patient 2**: jane.smith@healthcare.com

## Role-Based Access Control

- **Admin**: Can access all endpoints and data
- **Physician**: Can create prescriptions for their patients and view analytics filtered to their prescriptions
- **Patient**: Can view analytics filtered to their own prescriptions only

## Usage Example

1. **Login:**
```bash
curl -X POST http://localhost:8080/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"dr.wilson@healthcare.com","password":"password123"}'
```

2. **Create Prescription:**
```bash
curl -X POST http://localhost:8080/prescriptions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{"patient_id":1,"physician_id":1,"drug_id":1,"quantity":30,"sig":"Take twice daily"}'
```

3. **Get Analytics:**
```bash
curl -X GET "http://localhost:8080/analytics/top-drugs?limit=5" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```