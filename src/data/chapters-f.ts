import { Part } from "./types";

export const part4b: Partial<Part> = {
  chapters: [
    {
      id: 25,
      title: "Actuator — Health Monitoring & Metrics",
      subtitle: "X-ray vision into a running app",
      minutes: 20,
      level: "Advanced",
      outcomes: [
        "Expose and explore actuator endpoints",
        "Read health, metrics and env data",
        "Write a custom health indicator",
      ],
      blocks: [
        {
          type: "intro",
          text: "Add spring-boot-starter-actuator and your application grows an operational API: is it up? is the database reachable? how much memory? how many requests? This is what Kubernetes probes and monitoring dashboards consume.",
        },
        {
          type: "code",
          title: "application.properties",
          code: `# expose the endpoints you want (default: only health)
management.endpoints.web.exposure.include=health,info,metrics,env,beans
management.endpoint.health.show-details=always

info.app.name=SpringForge API
info.app.version=1.0.0`,
        },
        {
          type: "code",
          title: "The endpoints you get",
          code: `GET /actuator/health
{
  "status": "UP",
  "components": {
    "diskSpace": { "status": "UP" },
    "db":        { "status": "UP", "details": { "database": "H2" } },
    "ping":      { "status": "UP" }
  }
}

GET /actuator/metrics/jvm.memory.used     → memory details
GET /actuator/metrics/http.server.requests → request counts & timings
GET /actuator/beans                       → every bean in the context
GET /actuator/env                         → all configuration properties`,
        },
        {
          type: "code",
          title: "Custom health check — is our payment provider reachable?",
          code: `@Component
public class PaymentHealthIndicator implements HealthIndicator {

    @Override
    public Health health() {
        boolean reachable = pingPaymentGateway();
        return reachable
            ? Health.up().withDetail("gateway", "ok").build()
            : Health.down().withDetail("gateway", "timeout").build();
    }
    // automatic: /actuator/health now includes "payment": {"status":"UP"}
}`,
        },
        {
          type: "callout",
          variant: "warn",
          text: "Actuator endpoints expose internals — secure them in production (security rules for /actuator/**, or a separate management port: management.server.port=9090).",
        },
      ],
      takeaways: [
        "One starter gives health, metrics, env, beans over HTTP",
        "Kubernetes/Render/Railway read /actuator/health to route traffic",
        "Implement HealthIndicator for custom component checks",
        "Lock actuator down in production — it leaks internals by design",
      ],
    },
    {
      id: 26,
      title: "Swagger / OpenAPI Documentation",
      subtitle: "Docs that write themselves",
      minutes: 15,
      level: "Advanced",
      outcomes: [
        "Generate interactive API docs with springdoc",
        "Annotate endpoints with summaries and response codes",
        "Test APIs directly from the browser",
      ],
      blocks: [
        {
          type: "intro",
          text: "Hand-written API docs rot within a sprint. springdoc-openapi reads your controllers and generates an interactive Swagger UI — always accurate, always current, with a built-in 'try it' console.",
        },
        {
          type: "code",
          title: "pom.xml + done",
          code: `<dependency>
    <groupId>org.springdoc</groupId>
    <artifactId>springdoc-openapi-starter-webmvc-ui</artifactId>
    <version>2.6.0</version>
</dependency>

# Run the app → open:
#   http://localhost:8080/swagger-ui.html     ← interactive docs
#   http://localhost:8080/v3/api-docs         ← raw OpenAPI JSON`,
        },
        {
          type: "code",
          title: "Make the docs beautiful with annotations",
          code: `@RestController
@RequestMapping("/api/students")
@Tag(name = "Students", description = "CRUD operations for students")
public class StudentController {

    @Operation(summary = "List students",
               description = "Paginated list with optional sorting")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Page of students"),
        @ApiResponse(responseCode = "500", description = "Server error")
    })
    @GetMapping
    public Page<StudentResponse> getAll(Pageable p) { ... }

    @Operation(summary = "Create a student")
    @ApiResponse(responseCode = "201", description = "Student created")
    @ApiResponse(responseCode = "400", description = "Invalid input")
    @PostMapping
    public StudentResponse create(@Valid @RequestBody CreateStudentRequest req) { ... }
}`,
        },
        {
          type: "callout",
          variant: "tip",
          title: "JWT in Swagger",
          text: "Define a security scheme in an OpenAPI config bean (bearerFormat JWT) and Swagger UI gets an 'Authorize' button — paste a token once and every 'try it' request sends it. No more Postman tab-juggling while developing.",
        },
      ],
      takeaways: [
        "springdoc-openapi → /swagger-ui.html generated from your code",
        "@Tag on controllers, @Operation + @ApiResponses on methods",
        "Interactive 'try it out' replaces manual Postman setup",
        "Add the JWT bearer scheme so secured APIs are testable from the UI",
      ],
    },
    {
      id: 27,
      title: "Docker & Deployment",
      subtitle: "Ship one JAR, run it anywhere",
      minutes: 30,
      level: "Production",
      outcomes: [
        "Containerize a Spring Boot app",
        "Orchestrate app + database with Compose",
        "Follow a deployment checklist for cloud platforms",
      ],
      blocks: [
        {
          type: "intro",
          text: "Your app already builds to a single executable JAR — containerizing is a 5-line Dockerfile. Then docker-compose runs your API and its database together, exactly as they'll run in production.",
        },
        {
          type: "code",
          title: "Dockerfile (build JAR first: ./mvnw clean package -DskipTests)",
          code: `FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY target/studentapp-0.0.1-SNAPSHOT.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]`,
        },
        {
          type: "code",
          title: "docker-compose.yml — app + MySQL together",
          code: `services:
  app:
    build: .
    ports:
      - "8080:8080"
    depends_on:
      - db
    environment:
      SPRING_PROFILES_ACTIVE: prod
      SPRING_DATASOURCE_URL: jdbc:mysql://db:3306/mydb
      SPRING_DATASOURCE_USERNAME: root
      SPRING_DATASOURCE_PASSWORD: secret

  db:
    image: mysql:8.0
    ports:
      - "3306:3306"
    environment:
      MYSQL_ROOT_PASSWORD: secret
      MYSQL_DATABASE: mydb
    volumes:
      - mysql_data:/var/lib/mysql    # data survives restarts

volumes:
  mysql_data:

# docker compose up --build    →  full stack in one command`,
        },
        { type: "heading", text: "The production readiness checklist" },
        {
          type: "list",
          items: [
            "Profile prod: ddl-auto=validate, show-sql=false, H2 console OFF",
            "All secrets from environment variables — nothing in Git",
            "Actuator health exposed; everything else secured",
            "HTTPS terminated at load balancer / platform",
            "Connection pool sized (default 10 is fine to start)",
            "Container runs as non-root; logs go to stdout for the platform to collect",
            "Deploy targets: Railway, Render, AWS ECS/Elastic Beanstalk, GCP Cloud Run — all accept a Dockerfile or a JAR",
          ],
        },
      ],
      takeaways: [
        "java -jar is the universal deployable; Docker wraps it in 5 lines",
        "Compose runs app + DB with one command, env vars wire them together",
        "Volumes keep database data across container restarts",
        "Secrets via env, prod profile, secured actuator — the launch checklist",
      ],
    },
    {
      id: 28,
      title: "Testing — Unit + Integration",
      subtitle: "JUnit 5, Mockito and MockMvc",
      minutes: 45,
      level: "Production",
      outcomes: [
        "Unit test services with Mockito",
        "Integration test APIs with MockMvc",
        "Use @WebMvcTest and @DataJpaTest slices",
        "Structure tests Given-When-Then",
      ],
      blocks: [
        {
          type: "intro",
          text: "spring-boot-starter-test bundles JUnit 5, Mockito, AssertJ and Spring Test. The strategy: fast unit tests for business logic (mock the database), slice tests for repositories, and API tests through MockMvc for the full HTTP layer.",
        },
        { type: "heading", text: "Unit test a service — mock everything outside" },
        {
          type: "code",
          title: "StudentServiceTest.java",
          code: `@ExtendWith(MockitoExtension.class)
class StudentServiceTest {

    @Mock StudentRepository repository;      // fake repo
    @InjectMocks StudentService service;     // real service, mocks injected

    @Test
    void getById_whenExists_returnsStudent() {
        // GIVEN
        Student s = new Student("Ada", "Lovelace", "ada@dev.io", 22);
        when(repository.findById(1L)).thenReturn(Optional.of(s));

        // WHEN
        Student result = service.getById(1L);

        // THEN
        assertEquals("Ada", result.getFirstName());
        verify(repository).findById(1L);        // interaction happened
    }

    @Test
    void getById_whenMissing_throws() {
        when(repository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
                     () -> service.getById(99L));
    }

    @Test
    void create_whenDuplicateEmail_throws() {
        when(repository.existsByEmail("ada@dev.io")).thenReturn(true);

        assertThrows(DuplicateResourceException.class,
            () -> service.create(new Student("Ada","L","ada@dev.io",22)));

        verify(repository, never()).save(any());   // save never happened
    }
}`,
        },
        { type: "heading", text: "API test — full HTTP round trip without a server" },
        {
          type: "code",
          title: "StudentControllerTest.java",
          code: `@WebMvcTest(StudentController.class)        // load ONLY the web layer
class StudentControllerTest {

    @Autowired MockMvc mockMvc;
    @MockBean StudentService service;             // mock the service layer

    @Test
    void create_valid_returns201() throws Exception {
        when(service.create(any())).thenReturn(sampleResponse());

        mockMvc.perform(post("/api/v1/students")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"firstName":"Ada","lastName":"Lovelace",
                     "email":"ada@dev.io","age":22}"""))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.success").value(true))
            .andExpect(jsonPath("$.data.email").value("ada@dev.io"));
    }

    @Test
    void create_invalidEmail_returns400() throws Exception {
        mockMvc.perform(post("/api/v1/students")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\\"firstName\\":\\"\\",\\"email\\":\\"nope\\"}"))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.validationErrors.email").exists());
    }
}`,
        },
        { type: "heading", text: "The test slices cheat-sheet" },
        {
          type: "points",
          points: [
            { label: "plain JUnit + Mockito", text: "Pure unit tests, no Spring context — milliseconds fast. The bulk of your suite." },
            { label: "@DataJpaTest", text: "Repository slice against H2 — verify derived queries & JPQL actually produce correct SQL." },
            { label: "@WebMvcTest", text: "Web layer only with mocked services — status codes, JSON shapes, validation." },
            { label: "@SpringBootTest", text: "Full context — a few end-to-end smoke tests, slow but realistic." },
          ],
        },
      ],
      takeaways: [
        "Mock the repository, test the service — business logic is pure logic",
        "MockMvc exercises real HTTP handling: status, JSON paths, validation",
        "Slice tests (@WebMvcTest/@DataJpaTest) load only what you need",
        "Given / When / Then keeps every test readable",
      ],
    },
    {
      id: 29,
      title: "Microservices — the Introduction",
      subtitle: "When (and when not) to split",
      minutes: 25,
      level: "Production",
      outcomes: [
        "Compare monolith vs microservices honestly",
        "Name the core building blocks of a microservice system",
        "Plan splitting the E-Commerce app into services",
      ],
      blocks: [
        {
          type: "intro",
          text: "Microservices split one big application into small, independently deployable services — each owning its database and one business capability. They solve team-scale and deploy-scale problems, at the cost of network complexity. Learn the vocabulary now; split only when pain demands it.",
        },
        {
          type: "diagram",
          title: "Monolith → Microservices",
          code: `MONOLITH                              MICROSERVICES
┌───────────────────────┐                ┌─────────────┐
│ users │ products │    │                │    NGINX /  │
│ orders │ payments │   │                │ API GATEWAY │  ← routing, auth, rate limits
│ ───── one JAR ────── │                └──────┬──────┘
│ one database         │            ┌──────┬───┴───┬───────┐
└───────────────────────┘            ▼      ▼       ▼       ▼
Deploy: all or nothing         ┌────────┐┌────────┐┌───────┐┌────────┐
Scale:  the whole app          │ USER   ││PRODUCT ││ ORDER ││NOTIFY  │
                               │ SERVICE││SERVICE ││SERVICE││SERVICE │
One failure can take           └───┬────┘└───┬────┘└───┬───┘└────────┘
everything down                  own DB    own DB    own DB
                               (Eureka service registry + Feign/REST between them)`,
        },
        { type: "heading", text: "The cast of characters" },
        {
          type: "points",
          points: [
            { label: "API Gateway (Spring Cloud Gateway)", text: "Single entry: routes /users/** to user-service, enforces auth, rate limits, CORS." },
            { label: "Service Registry (Eureka)", text: "Services announce themselves; others discover them by name, not by hardcoded URLs." },
            { label: "Config Server", text: "Centralizes every service's configuration; change config without rebuilding." },
            { label: "Inter-service calls (Feign/WebClient)", text: "Order service asks Product service 'is it in stock?' over HTTP — with timeouts, retries and circuit breakers (Resilience4j)." },
            { label: "Own database per service", text: "No shared tables — services communicate via APIs/events, never via another's schema (Saga pattern for cross-service transactions)." },
          ],
        },
        {
          type: "callout",
          variant: "warn",
          title: "Honest advice",
          text: "A well-structured monolith (like the E-Commerce project in Chapter 30) outperforms a poorly-reasoned microservice mess every time. Start monolithic with clean package boundaries; extract a service when it needs independent scaling, deployment cadence, or team ownership.",
        },
      ],
      takeaways: [
        "Microservices = independent deployability per business capability, each with its own DB",
        "Gateway routes, Eureka discovers, Config Server centralizes, Feign/Resilience4j connects",
        "Network failures become YOUR problem — timeouts, retries, circuit breakers are mandatory",
        "Monolith first, extract on evidence — not on fashion",
      ],
    },
  ],
};
