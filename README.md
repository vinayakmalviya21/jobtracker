# JobTrackr — Production-Style Job Application Management System

JobTrackr is a full-stack job application tracking platform designed for aspiring software engineers to organize, monitor, and accelerate their job search pipeline. Built with **Spring Boot 3 (Java 21)**, **MySQL 8**, **React.js (Vite + Tailwind CSS)**, and **Docker Compose**, the application emphasizes clean layered architecture, strict multi-tenant data isolation, stateless JWT security, and production-grade deployment standards.

---

## 1. Architectural Highlights & Features

* **Multi-Tenant Ownership Enforcement**: Every database query and mutation is strictly scoped to the authenticated user's ID (`findByIdAndUserId`). Cross-user access attempts return `404 Not Found` (mitigating Insecure Direct Object Reference / IDOR vulnerabilities).
* **Stateless Security Pipeline**: Spring Security filter chain powered by JJWT (HMAC-SHA256) and BCrypt password encryption. No HTTP sessions are stored on the server (`SessionCreationPolicy.STATELESS`).
* **Real-Time Dynamic Dashboard**: Single-endpoint summary (`/api/dashboard/summary`) that calculates live application stage counts (`APPLIED`, `ASSESSMENT`, `INTERVIEW`, `SELECTED`, `REJECTED`) and extracts upcoming interviews (`interviewDate >= CURRENT_DATE`) using optimized MySQL composite indexes.
* **Unified REST API**: Clean request/response DTO boundaries with Jakarta Bean Validation and centralized `@RestControllerAdvice` error handling.
* **Modern SaaS Interface**: Clean dashboard aesthetic inspired by Linear and Notion, featuring status badges, instant filtering, keyword search, modals, and responsive layout.
* **Containerized Deployment**: Multi-stage Dockerfiles for backend (JRE 21) and frontend (Nginx reverse proxy), orchestrated with Docker Compose and persistent MySQL volume management.

---

## 2. Technology Stack

### Backend
* **Java**: Version 21 LTS
* **Framework**: Spring Boot 3.3.5
* **Persistence**: Spring Data JPA & Hibernate 6
* **Database**: MySQL Server 8.0
* **Security**: Spring Security 6, BCrypt, JJWT 0.12.6
* **Validation**: Jakarta Bean Validation (`hibernate-validator`)
* **Testing**: JUnit 5, Mockito, Spring Boot Test, H2 In-Memory (Test Scope)
* **Build Tool**: Apache Maven 3.9+ & Maven Wrapper

### Frontend
* **Core**: React 18 (JavaScript)
* **Build Tool**: Vite 5
* **Styling**: Tailwind CSS 3 & PostCSS
* **Routing**: React Router DOM v6
* **HTTP Client**: Axios with centralized interceptors
* **Icons**: Lucide React

### Infrastructure & DevOps
* **Containers**: Docker & Docker Compose
* **Web Server / Reverse Proxy**: Nginx Alpine
* **Cloud Architecture**: AWS EC2 (t3.micro/t3.small) + AWS RDS MySQL (db.t3.micro)

---

## 3. High-Level Architecture Diagram

```text
       +-----------------------------------------------------------+
       |                        Web Browser                        |
       |             (React 18 SPA - Vite + Tailwind CSS)          |
       +-----------------------------------------------------------+
                                     |
                                     | HTTP Requests (Port 8081 / 80)
                                     v
       +-----------------------------------------------------------+
       |                  Nginx Reverse Proxy                      |
       |  - Serves static assets (HTML, CSS, JS)                   |
       |  - Proxies /api/* to internal backend (Port 8080)         |
       +-----------------------------------------------------------+
                                     |
                                     | Internal Proxy
                                     v
       +-----------------------------------------------------------+
       |             Spring Boot 3.3 Backend (Java 21)             |
       |                                                           |
       |  [JwtAuthenticationFilter]  ->  Validates Bearer Token    |
       |  [SecurityContext]          ->  Stores UserPrincipal      |
       |  [Controllers]              ->  Validates DTO Requests    |
       |  [Services]                 ->  Enforces Ownership Scope  |
       |  [Repositories]             ->  JPQL & Indexed Queries    |
       +-----------------------------------------------------------+
                                     |
                                     | HikariCP Connection Pool
                                     v
       +-----------------------------------------------------------+
       |                  MySQL 8.0 Database                       |
       |  - users table (email unique index)                       |
       |  - job_applications table (user_id composite indexes)     |
       +-----------------------------------------------------------+
```

---

## 4. Repository Structure

