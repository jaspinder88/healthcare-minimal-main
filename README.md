# Healthcare Minimal API

A minimal healthcare prescription management API built with Go and PostgreSQL.

## Features

- Patient, Physician, and Drug management
- Prescription creation with role-based access control
- Analytics endpoint for top prescribed drugs
- PostgreSQL with pgx driver for better performance
- Docker containerization

## Architecture

- **API**: Go with standard library HTTP server
- **Database**: PostgreSQL 15 with pgx driver
- **Containerization**: Docker and Docker Compose

## Quick Start

1. **Clone and navigate to the project:**
   ```bash
   cd healthcare-minimal
   ```

2. **Start the application with Docker Compose:**
   ```bash
   docker-compose up --build
   ```

3. **The API will be available at:**
   - API: http://localhost:8080
   - Health check: http://localhost:8080/health
   - Database: localhost:5432

## API Endpoints

### Health Check
```bash
GET /health
```

### Create Prescription
```bash
POST /prescriptions
Content-Type: application/json
X-Role: admin|physician
X-Physician-ID: 1 (required for physician role)

{
  "patient_id": 1,
  "physician_id": 1,
  "drug_id": 1,
  "quantity": 30,
  "sig": "Take twice daily with food"
}
```

### Analytics - Top Drugs
```bash
GET /analytics/top-drugs?from=2024-01-01&to=2024-12-31&limit=10
X-Role: admin|physician|patient
X-User-ID: 1 (required for physician/patient roles)
```

## Role-Based Access Control

- **Admin**: Full access to all data
- **Physician**: Can create prescriptions for their patients, view analytics for their prescriptions
- **Patient**: Can view analytics for their own prescriptions, cannot create prescriptions

## Database Schema

- `patients` - Patient information
- `physicians` - Physician information  
- `drugs` - Available drugs
- `physician_patients` - Physician-patient relationships
- `prescriptions` - Prescription records with audit trail

## Development

### Local Development (without Docker)

1. **Start PostgreSQL:**
   ```bash
   docker run -d --name postgres \
     -e POSTGRES_DB=healthcare \
     -e POSTGRES_USER=healthcare \
     -e POSTGRES_PASSWORD=healthcarepass \
     -p 5432:5432 postgres:15
   ```

2. **Set environment variables:**
   ```bash
   export DATABASE_URL="postgres://healthcare:healthcarepass@localhost:5432/healthcare?sslmode=disable"
   export PORT="8080"
   ```

3. **Run the application:**
   ```bash
   cd api
   go mod tidy
   go run .
   ```

## Security Features

- Parameterized queries to prevent SQL injection
- Role-based access control with header validation
- Physician-patient relationship validation
- Input validation for all endpoints

## Performance Optimizations

- Database indexes on frequently queried columns
- Efficient aggregation queries for analytics
- Connection pooling via pgx driver
- Minimal dependencies

## Testing

Sample data is automatically loaded on first startup. Test the API with:

```bash
# Create a prescription (as admin)
curl -X POST http://localhost:8080/prescriptions \
  -H "Content-Type: application/json" \
  -H "X-Role: admin" \
  -d '{
    "patient_id": 1,
    "physician_id": 1,
    "drug_id": 1,
    "quantity": 30,
    "sig": "Take twice daily"
  }'

# Get top drugs (as admin)
curl -H "X-Role: admin" \
  "http://localhost:8080/analytics/top-drugs?limit=5"
```

## Improvements Made

1. **Fixed Docker Compose YAML formatting**
2. **Created proper Go module with go.mod**
3. **Upgraded to pgx PostgreSQL driver** for better performance
4. **Fixed router function naming conflicts**
5. **Completed incomplete handler functions**
6. **Added proper error handling and validation**
7. **Implemented parameterized queries for security**
8. **Added logging middleware**
9. **Added health check endpoint**
10. **Created sample data migration**
11. **Fixed SQL schema truncation issue**

## PostgreSQL Library Migration

The application has been upgraded from `lib/pq` to `jackc/pgx/v5` which provides:

- Better performance and lower memory usage
- Native PostgreSQL protocol implementation  
- Enhanced connection pooling
- Better error handling
- Built-in prepared statement support
- Type safety improvements

The migration maintains API compatibility while providing these performance benefits.
