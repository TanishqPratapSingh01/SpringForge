import { Part } from "./types";

export const part2a: Part = {
  id: 2,
  tag: "PART 2",
  title: "Building Blocks",
  tagline: "The four layers of every professional Spring Boot app.",
  description:
    "Layered architecture, configuration with properties & YAML, JPA entities, repository data access, service business logic, REST controllers, DTOs and bulletproof exception handling.",
  accent: "#6ee7b7",
  chapters: [
    {
      id: 6,
      title: "Project Structure Deep Dive",
      subtitle: "Layered architecture — each layer has ONE job",
      minutes: 30,
      level: "Beginner",
      outcomes: [
        "Explain the 4 layers and their responsibilities",
        "Organize packages like a production codebase",
        "Know what NEVER belongs in each layer",
        "Read a request's journey through the layers",
      ],
      blocks: [
        {
          type: "intro",
          text: "Every professional Spring Boot app follows the same layered architecture: Controller → Service → Repository → Database. Each layer has exactly one responsibility and only talks to the layer below it. Once this clicks, you'll always know where any piece of code belongs.",
        },
        {
          type: "diagram",
          title: "The journey of an HTTP request",
          code: `┌──────────────────────────────────────────────┐
│  CLIENT  (Browser · Mobile · Postman)        │
└───────────────────┬──────────────────────────┘
                    │  HTTP request (JSON)
                    ▼
┌──────────────────────────────────────────────┐
│  CONTROLLER                                  │
│  · receive & validate HTTP input             │
│  · call the service                          │
│  · shape the HTTP response + status          │
│  ✗ NEVER business logic, NEVER SQL           │
└───────────────────┬──────────────────────────┘
                    │  plain Java method call
                    ▼
┌──────────────────────────────────────────────┐
│  SERVICE                                     │
│  · ALL business rules live here              │
│  · orchestration, calculations, decisions    │
│  · transaction boundaries (@Transactional)   │
│  ✗ knows nothing about HTTP or JSON          │
└───────────────────┬──────────────────────────┘
                    │  repository call
                    ▼
┌──────────────────────────────────────────────┐
│  REPOSITORY                                  │
│  · CRUD + queries, nothing else              │
│  · Spring Data generates the SQL             │
│  ✗ zero business logic                       │
└───────────────────┬──────────────────────────┘
                    │  SQL
                    ▼
┌──────────────────────────────────────────────┐
│  DATABASE  (MySQL · PostgreSQL · H2)         │
└──────────────────────────────────────────────┘`,
        },
        { type: "heading", text: "The production package layout" },
        {
          type: "code",
          title: "src/main/java/com/example/myapp/",
          code: `├── MyAppApplication.java          ← entry point
├── model/          ← @Entity classes (database tables)
├── repository/     ← interfaces extending JpaRepository
├── service/        ← business logic (+ impl/ subpackage)
├── controller/     ← REST endpoints
├── dto/
│   ├── request/    ← what the client SENDS (validated)
│   ├── response/   ← what the client RECEIVES (safe)
│   └── mapper/     ← Entity ↔ DTO converters
├── exception/      ← custom exceptions + GlobalExceptionHandler
├── config/         ← Security, CORS, Swagger configs
├── security/       ← JWT provider, filter, UserDetailsService
├── util/           ← helpers, constants
└── enums/          ← Role, OrderStatus…`,
        },
        {
          type: "callout",
          variant: "mistake",
          title: "Classic beginner mistake",
          text: "Putting business logic in controllers ('it works anyway'). It works until you need the same logic from a scheduled job, a different endpoint, or a test — then you copy-paste and bugs multiply. Logic in the service layer is reusable everywhere.",
        },
        { type: "heading", text: "A real request, end to end" },
        {
          type: "code",
          title: "GET /api/students/42 — layer by layer",
          code: `// 1. CONTROLLER — translates HTTP to Java
@GetMapping("/{id}")
public ResponseEntity<ApiResponse<StudentResponse>> get(@PathVariable Long id) {
    return ResponseEntity.ok(ApiResponse.success(service.getById(id)));
}

// 2. SERVICE — enforces the rule "student must exist"
public StudentResponse getById(Long id) {
    Student s = repository.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Student", "id", id));
    return mapper.toResponse(s);
}

// 3. REPOSITORY — generated SQL: SELECT * FROM students WHERE id = ?
Optional<Student> findById(Long id);   // inherited — you wrote nothing

// 4. On the way back: entity → DTO → JSON → HTTP 200`,
        },
      ],
      takeaways: [
        "Controller = HTTP · Service = business rules · Repository = SQL · Entity = table",
        "A layer only talks DOWN one level; DTOs travel between controller and client",
        "Package by layer, keep the main class at the root so component scanning sees all",
        "If logic needs reuse (scheduler, CLI, another endpoint) it belongs in a service",
      ],
    },
    {
      id: 7,
      title: "Configuration — Properties & YAML",
      subtitle: "Every setting you'll ever need, in one chapter",
      minutes: 30,
      level: "Beginner",
      outcomes: [
        "Configure server, database, JPA and logging",
        "Choose between .properties and .yml",
        "Inject values with @Value and @ConfigurationProperties",
        "Never hardcode secrets",
      ],
      blocks: [
        {
          type: "intro",
          text: "application.properties (or application.yml) is the control room of your app — ports, databases, logging, and your own custom settings all live here. Spring Boot reads it at startup and auto-configures itself from these values.",
        },
        { type: "heading", text: "The complete .properties reference" },
        {
          type: "code",
          title: "src/main/resources/application.properties",
          code: `# ─────────── SERVER ───────────
server.port=8080                              # change the port
server.servlet.context-path=/api              # prefix every URL
spring.servlet.multipart.max-file-size=10MB   # upload limits

# ─────────── DATASOURCE ───────────
# H2 (in-memory, dev):
spring.datasource.url=jdbc:h2:mem:devdb
spring.datasource.username=sa
spring.datasource.password=
spring.h2.console.enabled=true                # web DB console at /h2-console

# MySQL (prod):
# spring.datasource.url=jdbc:mysql://localhost:3306/mydb?useSSL=false&serverTimezone=UTC
# spring.datasource.username=\${DB_USER}       # ← from ENVIRONMENT, never hardcode!
# spring.datasource.password=\${DB_PASS}

# ─────────── JPA / HIBERNATE ───────────
spring.jpa.hibernate.ddl-auto=update   # none·validate·update·create·create-drop
spring.jpa.show-sql=true               # print SQL to console
spring.jpa.properties.hibernate.format_sql=true

# ─────────── LOGGING ───────────
logging.level.root=INFO                # TRACE<DEBUG<INFO<WARN<ERROR
logging.level.com.example.myapp=DEBUG
logging.level.org.hibernate.SQL=DEBUG  # see the generated SQL
logging.file.name=logs/app.log

# ─────────── YOUR OWN SETTINGS ───────────
app.jwt.secret=\${JWT_SECRET:change-me-in-dev}
app.jwt.expiration=86400000`,
        },
        {
          type: "callout",
          variant: "warn",
          title: "ddl-auto in production",
          text: "create / create-drop DESTROYS data on restart. Use update in development and validate or none (with Flyway migrations) in production. Many outages started with ddl-auto=create.",
        },
        { type: "heading", text: "The YAML alternative — same config, cleaner nesting" },
        {
          type: "code",
          title: "application.yml",
          code: `server:
  port: 8080

spring:
  datasource:
    url: jdbc:mysql://localhost:3306/mydb
    username: \${DB_USER}
    password: \${DB_PASS}
  jpa:
    hibernate:
      ddl-auto: update
    show-sql: true

app:
  jwt:
    secret: \${JWT_SECRET}
    expiration: 86400000`,
        },
        { type: "heading", text: "Reading values in code" },
        {
          type: "code",
          title: "@Value vs @ConfigurationProperties",
          code: `@Service
public class AppService {
    @Value("\${app.name}")              // single value
    private String appName;

    @Value("\${app.debug:false}")       // with a default if missing
    private boolean debug;
}

// For GROUPS of related properties, bind a whole class:
@Component
@ConfigurationProperties(prefix = "app.jwt")
public class JwtProperties {
    private String secret;        // app.jwt.secret
    private long expiration;      // app.jwt.expiration
    // + getters/setters — then inject JwtProperties anywhere
}`,
        },
        { type: "heading", text: "Configuration priority (highest wins)" },
        {
          type: "list",
          items: [
            "1. Command-line args:  java -jar app.jar --server.port=9090",
            "2. OS environment variables:  SERVER_PORT=9090",
            "3. application-{profile}.properties  (active profile)",
            "4. application.properties  (defaults)",
            "5. @PropertySource / hardcoded @Configuration defaults",
          ],
        },
      ],
      takeaways: [
        "application.properties / .yml configure everything — server, DB, JPA, logging, custom keys",
        "ddl-auto=update in dev; validate/none + migrations in prod — never create",
        "Secrets come from environment variables: ${DB_PASS}, never committed to Git",
        "One value → @Value; a group of related values → @ConfigurationProperties",
      ],
    },
    {
      id: 8,
      title: "Models & Entities — JPA / Hibernate",
      subtitle: "Your Java class IS the database table",
      minutes: 35,
      level: "Beginner",
      outcomes: [
        "Map a class to a table with @Entity",
        "Choose ID generation strategies",
        "Use lifecycle callbacks for audit timestamps",
        "Understand the entity lifecycle (managed/detached)",
      ],
      blocks: [
        {
          type: "intro",
          text: "JPA (Jakarta Persistence API) is the specification; Hibernate is its implementation bundled in spring-boot-starter-data-jpa. Together they are ORM — Object-Relational Mapping: each class becomes a table, each field a column, each object a row. You write Java; Hibernate writes SQL.",
        },
        { type: "heading", text: "A complete, production-grade entity" },
        {
          type: "code",
          title: "model/Student.java",
          code: `@Entity
@Table(name = "students",
       uniqueConstraints = @UniqueConstraint(columnNames = "email"))
public class Student {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)  // auto-increment
    private Long id;

    @Column(name = "first_name", nullable = false, length = 80)
    private String firstName;

    @Column(name = "last_name", nullable = false, length = 80)
    private String lastName;

    @Column(nullable = false, unique = true)
    private String email;

    private Integer age;

    @Enumerated(EnumType.STRING)      // "ACTIVE" not 0 — survives enum reordering
    @Column(nullable = false)
    private Status status = Status.ACTIVE;

    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist                        // before first INSERT
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = createdAt;
    }

    @PreUpdate                         // before every UPDATE
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
}

enum Status { ACTIVE, SUSPENDED, GRADUATED }`,
        },
        { type: "heading", text: "ID generation strategies" },
        {
          type: "points",
          points: [
            { label: "IDENTITY", text: "Database auto-increment (MySQL). Simple and fast — the default choice for most apps." },
            { label: "SEQUENCE", text: "Uses a DB sequence (PostgreSQL, Oracle). Best for batch inserts — Hibernate can pre-fetch IDs." },
            { label: "UUID", text: "Random unguessable IDs — great for public APIs and distributed systems. @GeneratedValue(strategy = UUID) private UUID id;" },
            { label: "AUTO", text: "Let Hibernate pick per database. Fine for learning; be explicit in production." },
          ],
        },
        { type: "heading", text: "The entity lifecycle — why dirty checking works" },
        {
          type: "code",
          title: "You don't always need save() for updates",
          code: `@Transactional
public void rename(Long id, String newName) {
    Student s = repository.findById(id).orElseThrow();  // s is MANAGED
    s.setFirstName(newName);      // change a managed entity…
    // …no save() needed! Hibernate detects the change ("dirty checking")
    // and issues the UPDATE when the transaction commits.
}

// Lifecycle:  TRANSIENT (new) → PERSISTED/managed (in a session)
//             → DETACHED (session closed) → REMOVED (deleted)`,
        },
        {
          type: "callout",
          variant: "tip",
          title: "equals / hashCode on entities",
          text: "If you put entities into Sets, implement equals/hashCode on the ID — or better, on a natural business key like email — so two objects representing the same row compare equal.",
        },
        { type: "heading", text: "Lombok — delete the boilerplate" },
        {
          type: "code",
          title: "Same entity, 70% less code",
          code: `@Entity
@Getter @Setter                    // all getters & setters
@NoArgsConstructor                 // JPA requires a no-arg constructor
@AllArgsConstructor
@Builder                           // Student.builder().email("a@b.c").build()
public class Student {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String firstName;
    private String email;
}`,
        },
      ],
      takeaways: [
        "@Entity + @Id turns a class into a table; @Column customizes each column",
        "IDENTITY for MySQL, SEQUENCE for PostgreSQL, UUID for public-facing IDs",
        "@PrePersist/@PreUpdate give free audit timestamps",
        "Inside @Transactional, mutating a managed entity auto-issues the UPDATE (dirty checking)",
      ],
    },
    {
      id: 9,
      title: "Repositories — the Data Access Layer",
      subtitle: "Full CRUD with zero lines of SQL",
      minutes: 30,
      level: "Beginner",
      outcomes: [
        "Create a repository by extending JpaRepository",
        "Explain where the 'magic' methods come from",
        "Write derived query methods from names",
        "Know every built-in method you get for free",
      ],
      blocks: [
        {
          type: "intro",
          text: "The repository is an interface — you never write an implementation. At startup Spring Data JPA parses your interface, generates a class and the SQL, and registers it as a bean. This chapter shows every superpower you inherit from one line of code.",
        },
        {
          type: "code",
          title: "repository/StudentRepository.java — the whole file",
          code: `public interface StudentRepository extends JpaRepository<Student, Long> {
    // That's it. You just inherited 20+ database methods.
}

// JpaRepository<Student, Long>
//                ↑         ↑
//          entity type   primary-key type`,
        },
        { type: "heading", text: "What you get for free" },
        {
          type: "code",
          title: "Every inherited method, and the SQL it generates",
          code: `repo.save(student);            // INSERT (new) or UPDATE (has id)
repo.saveAll(list);            // batch insert
repo.findById(1L);             // SELECT … WHERE id = ?   → Optional<Student>
repo.findAll();                // SELECT * FROM students
repo.findAllById(ids);         // SELECT … WHERE id IN (…)
repo.existsById(1L);           // SELECT COUNT(*) > 0
repo.count();                  // SELECT COUNT(*)
repo.deleteById(1L);           // DELETE WHERE id = ?
repo.delete(student);
repo.deleteAll();
repo.findAll(Sort.by("age"));  // ORDER BY age
repo.findAll(PageRequest.of(0, 10));   // LIMIT 10 OFFSET 0 → Page<Student>`,
        },
        { type: "heading", text: "Derived query methods — name it and it's SQL" },
        {
          type: "code",
          title: "Spring parses the METHOD NAME into a query",
          code: `public interface StudentRepository extends JpaRepository<Student, Long> {

    Optional<Student> findByEmail(String email);
    // SELECT * FROM students WHERE email = ?

    List<Student> findByFirstNameAndLastName(String first, String last);
    // WHERE first_name = ? AND last_name = ?

    List<Student> findByAgeGreaterThanEqual(int age);     // WHERE age >= ?
    List<Student> findByAgeBetween(int min, int max);     // WHERE age BETWEEN ? AND ?
    List<Student> findByEmailContainingIgnoreCase(String part);  // LIKE %part%
    List<Student> findByStatusOrderByCreatedAtDesc(Status s);    // WHERE + ORDER
    List<Student> findTop5ByOrderByAgeDesc();                   // LIMIT 5

    long countByStatus(Status status);              // COUNT WHERE status = ?
    boolean existsByEmail(String email);            // great for duplicate checks
    void deleteByEmail(String email);
}`,
        },
        {
          type: "callout",
          variant: "tip",
          title: "The naming grammar",
          text: "findBy + Field + Keyword: And, Or, Between, LessThan/GreaterThan(Equal), Like, Containing, StartingWith, In, IsNull, Not, OrderBy…Asc/Desc, Top/First N, Distinct, IgnoreCase. If a name compiles, Spring can build the query.",
        },
        { type: "heading", text: "Typical usage in a service" },
        {
          type: "code",
          title: "Duplicate-check pattern used in every real app",
          code: `@Service
public class StudentService {
    private final StudentRepository repo;
    public StudentService(StudentRepository repo) { this.repo = repo; }

    public Student create(Student student) {
        if (repo.existsByEmail(student.getEmail())) {
            throw new DuplicateResourceException("Email already registered");
        }
        return repo.save(student);
    }
}`,
        },
        {
          type: "text",
          text: "Custom JPQL and native SQL queries (for anything the naming grammar can't express) get their own chapter — Chapter 17.",
        },
      ],
      takeaways: [
        "Extending JpaRepository<Entity, Id> gives full CRUD with zero implementation",
        "Derived methods turn method NAMES into SQL: findByEmailAndStatus…",
        "existsByX is the idiomatic duplicate check before inserts",
        "Repositories stay dumb — business rules live in the service layer",
      ],
    },
  ],
};
