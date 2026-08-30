import { Part } from "./types";

export const part1: Part = {
  id: 1,
  tag: "PART 1",
  title: "Foundations",
  tagline: "Know what Spring Boot actually is before writing a line of it.",
  description:
    "Why Spring Boot exists, the Java & OOP you must master first, how Dependency Injection and the IoC container really work, every core annotation, and how Maven dependency management saves your sanity.",
  accent: "#8bd450",
  chapters: [
    {
      id: 1,
      title: "What is Spring Boot & Why It Exists",
      subtitle: "The 5-minute setup that used to take 3 days",
      minutes: 20,
      level: "Beginner",
      outcomes: [
        "Explain the problem Spring Boot solves",
        "Name the 5 key principles of Spring Boot",
        "Map the Spring ecosystem layers",
        "Create and run your first application",
      ],
      blocks: [
        {
          type: "intro",
          text: "Before you write a single @RestController, you need to understand WHY Spring Boot exists. In 2013, building a simple Java web app took days of XML configuration, manual server installation and dependency-hell debugging. Spring Boot turned that into 5 minutes.",
        },
        { type: "heading", text: "The world before Spring Boot" },
        {
          type: "list",
          items: [
            "Download and install a Tomcat server manually",
            "Write 100+ lines of XML configuration",
            "Configure database connections by hand",
            "Set up each library individually and pray versions don't conflict",
            "Package WAR files and deploy them to external servers",
            "Write boilerplate code for the most basic things",
          ],
        },
        {
          type: "code",
          title: "SPRING BOOT = Spring Framework + Auto Config + Embedded Server + Defaults",
          code: `// WITHOUT Spring Boot                          // WITH Spring Boot
// ─────────────────────                          // ─────────────────
// You:    "I want a web app"                     // You: "I want a web app"
// Java:   "Configure 47 XML files,               // Spring Boot: "Add one starter,
//          download Tomcat, resolve              //  write one annotation.
//          200 dependency versions..."           //  I handle the rest."
// You:    3 days later, still configuring        // You: 5 minutes later, it's running

@SpringBootApplication
public class MyApp {
    public static void main(String[] args) {
        SpringApplication.run(MyApp.class, args);
    }
}`,
        },
        { type: "heading", text: "The 5 principles that make it magic" },
        {
          type: "points",
          points: [
            {
              label: "1 · Auto-Configuration",
              text: "Spring Boot inspects your classpath and configures everything automatically. Added spring-boot-starter-web? Tomcat and Spring MVC are wired for you. Added spring-boot-starter-data-jpa? Hibernate and a connection pool appear.",
            },
            {
              label: "2 · Starter Dependencies",
              text: "Instead of adding 20 individual libraries you add ONE starter. spring-boot-starter-web = Tomcat + Spring MVC + Jackson (JSON) + validation — all with compatible versions.",
            },
            {
              label: "3 · Embedded Server",
              text: "Tomcat lives INSIDE your application. No external server to install. Your app ships as a plain JAR you run with java -jar myapp.jar.",
            },
            {
              label: "4 · Opinionated Defaults",
              text: "Sensible defaults that work for 90% of cases. You can override anything — but you rarely need to touch it on day one.",
            },
            {
              label: "5 · Production Ready",
              text: "Health checks, metrics and monitoring come built in via Actuator. Your app is ready for real traffic from the first commit.",
            },
          ],
        },
        { type: "heading", text: "The Spring ecosystem, visualized" },
        {
          type: "diagram",
          title: "Where Spring Boot sits",
          code: `┌───────────────────────────────────────────────────┐
│                 SPRING BOOT                       │
│   (auto-configuration + embedded server)          │
│                                                   │
│  ┌──────────┐  ┌───────────┐  ┌──────────────┐    │
│  │ Spring   │  │ Spring    │  │ Spring       │    │
│  │ MVC(web) │  │ Data JPA  │  │ Security     │    │
│  └──────────┘  │ (database)│  │ (auth & JWT) │    │
│  ┌──────────┐  └───────────┘  └──────────────┘    │
│  │ Spring   │  ┌───────────┐  ┌──────────────┐    │
│  │ AOP      │  │ Spring    │  │ Spring Batch │    │
│  │(aspects) │  │ Cloud     │  │ (bulk jobs)  │    │
│  └──────────┘  └───────────┘  └──────────────┘    │
├───────────────────────────────────────────────────┤
│           SPRING FRAMEWORK (core)                 │
│   IoC Container · Dependency Injection · Beans    │
├───────────────────────────────────────────────────┤
│                 JAVA / JVM                        │
└───────────────────────────────────────────────────┘`,
        },
        { type: "heading", text: "Create your first app in 60 seconds" },
        {
          type: "list",
          title: "The ritual",
          items: [
            "Go to start.spring.io (Spring Initializr)",
            "Choose: Maven · Java · latest Spring Boot · JAR packaging",
            "Add ONE dependency: Spring Web",
            "Click Generate → unzip → open in IntelliJ / VS Code",
            "Run: ./mvnw spring-boot:run → visit http://localhost:8080",
          ],
        },
        {
          type: "code",
          title: "Your first endpoint — src/main/java/com/example/HelloController.java",
          code: `package com.example;

import org.springframework.web.bind.annotation.*;

@RestController
public class HelloController {

    @GetMapping("/hello")
    public String hello() {
        return "Hello, Spring Boot!";
    }
}
// → GET http://localhost:8080/hello  returns  Hello, Spring Boot!`,
        },
        {
          type: "callout",
          variant: "tip",
          title: "Mental model",
          text: "Spring Boot is not a new framework — it is the Spring Framework with a very smart assistant that configures everything for you. When something behaves 'magically', remember: a default is being applied, and you can always override it.",
        },
      ],
      takeaways: [
        "Spring Boot = auto-configuration + starters + embedded server + defaults",
        "No XML, no external Tomcat, no version conflicts",
        "start.spring.io + one starter + one annotation = running app",
        "Everything Spring Boot does can be overridden — it is convention over configuration",
      ],
    },
    {
      id: 2,
      title: "Core Java & OOP You MUST Know First",
      subtitle: "The four pillars, interfaces, generics, lambdas & Optional",
      minutes: 45,
      level: "Beginner",
      outcomes: [
        "Explain Encapsulation, Inheritance, Polymorphism and Abstraction",
        "Use interfaces for loose coupling — the heart of Spring",
        "Read generics like JpaRepository<Student, Long>",
        "Use lambdas, streams and Optional fluently",
      ],
      blocks: [
        {
          type: "intro",
          text: "If you skip this chapter, Spring Boot will feel like magic you cannot control. Every Spring concept — beans, repositories, services — is just OOP applied at scale. Master these ideas once and the whole framework becomes predictable.",
        },
        { type: "heading", text: "Pillar 1 — Encapsulation" },
        {
          type: "text",
          text: "Bundle data (fields) and behavior (methods) together, and hide the internal state behind a controlled public interface. Fields are private; access happens through getters/setters that can enforce rules.",
        },
        {
          type: "code",
          title: "Encapsulation — the bank account never lies",
          code: `public class BankAccount {
    private double balance;              // hidden from the outside world

    public void deposit(double amount) {
        if (amount <= 0) throw new IllegalArgumentException("Amount must be positive");
        this.balance += amount;          // the ONLY way to change balance
    }

    public double getBalance() {         // read-only access
        return balance;
    }
}
// account.balance = -5000  ← IMPOSSIBLE. The rule cannot be bypassed.`,
        },
        {
          type: "callout",
          variant: "info",
          text: "In JPA entities, encapsulation is why fields are private with getters/setters — Hibernate manages the state, your business rules guard it.",
        },
        { type: "heading", text: "Pillar 2 — Inheritance" },
        {
          type: "text",
          text: "A class can inherit fields and methods from a parent class with extends. Use it for genuine 'is-a' relationships. Note: modern Spring favors composition over inheritance — but you must read inherited code fluently (e.g., JpaRepository extends PagingAndSortingRepository).",
        },
        {
          type: "code",
          title: "Inheritance — reuse what is common",
          code: `public class BaseEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() { createdAt = LocalDateTime.now(); }
}

// Every entity gets id + audit timestamps for free
@Entity
public class Student extends BaseEntity {
    private String firstName;
}

// Repository inheritance — THIS is why findAll() works with zero code:
// JpaRepository<Student, Long> extends PagingAndSortingRepository extends CrudRepository`,
        },
        { type: "heading", text: "Pillar 3 — Polymorphism" },
        {
          type: "text",
          text: "One interface, many implementations — and the correct one is chosen at runtime. This is THE most used OOP feature in Spring: you inject an interface, Spring supplies the implementation.",
        },
        {
          type: "code",
          title: "Polymorphism in action",
          code: `public interface Animal {
    void makeSound();
}

public class Dog implements Animal {
    public void makeSound() { System.out.println("Woof!"); }
}

public class Cat implements Animal {
    public void makeSound() { System.out.println("Meow!"); }
}

Animal pet = new Dog();
pet.makeSound();   // "Woof!" — decided at RUNTIME by the actual object

// ── How Spring uses it EVERYWHERE ──
public interface NotificationService { void send(String msg); }

@Service @Profile("dev")   // injected in dev
public class LogNotificationService implements NotificationService { ... }

@Service @Profile("prod")  // injected in prod — controller code unchanged!
public class EmailNotificationService implements NotificationService { ... }`,
        },
        { type: "heading", text: "Pillar 4 — Abstraction" },
        {
          type: "text",
          text: "Expose WHAT an object does, hide HOW it does it. Interfaces are pure abstraction. When you call studentRepository.findAll(), you have no idea (and don't care) whether it hits MySQL, H2, or a cache — that is abstraction working for you.",
        },
        {
          type: "code",
          title: "Abstraction — the contract, not the wiring",
          code: `// This interface is ALL your service layer ever sees.
// Zero SQL. Zero JDBC. Pure abstraction.
public interface StudentRepository extends JpaRepository<Student, Long> {
    Optional<Student> findByEmail(String email);
}

// Spring Data writes the implementation + SQL at startup. You never
// wrote a single line of database access code. THAT is abstraction.`,
        },
        { type: "heading", text: "Generics — why JpaRepository<Student, Long> works" },
        {
          type: "code",
          title: "One class, every type",
          code: `// Without generics you'd need IntegerBox, StringBox, StudentBox...
public class Box<T> {              // T = type placeholder
    private T value;
    public void set(T value) { this.value = value; }
    public T get() { return value; }
}

Box<Integer> a = new Box<>();  a.set(42);
Box<String>  b = new Box<>();  b.set("Hello");

// JpaRepository<EntityType, IdType> is exactly this idea:
// JpaRepository<Student, Long>    → Student entity,   Long primary key
// JpaRepository<Product, Integer> → Product entity,  Integer primary key`,
        },
        { type: "heading", text: "Lambdas & Streams — used all over Spring code" },
        {
          type: "code",
          title: "From 6 lines to 1",
          code: `// Old style                              // Lambda style
Runnable r = new Runnable() {              Runnable r = () -> System.out.println("hi");
    public void run() {
        System.out.println("hi");
    }
};

// Streams — you will write these daily
List<String> names = students.stream()
    .filter(s -> s.getAge() > 18)
    .map(Student::getFirstName)
    .sorted()
    .toList();`,
        },
        { type: "heading", text: "Optional — the death of NullPointerException" },
        {
          type: "code",
          title: "Handle 'not found' explicitly",
          code: `// findById returns Optional<Student> — a box that MAY hold a student
Optional<Student> maybe = studentRepository.findById(42L);

Student a = maybe.orElse(new Student("Guest"));        // default value
String  b = maybe.map(Student::getEmail)               // transform if present
                 .orElse("no-email");

// The Spring idiom you'll write 1000 times:
Student student = studentRepository.findById(id)
    .orElseThrow(() -> new ResourceNotFoundException("Student", "id", id));`,
        },
        {
          type: "callout",
          variant: "tip",
          title: "Records (Java 16+)",
          text: "For DTOs, modern Spring Boot uses records — one line replaces a whole class: public record StudentResponse(Long id, String fullName, String email) {} — immutable, with constructor, getters and equals built in.",
        },
      ],
      takeaways: [
        "Encapsulation guards state · Inheritance shares it · Polymorphism swaps it · Abstraction hides it",
        "Spring = interfaces + polymorphism everywhere: you inject contracts, Spring injects implementations",
        "JpaRepository<Student, Long> is just generics — Entity type + ID type",
        "Optional forces you to handle 'not found'; use orElseThrow with custom exceptions",
      ],
    },
    {
      id: 3,
      title: "Dependency Injection & IoC Container",
      subtitle: "THE most important concept in all of Spring",
      minutes: 35,
      level: "Beginner",
      outcomes: [
        "Explain tight vs loose coupling with real examples",
        "Describe what the IoC container and beans are",
        "Choose constructor injection (and justify why)",
        "Know bean scopes and stereotype annotations",
      ],
      blocks: [
        {
          type: "intro",
          text: "Understand this chapter and Spring stops being magic. Inversion of Control (IoC) means: you don't create your objects — the framework creates them for you and hands them over where needed. The objects it manages are called beans, and the manager is the IoC container (ApplicationContext).",
        },
        { type: "heading", text: "The problem: tight coupling" },
        {
          type: "code",
          title: "BAD — every class builds its own world",
          code: `public class StudentController {
    // The controller CREATES its own service — hard dependency
    private StudentService service = new StudentService();
}

public class StudentService {
    private StudentRepository repository = new StudentRepository();
}
// Problems:
// 1. Can't swap implementations (mock for testing? impossible)
// 2. Change StudentRepository's constructor → StudentService breaks
// 3. Objects created everywhere → nobody manages their lifecycle`,
        },
        { type: "heading", text: "The solution: let Spring serve the objects" },
        {
          type: "text",
          text: "Analogy — without DI you go to the market, buy ingredients and cook yourself. With DI a professional chef (Spring) prepares everything and serves it to you. You just eat (use it).",
        },
        {
          type: "code",
          title: "GOOD — Spring injects what each layer needs",
          code: `@RestController
public class StudentController {
    private final StudentService service;           // not created here!

    public StudentController(StudentService service) { // Spring injects it
        this.service = service;
    }
}

@Service
public class StudentService {
    private final StudentRepository repository;

    public StudentService(StudentRepository repository) { // and here too
        this.repository = repository;
    }
}`,
        },
        { type: "heading", text: "Inside the IoC container" },
        {
          type: "diagram",
          title: "The ApplicationContext — Spring's big box of beans",
          code: `┌──────────────────────  SPRING IoC CONTAINER  ──────────────────────┐
│  1. Scans your classes (@ComponentScan)                             │
│  2. Creates ONE instance of each bean (singleton)                   │
│  3. Wires dependencies together                                     │
│  4. Destroys them on shutdown                                       │
│                                                                     │
│   bean: studentController ──needs──▶ studentService                 │
│   bean: studentService    ──needs──▶ studentRepository              │
│   bean: studentRepository ──needs──▶ dataSource ──▶ entityManager   │
│                                                                     │
│   When a constructor asks for a type, Spring looks in the box       │
│   and INJECTS the matching bean. You never call "new".              │
└─────────────────────────────────────────────────────────────────────┘
BEAN = any object whose lifecycle is managed by Spring`,
        },
        { type: "heading", text: "Three ways to inject — pick the right one" },
        {
          type: "code",
          title: "Constructor injection — the production standard",
          code: `// 1. FIELD injection — simple, but hides dependencies. Avoid.
@Service
public class A {
    @Autowired private Repo repo;
}

// 2. CONSTRUCTOR injection — RECOMMENDED. final + testable + fails fast.
@Service
public class StudentService {
    private final StudentRepository repo;          // immutable!

    // @Autowired is optional with a single constructor
    public StudentService(StudentRepository repo) {
        this.repo = repo;
    }
}

// 3. SETTER injection — only for truly OPTIONAL dependencies
@Service
public class B {
    private CacheService cache;
    @Autowired(required = false)
    public void setCache(CacheService cache) { this.cache = cache; }
}`,
        },
        {
          type: "callout",
          variant: "tip",
          title: "Why constructor injection wins",
          text: "Fields can be final (immutable), all dependencies are visible in one place, you can pass mocks in unit tests, and the app fails at STARTUP if a dependency is missing — not at 3am in production.",
        },
        { type: "heading", text: "What makes a class a bean?" },
        {
          type: "points",
          points: [
            { label: "@Component", text: "The generic stereotype — 'Spring, manage this class'." },
            { label: "@Service", text: "A @Component that holds business logic. Identical mechanically, clearer semantically." },
            { label: "@Repository", text: "A @Component for data access — adds automatic DB exception translation." },
            { label: "@RestController", text: "A @Component for REST endpoints — adds @ResponseBody so returns become JSON." },
            { label: "@Configuration + @Bean", text: "For classes you don't own (libraries): declare beans manually in a config class." },
          ],
        },
        {
          type: "code",
          title: "Bean scopes — singleton is almost always right",
          code: `@Component @Scope("singleton")   // DEFAULT. One instance for the whole app.
class SingleService {}

@Component @Scope("prototype")   // NEW instance every injection
class PrototypeService {}

@Component @Scope("request")     // one per HTTP request (web only)
class RequestService {}

@Component @Scope("session")     // one per user session (web only)
class SessionService {}

// 95% of your beans (services, repos, controllers) stay singletons.`,
        },
        {
          type: "code",
          title: "Defining beans for library classes",
          code: `@Configuration
public class AppConfig {

    @Bean                      // return value becomes a managed bean
    public RestTemplate restTemplate() {
        return new RestTemplate();   // can't add @Component to Spring's class
    }
}

// …then inject anywhere:
@Service
public class ExternalApiService {
    private final RestTemplate restTemplate;
    public ExternalApiService(RestTemplate restTemplate) {
        this.restTemplate = restTemplate;
    }
}`,
        },
      ],
      takeaways: [
        "IoC: the framework creates and wires objects; DI: it hands them to whoever asks",
        "Bean = Spring-managed object, created by stereotype annotations or @Bean methods",
        "Constructor injection: final, testable, explicit, fail-fast — always default to it",
        "Default scope is singleton — one shared instance across the whole app",
      ],
    },
    {
      id: 4,
      title: "All About Annotations",
      subtitle: "The sticky notes Spring reads to do its magic",
      minutes: 40,
      level: "Beginner",
      outcomes: [
        "Decode @SpringBootApplication into its 3 parts",
        "Use web annotations: mappings, params, body, headers",
        "Use JPA annotations: entity, columns, relations",
        "Apply validation and transaction annotations",
      ],
      blocks: [
        {
          type: "intro",
          text: "Annotations are metadata — labels you attach to code that frameworks read and act upon. This chapter is your permanent reference: every annotation you will use in a real project, grouped by category, with exactly what each one does.",
        },
        { type: "heading", text: "The one that starts everything" },
        {
          type: "code",
          title: "@SpringBootApplication = 3 annotations in one",
          code: `@SpringBootApplication
//  = @Configuration           → this class can define beans
//  + @EnableAutoConfiguration → auto-configure from the classpath
//  + @ComponentScan           → scan THIS package & sub-packages for beans
public class MyApp {
    public static void main(String[] args) {
        SpringApplication.run(MyApp.class, args);
    }
}
// RULE: all your components must live under this package, or the scan misses them.`,
        },
        { type: "heading", text: "Core annotations" },
        {
          type: "points",
          points: [
            { label: "@Autowired", text: "Inject a bean by type. Optional on single constructors since Spring 4.3." },
            { label: "@Qualifier(\"emailService\")", text: "Disambiguate when multiple beans share a type — pick by bean name." },
            { label: "@Value(\"${app.name}\")", text: "Inject a property from application.properties / yml into a field." },
            { label: "@Profile(\"dev\")", text: "Bean exists only when that profile is active — swap dev/prod implementations." },
            { label: "@Lazy", text: "Create the bean on first use, not at startup — speeds up boot for heavy beans." },
            { label: "@Primary", text: "Mark the default candidate when several beans of the same type exist." },
          ],
        },
        { type: "heading", text: "Web layer annotations" },
        {
          type: "code",
          title: "A controller that uses almost all of them",
          code: `@RestController                       // @Controller + @ResponseBody (JSON)
@RequestMapping("/api/v1/students")     // base path for every method below
@CrossOrigin(origins = "http://localhost:3000")  // allow a frontend origin
public class StudentController {

    @GetMapping("/{id}")                            // GET /api/v1/students/42
    public Student one(@PathVariable Long id) { ... }   // id ← 42 from the URL path

    @GetMapping("/search")              // GET .../search?name=Jo&page=0&size=10
    public List<Student> search(
        @RequestParam String name,                    // required query param
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size) { ... }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)             // return 201, not 200
    public Student create(
        @Valid @RequestBody Student student,        // JSON body → Java object + validate
        @RequestHeader("Authorization") String token) { ... }  // read a header

    @PutMapping("/{id}")    // full update
    @PatchMapping("/{id}")  // partial update
    @DeleteMapping("/{id}") // remove
}`,
        },
        { type: "heading", text: "JPA / database annotations" },
        {
          type: "code",
          title: "Entity anatomy — every annotation explained",
          code: `@Entity                                  // this class ↔ a database table
@Table(name = "students",
       uniqueConstraints = @UniqueConstraint(columnNames = "email"),
       indexes = @Index(name = "idx_email", columnList = "email"))
public class Student {

    @Id                                              // primary key
    @GeneratedValue(strategy = GenerationType.IDENTITY)  // auto-increment 1,2,3…
    private Long id;

    @Column(name = "first_name", nullable = false, length = 100)
    private String firstName;

    @Enumerated(EnumType.STRING)        // store "ADMIN" not 0 — always use STRING
    private Role role;

    @Transient                          // NOT a column — calculated on the fly
    public String getFullName() { return firstName + " " + lastName; }

    @PrePersist                          // runs before first INSERT
    protected void onCreate() { createdAt = LocalDateTime.now(); }

    @PreUpdate                           // runs before every UPDATE
    protected void onUpdate() { updatedAt = LocalDateTime.now(); }

    // Relationships (deep dive in Chapter 15)
    @OneToMany(mappedBy = "student", cascade = CascadeType.ALL)
    private List<Enrollment> enrollments;

    @ManyToOne(fetch = FetchType.LAZY)   // many students → one university
    @JoinColumn(name = "university_id")  // the foreign-key column
    private University university;
}`,
        },
        { type: "heading", text: "Validation annotations (spring-boot-starter-validation)" },
        {
          type: "code",
          title: "Guard every input at the door",
          code: `public class CreateStudentRequest {

    @NotBlank(message = "First name is required")   // null, "" and "   " all fail
    @Size(min = 2, max = 50)
    private String firstName;

    @NotBlank @Email(message = "Invalid email format")
    private String email;

    @Min(1) @Max(150)                               // numeric range
    private int age;

    @Pattern(regexp = "^\\\\d{10}$", message = "Phone must be 10 digits")
    private String phone;

    @Past      private LocalDate birthDate;        // must be in the past
    @Future    private LocalDate graduationDate;   // must be in the future
    @Positive  private double gpa;
    @AssertTrue private boolean termsAccepted;     // must be true
}

// Trigger it in the controller with @Valid:
// public Student create(@Valid @RequestBody CreateStudentRequest req)`,
        },
        { type: "heading", text: "@Transactional — all or nothing" },
        {
          type: "code",
          title: "Money transfer — the classic example",
          code: `@Service
public class BankService {

    @Transactional   // if ANY step fails, EVERYTHING rolls back
    public void transfer(Long fromId, Long toId, double amount) {
        Account from = repo.findById(fromId).orElseThrow();
        Account to   = repo.findById(toId).orElseThrow();

        from.setBalance(from.getBalance() - amount);   // step 1
        repo.save(from);
        // if an exception happens HERE, step 1 is undone automatically
        to.setBalance(to.getBalance() + amount);       // step 2
        repo.save(to);
    }

    @Transactional(readOnly = true)   // perf hint for pure reads
    public List<Account> all() { return repo.findAll(); }
}`,
        },
        {
          type: "callout",
          variant: "warn",
          title: "Self-invocation trap",
          text: "@Transactional works via a proxy: an EXTERNAL call into the bean is intercepted, but a method calling another @Transactional method on `this` bypasses the proxy and no transaction starts. Keep transactional entry points on public methods called from other beans.",
        },
      ],
      takeaways: [
        "@SpringBootApplication = @Configuration + @EnableAutoConfiguration + @ComponentScan",
        "Web: @Get/Post/Put/DeleteMapping, @PathVariable (URL), @RequestParam (?query), @RequestBody (JSON)",
        "JPA: @Entity/@Table/@Id/@GeneratedValue/@Column/@Enumerated — use EnumType.STRING always",
        "@Transactional gives atomicity; @Valid + validation annotations guard every request",
      ],
    },
    {
      id: 5,
      title: "Dependencies — pom.xml Deep Dive",
      subtitle: "Starters, scopes and the Maven lifecycle",
      minutes: 25,
      level: "Beginner",
      outcomes: [
        "Explain what Maven and pom.xml do",
        "Pick the right starter for any feature",
        "Use scopes: compile, runtime, test",
        "Run the core Maven lifecycle commands",
      ],
      blocks: [
        {
          type: "intro",
          text: "Maven is your build tool: it downloads libraries, compiles code, runs tests and packages your app. pom.xml (Project Object Model) is the shopping list that tells Maven what your project needs. Spring Boot's parent pom pins compatible versions so you almost never write a version number.",
        },
        { type: "heading", text: "The anatomy of a starter" },
        {
          type: "code",
          title: "pom.xml — the dependencies you'll use in every project",
          code: `<!-- ONE starter pulls in a whole compatible stack -->

<dependency>   <!-- WEB: Tomcat + Spring MVC + Jackson(JSON) -->
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-web</artifactId>
</dependency>

<dependency>   <!-- DATA: Hibernate + Spring Data JPA + JDBC + Tx -->
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-data-jpa</artifactId>
</dependency>

<dependency>   <!-- SECURITY: auth filters, password encoding -->
  <artifactId>spring-boot-starter-security</artifactId>
  <groupId>org.springframework.boot</groupId>
</dependency>

<dependency>   <!-- VALIDATION: @NotNull, @Email, @Size… -->
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-validation</artifactId>
</dependency>

<dependency>   <!-- ACTUATOR: /actuator/health & metrics -->
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-actuator</artifactId>
</dependency>

<dependency>   <!-- TEST: JUnit 5 + Mockito + AssertJ (test scope) -->
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-test</artifactId>
  <scope>test</scope>
</dependency>`,
        },
        { type: "heading", text: "Database drivers & utilities" },
        {
          type: "points",
          points: [
            { label: "MySQL / PostgreSQL", text: "mysql-connector-j or postgresql — runtime scope, picked per environment." },
            { label: "H2", text: "In-memory database for dev and tests. Zero setup, perfect for learning." },
            { label: "Lombok", text: "Generates getters/setters/constructors at compile time — @Getter @AllArgsConstructor and the boilerplate vanishes." },
            { label: "spring-boot-devtools", text: "Auto-restarts the app when code changes. Dev-only." },
            { label: "springdoc-openapi", text: "Generates Swagger UI at /swagger-ui.html from your controllers." },
            { label: "jjwt", text: "JSON Web Token library (api + impl + jackson) for stateless auth." },
          ],
        },
        { type: "heading", text: "Scopes — WHEN is a dependency available?" },
        {
          type: "code",
          title: "compile vs runtime vs test vs provided",
          code: `<!-- compile (default): available everywhere — compile, run, test -->
<dependency><artifactId>spring-boot-starter-web</artifactId>...</dependency>

<!-- runtime: needed only when the app RUNS (DB drivers) -->
<dependency>
  <groupId>com.mysql</groupId><artifactId>mysql-connector-j</artifactId>
  <scope>runtime</scope>
</dependency>

<!-- test: only for src/test — never shipped to production -->
<dependency>
  <artifactId>spring-boot-starter-test</artifactId>
  <groupId>org.springframework.boot</groupId>
  <scope>test</scope>
</dependency>

<!-- provided: available at compile time, but the SERVER supplies it later -->`,
        },
        { type: "heading", text: "The Maven lifecycle you'll type daily" },
        {
          type: "code",
          title: "terminal",
          code: `./mvnw spring-boot:run        # run the app (dev)
./mvnw clean package         # compile + test + build JAR → target/
./mvnw clean package -DskipTests   # build without running tests (CI builds)
./mvnw test                  # run the test suite
java -jar target/myapp-0.0.1-SNAPSHOT.jar   # run the production JAR`,
        },
        {
          type: "callout",
          variant: "info",
          title: "Why no <version> on starters?",
          text: "Your pom inherits from spring-boot-starter-parent, which manages versions for hundreds of libraries — every starter you add is guaranteed compatible with every other. That's the end of dependency hell.",
        },
      ],
      takeaways: [
        "Starters bundle compatible libraries: one dependency = one whole feature stack",
        "The parent pom manages versions — you rarely write one yourself",
        "Scopes control availability: compile (default), runtime (drivers), test",
        "./mvnw spring-boot:run for dev, clean package for the production JAR",
      ],
    },
  ],
};
