import { Project } from "./types";

export const PROJECTS: Project[] = [
  {
    id: "p1",
    level: "Beginner",
    title: "Hello Spring — First REST API",
    tagline: "From zero to a running endpoint in 30 minutes.",
    hours: "0.5–1 h",
    chapters: "After Ch. 1–5",
    overview:
      "Generate a project on start.spring.io, create a REST controller, return JSON, use request params and path variables, and change the server port. This project burns the core loop into muscle memory: request → controller → response.",
    stack: ["Java 17+", "Maven", "spring-boot-starter-web"],
    features: [
      "Text and JSON responses",
      "@PathVariable and @RequestParam",
      "A tiny in-memory service",
      "Custom port + context path",
    ],
    architecture: `CLIENT ──▶ GreetingController ──▶ GreetingService ──▶ (in-memory data)
   GET /api/greet?name=Ada
   GET /api/greet/{name}
   GET /api/time`,
    steps: [
      {
        title: "Generate the project",
        text: "Go to start.spring.io → Maven · Java · jar · add ONLY 'Spring Web' → Generate → unzip → open in your IDE. Run `./mvnw spring-boot:run` and confirm the app boots on port 8080.",
      },
      {
        title: "Write the service",
        text: "A @Service bean holding the 'business logic' — deliberately tiny, but the layering habit starts NOW.",
        codeTitle: "service/GreetingService.java",
        code: `@Service
public class GreetingService {

    public Greeting greet(String name) {
        String who = (name == null || name.isBlank()) ? "World" : name;
        return new Greeting("Hello, " + who + "!", LocalDateTime.now());
    }
}

public record Greeting(String message, LocalDateTime timestamp) {}`,
      },
      {
        title: "Write the controller",
        text: "Three endpoints: a query param version, a path variable version, and a utility endpoint. Note the base path with @RequestMapping.",
        codeTitle: "controller/GreetingController.java",
        code: `@RestController
@RequestMapping("/api")
public class GreetingController {

    private final GreetingService service;
    public GreetingController(GreetingService service) {
        this.service = service;
    }

    @GetMapping("/greet")                       // /api/greet?name=Ada
    public Greeting greet(@RequestParam(defaultValue = "World") String name) {
        return service.greet(name);
    }

    @GetMapping("/greet/{name}")                // /api/greet/Ada
    public Greeting greetPath(@PathVariable String name) {
        return service.greet(name);
    }

    @GetMapping("/time")
    public Map<String, Object> time() {
        return Map.of("serverTime", LocalDateTime.now(), "status", "UP");
    }
}`,
      },
      {
        title: "Configure and verify",
        text: "Change the port and prefix all routes, then curl every endpoint.",
        codeTitle: "application.properties + terminal",
        code: `server.port=8081
server.servlet.context-path=/api   # note: /api/greet becomes /api/api/greet — pick ONE prefix strategy

curl http://localhost:8081/api/greet
# {"message":"Hello, World!","timestamp":"2024-01-15T10:00:00"}

curl http://localhost:8081/api/greet?name=Spring
curl http://localhost:8081/api/greet/Ada`,
      },
    ],
    extensions: [
      "Add a POST /api/greet that accepts a JSON body with firstName + lastName",
      "Return 400 via @ResponseStatus when the name is longer than 30 chars",
      "Inject a greeting.prefix property with @Value and prepend it",
    ],
  },
  {
    id: "p2",
    level: "Beginner",
    title: "Student Management CRUD API",
    tagline: "The full layered architecture with a real database.",
    hours: "3–4 h",
    chapters: "After Ch. 6–13",
    overview:
      "Your first complete vertical: entity → repository → service → controller, with H2 database, DTOs, validation, duplicate-email business rule, global exception handling, and pagination. This is THE interview project — every layer, every pattern.",
    stack: ["spring-boot-starter-web", "spring-boot-starter-data-jpa", "spring-boot-starter-validation", "H2"],
    features: [
      "Full CRUD with correct status codes (201/204/404/409)",
      "Bean validation + per-field error responses",
      "Duplicate email rejection (business rule)",
      "Pagination, sorting and search",
      "H2 console for visual DB inspection",
    ],
    architecture: `Controller ─▶ Service ─▶ Repository ─▶ H2 (jdbc:h2:mem:studentdb)
   │            │            └─ JpaRepository<Student, Long>
   │            └─ rules: email unique, age 1–150
   └─ DTOs in/out · ApiResponse wrapper · GlobalExceptionHandler`,
    steps: [
      {
        title: "Entity + Repository",
        text: "The table and its data access — both together are under 40 lines thanks to JPA.",
        codeTitle: "model/Student.java · repository/StudentRepository.java",
        code: `@Entity @Table(name = "students",
    uniqueConstraints = @UniqueConstraint(columnNames = "email"))
public class Student {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false) private String firstName;
    @Column(nullable = false) private String lastName;
    @Column(nullable = false, unique = true) private String email;
    private Integer age;
    private LocalDateTime createdAt;

    @PrePersist void onCreate() { createdAt = LocalDateTime.now(); }
    // getters/setters (or Lombok @Getter @Setter)
}

public interface StudentRepository extends JpaRepository<Student, Long> {
    boolean existsByEmail(String email);
    Page<Student> findByFirstNameContainingIgnoreCase(String name, Pageable p);
}`,
      },
      {
        title: "DTOs + Mapper",
        text: "Records keep the API contract separate from the entity forever.",
        codeTitle: "dto/*.java",
        code: `public record CreateStudentRequest(
    @NotBlank @Size(min = 2, max = 50) String firstName,
    @NotBlank String lastName,
    @NotBlank @Email String email,
    @Min(1) @Max(150) int age) {}

public record StudentResponse(Long id, String fullName, String email, int age) {}

@Component
public class StudentMapper {
    public Student toEntity(CreateStudentRequest r) { /* map fields */ }
    public StudentResponse toResponse(Student s) {
        return new StudentResponse(s.getId(),
            s.getFirstName() + " " + s.getLastName(), s.getEmail(), s.getAge());
    }
}`,
      },
      {
        title: "Service — where the rules live",
        text: "Duplicate check, not-found handling, pagination orchestration. Notice: zero HTTP imports.",
        codeTitle: "service/StudentService.java",
        code: `@Service @Transactional(readOnly = true)
public class StudentService {
    private final StudentRepository repo;
    private final StudentMapper mapper;
    /* constructor injection */

    @Transactional
    public StudentResponse create(CreateStudentRequest req) {
        if (repo.existsByEmail(req.email()))
            throw new DuplicateResourceException("Email already registered");
        Student saved = repo.save(mapper.toEntity(req));
        return mapper.toResponse(saved);
    }

    public StudentResponse getById(Long id) {
        return repo.findById(id).map(mapper::toResponse)
            .orElseThrow(() -> new ResourceNotFoundException("Student", "id", id));
    }

    public Page<StudentResponse> search(String name, int page, int size) {
        Pageable p = PageRequest.of(page, size, Sort.by("firstName"));
        return repo.findByFirstNameContainingIgnoreCase(name, p)
                   .map(mapper::toResponse);
    }
}`,
      },
      {
        title: "Controller + global errors",
        text: "The CRUD surface from Chapter 11 wired to the handler from Chapter 13 — then test the failure paths on purpose: bad email (400), duplicate email (409), missing id (404).",
        codeTitle: "application.properties",
        code: `spring.datasource.url=jdbc:h2:mem:studentdb
spring.h2.console.enabled=true        # browse http://localhost:8080/h2-console
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true

# INSERT a student in Postman, then open the H2 console
# and SELECT * FROM students — seeing YOUR row is the moment it clicks.`,
      },
    ],
    extensions: [
      "Add PATCH endpoint for partial updates",
      "Add a Status enum (ACTIVE/SUSPENDED) + endpoint to change it",
      "Write 3 unit tests for the service with Mockito",
      "Seed 50 students via a CommandLineRunner and paginate them",
    ],
  },
  {
    id: "p3",
    level: "Intermediate",
    title: "Blog API — Users, Posts & Comments",
    tagline: "Relationships, JPQL search and real pagination.",
    hours: "6–8 h",
    chapters: "After Ch. 14–19",
    overview:
      "A multi-entity system: Users write Posts, Posts have Comments and Tags. You'll model One-to-Many and Many-to-Many, write JPQL search, paginate feeds, add dev/prod profiles with MySQL, and seed data for development. This is where CRUD becomes a system.",
    stack: ["Web", "Data JPA", "Validation", "MySQL (prod) + H2 (dev)", "Lombok"],
    features: [
      "User → posts (1:N) → comments (1:N), tags (M:N)",
      "JOIN FETCH feeds without N+1",
      "JPQL full-text-ish search across title/content",
      "Paginated, sorted feed endpoints",
      "dev/prod profiles + data seeder",
    ],
    architecture: `USER ──1:N──▶ POST ──1:N──▶ COMMENT
                  │    ▲
                  └──M:N── TAG  (post_tag join table)

/api/posts?search=spring&page=0&size=10&sort=createdAt,desc
posts_with_author:  SELECT p JOIN FETCH p.author …  (1 query, no N+1)`,
    steps: [
      {
        title: "Model the relationships",
        text: "Author owns posts; posts own comments; posts and tags share a join table. All LAZY, mappedBy on the inverse sides, and helper methods to keep both sides in sync.",
        codeTitle: "model/Post.java (the interesting bits)",
        code: `@Entity @Table(name = "posts")
public class Post {
    @Id @GeneratedValue private Long id;

    @Column(nullable = false) private String title;
    @Column(columnDefinition = "TEXT") private String content;
    private LocalDateTime createdAt;

    @ManyToOne(fetch = FetchType.LAZY)          // many posts → one author
    @JoinColumn(name = "author_id", nullable = false)
    private User author;

    @OneToMany(mappedBy = "post", cascade = CascadeType.ALL,
               orphanRemoval = true)
    private List<Comment> comments = new ArrayList<>();

    @ManyToMany
    @JoinTable(name = "post_tag",
        joinColumns = @JoinColumn(name = "post_id"),
        inverseJoinColumns = @JoinColumn(name = "tag_id"))
    private Set<Tag> tags = new HashSet<>();

    public void addComment(Comment c) { comments.add(c); c.setPost(this); }

    @PrePersist void onCreate() { createdAt = LocalDateTime.now(); }
}`,
      },
      {
        title: "Repositories — JPQL and JOIN FETCH",
        text: "Two custom queries do the heavy lifting: a search and an N+1-safe feed.",
        codeTitle: "repository/PostRepository.java",
        code: `public interface PostRepository extends JpaRepository<Post, Long> {

    @Query("""SELECT p FROM Post p JOIN FETCH p.author
              WHERE LOWER(p.title) LIKE LOWER(CONCAT('%', :q, '%'))
                 OR LOWER(p.content) LIKE LOWER(CONCAT('%', :q, '%'))""")
    Page<Post> search(@Param("q") String query, Pageable pageable);

    @Query("SELECT p FROM Post p JOIN FETCH p.author")
    Page<Post> findFeed(Pageable pageable);

    List<Post> findByAuthor_Username(String username);   // property path!
}`,
      },
      {
        title: "Feed service with transactions",
        text: "readOnly transactions on reads; a write transaction that validates the author exists before persisting.",
        codeTitle: "service/PostService.java (excerpt)",
        code: `@Service @Transactional(readOnly = true)
public class PostService {

    public Page<PostResponse> feed(int page, int size) {
        return posts.findFeed(PageRequest.of(page, size,
            Sort.by("createdAt").descending())).map(mapper::toResponse);
    }

    @Transactional
    public PostResponse create(String username, CreatePostRequest req) {
        User author = users.findByUsername(username)
            .orElseThrow(() -> new ResourceNotFoundException("User","username", username));

        Post post = mapper.toEntity(req);
        post.setAuthor(author);
        req.tagIds().forEach(id ->
            post.getTags().add(tags.getReferenceById(id)));  // no SELECT, proxy only
        return mapper.toResponse(posts.save(post));
    }
}`,
      },
      {
        title: "Profiles + dev seeder",
        text: "Real dev experience: H2 + seeded data locally, MySQL in prod via env vars.",
        codeTitle: "config/DataSeeder.java",
        code: `@Component @Profile("dev")
public class DataSeeder implements CommandLineRunner {

    @Override
    public void run(String... args) {
        User ada = users.save(new User("ada", "ada@blog.io"));
        Post p = new Post("Why Spring Boot wins",
            "Auto-configuration removes…", ada);
        p.addComment(new Comment("Great primer!", bob));
        posts.save(p);   // cascades the comment
        log.info("Seeded demo data ✔");
    }
}

# application-prod.properties:
# spring.datasource.url=jdbc:mysql://\${DB_HOST}:3306/blogdb
# spring.datasource.username=\${DB_USER}
# spring.datasource.password=\${DB_PASS}
# spring.jpa.hibernate.ddl-auto=validate`,
      },
    ],
    extensions: [
      "Comments paginated under /api/posts/{id}/comments",
      "Tag-based filtering: /api/tags/{name}/posts",
      "A scheduled job that logs daily post counts",
      "Integration test the search endpoint with @DataJpaTest + H2",
    ],
  },
  {
    id: "p4",
    level: "Advanced",
    title: "Secure Blog — JWT Auth & Roles",
    tagline: "Take Project 3 and lock it down like production.",
    hours: "4–6 h",
    chapters: "After Ch. 20–26",
    overview:
      "Upgrade the Blog API with stateless JWT security: register/login, a filter validating tokens per request, role-based rules (only authors edit their posts; ADMINs moderate), Swagger docs with the Authorize button, and Actuator health for deployment.",
    stack: ["+ spring-boot-starter-security", "jjwt (api/impl/jackson)", "springdoc-openapi", "Actuator"],
    features: [
      "Register & login with BCrypt",
      "JWT filter + stateless SecurityFilterChain",
      "Role URLs: POST/PUT posts = USER, delete = ADMIN",
      "Ownership checks: edit only YOUR posts",
      "Swagger Authorize + /actuator/health",
    ],
    architecture: `POST /api/auth/login ─▶ JWT ──────────────┐
GET /api/posts (public)                        │
POST /api/posts ─▶ JwtFilter ─▶ SecurityContext ▼
                     │validate        Controller: @AuthenticationPrincipal User
                     ▼                 service checks post.author == currentUser
              401 / 403  ◀── AccessDenied + AuthEntryPoint`,
    steps: [
      {
        title: "Wire the security chain",
        text: "Public reads, authenticated writes, admin-only moderation. Stateless, CSRF off, JWT filter first.",
        codeTitle: "security/SecurityConfig.java (authorizeHttpRequests)",
        code: `.authorizeHttpRequests(auth -> auth
    .requestMatchers("/api/auth/**").permitAll()
    .requestMatchers("/swagger-ui/**", "/v3/api-docs/**").permitAll()
    .requestMatchers(HttpMethod.GET, "/api/posts/**", "/api/tags/**").permitAll()
    .requestMatchers(HttpMethod.DELETE, "/api/posts/**").hasRole("ADMIN")
    .anyRequest().authenticated()
)
.sessionManagement(s -> s.sessionCreationPolicy(STATELESS))
.addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);`,
      },
      {
        title: "Know WHO is calling, inside your code",
        text: "Ownership rule: you can only edit your own posts. The current user arrives via @AuthenticationPrincipal — the service enforces the business rule.",
        codeTitle: "controller + service (excerpt)",
        code: `@PutMapping("/posts/{id}")
public PostResponse update(@PathVariable Long id,
                           @Valid @RequestBody UpdatePostRequest req,
                           @AuthenticationPrincipal UserDetails current) {
    return postService.updateOwned(id, req, current.getUsername());
}

// service
@Transactional
public PostResponse updateOwned(Long id, UpdatePostRequest req, String username) {
    Post post = posts.findById(id)
        .orElseThrow(() -> new ResourceNotFoundException("Post", "id", id));

    if (!post.getAuthor().getUsername().equals(username)
        && !isAdmin(username)) {
        throw new ForbiddenOperationException("Not your post");  // → 403
    }
    post.setTitle(req.title());
    post.setContent(req.content());
    return mapper.toResponse(post);   // dirty checking updates it
}`,
      },
      {
        title: "Swagger with the Authorize button",
        text: "Register a bearer security scheme so the whole API is testable from the browser — paste the JWT once, try everything.",
        codeTitle: "config/OpenApiConfig.java",
        code: `@Configuration
@OpenAPIDefinition(info = @Info(title = "Blog API", version = "1.0"))
@SecurityScheme(
    name = "bearerAuth",
    type = SecuritySchemeType.HTTP,
    scheme = "bearer",
    bearerFormat = "JWT"
)
public class OpenApiConfig {}

// then on secured controllers: @SecurityRequirement(name = "bearerAuth")`,
      },
    ],
    extensions: [
      "Refresh tokens + /api/auth/refresh",
      "Rate-limit login attempts (Bucket4j)",
      "Method security: @PreAuthorize('hasRole(ADMIN)')",
      "Integration test auth flows with MockMvc (401/403/200 paths)",
    ],
  },
  {
    id: "p5",
    level: "Production",
    title: "E-Commerce API — The Capstone",
    tagline: "Every chapter of the Bible, shipped as one system.",
    hours: "15–20 h",
    chapters: "After Ch. 30",
    overview:
      "The production flagship: catalog with categories and caching, cart-free direct orders with transactional stock control and price snapshots, JWT auth with roles, admin product and order management, global errors, Swagger, Actuator, unit+integration tests, and Docker Compose with MySQL. Finish this and you can comfortably build backend for real products.",
    stack: ["Everything from P2–P4", "MySQL 8", "Docker Compose", "JUnit 5 + Mockito + MockMvc"],
    features: [
      "JWT auth: USER shops, ADMIN manages",
      "Catalog: products + categories, cached, paginated, searchable",
      "Orders: transactional stock checks, price snapshots, status workflow",
      "InsufficientStockException → 409 via global handler",
      "Swagger + Actuator + Docker Compose deployable",
      "Test suite: order placement rules, security paths, repo queries",
    ],
    architecture: `           ┌─────────────── docker compose ───────────────┐
           │  app (8080)  ─────────▶  mysql:8.0 (3306)    │
           └──────────────────────────────────────────────┘
CLIENT ─▶ API ─▶ JwtFilter ─▶ Controllers ─▶ Services (@Transactional)
                                   │              │
                             OpenAPI docs     Repositories ─▶ MySQL
                                   │          ┌──────────────┐
                              /actuator/health│ USER 1─N ORDER│
                                              │ PRODUCT N─N ORDER (via ORDER_ITEM)
                                              │ CATEGORY 1─N PRODUCT
                                              └──────────────┘`,
    steps: [
      {
        title: "Entities — the money tables",
        text: "Product with stock; Order + OrderItem with the crucial price snapshot; status enum as the state machine.",
        codeTitle: "model/Order.java · OrderItem.java (core)",
        code: `@Entity @Table(name = "orders")
public class Order {
    @Id @GeneratedValue private Long id;

    @ManyToOne(fetch = LAZY) @JoinColumn(name = "user_id")
    private User user;

    @OneToMany(mappedBy = "order", cascade = ALL, orphanRemoval = true)
    private List<OrderItem> items = new ArrayList<>();

    @Enumerated(STRING) private OrderStatus status = OrderStatus.PENDING;
    private BigDecimal totalAmount;
    private String shippingAddress;
    private LocalDateTime orderDate;

    @PrePersist void onCreate() { orderDate = LocalDateTime.now(); }
}

@Entity
public class OrderItem {
    @Id @GeneratedValue private Long id;

    @ManyToOne(fetch = LAZY) @JoinColumn(name = "order_id")
    private Order order;

    @ManyToOne(fetch = LAZY) @JoinColumn(name = "product_id")
    private Product product;

    private Integer quantity;
    @Column(nullable = false)
    private BigDecimal price;     // ← SNAPSHOT. Not a lookup. A fact of history.
}

public enum OrderStatus { PENDING, CONFIRMED, SHIPPED, DELIVERED, CANCELLED }`,
      },
      {
        title: "placeOrder — the transactional core",
        text: "The exact service from Chapter 30: validate stock per item, decrement, snapshot prices, compute total — all-or-nothing. This one method is a senior interview answer.",
        codeTitle: "service/OrderService.java",
        code: `@Transactional
public OrderResponse placeOrder(String username, CreateOrderRequest req) {
    User user = users.findByUsername(username)
        .orElseThrow(() -> new ResourceNotFoundException("User","u", username));

    Order order = new Order();
    order.setUser(user);
    order.setShippingAddress(req.shippingAddress());
    BigDecimal total = BigDecimal.ZERO;

    for (var ir : req.items()) {
        Product p = products.findById(ir.productId())
            .orElseThrow(() -> new ResourceNotFoundException("Product","id", ir.productId()));

        if (p.getStockQuantity() < ir.quantity())
            throw new InsufficientStockException(
                "Only " + p.getStockQuantity() + " left of " + p.getName());

        p.setStockQuantity(p.getStockQuantity() - ir.quantity());  // dirty-checked

        OrderItem item = new OrderItem();
        item.setOrder(order); item.setProduct(p);
        item.setQuantity(ir.quantity());
        item.setPrice(p.getPrice());                    // snapshot!
        order.getItems().add(item);

        total = total.add(p.getPrice().multiply(BigDecimal.valueOf(ir.quantity())));
    }
    order.setTotalAmount(total);
    return orderMapper.toResponse(orders.save(order));
}`,
      },
      {
        title: "Catalog reads — cached & paginated",
        text: "The hot path is read-heavy. Cache the category list, paginate products, search by name — and evict the cache when admins edit.",
        codeTitle: "service/ProductService.java (excerpt)",
        code: `@Cacheable("categories")
public List<CategoryResponse> allCategories() {
    return categories.findAll().stream().map(mapper::toResponse).toList();
}

public Page<ProductResponse> catalog(String q, Long categoryId,
                                     int page, int size) {
    Pageable p = PageRequest.of(page, size, Sort.by("createdAt").descending());
    if (q != null && !q.isBlank())
        return products.searchByName(q, p).map(mapper::toResponse);
    if (categoryId != null)
        return products.findByCategory_Id(categoryId, p).map(mapper::toResponse);
    return products.findAll(p).map(mapper::toResponse);
}

@CacheEvict(value = {"categories", "products"}, allEntries = true)
@Transactional
public ProductResponse adminUpdate(Long id, UpdateProductRequest req) { /* … */ }`,
      },
      {
        title: "Order status workflow — admin only",
        text: "A state machine, guarded by role: PENDING → CONFIRMED → SHIPPED → DELIVERED. Illegal jumps are rejected with a domain exception.",
        codeTitle: "service/OrderService.java (transition guard)",
        code: `private static final Map<OrderStatus, Set<OrderStatus>> ALLOWED = Map.of(
    PENDING,   Set.of(CONFIRMED, CANCELLED),
    CONFIRMED, Set.of(SHIPPED, CANCELLED),
    SHIPPED,   Set.of(DELIVERED),
    DELIVERED, Set.of(),
    CANCELLED, Set.of()
);

@Transactional
public OrderResponse updateStatus(Long orderId, OrderStatus next) {
    Order order = orders.findById(orderId)
        .orElseThrow(() -> new ResourceNotFoundException("Order","id", orderId));

    if (!ALLOWED.get(order.getStatus()).contains(next))
        throw new BadRequestException(
            "Cannot move order from " + order.getStatus() + " to " + next);

    order.setStatus(next);
    return orderMapper.toResponse(order);
}

// SecurityConfig: .requestMatchers("/api/admin/**").hasRole("ADMIN")`,
      },
      {
        title: "Tests that prove the money rules",
        text: "Three tests every reviewer asks about: insufficient stock rolls back, totals are computed from snapshots, and users can't read each other's orders.",
        codeTitle: "OrderServiceTest.java (the key one)",
        code: `@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock OrderRepository orders;
    @Mock ProductRepository products;
    @Mock UserRepository users;
    @InjectMocks OrderService service;

    @Test
    void placeOrder_outOfStock_throws_andReservesNothing() {
        Product p = new Product(); p.setId(1L); p.setName("Keyboard");
        p.setStockQuantity(1); p.setPrice(BigDecimal.TEN);

        when(users.findByUsername("ada")).thenReturn(Optional.of(new User("ada")));
        when(products.findById(1L)).thenReturn(Optional.of(p));

        var req = new CreateOrderRequest("Street 1",
                List.of(new OrderItemRequest(1L, 5)));   // wants 5, has 1

        assertThrows(InsufficientStockException.class,
                     () -> service.placeOrder("ada", req));
        verify(orders, never()).save(any());             // nothing persisted
        assertEquals(1, p.getStockQuantity());           // stock untouched
    }
}`,
      },
      {
        title: "Ship it — Docker Compose",
        text: "One command runs API + MySQL exactly like production. Set the prod profile, let env vars wire the datasource, expose actuator health for the platform.",
        codeTitle: "docker-compose.yml (app service)",
        code: `services:
  app:
    build: .
    ports: ["8080:8080"]
    depends_on: [db]
    environment:
      SPRING_PROFILES_ACTIVE: prod
      SPRING_DATASOURCE_URL: jdbc:mysql://db:3306/shopdb
      SPRING_DATASOURCE_USERNAME: root
      SPRING_DATASOURCE_PASSWORD: \${DB_PASSWORD:-secret}
      APP_JWT_SECRET: \${JWT_SECRET}
  db:
    image: mysql:8.0
    environment:
      MYSQL_DATABASE: shopdb
      MYSQL_ROOT_PASSWORD: \${DB_PASSWORD:-secret}
    volumes: ["db_data:/var/lib/mysql"]
volumes:
  db_data:

# docker compose up --build  →  http://localhost:8080/swagger-ui.html`,
      },
    ],
    extensions: [
      "Payments: mock payment gateway + webhook endpoint with idempotency key",
      "Product image upload (Chapter 21) to /uploads or S3",
      "Order confirmation email via @Async (Chapter 22)",
      "Wishlist (M:N user↔product) and product reviews with average rating",
      "Split into microservices: user-service, product-service, order-service + gateway",
    ],
  },
];
