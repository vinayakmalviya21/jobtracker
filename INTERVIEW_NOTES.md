# JobTrackr: Technical Architecture & SDE-1 Interview Guide

This guide is designed for engineering graduates and aspiring software engineers preparing for **SDE-1 / Software Engineer** interviews. It breaks down every core architectural component, design decision, and trade-off in the **JobTrackr** codebase, followed by 15 high-frequency technical interview questions answered with direct references to our implementation.

---

## 1. System Architecture & Component Anatomy

```text
 Client (Browser)
       │
       ▼ [HTTP Request]
 ┌────────────────────────────────────────────────────────┐
 │ Nginx Reverse Proxy (Port 80/8081)                    │
 │ ├── /api/*   ──► Forward to Backend (Port 8080)        │
 │ └── /*       ──► Serve SPA Static Files (index.html)   │
 └──────────────────────────┬─────────────────────────────┘
                            │
                            ▼
 ┌────────────────────────────────────────────────────────┐
 │ Spring Boot 3 Application (Java 21)                    │
 │                                                        │
 │ 1. Security Filter Chain                               │
 │    ├── JwtAuthenticationFilter (OncePerRequestFilter)  │
 │    └── SecurityContextHolder                           │
 │                                                        │
 │ 2. Web Layer (Controllers)                             │
 │    ├── AuthController (/api/auth)                      │
 │    ├── JobApplicationController (/api/applications)    │
 │    └── DashboardController (/api/dashboard)            │
 │                                                        │
 │ 3. Business Layer (Services)                           │
 │    ├── AuthService                                     │
 │    ├── JobApplicationService (Enforces Ownership)      │
 │    └── DashboardService (Aggregations)                 │
 │                                                        │
 │ 4. Persistence Layer (Repositories & JPA)              │
 │    ├── UserRepository                                  │
 │    ├── JobApplicationRepository                        │
 │    └── HikariCP Connection Pool                        │
 └──────────────────────────┬─────────────────────────────┘
                            │
                            ▼ [JDBC / SQL Queries]
 ┌────────────────────────────────────────────────────────┐
 │ MySQL 8.0 Database                                     │
 │ ├── users table (idx_users_email)                      │
 │ └── job_applications table (Composite Indexes)         │
 └────────────────────────────────────────────────────────┘
```

---

## 2. In-Depth Engineering Concepts

### 2.1 Request Lifecycle
1. **Network Ingress**: A client sends an HTTP request (e.g. `PATCH /api/applications/5/status`) with the header `Authorization: Bearer <jwt>`.
2. **Reverse Proxying**: Nginx receives the request, matches `/api/`, and proxies it to `http://backend:8080/api/applications/5/status`.
3. **Filter Chain Execution**: The request passes through Spring Security filters:
   * `JwtAuthenticationFilter` intercepts the request.
   * `JwtService` verifies the HMAC-SHA256 signature using the secret key and checks that `expiration > now()`.
   * The user email is extracted from the JWT `sub` claim.
   * `CustomUserDetailsService` loads the user and creates a `UserPrincipal`.
   * A `UsernamePasswordAuthenticationToken` is set in the thread-local `SecurityContextHolder`.
4. **DispatcherServlet Routing**: Spring's `DispatcherServlet` inspects the URL mapping and delegates execution to `JobApplicationController.updateStatus(...)`.
5. **Validation & Deserialization**: Jackson deserializes the JSON body into `StatusUpdateRequest`. Spring executes Jakarta Bean Validation (`@NotNull`).
6. **Service & Ownership Check**: The controller passes the authenticated `principal.getId()` to `JobApplicationService.updateStatus(userId, id, request)`. The service queries `findByIdAndUserId(5, userId)`. If no match exists, it throws `ResourceNotFoundException`.
7. **Database Transaction**: Hibernate generates the SQL update, commits the transaction, and returns the entity.
8. **DTO Transformation & Serialization**: The service maps the updated entity to `ApplicationResponse`. Spring serializes it to JSON and returns `HTTP 200 OK`.

### 2.2 Spring Boot Startup & Dependency Injection (IoC)
* **Application Context**: When `SpringApplication.run(JobTrackrApplication.class, args)` executes, Spring initializes the `ApplicationContext` (IoC Container).
* **Component Scanning**: Spring scans packages under `com.jobtrackr` for `@Component`, `@Service`, `@Repository`, and `@RestController`.
* **Constructor Injection**: In JobTrackr, all beans use constructor injection (e.g. `JobApplicationService` injects `JobApplicationRepository`). This makes classes immutable (`final` fields) and enables easy unit testing with Mockito without needing reflection.

### 2.3 Spring Data JPA & Hibernate
* **JPA vs. Hibernate**: JPA is a Java specification (set of interfaces and annotations such as `@Entity`, `@Table`). Hibernate is the actual Object-Relational Mapping (ORM) provider implementing JPA.
* **Derived Query Methods**: In `UserRepository`, declaring `boolean existsByEmail(String email)` instructs Spring Data JPA to generate an optimized `SELECT 1 FROM users WHERE email = ? LIMIT 1` query automatically at runtime.
* **Custom JPQL**: In `JobApplicationRepository`, we defined custom JPQL with `:search` and `:status` parameters to allow dynamic searching across company name and role in a single query.

