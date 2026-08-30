import { Part } from "./types";

export const part2b: Partial<Part> = {
  chapters: [
    {
      id: 10,
      title: "Services — the Business Logic Layer",
      subtitle: "The brain of your application",
      minutes: 30,
      level: "Beginner",
      outcomes: [
        "Write a production-grade @Service class",
        "Apply transactions correctly",
        "Enforce business rules (uniqueness, state transitions)",
        "Decide between interface + impl vs plain class",
      ],
      blocks: [
        {
          type: "intro",
          text: "The service layer is where your application earns its money: rules, decisions, calculations and orchestration. Controllers translate HTTP; repositories translate SQL; services think. Everything in this chapter is a pattern you'll repeat in every project.",
        },
        { type: "heading", text: "A complete production service" },
        {
          type: "code",
          title: "service/StudentService.java",
          code: `@Service
@Transactional(readOnly = true)          // default for the whole class: fast reads
public class StudentService {

    private static final Logger log = LoggerFactory.getLogger(StudentService.class);

    private final StudentRepository repository;
    private final StudentMapper mapper;

    public StudentService(StudentRepository repository, StudentMapper mapper) {
        this.repository = repository;
        this.mapper = mapper;
    }

    public List<StudentResponse> getAll() {
        return repository.findAll()
                .stream().map(mapper::toResponse).toList();
    }

    public StudentResponse getById(Long id) {
        Student s = repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Student", "id", id));
        return mapper.toResponse(s);
    }

    @Transactional                          // override: this one WRITES
    public StudentResponse create(CreateStudentRequest req) {
        if (repository.existsByEmail(req.getEmail())) {
            throw new DuplicateResourceException("Email already registered");
        }
        Student saved = repository.save(mapper.toEntity(req));
        log.info("Created student id={} email={}", saved.getId(), saved.getEmail());
        return mapper.toResponse(saved);
    }

    @Transactional
    public void delete(Long id) {
        Student s = repository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Student", "id", id));
        repository.delete(s);
    }
}`,
        },
        { type: "heading", text: "What business logic actually looks like" },
        {
          type: "list",
          title: "Real rules that belong here (never in controllers)",
          items: [
            "Uniqueness: reject duplicate emails/usernames before insert",
            "State machines: an order can go PAID → SHIPPED but never SHIPPED → PENDING",
            "Derived values: total = Σ items × price − discount + tax",
            "Cross-entity rules: can’t enroll more than 6 courses per semester",
            "Side effects: after creating an order → reduce stock, send email, write audit log",
            "Authorization-adjacent checks: users may only edit THEIR own posts",
          ],
        },
        { type: "heading", text: "Interface + Impl — do you need it?" },
        {
          type: "code",
          title: "Both styles are valid — be consistent",
          code: `// Style A (Common in enterprise): interface + implementation
public interface StudentService {
    StudentResponse getById(Long id);
}

@Service
public class StudentServiceImpl implements StudentService {
    public StudentResponse getById(Long id) { ... }
}

// Style B (Modern default): just the class
@Service
public class StudentService {
    public StudentResponse getById(Long id) { ... }
}

// Verdict: for a single implementation, Style B is simpler and every
// modern Spring guide uses it. Add an interface when you genuinely
// have 2+ implementations or strict API contracts (large teams).`,
        },
        {
          type: "callout",
          variant: "warn",
          title: "Fat service smell",
          text: "When one service grows past ~300 lines, it's doing multiple jobs. Split by domain capability: OrderService → OrderPricingService, OrderFulfillmentService, OrderNotificationService. Small services are testable services.",
        },
      ],
      takeaways: [
        "Services own ALL business rules; controllers stay thin translators",
        "Class-level @Transactional(readOnly = true), override on write methods",
        "Constructor-inject repositories and mappers; throw domain exceptions",
        "Plain @Service class is the modern default; interfaces when you really have variants",
      ],
    },
    {
      id: 11,
      title: "Controllers — the REST API Layer",
      subtitle: "HTTP in, JSON out — nothing else",
      minutes: 35,
      level: "Beginner",
      outcomes: [
        "Build a full CRUD REST controller",
        "Use ResponseEntity to control status codes",
        "Document real request/response flows",
        "Design clean REST URLs",
      ],
      blocks: [
        {
          type: "intro",
          text: "The controller is your API's front door. Its entire job: receive HTTP, validate shape, delegate to the service, shape the response. Thin controllers are a hallmark of senior code — the moment you see an `if` with business meaning in a controller, something is misplaced.",
        },
        { type: "heading", text: "REST conventions you must follow" },
        {
          type: "code",
          title: "URLs name RESOURCES (nouns), methods are the VERBS",
          code: `GET     /api/students           → list students            → 200 OK
GET     /api/students/42        → one student              → 200 / 404
POST    /api/students           → create                   → 201 CREATED
PUT     /api/students/42        → full replace             → 200
PATCH   /api/students/42        → partial update           → 200
DELETE  /api/students/42        → remove                   → 204 NO CONTENT

GET     /api/students/42/courses     → nested resource
GET     /api/students/search?name=jo&page=0  → filters via query params

// ✗ BAD:  /api/getStudents  /api/createStudent  /api/deleteStudent?id=5
// The HTTP method already says the verb — don't repeat it in the URL.`,
        },
        { type: "heading", text: "The complete CRUD controller" },
        {
          type: "code",
          title: "controller/StudentController.java",
          code: `@RestController
@RequestMapping("/api/v1/students")
public class StudentController {

    private final StudentService service;
    public StudentController(StudentService service) { this.service = service; }

    @GetMapping
    public ResponseEntity<ApiResponse<List<StudentResponse>>> getAll(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(                       // 200
            ApiResponse.success(service.getPage(page, size)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<StudentResponse>> getOne(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(service.getById(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<StudentResponse>> create(
            @Valid @RequestBody CreateStudentRequest req) {
        return ResponseEntity
                .status(HttpStatus.CREATED)             // 201
                .body(ApiResponse.success("Student created", service.create(req)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<StudentResponse>> update(
            @PathVariable Long id,
            @Valid @RequestBody UpdateStudentRequest req) {
        return ResponseEntity.ok(ApiResponse.success(service.update(id, req)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();      // 204
    }
}`,
        },
        { type: "heading", text: "Testing it with curl / Postman" },
        {
          type: "code",
          title: "terminal",
          code: `curl -X POST http://localhost:8080/api/v1/students \\
  -H "Content-Type: application/json" \\
  -d '{"firstName":"Ada","lastName":"Lovelace","email":"ada@dev.io","age":22}'

# → 201
# {"success":true,"message":"Student created",
#  "data":{"id":1,"fullName":"Ada Lovelace","email":"ada@dev.io"},
#  "timestamp":"2024-01-15T10:30:00"}

curl http://localhost:8080/api/v1/students/1        # GET one → 200
curl -X DELETE http://localhost:8080/api/v1/students/1    # → 204`,
        },
        {
          type: "callout",
          variant: "info",
          title: "Where do 404s come from?",
          text: "The service throws ResourceNotFoundException — the GlobalExceptionHandler (Chapter 13) converts it to a 404 JSON response. The controller never catches anything. Clean separation: happy path in controller, sad path in the advice.",
        },
      ],
      takeaways: [
        "Controllers translate HTTP ↔ Java and nothing more",
        "ResponseEntity gives full control of status + body (201 create, 204 delete)",
        "Nouns in URLs, verbs in HTTP methods, versions in the base path (/api/v1)",
        "Never catch exceptions for flow control — let @RestControllerAdvice handle them",
      ],
    },
    {
      id: 12,
      title: "DTOs & Mappers — the Production Pattern",
      subtitle: "Never expose your entities. Ever.",
      minutes: 30,
      level: "Intermediate",
      outcomes: [
        "Explain why entities must not leak to the API",
        "Design request and response DTOs",
        "Wrap every response in a consistent envelope",
        "Convert with mappers (manual, records, MapStruct)",
      ],
      blocks: [
        {
          type: "intro",
          text: "Your entity has password, internal flags, and lazy relationships — none of which the client should see. A DTO (Data Transfer Object) is a purpose-built view of your data: one shape for what comes IN (request), another for what goes OUT (response). This single habit separates junior APIs from production APIs.",
        },
        { type: "heading", text: "Why not just return the entity?" },
        {
          type: "list",
          items: [
            "Security: password hashes and internal fields leak into JSON",
            "Coupling: rename a column → every API consumer breaks",
            "Lazy loading pain: serializing JPA relationships triggers LazyInitializationException or infinite loops (Student → courses → student → …)",
            "Over-fetching: the list view needs 3 fields; the entity drags 20 + relationships",
            "No input separation: the ID field should be ignored on create but returned on read — impossible with one class",
          ],
        },
        { type: "heading", text: "The three DTO types" },
        {
          type: "code",
          title: "dto/request + dto/response — with Java records",
          code: `// What the client SENDS (validated at the door)
public record CreateStudentRequest(
    @NotBlank @Size(min = 2, max = 50) String firstName,
    @NotBlank String lastName,
    @NotBlank @Email String email,
    @Min(1) @Max(150) int age
) {}

// What the client RECEIVES — notice: NO password, NO internal flags,
// plus computed extras like fullName
public record StudentResponse(
    Long id,
    String fullName,
    String email,
    int age
) {}

// The envelope EVERY response shares → frontend always knows the shape
public record ApiResponse<T>(
    boolean success,
    String message,
    T data,
    LocalDateTime timestamp
) {
    public static <T> ApiResponse<T> success(T data) {
        return new ApiResponse<>(true, "Success", data, LocalDateTime.now());
    }
    public static <T> ApiResponse<T> success(String msg, T data) {
        return new ApiResponse<>(true, msg, data, LocalDateTime.now());
    }
}`,
        },
        { type: "heading", text: "The mapper — one place owns the conversion" },
        {
          type: "code",
          title: "dto/mapper/StudentMapper.java",
          code: `@Component
public class StudentMapper {

    public Student toEntity(CreateStudentRequest req) {
        Student s = new Student();
        s.setFirstName(req.firstName());
        s.setLastName(req.lastName());
        s.setEmail(req.email());
        s.setAge(req.age());
        return s;
    }

    public StudentResponse toResponse(Student s) {
        return new StudentResponse(
            s.getId(),
            s.getFirstName() + " " + s.getLastName(),   // computed
            s.getEmail(),
            s.getAge()
        );
    }
}

// In the controller/service:
List<StudentResponse> out = students.stream()
    .map(mapper::toResponse)
    .toList();`,
        },
        {
          type: "code",
          title: "What the client actually receives",
          code: `// GET /api/v1/students/1
{
  "success": true,
  "message": "Success",
  "data": {
    "id": 1,
    "fullName": "Ada Lovelace",
    "email": "ada@dev.io",
    "age": 22
  },
  "timestamp": "2024-01-15T10:30:00"
}`,
        },
        {
          type: "callout",
          variant: "tip",
          title: "MapStruct for big projects",
          text: "Manual mappers are perfect up to ~10 entities. Beyond that, look at MapStruct: it generates type-safe mapper implementations at compile time from an interface — zero reflection, zero runtime cost.",
        },
      ],
      takeaways: [
        "Entities stay inside the service layer; DTOs cross the HTTP boundary",
        "Request DTOs validate input; Response DTOs shape output (no secrets!)",
        "A uniform ApiResponse envelope makes frontend integration trivial",
        "Java records make DTOs one-liners; start manual, scale to MapStruct",
      ],
    },
    {
      id: 13,
      title: "Exception Handling — Production Level",
      subtitle: "One handler to catch them all",
      minutes: 30,
      level: "Intermediate",
      outcomes: [
        "Create meaningful custom exceptions",
        "Centralize handling with @RestControllerAdvice",
        "Return consistent error JSON for every failure",
        "Map validation errors to per-field messages",
      ],
      blocks: [
        {
          type: "intro",
          text: "Without a strategy, every endpoint returns a different error shape and stack traces leak to clients. The production pattern: throw small, meaningful custom exceptions from your services, and convert them to clean JSON in ONE global place.",
        },
        { type: "heading", text: "Step 1 — custom exceptions that explain themselves" },
        {
          type: "code",
          title: "exception/ResourceNotFoundException.java",
          code: `public class ResourceNotFoundException extends RuntimeException {
    public ResourceNotFoundException(String resource, String field, Object value) {
        super(String.format("%s not found with %s: '%s'", resource, field, value));
    }
}
// throw new ResourceNotFoundException("Student", "id", 42);
//   → "Student not found with id: '42'"

public class DuplicateResourceException extends RuntimeException {
    public DuplicateResourceException(String msg) { super(msg); }
}

public class BadRequestException extends RuntimeException {
    public BadRequestException(String msg) { super(msg); }
}`,
        },
        { type: "heading", text: "Step 2 — a consistent error payload" },
        {
          type: "code",
          title: "exception/ErrorDetails.java",
          code: `public record ErrorDetails(
    LocalDateTime timestamp,
    int status,
    String error,
    String message,
    String path,
    Map<String, String> validationErrors   // filled for @Valid failures
) {
    public static ErrorDetails of(int status, String error, String msg, String path) {
        return new ErrorDetails(LocalDateTime.now(), status, error, msg, path, null);
    }
}`,
        },
        { type: "heading", text: "Step 3 — the global handler" },
        {
          type: "code",
          title: "exception/GlobalExceptionHandler.java",
          code: `@RestControllerAdvice                    // applies to EVERY controller
public class GlobalExceptionHandler {

    @ExceptionHandler(ResourceNotFoundException.class)          // 404
    public ResponseEntity<ErrorDetails> notFound(
            ResourceNotFoundException ex, WebRequest req) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
            .body(ErrorDetails.of(404, "Not Found", ex.getMessage(),
                                  req.getDescription(false)));
    }

    @ExceptionHandler(DuplicateResourceException.class)         // 409
    public ResponseEntity<ErrorDetails> duplicate(
            DuplicateResourceException ex, WebRequest req) {
        return ResponseEntity.status(HttpStatus.CONFLICT)
            .body(ErrorDetails.of(409, "Conflict", ex.getMessage(),
                                  req.getDescription(false)));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)    // 400 from @Valid
    public ResponseEntity<ErrorDetails> validation(
            MethodArgumentNotValidException ex, WebRequest req) {
        Map<String, String> fields = new HashMap<>();
        ex.getBindingResult().getFieldErrors().forEach(fe ->
            fields.put(fe.getField(), fe.getDefaultMessage()));

        ErrorDetails body = new ErrorDetails(LocalDateTime.now(), 400,
            "Validation Failed", "Input validation failed",
            req.getDescription(false), fields);
        return ResponseEntity.badRequest().body(body);
    }

    @ExceptionHandler(Exception.class)                          // 500 — safety net
    public ResponseEntity<ErrorDetails> generic(Exception ex, WebRequest req) {
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
            .body(ErrorDetails.of(500, "Internal Server Error",
                "Something went wrong",            // don't leak internals!
                req.getDescription(false)));
    }
}`,
        },
        { type: "heading", text: "What clients now receive" },
        {
          type: "code",
          title: "Every error, one beautiful shape",
          code: `// POST /api/students with bad body → 400
{
  "timestamp": "2024-01-15T10:30:00",
  "status": 400,
  "error": "Validation Failed",
  "message": "Input validation failed",
  "path": "uri=/api/students",
  "validationErrors": {
    "firstName": "First name is required",
    "email": "Invalid email format",
    "age": "Age must be at least 1"
  }
}

// GET /api/students/999 → 404
{ "status": 404, "error": "Not Found",
  "message": "Student not found with id: '999'", ... }`,
        },
        {
          type: "callout",
          variant: "mistake",
          title: "Anti-patterns to avoid",
          text: "Returning ResponseEntity with try/catch in every controller (duplication), catching Exception and returning null (silent failures), and exposing ex.getMessage() from unknown exceptions (may leak SQL/table names to clients).",
        },
      ],
      takeaways: [
        "Throw specific RuntimeExceptions from services; translate ONCE in @RestControllerAdvice",
        "404 not found · 409 duplicate · 400 validation · 500 everything else",
        "@Valid failures become a clean field → message map for forms",
        "Never leak stack traces or internal messages to clients",
      ],
    },
  ],
};
