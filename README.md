# FutureGen – Student Management System

A modern, full-stack Student Management System developed for the YMBA FutureGen Internship Technical Assignment.

The application provides a centralized platform for managing students, courses, enrollments, and student profiles with secure authentication and role-based access control.

## Features

### Authentication and Security

- JWT-based authentication
- Automatic access token renewal
- Refresh token rotation
- Password hashing using bcrypt
- HTTP-only authentication cookies
- Role-based access control (ADMIN and STUDENT)
- Protected pages and REST API endpoints
- Database-backed session management
- Input validation

### Admin Dashboard

- Real-time database statistics
- Student management (Create, Read, Update, Delete)
- Course management (Create, Read, Update, Delete)
- Search, filtering, and pagination
- Student course enrollment management
- Account activation and deactivation

### Student Portal

- Secure student login
- Personal dashboard
- View and update personal profile
- View enrolled courses
- Secure logout

### User Interface

- Modern glassmorphism design
- Responsive layouts
- Consistent teal color theme
- Interactive forms
- Success and error notifications

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Full-stack web framework |
| React | User interface |
| TypeScript | Type-safe development |
| CSS Modules | UI styling |
| PostgreSQL | Relational database |
| Prisma ORM | Database management |
| JOSE | JWT authentication |
| bcryptjs | Password hashing |
| Docker | Containerization |
| Docker Compose | Multi-container management |
| Git and GitHub | Version control |

## System Architecture

Browser → Next.js Application → REST API → Prisma ORM → PostgreSQL Database

Authentication is managed using JWT access tokens, refresh tokens, HTTP-only cookies, and database-backed sessions.

## Prerequisites

- Node.js 22
- npm
- Git
- Docker Desktop with Docker Compose

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/Chanuka240/student-management-system.git
cd student-management-system
```

### 2. Configure environment variables

For Windows CMD:

```cmd
copy .env.example .env
```

Update the `.env` file with your own database password, JWT secrets, and seed account passwords.

Generate independent random JWT secrets using:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Run this command separately for each secret.

Use a strong, URL-safe database password and ensure that the password in DATABASE_URL matches POSTGRES_PASSWORD.

Never commit the actual `.env` file.

## Running with Docker

```bash
docker compose up --build
```

Open:

http://localhost:3000

The Docker configuration is designed to build the Next.js application, initialize PostgreSQL, apply Prisma migrations, seed the database, and start the application.

### Check container status

```bash
docker compose ps
```

### Stop containers

```bash
docker compose down
```

Database records are persisted using a Docker volume.

## Local Development

### 1. Install dependencies

```bash
npm ci
```

### 2. Start PostgreSQL

```bash
docker compose up -d db
```

### 3. Generate Prisma Client

```bash
npx prisma generate
```

### 4. Apply database migrations

```bash
npx prisma migrate deploy
```

### 5. Seed the database

```bash
npx prisma db seed
```

### 6. Start the development server

```bash
npm run dev
```

Visit http://localhost:3000.

Ensure that the Docker application container is stopped before running the local development server on port 3000.

## Demo Accounts

| Role | Email |
|---|---|
| Administrator | admin@example.com |
| Student | kamal@example.com |
| Student | nimal@example.com |
| Student | amaya@example.com |

Admin password: Value configured in SEED_ADMIN_PASSWORD.

Student passwords: Value configured in SEED_STUDENT_PASSWORD.

These accounts are created by the database seed script. Existing account passwords are not overwritten when the seed script is rerun.

## Database Models

- User
- Student
- Course
- Enrollment
- RefreshSession

The database uses relationships, unique constraints, and cascading deletes to maintain data consistency.

## API Endpoints

| Method | Endpoint | Access |
|---|---|---|
| POST | /api/auth/login | Public |
| POST | /api/auth/logout | Session holder |
| POST | /api/auth/refresh | Refresh token holder |
| GET | /api/students | Admin |
| POST | /api/students | Admin |
| PUT | /api/students | Admin |
| DELETE | /api/students | Admin |
| GET | /api/courses | Admin |
| POST | /api/courses | Admin |
| PUT | /api/courses | Admin |
| DELETE | /api/courses | Admin |
| GET | /api/enrollments | Admin |
| POST | /api/enrollments | Admin |
| DELETE | /api/enrollments | Admin |
| GET | /api/student/profile | Student |
| PUT | /api/student/profile | Student |

For detailed documentation, see [API Documentation](docs/API.md).

## Project Structure

```text
student-management-system/
├── docs/
│   └── API.md
├── prisma/
│   ├── migrations/
│   ├── schema.prisma
│   └── seed.mjs
├── public/
├── src/
│   ├── app/
│   │   ├── admin/
│   │   ├── api/
│   │   ├── student/
│   │   ├── session/
│   │   └── page.tsx
│   └── lib/
├── Dockerfile
├── docker-compose.yml
├── .dockerignore
├── .env.example
├── package.json
└── README.md
```

## Git Workflow

The project follows a feature-based branching strategy.

- main — Stable release
- develop — Development integration
- feature/database
- feature/auth
- feature/students
- feature/courses
- feature/enrollments
- feature/student-portal
- feature/token-refresh
- feature/docker

Features are developed independently and integrated through pull requests.

## Testing

TypeScript validation:

```bash
npx tsc --noEmit
```

Production build:

```bash
npm run build
```

Manual testing covers authentication, role-based access, student management, course management, enrollments, profile updates, session renewal, and logout.

## Security Considerations

- Passwords are never stored in plain text.
- Authentication cookies are HTTP-only.
- Production authentication cookies use the Secure attribute.
- Refresh tokens are stored as hashes in the database.
- Protected operations enforce server-side authorization.
- Students can only modify their own profiles.
- Sensitive configuration is excluded from Git.

## Known Limitations

- Concurrent refresh token rotation across multiple browser tabs may require reauthentication.
- The application is intended as an internship assignment and educational demonstration.
- Further production hardening, automated testing, and deployment verification are recommended.

## Developer

**Chanuka Lakshan**

Cybersecurity Undergraduate

SLTC Research University

Developed for the YMBA FutureGen Internship Technical Assignment.

**GitHub Repository:** https://github.com/Chanuka240/student-management-system

## Acknowledgements

YMBA FutureGen for providing the opportunity to develop this project and demonstrate practical full-stack development and cybersecurity skills.