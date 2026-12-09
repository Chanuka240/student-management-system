# Student Management System – API Documentation

## 1. Overview

The Student Management System provides REST API endpoints for authentication, student management, course management, enrollment management, and student profile management.

**Base URL:** `http://localhost:3000/api`

**Data Format:** JSON

**Authentication:** JWT using HTTP-only cookies.

## 2. Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | /auth/login | Authenticate a user |
| POST | /auth/logout | Revoke session and clear cookies |
| POST | /auth/refresh | Refresh access and refresh tokens |

### Login Request

```json
{
  "email": "admin@example.com",
  "password": "YOUR_PASSWORD"
}
```

### Authentication Features

- JWT access tokens with a 15-minute lifetime.
- Refresh tokens with a 7-day session lifetime.
- Refresh token rotation.
- Password hashing using bcrypt.
- HTTP-only authentication cookies.
- Database-backed session revocation.
- Server-side role-based access control.

## 3. Student Management

**Required Role:** ADMIN

| Method | Endpoint | Description |
|---|---|---|
| GET | /students | Retrieve students |
| POST | /students | Create a student |
| PUT | /students | Update a student |
| DELETE | /students?id=STUDENT_ID | Delete a student |

### Search and Filtering

```text
GET /students?search=Kamal
GET /students?status=active
GET /students?page=1
```

### Create Student Request

```json
{
  "name": "Test Student",
  "email": "test@example.com",
  "password": "YOUR_TEST_PASSWORD",
  "phone": "0771234567",
  "address": "Colombo"
}
```

The password must contain at least 12 characters and must not exceed 72 UTF-8 bytes.

## 4. Course Management

**Required Role:** ADMIN

| Method | Endpoint | Description |
|---|---|---|
| GET | /courses | Retrieve courses |
| POST | /courses | Create a course |
| PUT | /courses | Update a course |
| DELETE | /courses?id=COURSE_ID | Delete a course |

### Create Course Request

```json
{
  "code": "NET101",
  "title": "Network Security",
  "description": "Introduction to network security",
  "active": true
}
```

Course codes must be unique.

Search, status filtering, and pagination are supported.

## 5. Enrollment Management

**Required Role:** ADMIN

| Method | Endpoint | Description |
|---|---|---|
| GET | /enrollments | Retrieve enrollments and available options |
| POST | /enrollments | Enroll a student in a course |
| DELETE | /enrollments?id=ENROLLMENT_ID | Remove an enrollment |

### Create Enrollment Request

```json
{
  "studentId": "STUDENT_UUID",
  "courseId": "COURSE_UUID"
}
```

Only active students and active courses can be selected for new enrollments. Duplicate enrollments are prevented.

## 6. Student Profile Management

**Required Role:** STUDENT

| Method | Endpoint | Description |
|---|---|---|
| GET | /student/profile | Retrieve own profile and enrolled courses |
| PUT | /student/profile | Update own profile |

### Update Profile Request

```json
{
  "name": "Kamal Silva",
  "phone": "0771234567",
  "address": "Colombo"
}
```

Students can only access and modify their own profiles. Their email address and account role cannot be changed through this endpoint.

## 7. HTTP Response Codes

| Status | Meaning |
|---|---|
| 200 | Successful request |
| 201 | Resource created |
| 303 | Redirect after logout |
| 400 | Invalid request |
| 401 | Authentication required |
| 403 | Access forbidden |
| 404 | Resource not found |
| 409 | Duplicate record or conflict |
| 415 | Unsupported media type |
| 500 | Internal server error |

## 8. Error Response Example

```json
{
  "error": "Unauthorized"
}
```

## 9. Security

Protected API endpoints validate authentication and user permissions on the server. Passwords are stored as hashes. Sensitive environment variables are excluded from version control.

The application implements request validation, database constraints, role-based authorization, and session management.

## 10. Technology Stack

- Next.js
- TypeScript
- React
- PostgreSQL
- Prisma ORM
- JWT and JOSE
- bcryptjs
- Docker and Docker Compose

## 11. Project Information

**Project:** Student Management System

**Initiative:** YMBA FutureGen

**Developer:** Chanuka Lakshan

**Repository:** https://github.com/Chanuka240/student-management-system