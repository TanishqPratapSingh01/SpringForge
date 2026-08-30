import { motion } from "framer-motion";
import { ArrowDown, BookOpen, Layers, Zap, FolderGit2, Coffee, Boxes, ShieldCheck, Rocket, Braces } from "lucide-react";
import Scene from "./Scene";

const ANNOTATIONS = [
  "@SpringBootApplication", "@RestController", "@Service", "@Repository", "@Entity",
  "@Autowired", "@Transactional", "@GetMapping", "@RequestBody", "@Valid",
  "@Cacheable", "@Scheduled", "@RestControllerAdvice", "@SpringBootTest", "@Bean", "@Profile",
];

const STATS = [
  { icon: BookOpen, value: "30", label: "Deep chapters" },
  { icon: Braces, value: "200+", label: "Code examples" },
  { icon: Zap, value: "40", label: "Quiz questions" },
  { icon: Layers, value: "50", label: "Flashcards" },
  { icon: FolderGit2, value: "5", label: "Full projects" },
];

const PILLARS = [
  { icon: Coffee, title: "Zero-assumption Java & OOP", text: "The four pillars, generics, lambdas and Optional — explained before Spring ever appears." },
  { icon: Boxes, title: "Architecture, not snippets", text: "Every concept taught inside the real Controller → Service → Repository layered system." },
  { icon: ShieldCheck, title: "Production security", text: "Stateless JWT auth, BCrypt, role-based access — the way real backends protect data." },
  { icon: Rocket, title: "Ship it for real", text: "Tests, health checks, Swagger docs and Docker. You end by deploying, not just reading." },
];

export default function Hero({ goProjects, goFlashcards }: { goProjects: () => void; goFlashcards: () => void }) {
  return (
    <section className="relative min-h-[100svh] flex flex-col overflow-hidden">
      {/* backdrop */}
      <div className="hero-grid absolute inset-0" />
      <div className="orb w-[560px] h-[560px] bg-spring-600/20 -top-40 -left-40" />
      <div className="orb w-[420px] h-[420px] bg-spring-500/10 top-1/3 -right-32" />
      <Scene />

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-4 pt-28 pb-14">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="glass rounded-full px-4 py-1.5 flex items-center gap-2 mb-7"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-spring-400" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-spring-400" />
          </span>
          <span className="font-mono text-[10.5px] md:text-[11px] tracking-[0.25em] text-spring-300 uppercase">
            The Complete Spring Boot Bible · Interactive Edition
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="font-display font-bold tracking-tight leading-[0.98] text-[#f2f9ec]"
          style={{ fontSize: "clamp(2.6rem, 8vw, 6.2rem)" }}
        >
          Master <span className="text-gradient">Spring Boot</span>
          <br />
          <span className="text-[#c7d8bf]" style={{ fontSize: "clamp(1.7rem, 5vw, 3.6rem)" }}>
            from first line to <span className="text-gradient-amber">production.</span>
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.22 }}
          className="mt-6 max-w-2xl text-[14.5px] md:text-[16px] leading-relaxed text-[#a9bc9f]"
        >
          A 30-chapter interactive journey — OOP fundamentals, the IoC container, every
          annotation, JPA, security, Docker — reinforced with 3D flashcards, exam quizzes
          and five guided projects that take you from{" "}
          <span className="text-spring-300 font-mono text-[13.5px]">@SpringBootApplication</span>{" "}
          to a deployed E-Commerce API.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.34 }}
          className="mt-9 flex flex-wrap items-center justify-center gap-3.5"
        >
          <a
            href="#roadmap"
            className="group relative rounded-xl bg-gradient-to-br from-spring-400 to-spring-600 px-7 py-3.5 font-display font-semibold text-[14px] text-forest-950 shadow-[0_10px_40px_-8px_rgba(109,179,63,0.55)] hover:shadow-[0_15px_50px_-8px_rgba(109,179,63,0.75)] hover:-translate-y-0.5 transition-all"
          >
            Start Chapter 01
            <ArrowDown size={15} className="inline ml-2 -mt-0.5 group-hover:translate-y-0.5 transition-transform" />
          </a>
          <button
            onClick={goProjects}
            className="glass rounded-xl px-7 py-3.5 font-display font-semibold text-[14px] text-[#e6f0e3] hover:border-spring-500/40 hover:bg-spring-500/10 transition-all"
          >
            See the 5 Projects
          </button>
          <button
            onClick={goFlashcards}
            className="glass rounded-xl px-7 py-3.5 font-display font-semibold text-[14px] text-[#e6f0e3] hover:border-spring-500/40 hover:bg-spring-500/10 transition-all"
          >
            Drill Flashcards
          </button>
        </motion.div>

        {/* stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.48 }}
          className="mt-14 grid grid-cols-3 md:grid-cols-5 gap-px rounded-2xl overflow-hidden glass"
        >
          {STATS.map((s) => (
            <div key={s.label} className="px-6 md:px-9 py-4 text-center bg-black/20">
              <s.icon size={15} className="mx-auto text-spring-400 mb-1.5" />
              <div className="font-display font-bold text-[20px] md:text-[24px] text-[#f0f7ea] leading-none">{s.value}</div>
              <div className="font-mono text-[9.5px] tracking-[0.15em] uppercase text-[#7d957f] mt-1.5">{s.label}</div>
            </div>
          ))}
        </motion.div>
      </div>

      {/* marquee */}
      <div className="relative z-10 border-y border-spring-500/10 bg-black/40 backdrop-blur-sm overflow-hidden py-3">
        <div className="animate-marquee flex whitespace-nowrap w-max">
          {[...ANNOTATIONS, ...ANNOTATIONS].map((a, i) => (
            <span key={i} className="font-mono text-[12px] text-spring-500/80 flex items-center mx-5">
              {a} <span className="text-spring-700 ml-10">·</span>
            </span>
          ))}
        </div>
      </div>

      {/* pillars strip */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-4 md:px-6 py-14">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {PILLARS.map((p, i) => (
            <motion.div
              key={p.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.6, delay: i * 0.08 }}
              className="glass-soft rounded-2xl p-5 hover:bg-spring-500/[0.06] transition-colors"
            >
              <div className="w-10 h-10 rounded-xl bg-spring-500/12 border border-spring-500/25 grid place-items-center mb-4">
                <p.icon size={18} className="text-spring-400" />
              </div>
              <h3 className="font-display font-semibold text-[15px] text-[#edf6e6] mb-1.5">{p.title}</h3>
              <p className="text-[12.5px] leading-relaxed text-[#93a78e]">{p.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