### 2.4 Entity Relationship Design: Unidirectional `@ManyToOne`
* In `JobApplication.java`, we map:
  ```java
  @ManyToOne(fetch = FetchType.LAZY)
  @JoinColumn(name = "user_id", nullable = false)
  private User user;
  ```
* **Why Unidirectional?** We intentionally omitted `@OneToMany List<JobApplication>` from `User.java`. In large-scale systems, bidirectional relationships cause:
  1. Accidental fetching of thousands of child records when inspecting a user.
  2. Potential circular reference serialization bugs when converting entities to JSON.
  3. Hibernate caching and memory pressure.

### 2.5 Ownership Enforcement & IDOR Mitigation
* **Insecure Direct Object Reference (IDOR)** occurs when an application exposes a reference to an internal object (e.g. `applicationId=42`) and fails to verify that the requesting user owns that object.
* **Our Defense**:
  ```java
  Optional<JobApplication> findByIdAndUserId(Long id, Long userId);
  ```
  Even if User 2 knows User 1 has application ID `42`, querying with `findByIdAndUserId(42, user2Id)` yields an empty result. The service immediately throws `ResourceNotFoundException`, which returns a `404 Not Found`.

---

## 3. Top 15 SDE-1 Interview Questions & Answers

### Q1: Why did you choose JWT over traditional server-side session cookies?
**Answer:**
"Traditional session-based authentication requires the backend to store session identifiers in memory (or Redis) and perform a state lookup on every incoming request. If we scale to multiple backend instances, we need sticky sessions or a shared session cache. 

In JobTrackr, we chose JWT with HMAC-SHA256 signature verification because it is completely stateless. The token contains the user's identity (`sub: email`, `userId: id`) and signature. The server validates the cryptographic signature without querying a session store, making the backend horizontally scalable and lightweight."

---

### Q2: How did you prevent Insecure Direct Object Reference (IDOR) vulnerabilities?
**Answer:**
"Never trust the frontend. In JobTrackr, the client never supplies `userId` in the request body. Instead, the authenticated user's ID is extracted server-side from `SecurityContextHolder`.

Furthermore, every repository query that retrieves, updates, or deletes an application enforces dual criteria:
`findByIdAndUserId(id, authenticatedUserId)`. If an attacker passes another user's ID in the URL path, the repository returns `Optional.empty()` and our service throws a `ResourceNotFoundException` returning HTTP 404, preventing unauthorized data modification or information leakage."

---

### Q3: Why do we return HTTP 404 instead of HTTP 403 when a user requests another user's application?
**Answer:**
"Returning `403 Forbidden` tells an attacker: *'This resource exists, but you cannot view it.'* This enables resource enumeration—an attacker can sequentially probe IDs (1, 2, 3...) to discover how many applications exist or identify valid IDs. 

Returning `404 Not Found` treats the resource as non-existent for that tenant, giving no information to an attacker."

---

### Q4: Why did you use DTOs instead of exposing JPA entities directly in the REST controllers?
**Answer:**
"Exposing JPA entities directly creates serious issues:
1. **Security / Mass Assignment**: Clients could send unexpected fields (e.g. injecting another user ID or overriding creation timestamps).
2. **Circular Reference & Serialization Errors**: Lazy-loaded fields or entity associations can trigger `LazyInitializationException` or infinite recursion in Jackson.
3. **API Decoupling**: If our database column names or internal structures change, our external API contract should not break. DTOs keep the database schema independent from the REST API."

---

### Q5: How does your application handle validation errors, and what HTTP status code is returned?
**Answer:**
"We use Jakarta Bean Validation annotations (`@NotBlank`, `@Email`, `@Size`, `@NotNull`) on our request DTOs, combined with `@Valid` on controller methods.

If validation fails, Spring throws a `MethodArgumentNotValidException`. Our centralized `@RestControllerAdvice` (`GlobalExceptionHandler`) intercepts this exception, formats all field-level errors into a clean JSON structure, and returns `HTTP 400 Bad Request`."

---

### Q6: What is the purpose of `OncePerRequestFilter` in your JWT implementation?
**Answer:**
"In standard servlet containers, a request might be dispatched multiple times (e.g., during internal forwards or error dispatches). If our JWT filter extended a generic `Filter`, token parsing and database lookup might occur multiple times per request. 

Extending `OncePerRequestFilter` guarantees that our `JwtAuthenticationFilter` executes exactly once for every incoming HTTP request, ensuring optimal performance and preventing duplicate security checks."

---

### Q7: Why did you choose BCrypt for password hashing instead of SHA-256 or MD5?
**Answer:**
"MD5 and SHA-256 are fast cryptographic hash functions designed for data integrity. Because they are fast, modern hardware can compute billions of hashes per second, making them extremely vulnerable to brute-force and rainbow table attacks.

