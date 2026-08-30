import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, GitFork, Repeat2, EyeOff, Boxes } from "lucide-react";
import { CodeBlock } from "./BlockRenderer";
import Tilt from "./Tilt";

const PILLARS = [
  {
    id: "encapsulation",
    icon: Lock,
    name: "Encapsulation",
    tagline: "Guard the state. Expose behavior, never internals.",
    text: "Fields stay private; the only way in is through methods that enforce your rules. In Spring, that's why entities have private fields and why business invariants live in the service layer — data can never be put into an illegal state.",
    springLink: "JPA entities · private fields + getters/setters",
    code: `public class BankAccount {
    private double balance;          // hidden state

    public void deposit(double amt) {
        if (amt <= 0)
            throw new IllegalArgumentException("positive only");
        balance += amt;              // the ONLY door in
    }

    public double getBalance() {     // controlled view out
        return balance;
    }
}
// account.balance = -500;   ← impossible by design`,
  },
  {
    id: "inheritance",
    icon: GitFork,
    name: "Inheritance",
    tagline: "Share what is common. Specialize what differs.",
    text: "Child classes absorb a parent's fields and methods via extends. Spring uses it so one interface can hand you superpowers: JpaRepository extends PagingAndSortingRepository extends CrudRepository — that's why findAll() exists with zero code from you.",
    springLink: "JpaRepository hierarchy · BaseEntity patterns",
    code: `public class BaseEntity {
    @Id @GeneratedValue
    private Long id;
    private LocalDateTime createdAt;

    @PrePersist void stamp() {
        createdAt = LocalDateTime.now();
    }
}

@Entity
public class Student extends BaseEntity {
    // inherits id + createdAt — free audit trail
    private String firstName;
}

// JpaRepository<Student, Long>
//   extends PagingAndSortingRepository
//     extends CrudRepository  ← findAll() lives here`,
  },
  {
    id: "polymorphism",
    icon: Repeat2,
    name: "Polymorphism",
    tagline: "One contract, many behaviors — chosen at runtime.",
    text: "The heart of Spring: you declare a dependency on an INTERFACE, and the container injects whichever implementation fits the environment. Dev gets a fake email sender, prod gets SMTP — and not one line of caller code changes.",
    springLink: "Interfaces + @Profile · @Qualifier · strategy beans",
    code: `public interface NotificationService {
    void send(String msg);
}

@Service @Profile("dev")      // injected in dev
public class LogNotifier implements NotificationService {
    public void send(String m) { log.info("dev: " + m); }
}

@Service @Profile("prod")     // injected in prod
public class EmailNotifier implements NotificationService {
    public void send(String m) { /* real SMTP */ }
}

// consumer never changes:
public class OrderService {
    private final NotificationService notifier; // Spring picks
}`,
  },
  {
    id: "abstraction",
    icon: EyeOff,
    name: "Abstraction",
    tagline: "Know WHAT it does. Stay blind to HOW.",
    text: "Expose capabilities, hide machinery. When you call repository.findAll() you don't see connection pools, SQL generation or result mapping — just a List back. Whole careers are built on calling abstractions confidently and peeking behind them when things break.",
    springLink: "Spring Data · JDBC · every starter you add",
    code: `// what you write:
List<Student> all = studentRepository.findAll();

// what you never see (abstraction doing its job):
//   1. borrow connection from HikariCP pool
//   2. PreparedStatement ps = conn.prepareStatement(
//        "SELECT id, first_name, last_name, email FROM students");
//   3. ResultSet rs = ps.executeQuery();
//   4. map every row → new Student(...) instances
//   5. return the connection to the pool
//
// One line for you. Fifty for the framework. That is abstraction.`,
  },
];

export default function OOP() {
  const [active, setActive] = useState(PILLARS[2].id);
  const current = PILLARS.find((p) => p.id === active)!;

  return (
    <section className="relative max-w-7xl mx-auto px-4 md:px-6 py-20">
      <div className="orb w-[460px] h-[460px] bg-sky-800/15 top-10 -left-52" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7 }}
        className="mb-12"
      >
        <div className="flex items-center gap-3 mb-4">
          <span className="w-9 h-9 rounded-xl bg-spring-500/12 border border-spring-500/25 grid place-items-center">
            <Boxes size={17} className="text-spring-400" />
          </span>
          <span className="font-mono text-[11px] tracking-[0.3em] uppercase text-spring-400">Prerequisite Lab</span>
        </div>
        <h2 className="font-display font-bold text-[#f0f7ea] tracking-tight" style={{ fontSize: "clamp(1.9rem, 4.5vw, 3.2rem)" }}>
          OOP is not optional.
          <br />
          <span className="text-gradient">It's the whole operating system.</span>
        </h2>
        <p className="mt-4 text-[14px] text-[#93a78e] max-w-2xl leading-relaxed">
          Every Spring concept — beans, repositories, DI — is applied object-oriented programming.
          Master the four pillars here, interactively, then watch them reappear inside the framework.
        </p>
      </motion.div>

      <div className="grid lg:grid-cols-[380px_1fr] gap-6 items-start">
        {/* pillar selector */}
        <div className="grid gap-3">
          {PILLARS.map((p, i) => {
            const isActive = p.id === active;
            return (
              <motion.button
                key={p.id}
                onClick={() => setActive(p.id)}
                initial={{ opacity: 0, x: -24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.07 }}
                className={`relative text-left rounded-2xl border p-5 transition-all overflow-hidden ${
                  isActive
                    ? "border-spring-500/45 bg-spring-500/[0.08] shadow-[0_0_40px_rgba(109,179,63,0.12)]"
                    : "border-white/[0.06] bg-white/[0.02] hover:border-spring-500/25 hover:bg-spring-500/[0.04]"
                }`}
              >
                {isActive && (
                  <motion.div layoutId="pillar-glow" className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-spring-400 to-spring-600" />
                )}
                <div className="flex items-center gap-4">
                  <span className={`w-11 h-11 rounded-xl grid place-items-center border transition-colors ${
                    isActive ? "bg-spring-500/20 border-spring-500/40" : "bg-white/[0.04] border-white/[0.08]"
                  }`}>
                    <p.icon size={19} className={isActive ? "text-spring-300" : "text-[#8ba287]"} />
                  </span>
                  <div>
                    <h3 className={`font-display font-semibold text-[16px] ${isActive ? "text-spring-300" : "text-[#e2ecdD]"}`}>
                      {p.name}
                    </h3>
                    <p className="text-[11.5px] text-[#869b81] mt-0.5">{p.tagline}</p>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* detail */}
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <Tilt max={3}>
              <div className="rounded-2xl border border-spring-500/20 bg-gradient-to-b from-spring-500/[0.05] to-transparent p-6 md:p-7">
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <h3 className="font-display font-bold text-[22px] text-[#f0f7ea]">{current.name}</h3>
                  <span className="font-mono text-[9.5px] tracking-[0.18em] uppercase text-spring-300 border border-spring-500/30 bg-spring-500/10 rounded-md px-2.5 py-1">
                    in spring — {current.springLink}
                  </span>
                </div>
                <p className="text-[13.5px] leading-[1.85] text-[#aec2a7] mt-3.5">{current.text}</p>
                <CodeBlock code={current.code} title={`${current.id}.java`} />
              </div>
            </Tilt>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