```text
jobtrackr/
├── backend/
│   ├── mvnw & mvnw.cmd
│   ├── pom.xml
│   ├── Dockerfile
│   └── src/
│       ├── main/
│       │   ├── java/com/jobtrackr/
│       │   │   ├── config/             # CORS and Security configurations
│       │   │   ├── controller/         # Auth, Application, Dashboard REST controllers
│       │   │   ├── dto/
│       │   │   │   ├── request/        # RegisterRequest, LoginRequest, ApplicationRequest, StatusUpdateRequest
│       │   │   │   └── response/       # AuthResponse, UserResponse, ApplicationResponse, DashboardResponse
│       │   │   ├── entity/             # User, JobApplication (JPA entities)
│       │   │   ├── enums/              # JobType, ApplicationStatus
│       │   │   ├── exception/          # GlobalExceptionHandler, ErrorResponse, custom exceptions
│       │   │   ├── repository/         # UserRepository, JobApplicationRepository
│       │   │   ├── security/           # JwtService, JwtFilter, UserPrincipal, CustomUserDetailsService
│       │   │   ├── service/            # AuthService, JobApplicationService, DashboardService
│       │   │   └── JobTrackrApplication.java
│       │   └── resources/
│       │       └── application.properties
│       └── test/
│           ├── java/com/jobtrackr/service/ # Unit & Isolation tests (Auth, JobApplication, Dashboard)
│           └── resources/application-test.properties
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── nginx.conf
│   ├── Dockerfile
│   └── src/
│       ├── api/                        # axiosInstance, authApi, applicationApi, dashboardApi
│       ├── components/
│       │   ├── common/                 # StatCard, StatusBadge, LoadingSpinner, EmptyState, ConfirmDialog
│       │   ├── layout/                 # Sidebar, Navbar, Layout
│       │   └── applications/           # ApplicationTable, ApplicationForm
│       ├── context/                    # AuthContext (state, JWT persistence, login, logout)
│       ├── hooks/                      # useAuth
│       ├── pages/                      # Login, Register, Dashboard, Applications, Form, Detail, 404
│       ├── routes/                     # ProtectedRoute, AppRoutes
│       ├── utils/                      # constants, formatters
│       ├── App.jsx
│       └── main.jsx
├── docker-compose.yml
├── .env.example
├── .gitignore
├── README.md
└── INTERVIEW_NOTES.md
```

---

## 5. Database Schema

The database consists of two tables linked by a unidirectional foreign key relationship:

### `users` Table
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | PRIMARY KEY, AUTO_INCREMENT | Unique user identifier |
| `name` | `VARCHAR(100)` | NOT NULL | User's full name |
| `email` | `VARCHAR(150)` | NOT NULL, UNIQUE INDEX `idx_users_email` | User login email |
| `password` | `VARCHAR(255)` | NOT NULL | BCrypt password hash (cost factor 10) |
| `created_at` | `DATETIME` | NOT NULL | Timestamp of account registration |

### `job_applications` Table
| Column | Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT` | PRIMARY KEY, AUTO_INCREMENT | Unique application record ID |
| `company_name` | `VARCHAR(150)` | NOT NULL | Target hiring company |
| `job_role` | `VARCHAR(150)` | NOT NULL | Role title applied for |
| `job_location` | `VARCHAR(150)` | NULLABLE | Location (e.g. Bangalore, Remote) |
| `job_type` | `VARCHAR(30)` | NOT NULL | `FULL_TIME`, `INTERNSHIP`, `CONTRACT` |
| `application_date` | `DATE` | NOT NULL | Date submitted |
| `status` | `VARCHAR(30)` | NOT NULL | `APPLIED`, `ASSESSMENT`, `INTERVIEW`, `SELECTED`, `REJECTED` |
| `interview_date` | `DATE` | NULLABLE | Date of upcoming scheduled interview |
| `notes` | `TEXT` | NULLABLE | Preparation tips, recruiter notes, referral details |
| `created_at` | `DATETIME` | NOT NULL | Record creation timestamp |
| `updated_at` | `DATETIME` | NOT NULL | Record last modified timestamp |
| `user_id` | `BIGINT` | NOT NULL, FOREIGN KEY (`users.id`) | Application owner ID |

### Indexes
* `idx_job_applications_user_id` on `(user_id)`
* `idx_job_applications_user_status` on `(user_id, status)`
* `idx_job_applications_user_interview_date` on `(user_id, interview_date)`

---

## 6. REST API Reference

All protected endpoints require the header: `Authorization: Bearer <jwt_token>`.

### Authentication Endpoints
| Method | Endpoint | Access | Status | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | `201 Created` | Registers user, validates email, hashes password, returns JWT |
| `POST` | `/api/auth/login` | Public | `200 OK` | Authenticates credentials, returns JWT and user profile |
| `GET` | `/api/auth/me` | Protected | `200 OK` | Retrieves current authenticated user profile from token |

### Job Application Endpoints
| Method | Endpoint | Access | Status | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/applications` | Protected | `201 Created` | Creates a new application bound to authenticated user |
| `GET` | `/api/applications` | Protected | `200 OK` | Lists user's applications (supports `?search=` and `?status=`) |
| `GET` | `/api/applications/{id}` | Protected | `200 OK` | Retrieves details (returns 404 if not owned by user) |
| `PUT` | `/api/applications/{id}` | Protected | `200 OK` | Updates company, role, type, dates, notes (404 if not owned) |
| `DELETE` | `/api/applications/{id}` | Protected | `204 No Content` | Deletes application record (404 if not owned) |
| `PATCH` | `/api/applications/{id}/status` | Protected | `200 OK` | Updates application stage (404 if not owned) |