BCrypt is an adaptive key derivation function based on the Blowfish cipher. It includes built-in random salting (preventing rainbow table attacks) and a configurable work factor (cost). In JobTrackr, we use Spring Security's `BCryptPasswordEncoder`, which makes brute-forcing computationally infeasible."

---

### Q8: What database indexes did you create and why?
**Answer:**
"In the `job_applications` table, every single query filters by `user_id`. We added three critical indexes:
1. `idx_job_applications_user_id` on `(user_id)`: Speeds up retrieval of all applications belonging to a user.
2. `idx_job_applications_user_status` on `(user_id, status)`: Makes dashboard status counts and status filtering instant.
3. `idx_job_applications_user_interview_date` on `(user_id, interview_date)`: Accelerates the query finding upcoming interviews where `interview_date >= current_date`."

---

### Q9: What is the N+1 problem in Hibernate, and how did your design avoid it?
**Answer:**
"The N+1 problem occurs when fetching N parent entities triggers N additional queries to load their associated child entities. 

In JobTrackr, we avoided this by:
1. Omitting a `@OneToMany` collection in `User`.
2. Using unidirectional `@ManyToOne(fetch = FetchType.LAZY)` in `JobApplication`.
3. In dashboard aggregations, instead of loading all entities into memory and calling `.size()`, we execute SQL `COUNT` queries directly in the database (`countByUserIdAndStatus`)."

---

### Q10: How does Nginx act as a reverse proxy in your Docker setup?
**Answer:**
"In our Docker architecture, the frontend container runs Nginx. 
* When a user visits `http://localhost:8081/dashboard`, Nginx serves the compiled React single-page application (`index.html`).
* When the React app makes an API call to `/api/applications`, Nginx intercepts `/api/` and proxies the request internally to `http://backend:8080/api/applications`.
This eliminates CORS issues in production and ensures that the backend container is never directly exposed to the public internet."

---

### Q11: How is database persistence achieved across container restarts in Docker?
**Answer:**
"Containers are stateless and ephemeral by default; any data written to a container's filesystem is destroyed when the container is deleted.

To ensure persistence, our `docker-compose.yml` mounts a named Docker volume (`jobtrackr_mysql_data`) to MySQL's data directory `/var/lib/mysql`. When MySQL creates database tables or records, they are written to the host filesystem managed by Docker, surviving container restarts and rebuilds."

---

### Q12: Why did you use Docker health checks with `depends_on`?
**Answer:**
"In a multi-container system, Docker starts containers in parallel. If the Spring Boot backend container boots faster than MySQL's internal database initialization, the backend's HikariCP connection pool fails with `ConnectionRefused` and crashes.

By adding a health check to MySQL (`mysqladmin ping`) and configuring:
```yaml
depends_on:
  mysql:
    condition: service_healthy
```
we guarantee that Spring Boot starts only after MySQL is fully ready to accept connections."

---

### Q13: What is the trade-off between storing JWT in `localStorage` versus `HttpOnly` Cookies?
**Answer:**
"In our MVP, we stored the JWT in `localStorage` for rapid prototyping and easy Axios interceptor attachment.

The trade-off:
* `localStorage` is accessible via JavaScript. If our application contains a Cross-Site Scripting (XSS) vulnerability, malicious script can steal the token.
* `HttpOnly` cookies cannot be accessed by JavaScript (`document.cookie`), completely mitigating XSS token theft. However, `HttpOnly` cookies require Cross-Site Request Forgery (CSRF) protection (such as SameSite flags or CSRF tokens). For an enterprise production application, `HttpOnly, Secure, SameSite=Strict` cookies are preferred."

---

### Q14: How does your centralized exception handling work in Spring Boot?
**Answer:**
"We implemented a `@RestControllerAdvice` class (`GlobalExceptionHandler`). 
Whenever a controller or service throws an exception (such as `ResourceNotFoundException` or `DuplicateEmailException`), Spring intercepts it before returning a response.

The handler converts the exception into a standardized `ErrorResponse` JSON object with a timestamp, HTTP status code, and clear error message, returning the appropriate HTTP status (400, 401, 404, 409, 500). This prevents ugly stack traces from leaking to the client."

---

### Q15: How would you scale JobTrackr if application traffic grew from 100 to 100,000 active users?
**Answer:**
"To scale JobTrackr:
1. **Stateless Backend Horizontal Scaling**: Because our backend uses stateless JWTs and has no local session state, we can run multiple container instances behind an Application Load Balancer (ALB).
2. **Database Read Replicas**: Most user actions are reads (viewing dashboards and searching applications). We can configure AWS RDS Read Replicas and route read queries (`@Transactional(readOnly = true)`) to replicas.
3. **Caching**: We can introduce Redis to cache user profiles and frequently queried dashboard summaries with short TTLs.
4. **Pagination**: Implement cursor-based or keyset pagination on `/api/applications` to avoid fetching large result sets into memory."
