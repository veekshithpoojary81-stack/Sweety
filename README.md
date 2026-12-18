# Sweety – Blood Glucose Tracker

A full-stack blood glucose tracking application that enables users
to securely record, manage and analyze their daily glucose readings.

Built with React, Node.js, Express and PostgreSQL, Sweety provides
authenticated access, interactive reports, glucose trend visualization
and containerized deployment.

## Quick demo

Follow [Getting Started](#getting-started) to configure the root `.env` and start Docker Compose.
From the repository root, run `docker compose exec backend npm run seed`.
Open [Sweety login](http://localhost:8080/login) and sign in with
`demo@sweety.example` and `SweetyDemo123`.

These credentials are public. Use only synthetic data in a local demo database.

## Application Screenshots

### Dashboard

A personalized dashboard displaying daily glucose statistics,
reading history and date-based filtering.

![Dashboard](docs/screenshots/dashboard.png)

<details>
<summary>View additional dashboard screenshot</summary>

![Dashboard Overview](docs/screenshots/dashboard1.png)

</details>

### Authentication

| Login | Registration |
|:---:|:---:|
| ![Login](docs/screenshots/login.png) | ![Registration](docs/screenshots/register.png) |

### Glucose Reading Management

Manage blood glucose readings through an interactive interface
with editing, deletion, validation and pagination.

![My Readings](docs/screenshots/myreading.png)

<details>
<summary>View additional reading management screenshots</summary>

![Reading Management](docs/screenshots/myreading1.png)

![Reading History](docs/screenshots/myreading2.png)

</details>

### Add Reading

Record glucose measurements using predefined time slots
and validated input fields.

![Add Reading](docs/screenshots/addreading.png)

### Reports and Analytics

Review glucose statistics across daily, month-to-date
and previous calendar month reports.

![Reports Overview](docs/screenshots/report.png)

### Daily Report

![Daily Report](docs/screenshots/dailyreport.png)

### Month-to-Date Report

![Month-to-Date Report](docs/screenshots/month-to-datereport.png)

### Monthly Report

Interactive glucose trend visualization powered by Recharts.

![Monthly Report](docs/screenshots/monthlyreport.png)

![Monthly Report Details](docs/screenshots/monthlyreport1.png)

---

## Features

### Authentication

- User registration and login
- Password hashing using bcrypt
- JWT-based authentication
- Protected API endpoints
- User-specific data isolation
- Automatic logout when authentication expires

### Glucose Reading Management

- Add, view, edit and delete glucose readings
- Date-based reading management
- Duplicate reading prevention
- Paginated reading history
- Input validation and clear error messages

### Reports and Analytics

- Daily glucose reports
- Month-to-date reports
- Previous calendar month reports
- Maximum, minimum and average glucose statistics
- Total reading count
- Interactive monthly glucose trend chart
- Friendly empty states

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, JavaScript, Vite |
| Styling | CSS |
| Navigation | React Router |
| API Client | Axios |
| Charts | Recharts |
| Icons | Lucide React |
| Backend | Node.js, Express.js |
| Database | PostgreSQL 17 |
| Authentication | JWT, bcrypt |
| Security | Helmet, CORS, Express Rate Limit |
| Backend Testing | Jest, Supertest |
| Frontend Testing | Vitest, React Testing Library |
| Containerization | Docker, Docker Compose |
| Reverse Proxy | Nginx |
| Version Control | Git, GitHub |

## System Architecture

```mermaid
flowchart TD
    A["User Browser"] --> B["Nginx"]
    B --> C["React Frontend"]
    C -->|"API requests"| B
    B -->|"/api"| D["Express REST API"]
    D --> E["Authentication and Validation"]
    E --> F["Application Controllers"]
    F --> G["PostgreSQL Database"]
    G --> H["Persistent Docker Volume"]
```

The React frontend communicates with Express through REST APIs.
Nginx serves the production frontend and forwards API requests.

The backend handles authentication, validation, business logic
and database operations.

PostgreSQL stores user accounts and glucose readings.

## Database Design

```mermaid
erDiagram
    USERS ||--o{ READINGS : records

    USERS {
        int id PK
        varchar name
        varchar email UK
        varchar password_hash
        timestamptz created_at
    }

    READINGS {
        int id PK
        int user_id FK
        date reading_date
        varchar slot
        int value
        timestamptz created_at
        timestamptz updated_at
    }
```

### Database Constraints

- Unique email addresses
- Foreign key relationship between users and readings
- Glucose values restricted to 40–600 mg/dL
- Unique combination of user, reading date and time slot
- Cascade deletion of readings when a user is deleted

## Project Structure

```text
Sweety/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── database/
│   │   ├── schema.sql
│   │   └── permissions.sql
│   ├── middleware/
│   ├── routes/
│   ├── tests/
│   ├── utils/
│   ├── app.js
│   ├── server.js
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── tests/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── docs/
├── .env.example
├── .gitignore
├── docker-compose.yml
└── README.md
```

## Getting Started

### Option 1 — Docker Compose (Recommended)

This method starts the frontend, backend and PostgreSQL database
without requiring local Node.js or PostgreSQL installations.

### Prerequisites

- Docker Desktop or Docker Engine with Docker Compose
- Git

### 1. Clone the repository

```bash
git clone https://github.com/veekshithpoojary81-stack/Sweety.git
cd Sweety
```

### 2. Configure environment variables

Copy `.env.example` to `.env` in the project root.

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Linux/macOS:

```bash
cp .env.example .env
```

Replace all placeholder values with strong, independently
generated credentials.

```env
DB_PASSWORD=your_database_admin_password
APP_DB_PASSWORD=your_application_database_password
JWT_SECRET=your_secure_random_jwt_secret
```

Use a randomly generated JWT secret containing at least 32 bytes.

Never commit the actual `.env` file.

### 3. Build and start the application

```bash
docker compose up -d --build --wait
```

### 4. Verify container status

```bash
docker compose ps -a
```

| Service | Expected status |
|---|---|
| db | Healthy |
| db-setup | Exited (0) |
| backend | Healthy |
| frontend | Running |

The database setup service exits successfully after configuring
the restricted application database account.

### 5. Access the application

- Frontend: http://localhost:8080
- API health check: http://localhost:8080/api/health

Register a new account to begin using the application.

### 6. Stop the application

```bash
docker compose down
```

Database records are preserved using a named Docker volume.

Avoid using `docker compose down -v` unless you intentionally
want to remove the stored database.

## Option 2 — Local Development

### Prerequisites

- Node.js 24
- npm
- PostgreSQL 17
- Git

### 1. Configure PostgreSQL

Connect to PostgreSQL as an administrator.

```bash
psql -U postgres
```

Create the application user and database.

```sql
CREATE USER sweety_app;
```

Set the application user's password.

```sql
\password sweety_app
```

```sql
CREATE DATABASE sweety OWNER sweety_app;
CREATE DATABASE sweety_test OWNER sweety_app;
```

Exit PostgreSQL.

```sql
\q
```

### 2. Initialize database tables

Run these commands from the project root.

```bash
psql -h localhost -U sweety_app -d sweety -f backend/database/schema.sql
```

Initialize the separate testing database.

```bash
psql -h localhost -U sweety_app -d sweety_test -f backend/database/schema.sql
```

### 3. Configure the backend

```bash
cd backend
npm ci
```

Create `backend/.env` using the following configuration.

```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=sweety
DB_USER=sweety_app
DB_PASSWORD=your_database_password
JWT_SECRET=your_secure_random_jwt_secret
JWT_EXPIRES_IN=1d
NODE_ENV=development
TZ=Asia/Kolkata
```

Replace the password and secret placeholders before starting.

```bash
npm run dev
```

Backend URL: http://localhost:5000

### 4. Configure the frontend

Open a separate terminal from the project root.

```bash
cd frontend
npm ci
```

Create `frontend/.env`.

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend.

```bash
npm run dev
```

Frontend URL: http://localhost:5173

## Demo Data and Database Seeding

Sweety includes a database seed script that creates a demo
account and synthetic blood glucose readings.

### Using Docker Compose

Run from the project root after starting the containers.

```bash
docker compose exec backend npm run seed
```

### Using Local Development

Run after configuring PostgreSQL and applying the database schema.

```bash
cd backend
npm run seed
```

### Demo Account

| Field | Details |
|---|---|
| Name | Sweety Demo User |
| Email | demo@sweety.example |
| Password | `SweetyDemo123` |

For local development, open [the Vite login page](http://localhost:5173/login).
For Docker, open [the Docker login page](http://localhost:8080/login).

### Sample Data

- Four glucose readings per day.
- Covers the entire previous calendar month and the current month through today.
- Supports daily, month-to-date and monthly reports.
- Populates the monthly glucose trend chart.
- Uses synthetic demonstration data.
- Passwords are hashed using bcrypt.
- Repeated execution leaves existing demo accounts and readings unchanged.

The seed script runs inside a database transaction to prevent
partial data insertion if an error occurs.

If this email already exists, the seed script preserves its password and readings.
For databases seeded by an earlier version, use the original password or seed a fresh
local demo database. Never reuse the public demo password for database or JWT secrets.

## API Documentation

### Authentication

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/api/auth/register` | Register a user | No |
| POST | `/api/auth/login` | Authenticate a user | No |
| GET | `/api/auth/me` | Verify authentication | Required |

### Registration Request

```json
{
    "name": "Demo User",
    "email": "demo@example.com",
    "password": "ExamplePassword123"
}
```

### Login Request

```json
{
    "email": "demo@example.com",
    "password": "ExamplePassword123"
}
```

Successful login returns a JWT token and user information.

Include the token in subsequent protected requests.

```http
Authorization: Bearer <JWT_TOKEN>
```

### Glucose Readings

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/readings` | Create a reading |
| GET | `/api/readings` | Retrieve paginated readings |
| GET | `/api/readings/:id` | Retrieve an individual reading |
| PUT | `/api/readings/:id` | Update a reading |
| DELETE | `/api/readings/:id` | Delete a reading |

All reading endpoints require authentication.

### Example Reading Request

```json
{
    "date": "2026-12-17",
    "slot": "Morning (fasting)",
    "value": 110
}
```

### Pagination

```http
GET /api/readings?page=1&limit=20
```

| Parameter | Default | Description |
|---|---:|---|
| page | 1 | Current page number |
| limit | 20 | Number of readings per page |

The maximum supported page size is 100.

Responses include the total record count, current page,
page size, total pages and reading records.

### Reports

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/reports/daily?date=2026-12-17` | Selected date |
| GET | `/api/reports/mtd?date=2026-12-17` | December 1–17 |
| GET | `/api/reports/monthly?date=2026-12-17` | November 1–30 |

All report endpoints require authentication.

### Example Report Response

```json
{
    "reportType": "daily",
    "date": "2026-12-17",
    "statistics": {
        "max": 130,
        "min": 110,
        "avg": 120,
        "count": 2
    },
    "readings": [
        {
            "id": 1,
            "date": "2026-12-17",
            "slot": "Morning (fasting)",
            "value": 110
        },
        {
            "id": 2,
            "date": "2026-12-17",
            "slot": "After dinner",
            "value": 130
        }
    ],
    "message": "Daily report generated successfully"
}
```

### Health Check

```http
GET /api/health
```

```json
{
    "status": "healthy",
    "database": "connected"
}
```

## Validation Rules

| Rule | Requirement |
|---|---|
| Glucose value | Integer between 40 and 600 mg/dL |
| Date format | YYYY-MM-DD |
| Future dates | Rejected |
| Invalid calendar dates | Rejected |
| Duplicate readings | Rejected for the same user, date and slot |
| Maximum readings | Four per user per day |
| Authentication | Required for readings and reports |

### Supported Time Slots

- Morning (fasting)
- After breakfast
- After lunch
- After dinner

## Report Calculation Rules

- Daily reports include readings for the selected date.
- Month-to-date reports include the first day of the month
  through the selected date, inclusive.
- Monthly reports include the entire previous calendar month.
- Average glucose values are rounded to one decimal place.
- Empty reports return zero count and null statistics.
- Monthly charts display daily average glucose values.

## Security

- bcrypt password hashing with a cost factor of 12
- JWT authentication using HS256
- Token expiration
- Parameterized PostgreSQL queries
- User-specific database queries
- Restricted CORS configuration
- Helmet security headers
- Login and registration rate limiting
- Environment-based credential configuration
- Restricted PostgreSQL runtime account in Docker
- Private Docker database network
- Non-root Node.js backend container
- Request body size restrictions

## Automated Testing

The project includes 88 automated tests across the frontend
and backend.

| Test suite | Technology | Tests |
|---|---|---:|
| Backend | Jest and Supertest | 73 |
| Frontend | Vitest and React Testing Library | 15 |
| Total | | 88 |

Run each test block from the repository root after completing the local development setup, including both `npm ci` installs and the `sweety_test` schema.

### Backend Tests

```bash
cd backend
npm test
```

Backend integration tests require a separate PostgreSQL database
named `sweety_test`.

The test suite resets records in this database during execution.
Never use a database containing important records for testing.

Coverage includes:

- Registration and login
- Password hashing
- JWT authentication
- Reading CRUD operations
- Glucose validation
- Duplicate slot prevention
- User data isolation
- Report calculations
- Leap-year handling
- Year-boundary handling
- Pagination

### Frontend Tests

```bash
cd frontend
npm test
```

Coverage includes:

- Required field validation
- Minimum and maximum glucose boundaries
- Decimal value rejection
- Future date rejection
- Valid form submission
- Editing existing readings
- Cancellation
- API error handling
- Loading states

### Code Quality

```bash
cd frontend
npm run lint
npm run build
```

The frontend uses React lazy loading and route-based code
splitting to reduce the initial JavaScript bundle size.

## Additional Features

| Feature | Implementation |
|---|---|
| Monthly glucose visualization | Recharts |
| Containerized application | Docker Compose |
| Paginated reading history | PostgreSQL LIMIT and OFFSET |
| Frontend form testing | React Testing Library |

## Notes and Assumptions

- Glucose measurements are recorded in mg/dL.
- The intended server timezone is Asia/Kolkata.
- Monthly reports refer to the previous calendar month.
- Multiple daily readings are averaged for chart visualization.
- The chart connects recorded days and does not generate
  readings for missing dates.
- JWT tokens are stored in browser local storage.
- Rate limiting uses an in-memory store suitable for a
  single backend instance.
- Frontend form tests use mocked submission callbacks.
- The application is intended for assessment and demonstration.
- The application does not provide medical diagnoses or
  treatment recommendations.

## Author

**Veekshith Poojary**

GitHub: [veekshithpoojary81-stack](https://github.com/veekshithpoojary81-stack)