### Dashboard Endpoint
| Method | Endpoint | Access | Status | Description |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/dashboard/summary` | Protected | `200 OK` | Returns total, counts per status, and upcoming interview list |

---

## 7. Local Development Setup (Direct Runtimes)

### Prerequisites
* Java 21 JDK
* Node.js v18+ & npm
* MySQL 8.0 running locally on port 3306
* Maven 3.9+ (or use the included `mvnw.cmd` / `./mvnw`)

### Step 1: Database Setup
Start your local MySQL server and create the database:
```sql
CREATE DATABASE IF NOT EXISTS jobtrackr_db;
```

### Step 2: Configure Environment Variables
You can customize credentials using environment variables or modify `backend/src/main/resources/application.properties`:
* `DB_URL`: `jdbc:mysql://localhost:3306/jobtrackr_db?createDatabaseIfNotExist=true&useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true`
* `DB_USERNAME`: `root`
* `DB_PASSWORD`: `YourPassword`
* `PORT`: `8082` (or `8080`)

### Step 3: Run Backend Tests & Start Backend
```powershell
cd backend
mvn clean test
mvn package -DskipTests
java -jar target/jobtrackr-backend-1.0.0.jar --server.port=8082
```
The backend initializes Hibernate, creates/updates tables, and listens on `http://localhost:8082`.

### Step 4: Start Frontend Development Server
In a separate terminal:
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## 8. Docker Compose Setup

Run the entire stack with a single command without installing Java or MySQL locally:

### Start All Containers
```bash
docker compose up --build
```
Services initialized:
* `mysql`: MySQL 8.0 initialized with persistent volume `jobtrackr_mysql_data` and healthcheck.
* `backend`: Spring Boot 3 running on internal port 8080 (waits for MySQL healthcheck).
* `frontend`: Nginx reverse proxy serving the compiled React SPA on `http://localhost:8081` and proxying `/api/` to `backend:8080`.

### Stop Containers (Preserving Database Volume)
```bash
docker compose down
```

### Reset Database Volume (Fresh Start)
```bash
docker compose down -v
```

---

## 9. AWS Cloud Deployment Architecture

For deploying JobTrackr to AWS production:

### Architecture
* **Frontend & Reverse Proxy**: EC2 Container running Nginx + React bundle (Port 8081).
* **Backend**: EC2 Container running Spring Boot 3 (Internal Port 8080, unexposed to public internet).
* **Database**: AWS RDS MySQL 8.0 Multi-AZ or Single-AZ in a Private DB Subnet (Port 3306).

### Monthly Cost Estimation (AWS Mumbai `ap-south-1`)

| Component | AWS Resource | Specification | Monthly Cost (USD) | Estimated Cost (INR) |
| :--- | :--- | :--- | :--- | :--- |
| **Compute** | EC2 Instance | `t3.small` (2 vCPU, 2 GB RAM) | ~$15.20 / mo | ~₹1,265 / mo |
| **Storage** | EBS Volume | 30 GB gp3 root disk | ~$2.70 / mo | ~₹225 / mo |
| **Database** | AWS RDS MySQL | `db.t3.micro` (Single-AZ, 20 GB gp3) | ~$18.10 / mo | ~₹1,510 / mo |
| **Network** | Data Transfer | ~5 GB egress / month | ~$0.45 / mo | ~₹40 / mo |
| **Total** | | | **~$36.45 / mo** | **~₹3,040 / mo** |

> [!NOTE]
> If eligible for the **AWS Free Tier** (first 12 months), a `t2.micro` or `t3.micro` EC2 instance and a `db.t2.micro`/`db.t3.micro` RDS instance cost **₹0 / month** within free usage limits. Even when idle, allocated EBS storage and provisioned RDS instances incur charges if Free Tier limits are exceeded.

---

## 10. Known Limitations & Production Enhancements

1. **Token Storage**:
   * *Educational MVP*: Stores JWT in `localStorage` for simplicity and instant refresh persistence.
   * *Production Recommendation*: Store JWT in `HttpOnly, Secure, SameSite=Strict` cookies to eliminate Cross-Site Scripting (XSS) token theft vulnerabilities.
2. **Refresh Tokens**:
   * Current implementation utilizes short-to-medium lifespan access tokens (24 hours). A production enterprise system should implement rotating refresh tokens in the database with token revocation blacklists.
3. **Pagination**:
   * Application lists are fetched as full user collections. For candidate accounts with 500+ applications, implementing Spring Data `Pageable` and cursor-based frontend infinite scroll is recommended.
