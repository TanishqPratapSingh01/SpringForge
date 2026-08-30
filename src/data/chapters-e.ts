import { Part } from "./types";

export const part4a: Partial<Part> = {
  chapters: [
    {
      id: 20,
      title: "Spring Security & JWT Authentication",
      subtitle: "Stateless auth, the way production does it",
      minutes: 60,
      level: "Advanced",
      outcomes: [
        "Explain the full JWT request flow",
        "Configure a stateless SecurityFilterChain",
        "Generate and validate JWTs",
        "Protect endpoints by role",
      ],
      blocks: [
        {
          type: "intro",
          text: "Adding spring-boot-starter-security locks EVERY endpoint by default. This chapter builds the production-standard pattern: register & login endpoints that issue a signed JWT, and a filter that validates that token on every request — no server-side sessions.",
        },
        { type: "heading", text: "The flow — memorize this diagram" },
        {
          type: "diagram",
          title: "JWT authentication lifecycle",
          code: `1. REGISTER                 POST /api/auth/register
   client ──▶ server          {username, password}
             server hashes password with BCrypt ──▶ saves to DB

2. LOGIN                    POST /api/auth/login
   client ──▶ server          {username, password}
             server verifies hash ──▶ signs a JWT ──▶ returns it
   client ◀── { "token": "eyJhbG…" }

3. EVERY NEXT REQUEST
   client ──▶ server          Authorization: Bearer eyJhbG…
             JwtFilter: validate signature + expiry
                        load user ──▶ set SecurityContext
             controller runs with an authenticated user

4. If token missing/invalid/expired ──▶ 401 Unauthorized`,
        },
        { type: "heading", text: "Step 1 — the User entity (password always hashed)" },
        {
          type: "code",
          title: "model/User.java",
          code: `@Entity @Table(name = "users")
public class User {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String username;

    @Column(nullable = false)
    private String password;          // BCrypt hash — NEVER plain text

    @Enumerated(EnumType.STRING)
    private Role role;                // USER, ADMIN
}

public enum Role { USER, ADMIN }`,
        },
        { type: "heading", text: "Step 2 — generate & validate tokens" },
        {
          type: "code",
          title: "security/JwtTokenProvider.java (add jjwt dependencies)",
          code: `@Component
public class JwtTokenProvider {

    @Value("\${app.jwt.secret}")     private String secret;
    @Value("\${app.jwt.expiration}") private long expirationMs;

    public String generateToken(String username) {
        Instant now = Instant.now();
        return Jwts.builder()
            .subject(username)
            .issuedAt(Date.from(now))
            .expiration(Date.from(now.plusMillis(expirationMs)))
            .signWith(key())
            .compact();
    }

    public boolean validate(String token) {
        try {
            Jwts.parser().verifyWith(key()).build().parseSignedClaims(token);
            return true;
        } catch (JwtException e) { return false; }
    }

    public String getUsername(String token) {
        return Jwts.parser().verifyWith(key()).build()
                   .parseSignedClaims(token).getPayload().getSubject();
    }

    private SecretKey key() {
        return Keys.hmacShaKeyFor(secret.getBytes()); // ≥ 32 bytes
    }
}`,
        },
        { type: "heading", text: "Step 3 — the filter that checks every request" },
        {
          type: "code",
          title: "security/JwtAuthenticationFilter.java",
          code: `@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtTokenProvider tokens;
    private final CustomUserDetailsService users;

    @Override
    protected void doFilterInternal(HttpServletRequest req,
                                    HttpServletResponse res,
                                    FilterChain chain)
            throws ServletException, IOException {

        String header = req.getHeader("Authorization");

        if (header != null && header.startsWith("Bearer ")) {
            String token = header.substring(7);

            if (tokens.validate(token)) {
                String username = tokens.getUsername(token);
                UserDetails user = users.loadUserByUsername(username);

                var auth = new UsernamePasswordAuthenticationToken(
                        user, null, user.getAuthorities());
                SecurityContextHolder.getContext().setAuthentication(auth);
            }
        }
        chain.doFilter(req, res);   // continue the chain either way
    }
}`,
        },
        { type: "heading", text: "Step 4 — the security configuration" },
        {
          type: "code",
          title: "security/SecurityConfig.java",
          code: `@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtFilter;

    @Bean
    SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
          .csrf(csrf -> csrf.disable())            // stateless JWT API
          .sessionManagement(s ->
              s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
          .authorizeHttpRequests(auth -> auth
              .requestMatchers("/api/auth/**").permitAll()         // public
              .requestMatchers("/swagger-ui/**", "/v3/api-docs/**").permitAll()
              .requestMatchers(HttpMethod.GET, "/api/products/**").permitAll()
              .requestMatchers("/api/admin/**").hasRole("ADMIN")   // admin only
              .anyRequest().authenticated()                        // rest needs JWT
          )
          .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    @Bean PasswordEncoder passwordEncoder() { return new BCryptPasswordEncoder(); }

    @Bean AuthenticationManager authenticationManager(
            AuthenticationConfiguration cfg) throws Exception {
        return cfg.getAuthenticationManager();
    }
}`,
        },
        { type: "heading", text: "Step 5 — register & login endpoints" },
        {
          type: "code",
          title: "controller/AuthController.java",
          code: `@RestController @RequestMapping("/api/auth")
public class AuthController {

    @PostMapping("/register")
    public ResponseEntity<String> register(@RequestBody RegisterRequest req) {
        if (users.existsByUsername(req.username()))
            throw new DuplicateResourceException("Username taken");

        User u = new User();
        u.setUsername(req.username());
        u.setPassword(encoder.encode(req.password()));   // HASH before saving!
        u.setRole(Role.USER);
        users.save(u);
        return ResponseEntity.status(HttpStatus.CREATED).body("Registered");
    }

    @PostMapping("/login")
    public AuthResponse login(@RequestBody LoginRequest req) {
        authManager.authenticate(new UsernamePasswordAuthenticationToken(
                req.username(), req.password()));        // throws if wrong

        String token = tokens.generateToken(req.username());
        return new AuthResponse(token, "Bearer");
    }
}

// Client stores the token, then sends it on every request:
// curl -H "Authorization: Bearer eyJhbG…" http://localhost:8080/api/orders`,
        },
        {
          type: "callout",
          variant: "warn",
          title: "JWT golden rules",
          text: "Secrets ≥ 256 bits and from env vars. Tokens expire (15 min – 24 h). HTTPS only in production. Never store tokens in localStorage if you can use httpOnly cookies — XSS can read localStorage.",
        },
      ],
      takeaways: [
        "Login returns a signed JWT; every request carries it in the Authorization header",
        "STATELESS sessions + CSRF off for pure token APIs; a filter authenticates each request",
        "Passwords are BCrypt-hashed — always hash BEFORE save",
        "permitAll for auth/docs, hasRole for admin zones, authenticated for the rest",
      ],
    },
    {
      id: 21,
      title: "File Upload & Download",
      subtitle: "Multipart uploads, done safely",
      minutes: 25,
      level: "Advanced",
      outcomes: [
        "Accept multipart file uploads",
        "Validate type and size before storing",
        "Serve files back for download",
      ],
      blocks: [
        {
          type: "intro",
          text: "Product images, CSV imports, avatars — every real app moves files. Spring handles multipart natively; your job is validating, storing predictably, and never trusting the client.",
        },
        {
          type: "code",
          title: "controller/FileController.java",
          code: `@RestController @RequestMapping("/api/files")
public class FileController {

    private static final Set<String> ALLOWED =
        Set.of("image/jpeg", "image/png", "application/pdf");
    private final Path root = Paths.get("uploads");

    @PostMapping("/upload")
    public Map<String, String> upload(@RequestParam("file") MultipartFile file)
            throws IOException {

        if (file.isEmpty()) throw new BadRequestException("Empty file");
        if (!ALLOWED.contains(file.getContentType()))
            throw new BadRequestException("Only JPEG/PNG/PDF allowed");

        // Sanitize + uniquify the name — never save client paths as-is
        String original = StringUtils.cleanPath(
                Objects.requireNonNull(file.getOriginalFilename()));
        String stored = UUID.randomUUID() + "-" + original;

        Files.createDirectories(root);
        Files.copy(file.getInputStream(), root.resolve(stored),
                   StandardCopyOption.REPLACE_EXISTING);

        return Map.of("fileName", stored, "size",
                      String.valueOf(file.getSize()));
    }

    @GetMapping("/download/{name}")
    public ResponseEntity<Resource> download(@PathVariable String name)
            throws IOException {
        Path path = root.resolve(name).normalize();
        if (!path.startsWith(root)) throw new BadRequestException("Invalid path");

        return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION,
                    "attachment; filename=\\"" + path.getFileName() + "\\"")
            .body(new UrlResource(path.toUri()));
    }
}`,
        },
        {
          type: "code",
          title: "Limits in application.properties",
          code: `spring.servlet.multipart.max-file-size=5MB
spring.servlet.multipart.max-request-size=10MB`,
        },
        {
          type: "callout",
          variant: "tip",
          title: "Production move",
          text: "On real deployments, stream files to object storage (S3, Cloudinary, GCS) and store only the URL in your database. Local disks disappear on container restarts.",
        },
      ],
      takeaways: [
        "@RequestParam MultipartFile receives uploads; whitelist content types",
        "UUID-prefix stored names; normalize paths against traversal",
        "Set multipart size limits in properties",
        "Production: object storage + URL in DB, not local disk",
      ],
    },
    {
      id: 22,
      title: "Sending Email",
      subtitle: "Welcome mails & order confirmations",
      minutes: 20,
      level: "Advanced",
      outcomes: [
        "Configure SMTP with spring-boot-starter-mail",
        "Send simple and HTML emails",
        "Send asynchronously so requests stay fast",
      ],
      blocks: [
        {
          type: "intro",
          text: "Registration confirmations, password resets, receipts — email is a core side effect of business operations. The key production insight: sending takes seconds, so do it @Async and never block the user's request.",
        },
        {
          type: "code",
          title: "application.properties (Gmail example)",
          code: `spring.mail.host=smtp.gmail.com
spring.mail.port=587
spring.mail.username=\${MAIL_USER}
spring.mail.password=\${MAIL_APP_PASSWORD}   # Gmail "App Password", not your login!
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true`,
        },
        {
          type: "code",
          title: "service/EmailService.java",
          code: `@Service
public class EmailService {

    private final JavaMailSender mailSender;

    @Async                                  // returns instantly, sends in background
    public void sendWelcomeEmail(String to, String name) {
        SimpleMailMessage msg = new SimpleMailMessage();
        msg.setTo(to);
        msg.setSubject("Welcome to SpringForge, " + name + "!");
        msg.setText("Your account is ready. Start building!");
        mailSender.send(msg);
    }

    @Async
    public void sendHtmlEmail(String to, String subject, String html)
            throws MessagingException {
        MimeMessage msg = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(msg, true, "UTF-8");
        helper.setTo(to);
        helper.setSubject(subject);
        helper.setText(html, true);         // true = HTML body
        mailSender.send(msg);
    }
}

// Enable async in a config class:
@Configuration @EnableAsync
public class AsyncConfig {}`,
        },
        {
          type: "text",
          text: "Call it from your business services after the main work commits: orderService.placeOrder(…) → emailService.sendOrderConfirmation(...). Because it's @Async, slow SMTP never delays the HTTP response.",
        },
      ],
      takeaways: [
        "starter-mail + host/port/credentials from env vars",
        "@Async + @EnableAsync so SMTP latency never blocks requests",
        "Gmail needs an App Password, not your real password",
        "Trigger emails from services after the transaction commits",
      ],
    },
    {
      id: 23,
      title: "Caching — Speed Without a Database Hit",
      subtitle: "@Cacheable and friends",
      minutes: 20,
      level: "Advanced",
      outcomes: [
        "Enable caching and pick cache names/keys",
        "Use @Cacheable, @CacheEvict, @CachePut correctly",
        "Know when to reach for Redis",
      ],
      blocks: [
        {
          type: "intro",
          text: "A category list changes twice a year but gets queried 10,000 times a day. Caching stores the result in memory and skips the database entirely. Spring's cache abstraction makes it three annotations deep.",
        },
        {
          type: "code",
          title: "The three annotations that run everything",
          code: `@Configuration @EnableCaching       // turn the magic on
public class CacheConfig {}

@Service
public class ProductService {

    @Cacheable("products")              // 1st call: DB. Next calls: memory.
    public List<Product> getAll() {
        return repository.findAll();    // key = "all" (no args)
    }

    @Cacheable(value = "product", key = "#id")   // key = the id argument
    public Product getById(Long id) {
        return repository.findById(id).orElseThrow();
    }

    @CachePut(value = "product", key = "#result.id")  // always runs + refreshes cache
    public Product update(Long id, Product p) {
        return repository.save(p);
    }

    @CacheEvict(value = {"products", "product"}, allEntries = true)
    public Product create(Product p) {               // new product → stale list
        return repository.save(p);                   // evict affected caches
    }
}`,
        },
        {
          type: "points",
          points: [
            { label: "@Cacheable", text: "Check cache first; miss → run method, store result." },
            { label: "@CachePut", text: "Always run the method, then update the cache with the result." },
            { label: "@CacheEvict", text: "Remove entries — on writes/deletes so stale data dies." },
            { label: "Keys", text: "SpEL expressions: key = \"#id\", key = \"#req.email()\". Wrong keys = wrong cache hits." },
          ],
        },
        {
          type: "callout",
          variant: "info",
          title: "Default vs Redis",
          text: "With no extra config, Spring uses an in-memory ConcurrentHashMap — perfect for a single instance. Multiple instances need a shared cache: add spring-boot-starter-data-redis, point spring.data.redis.host at Redis, and your annotations work unchanged.",
        },
      ],
      takeaways: [
        "@EnableCaching once; @Cacheable for reads, @CacheEvict for writes",
        "Keys select entries — get them right or serve wrong data",
        "In-memory default for one instance; Redis when you scale out",
        "Anything cacheable must tolerate slightly-stale data — cache reads, not truths",
      ],
    },
    {
      id: 24,
      title: "Scheduling — Cron Jobs in Spring",
      subtitle: "@Scheduled for the jobs that run themselves",
      minutes: 15,
      level: "Advanced",
      outcomes: [
        "Enable scheduling and use fixed rates/delays",
        "Write cron expressions",
        "Handle long-running jobs safely",
      ],
      blocks: [
        {
          type: "intro",
          text: "Nightly cleanups, hourly report emails, session expiry sweeps — some code must run on a clock, not on a request. @Scheduled turns any bean method into a background job.",
        },
        {
          type: "code",
          title: "service/ScheduledTasks.java",
          code: `@Configuration @EnableScheduling          // turn the clock on
public class SchedulingConfig {}

@Component
public class CleanupTasks {

    private static final Logger log = LoggerFactory.getLogger(CleanupTasks.class);

    @Scheduled(fixedRate = 60_000)              // every 60s, start-to-start
    public void heartbeat() {
        log.debug("alive");
    }

    @Scheduled(fixedDelay = 300_000, initialDelay = 10_000)  // 5 min AFTER previous ends
    public void syncInventory() {
        log.info("Syncing inventory…");
    }

    @Scheduled(cron = "0 0 2 * * *")            // every day at 02:00
    public void deleteExpiredSessions() {
        int deleted = sessionRepo.deleteExpired();
        log.info("Purged {} expired sessions", deleted);
    }

    @Scheduled(cron = "0 30 9 * * MON-FRI", zone = "Asia/Kolkata")
    public void weekdayReport() { /* send morning report */ }
}

// CRON format:  sec  min  hour  day-of-month  month  day-of-week
// "0 0 2 * * *"      → 02:00 daily
// "0 */15 * * * *"   → every 15 minutes
// "0 0 9 1 * *"      → 09:00 on the 1st of each month`,
        },
        {
          type: "callout",
          variant: "warn",
          title: "Production cautions",
          text: "Scheduled tasks run in EVERY instance — with 3 replicas, your nightly job fires 3 times. Use a leader lock (ShedLock) or an external scheduler in multi-instance deployments. Keep jobs idempotent: running twice must be safe.",
        },
      ],
      takeaways: [
        "@EnableScheduling + @Scheduled = background jobs with zero infra",
        "fixedRate (interval between starts) vs fixedDelay (after finish) vs cron (clock time)",
        "Cron: sec min hour dom month dow",
        "Idempotent jobs + distributed lock when running multiple instances",
      ],
    },
  ],
};
