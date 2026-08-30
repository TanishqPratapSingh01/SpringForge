import { Part } from "./types";

export const part3: Part = {
  id: 3,
  tag: "PART 3",
  title: "Intermediate Concepts",
  tagline: "The features that turn toy apps into real ones.",
  description:
    "Bean validation and custom validators, database relationships done right, pagination & sorting, JPQL and native queries, professional logging, and environment profiles.",
  accent: "#7dd3fc",
  chapters: [
    {
      id: 14,
      title: "Validation — Complete Guide",
      subtitle: "Reject bad data at the boundary, always",
      minutes: 25,
      level: "Intermediate",
      outcomes: [
        "Apply every Jakarta validation annotation",
        "Trigger validation with @Valid and @Validated",
        "Write a custom database-backed validator",
        "Validate nested objects and collections",
      ],
      blocks: [
        {
          type: "intro",
          text: "Add spring-boot-starter-validation and Jakarta Bean Validation guards every entry point. The rule: validate as early as possible (the controller boundary) so bad data never reaches your service, let alone the database.",
        },
        { type: "heading", text: "The full annotation toolbox" },
        {
          type: "code",
          title: "Strings, numbers, dates, booleans, collections",
          code: `public record CreateUserRequest(

    // ── Strings ──
    @NotBlank(message = "Name is required")          // null, "", "  " all rejected
    @Size(min = 2, max = 100)                        // length bounds
    String name,

    @NotBlank @Email String email,

    @Pattern(regexp = "^\\\\+?[0-9]{10,15}$",
             message = "Invalid phone number")
    String phone,

    // ── Numbers ──
    @Min(0) @Max(150) int age,
    @Positive double salary,                          // > 0
    @PositiveOrZero double bonus,                     // >= 0
    @DecimalMin(value = "0.0", inclusive = false)     // strictly greater
    @DecimalMax("4.0") double gpa,
    @Digits(integer = 6, fraction = 2) BigDecimal price,

    // ── Dates ──
    @Past LocalDate birthDate,
    @PastOrPresent LocalDateTime registeredAt,
    @Future LocalDate expiryDate,

    // ── Boolean / Collection ──
    @AssertTrue boolean termsAccepted,
    @NotEmpty @Size(max = 10) List<String> tags
) {}`,
        },
        { type: "heading", text: "Trigger it — @Valid does the work" },
        {
          type: "code",
          title: "Validation fires before your method runs",
          code: `@PostMapping
public ResponseEntity<?> create(@Valid @RequestBody CreateUserRequest req) {
    // If ANY constraint fails → MethodArgumentNotValidException
    // → GlobalExceptionHandler → 400 + per-field messages.
    // This method body NEVER sees invalid data.
}

// Nested objects need @Valid to cascade:
public record CreateOrderRequest(
    @NotNull Long userId,
    @NotEmpty List<@Valid OrderItemRequest> items,   // validate EACH item
    @Valid @NotNull AddressRequest shippingAddress   // validate nested object
) {}`,
        },
        { type: "heading", text: "Custom validator — check the database" },
        {
          type: "code",
          title: "@UniqueEmail in three steps",
          code: `// 1. Define the annotation
@Target(ElementType.FIELD)
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = UniqueEmailValidator.class)
public @interface UniqueEmail {
    String message() default "Email already registered";
    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};
}

// 2. Implement the check
@Component
public class UniqueEmailValidator
        implements ConstraintValidator<UniqueEmail, String> {

    private final UserRepository repo;
    public UniqueEmailValidator(UserRepository repo) { this.repo = repo; }

    @Override
    public boolean isValid(String email, ConstraintValidatorContext ctx) {
        return email != null && !repo.existsByEmail(email);
    }
}

// 3. Use it like any built-in:
@UniqueEmail @Email @NotBlank
String email;`,
        },
        {
          type: "callout",
          variant: "tip",
          title: "@NotNull vs @NotEmpty vs @NotBlank",
          text: "@NotNull forbids null only. @NotEmpty forbids null and empty string (and empty collections). @NotBlank forbids null, empty AND whitespace-only — the right choice for required text. When in doubt: @NotBlank.",
        },
      ],
      takeaways: [
        "Validate at the controller boundary with @Valid — services stay clean",
        "@NotBlank for text, @Min/@Max numbers, @Past/@Future dates, @Pattern for formats",
        "Custom ConstraintValidator can hit the database (e.g., @UniqueEmail)",
        "Cascade into nested objects and collection elements with @Valid",
      ],
    },
    {
      id: 15,
      title: "Database Relationships",
      subtitle: "OneToMany, ManyToMany & the N+1 trap",
      minutes: 40,
      level: "Intermediate",
      outcomes: [
        "Model One-to-Many and Many-to-One correctly",
        "Model Many-to-Many with a join table",
        "Choose fetch types and cascade rules safely",
        "Avoid the N+1 query problem",
      ],
      blocks: [
        {
          type: "intro",
          text: "Relationships are where JPA earns its keep — and where beginners get burned. The rules that keep you safe: the child owns the foreign key, always fetch LAZY, cascade only where ownership is true, and know what N+1 is before it hits your production logs.",
        },
        { type: "heading", text: "One-to-Many / Many-to-One — the workhorse" },
        {
          type: "code",
          title: "One Department has many Employees",
          code: `@Entity
public class Department {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String name;

    @OneToMany(mappedBy = "department",          // field on the OWNING side
               cascade = CascadeType.ALL,         // dept delete → emps delete
               orphanRemoval = true)              // remove from list → DELETE row
    private List<Employee> employees = new ArrayList<>();

    public void addEmployee(Employee e) {         // keeps BOTH sides in sync
        employees.add(e);
        e.setDepartment(this);
    }
}

@Entity
public class Employee {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String name;

    @ManyToOne(fetch = FetchType.LAZY)            // OWNING side (has the FK)
    @JoinColumn(name = "department_id")
    private Department department;
}

-- employees table holds department_id — the child always owns the key`,
        },
        { type: "heading", text: "Many-to-Many — via a join table" },
        {
          type: "code",
          title: "Students ↔ Courses",
          code: `@Entity
public class Student {
    @ManyToMany(cascade = {CascadeType.PERSIST, CascadeType.MERGE})
    @JoinTable(
        name = "student_course",                     // join table name
        joinColumns = @JoinColumn(name = "student_id"),
        inverseJoinColumns = @JoinColumn(name = "course_id"))
    private Set<Course> courses = new HashSet<>();
}

@Entity
public class Course {
    @ManyToMany(mappedBy = "courses")     // Student owns the mapping
    private Set<Student> students = new HashSet<>();
}

-- Creates three tables: students, courses, student_course(student_id, course_id)
-- NOTE: never CascadeType.REMOVE here — deleting a student must NOT delete courses!`,
        },
        { type: "heading", text: "One-to-One — User & Profile" },
        {
          type: "code",
          title: "Shared key, both sides lazily loaded",
          code: `@Entity
public class User {
    @OneToOne(cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @JoinColumn(name = "profile_id")
    private Profile profile;
}

@Entity
public class Profile {
    @OneToOne(mappedBy = "profile", fetch = FetchType.LAZY)
    private User user;
}`,
        },
        { type: "heading", text: "Fetch & Cascade cheat-sheet" },
        {
          type: "points",
          points: [
            { label: "FetchType.LAZY", text: "Load relations only when accessed. Correct default — @OneToMany/@ManyToMany default to it; override @ManyToOne/@OneToOne which default to EAGER." },
            { label: "FetchType.EAGER", text: "Loads relations immediately — silent performance killer on big datasets. Avoid unless trivial." },
            { label: "CascadeType.ALL", text: "Persist/update/delete children with the parent — right for true ownership (Order → OrderItems)." },
            { label: "orphanRemoval = true", text: "Child removed from the collection gets DELETEd from the DB." },
          ],
        },
        { type: "heading", text: "The N+1 problem — know your enemy" },
        {
          type: "code",
          title: "1 query becomes 101",
          code: `List<Department> depts = repo.findAll();         // 1 query
for (Department d : depts) {
    d.getEmployees().size();                        // +1 query PER department!
}
// 100 departments → 101 queries → your DB cries.

// FIX 1 — JOIN FETCH: pull everything in ONE query
@Query("SELECT d FROM Department d LEFT JOIN FETCH d.employees")
List<Department> findAllWithEmployees();

// FIX 2 — EntityGraph
@EntityGraph(attributePaths = "employees")
List<Department> findAll();`,
        },
      ],
      takeaways: [
        "Child table owns the foreign key; parent side uses mappedBy",
        "LAZY everywhere; JOIN FETCH when you know you'll need the relation",
        "Cascade REMOVE only for true parent-child ownership — never on ManyToMany",
        "N+1: the silent killer. Fix with JOIN FETCH or @EntityGraph",
      ],
    },
    {
      id: 16,
      title: "Pagination & Sorting",
        subtitle: "Never return 50,000 rows again",
      minutes: 20,
      level: "Intermediate",
      outcomes: [
        "Use Pageable and Page in repositories",
        "Build a clean paginated API response",
        "Sort by multiple columns in both directions",
      ],
      blocks: [
        {
          type: "intro",
          text: "Returning every row of a table will melt your server the day you get real data. Pagination is free in Spring Data — Pageable goes in, Page comes out, with total counts included.",
        },
        {
          type: "code",
          title: "Service + Controller — the whole pattern",
          code: `// Repository: JpaRepository already supports it. Nothing to add.

// SERVICE
public Page<Student> getPage(int page, int size, String sortBy, String dir) {
    Sort sort = dir.equalsIgnoreCase("desc")
        ? Sort.by(sortBy).descending()
        : Sort.by(sortBy).ascending();

    return repository.findAll(PageRequest.of(page, size, sort));
}

// CONTROLLER — clean response shape for the frontend
@GetMapping
public Map<String, Object> getStudents(
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size,
        @RequestParam(defaultValue = "id") String sortBy,
        @RequestParam(defaultValue = "asc") String direction) {

    Page<Student> p = service.getPage(page, size, sortBy, direction);
    return Map.of(
        "items",       p.getContent(),
        "currentPage", p.getNumber(),
        "totalItems",  p.getTotalElements(),
        "totalPages",  p.getTotalPages(),
        "hasNext",     p.hasNext(),
        "hasPrevious", p.hasPrevious()
    );
}`,
        },
        {
          type: "code",
          title: "Request & response",
          code: `GET /api/students?page=1&size=5&sortBy=firstName&direction=asc

{
  "items": [ /* 5 students */ ],
  "currentPage": 1,
  "totalItems": 47,
  "totalPages": 10,
  "hasNext": true,
  "hasPrevious": true
}

// Multi-column sort, straight from the repo:
repository.findAll(Sort.by("lastName").ascending()
                       .and(Sort.by("firstName").ascending()));

// Derived queries paginate too:
Page<Student> findByStatus(Status status, Pageable pageable);`,
        },
        {
          type: "callout",
          variant: "warn",
          text: "Page numbers are ZERO-based: page=0 is the first page. Document this for your frontend team — it's the #1 pagination support question.",
        },
      ],
      takeaways: [
        "PageRequest.of(page, size, sort) in → Page<T> out, totals included",
        "Return items + currentPage + totalPages + hasNext/hasPrevious",
        "Derived queries accept Pageable and return Page automatically",
        "Pages are zero-based — page=0 is first",
      ],
    },
    {
      id: 17,
      title: "Custom Queries — JPQL & Native SQL",
      subtitle: "When method names aren't enough",
      minutes: 30,
      level: "Intermediate",
      outcomes: [
        "Write JPQL with @Query",
        "Write native SQL when needed",
        "Execute UPDATE/DELETE with @Modifying",
        "Choose the right query style per situation",
      ],
      blocks: [
        {
          type: "intro",
          text: "Derived method names cover ~70% of queries. For the rest — joins, aggregations, subqueries — you annotate with JPQL (entity-oriented) or native SQL (database-oriented). Know all three levels and when to climb them.",
        },
        { type: "heading", text: "JPQL — queries over your entities" },
        {
          type: "code",
          title: "Uses CLASS and FIELD names, not table/column names",
          code: `@Query("SELECT s FROM Student s WHERE s.email = :email")
Optional<Student> findByEmail(@Param("email") String email);

@Query("""SELECT s FROM Student s
          WHERE s.firstName LIKE %:kw% OR s.lastName LIKE %:kw%""")
List<Student> search(@Param("kw") String keyword);

@Query("SELECT AVG(s.age) FROM Student s")
Double averageAge();

// Join across relationships without N+1:
@Query("""SELECT s FROM Student s
          JOIN FETCH s.enrollments e
          WHERE e.course.title = :title""")
List<Student> findEnrolledIn(@Param("title") String courseTitle);`,
        },
        { type: "heading", text: "Native SQL — full database power" },
        {
          type: "code",
          title: "Real table/column names, nativeQuery = true",
          code: `@Query(value = "SELECT * FROM students WHERE age > :age",
       nativeQuery = true)
List<Student> findOlderThanNative(@Param("age") int age);

@Query(value = """
       SELECT * FROM students s
       ORDER BY s.created_at DESC LIMIT :limit""",
       nativeQuery = true)
List<Student> findRecent(@Param("limit") int limit);

// Use native when: DB-specific functions, complex reports,
// performance-tuned queries a DBA hands you.`,
        },
        { type: "heading", text: "Modifying queries — UPDATE & DELETE" },
        {
          type: "code",
          title: "@Modifying + @Transactional required",
          code: `@Modifying
@Transactional
@Query("UPDATE Student s SET s.email = :email WHERE s.id = :id")
int updateEmail(@Param("id") Long id, @Param("email") String email);

@Modifying
@Transactional
@Query("DELETE FROM Student s WHERE s.status = 'SUSPENDED'")
int deleteSuspended();    // returns rows affected`,
        },
        { type: "heading", text: "The three levels — decision guide" },
        {
          type: "points",
          points: [
            { label: "1. Derived names", text: "findByStatusAndAgeGreaterThan — first choice, refactor-safe." },
            { label: "2. JPQL @Query", text: "Joins, aggregates, LIKE — portable across databases, still entity-based." },
            { label: "3. Native SQL", text: "DB-specific features or hand-tuned performance queries — last resort, not portable." },
          ],
        },
      ],
      takeaways: [
        "JPQL talks to entities and fields; native SQL talks to tables and columns",
        "@Modifying + @Transactional are mandatory for UPDATE/DELETE queries",
        "JOIN FETCH inside JPQL solves N+1 elegantly",
        "Climb only as high as needed: derived → JPQL → native",
      ],
    },
    {
      id: 18,
      title: "Logging — See What Your App Is Doing",
      subtitle: "SLF4J + Logback, levels and patterns",
      minutes: 15,
      level: "Intermediate",
      outcomes: [
        "Log with SLF4J (and Lombok @Slf4j)",
        "Pick the right level for each message",
        "Configure logging per package and to files",
      ],
      blocks: [
        {
          type: "intro",
          text: "System.out.println is not logging. Real logging gives you levels, timestamps, class names, and per-package control — so in production you can turn your code's verbosity up or down without redeploying.",
        },
        {
          type: "code",
          title: "The pattern for every service",
          code: `@Service
public class StudentService {

    private static final Logger log =
        LoggerFactory.getLogger(StudentService.class);

    public Student create(Student s) {
        log.info("Creating student email={}", s.getEmail());   // {} = placeholder
        try {
            return repository.save(s);
        } catch (DataIntegrityViolationException e) {
            log.error("Failed to create student: {}", e.getMessage(), e);
            throw new DuplicateResourceException("Email exists");
        }
    }
}

// With Lombok it shrinks to:
@Slf4j
@Service
public class StudentService {
    // log.info / log.warn / log.error — ready to use, zero setup
}`,
        },
        { type: "heading", text: "The five levels — when to use each" },
        {
          type: "points",
          points: [
            { label: "TRACE", text: "Hyper-detailed flow: loop iterations, method entry/exit. Off in prod." },
            { label: "DEBUG", text: "Diagnosis detail: SQL params, cache hits. On in dev, off in prod." },
            { label: "INFO", text: "Business events: user registered, order placed, app started. ON in prod." },
            { label: "WARN", text: "Unexpected but handled: retry succeeded, deprecated API used." },
            { label: "ERROR", text: "Failures needing attention: external API down, payment failed." },
          ],
        },
        {
          type: "code",
          title: "application.properties",
          code: `logging.level.root=INFO
logging.level.com.example.myapp=DEBUG        # YOUR code is chatty
logging.level.org.hibernate.SQL=DEBUG        # show generated SQL
logging.level.org.springframework.security=DEBUG   # debug auth issues

logging.file.name=logs/app.log               # also write to a file
logging.file.max-size=10MB
logging.file.max-history=30

# PROD: root=WARN, com.example=INFO, no DEBUG — keep logs useful & cheap`,
        },
        {
          type: "callout",
          variant: "mistake",
          text: "Never log passwords, tokens, or full card numbers. Mask PII. Logs leak into aggregators, dashboards and screenshot-sharing — treat them as semi-public.",
        },
      ],
      takeaways: [
        "SLF4J placeholder logging: log.info(\"User {} logged in\", name)",
        "INFO for business events, DEBUG for diagnosis, ERROR for failures",
        "Per-package levels: verbose for your code, quiet for frameworks",
        "Never log secrets or PII",
      ],
    },
    {
      id: 19,
      title: "Profiles — dev, test, prod",
      subtitle: "One codebase, three personalities",
      minutes: 20,
      level: "Intermediate",
      outcomes: [
        "Structure profile-specific config files",
        "Activate profiles three different ways",
        "Swap beans per environment with @Profile",
      ],
      blocks: [
        {
          type: "intro",
          text: "Your laptop, the CI server and production need different databases, logging levels and behaviors. Profiles let one JAR morph per environment — without a single code change.",
        },
        { type: "heading", text: "The file naming convention" },
        {
          type: "code",
          title: "Profile files override the base file",
          code: `application.properties          ← ALWAYS loaded (shared defaults)
application-dev.properties      ← loaded when profile = dev
application-test.properties     ← loaded when profile = test
application-prod.properties     ← loaded when profile = prod

# ── application-dev.properties ──
spring.datasource.url=jdbc:h2:mem:devdb
spring.h2.console.enabled=true
spring.jpa.hibernate.ddl-auto=create-drop
spring.jpa.show-sql=true
logging.level.com.example=DEBUG

# ── application-prod.properties ──
spring.datasource.url=jdbc:mysql://prod-host:3306/appdb
spring.datasource.username=\${DB_USER}
spring.datasource.password=\${DB_PASS}
spring.h2.console.enabled=false
spring.jpa.hibernate.ddl-auto=validate
spring.jpa.show-sql=false
logging.level.com.example=INFO`,
        },
        { type: "heading", text: "Three ways to activate" },
        {
          type: "code",
          title: "Pick one — highest priority wins",
          code: `# 1. In application.properties (default for local dev)
spring.profiles.active=dev

# 2. Command line (overrides everything — how prod does it)
java -jar app.jar --spring.profiles.active=prod

# 3. Environment variable (containers, CI)
export SPRING_PROFILES_ACTIVE=prod`,
        },
        { type: "heading", text: "Swapping BEANS per environment" },
        {
          type: "code",
          title: "@Profile — different behavior, same interface",
          code: `public interface EmailService { void send(String to, String body); }

@Service @Profile("dev")            // exists only in dev
public class FakeEmailService implements EmailService {
    public void send(String to, String body) {
        log.info("FAKE EMAIL to {}: {}", to, body);   // just logs
    }
}

@Service @Profile("prod")           // exists only in prod
public class SmtpEmailService implements EmailService {
    public void send(String to, String body) {
        // actually sends via SMTP
    }
}

// Every consumer just injects EmailService — Spring picks
// the implementation that matches the ACTIVE profile. That's
// polymorphism + DI + profiles working as one.`,
        },
        {
          type: "callout",
          variant: "tip",
          title: "Seed data only in dev",
          text: "Combine profiles with CommandLineRunner: a @Profile(\"dev\") DataSeeder bean that inserts sample students on startup — instant realistic data while developing, absent in production.",
        },
      ],
      takeaways: [
        "application-{profile}.properties overrides the base file for that profile",
        "Activate via properties, --spring.profiles.active, or SPRING_PROFILES_ACTIVE env var",
        "@Profile(\"dev\"|\"prod\") swaps whole bean implementations per environment",
        "prod: real DB via env vars, validate schema, INFO logs, consoles off",
      ],
    },
  ],
};
