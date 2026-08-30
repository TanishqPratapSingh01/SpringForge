import { Part } from "./types";

export const part5: Part = {
  id: 5,
  tag: "PART 5",
  title: "The Capstone",
  tagline: "Wire every concept into one production system.",
  description:
    "The E-Commerce API capstone: entities, relationships, orders with stock logic, JWT security, DTOs, caching and deployment — every chapter applied at once.",
  accent: "#fbbf24",
  chapters: [
    {
      id: 30,
      title: "Full Production Project — E-Commerce API",
      subtitle: "Every chapter, one system",
      minutes: 90,
      level: "Production",
      outcomes: [
        "Design the full entity model and its relationships",
        "Implement order placement with stock business rules",
        "Integrate auth, DTOs, caching, docs and Docker",
        "Use the build roadmap from the Projects page",
      ],
      blocks: [
        {
          type: "intro",
          text: "This is where it all converges. The capstone is a complete E-Commerce REST API: users register and log in with JWT, browse products by category with pagination, place orders that validate and decrement stock transactionally, with global error handling, Swagger docs, Actuator health and a Docker deployment. Below is the blueprint; the Projects page walks you through building it step by step.",
        },
        { type: "heading", text: "The domain model" },
        {
          type: "diagram",
          title: "Entities & relationships",
          code: `USER ──────── 1:N ──────── ORDER
 id, username                  id, status (enum)
 password (BCrypt)             totalAmount
 role (USER/ADMIN)             shippingAddress
                               orderDate
CATEGORY ── 1:N ── PRODUCT        │
 id, name              id, name   │ 1:N
                      price       ▼
                      stockQty   ORDER_ITEM ── N:1 ── PRODUCT
                      imageUrl    id, quantity,
                      category_id  price (snapshot)`,
        },
        { type: "heading", text: "The heart of the system — placing an order" },
        {
          type: "code",
          title: "service/OrderService.java — business rules in one transaction",
          code: `@Service
public class OrderService {

    private final OrderRepository orders;
    private final ProductRepository products;

    @Transactional                              // all-or-nothing
    public Order placeOrder(User user, CreateOrderRequest req) {
        Order order = new Order();
        order.setUser(user);
        order.setStatus(OrderStatus.PENDING);
        order.setShippingAddress(req.shippingAddress());
        order.setOrderDate(LocalDateTime.now());

        BigDecimal total = BigDecimal.ZERO;

        for (var itemReq : req.items()) {
            Product p = products.findById(itemReq.productId())
                .orElseThrow(() -> new ResourceNotFoundException(
                    "Product", "id", itemReq.productId()));

            // BUSINESS RULE: enough stock?
            if (p.getStockQuantity() < itemReq.quantity()) {
                throw new InsufficientStockException(
                    "Not enough stock for " + p.getName());
            }

            p.setStockQuantity(p.getStockQuantity() - itemReq.quantity());
            products.save(p);                    // decrement stock

            OrderItem item = new OrderItem();
            item.setOrder(order);
            item.setProduct(p);
            item.setQuantity(itemReq.quantity());
            item.setPrice(p.getPrice());         // PRICE SNAPSHOT at purchase time
            order.getItems().add(item);

            total = total.add(p.getPrice()
                        .multiply(BigDecimal.valueOf(itemReq.quantity())));
        }

        order.setTotalAmount(total);
        return orders.save(order);   // cascade saves the items too
    }
}
/* If item #3 fails the stock check, the @Transactional rollback
   restores items #1 and #2's stock automatically. Zero partial orders. */`,
        },
        { type: "heading", text: "How every chapter shows up" },
        {
          type: "points",
          points: [
            { label: "Ch 3 · DI", text: "Services, repos and mappers wired by constructor injection — no 'new' anywhere." },
            { label: "Ch 8-9 · JPA", text: "Six entities, LAZY relationships, derived queries + JPQL for reports." },
            { label: "Ch 12-13 · DTOs & Errors", text: "ProductResponse/OrderResponse records; InsufficientStockException → 409 via the global handler." },
            { label: "Ch 16-17 · Pagination", text: "Product catalog paginated with sort; order history per user." },
            { label: "Ch 20 · Security", text: "Register/login issue JWTs; /api/orders requires auth; /api/admin/** requires ADMIN." },
            { label: "Ch 23 · Cache", text: "@Cacheable(\"products\") on the hot catalog endpoint; evicted on admin edits." },
            { label: "Ch 25-27 · Ops", text: "Swagger UI documents everything, /actuator/health feeds the platform, Docker Compose runs API + MySQL." },
          ],
        },
        {
          type: "code",
          title: "The API surface you'll build",
          code: `POST   /api/auth/register            → create account            (public)
POST   /api/auth/login               → get JWT                   (public)
GET    /api/products?page=0&size=8   → browse catalog            (public, cached)
GET    /api/products/{id}            → product details           (public)
GET    /api/categories               → all categories            (public, cached)
POST   /api/orders                   → place order               (USER)
GET    /api/orders/my                → my order history          (USER)
POST   /api/admin/products           → add product               (ADMIN)
PUT    /api/admin/products/{id}      → update product            (ADMIN)
PATCH  /api/admin/orders/{id}/status → SHIPPED / DELIVERED …     (ADMIN)`,
        },
        {
          type: "callout",
          variant: "tip",
          title: "Build it guided",
          text: "Open the Projects page — Project 05 breaks this into 6 guided steps with code for every layer, plus extension challenges (payments, wishlist, reviews) once the core works.",
        },
      ],
      takeaways: [
        "A production API = layers + DTOs + transactions + security + docs + health + Docker",
        "Price snapshots on order items protect history when catalog prices change",
        "@Transactional around multi-write business operations is non-negotiable",
        "When the capstone runs, you are genuinely job-ready for junior backend roles",
      ],
    },
  ],
};
