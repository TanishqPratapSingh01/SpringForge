import { motion } from "framer-motion";
import { CheckCircle2, XCircle, Terminal, Leaf, Layers, Zap, FolderKanban, ArrowUpRight } from "lucide-react";
import { CodeBlock } from "./BlockRenderer";
import Tilt from "./Tilt";
import type { Page } from "../App";

const DO = [
  "Use DTOs — never expose entities",
  "Handle exceptions globally (@RestControllerAdvice)",
  "Validate every request body (@Valid)",
  "Constructor injection, always",
  "Paginate every list endpoint",
  "Log business events at INFO",
  "Write tests for business rules",
  "Use profiles for every environment",
];

const DONT = [
  "Business logic in controllers",
  "Return entities straight from APIs",
  "Plain-text passwords anywhere",
  "Silently swallowed exceptions",
  "EAGER fetch 'just in case'",
  "Hardcoded secrets in properties",
  "ddl-auto=create in production",
  "new-ing your own dependencies",
];

export default function Footer({ go }: { go: (p: Page) => void }) {
  return (
    <footer className="relative mt-10">
      {/* quick reference */}
      <section className="max-w-7xl mx-auto px-4 md:px-6 pb-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-10 text-center"
        >
          <span className="font-mono text-[11px] tracking-[0.3em] uppercase text-spring-400">Pin this to your wall</span>
          <h2 className="font-display font-bold text-[#f0f7ea] tracking-tight mt-3" style={{ fontSize: "clamp(1.8rem, 4vw, 2.8rem)" }}>
            The Pocket <span className="text-gradient-amber">Reference Card</span>
          </h2>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-5">
          <Tilt max={5}>
            <div className="rounded-2xl border border-spring-500/25 bg-gradient-to-b from-spring-500/[0.07] to-transparent p-6 md:p-7 h-full">
              <h3 className="flex items-center gap-2 font-display font-semibold text-[17px] text-spring-300 mb-5">
                <CheckCircle2 size={18} /> Always
              </h3>
              <ul className="space-y-3">
                {DO.map((d) => (
                  <li key={d} className="flex gap-3 text-[13.5px] text-[#c6d7bf]">
                    <span className="text-spring-500 mt-px">✓</span> {d}
                  </li>
                ))}
              </ul>
            </div>
          </Tilt>
          <Tilt max={5}>
            <div className="rounded-2xl border border-rose-500/20 bg-gradient-to-b from-rose-500/[0.05] to-transparent p-6 md:p-7 h-full">
              <h3 className="flex items-center gap-2 font-display font-semibold text-[17px] text-rose-300 mb-5">
                <XCircle size={18} /> Never
              </h3>
              <ul className="space-y-3">
                {DONT.map((d) => (
                  <li key={d} className="flex gap-3 text-[13.5px] text-[#cfb7b2]">
                    <span className="text-rose-500 mt-px">✗</span> {d}
                  </li>
                ))}
              </ul>
            </div>
          </Tilt>
        </div>

        <div className="mt-5 rounded-2xl border border-spring-500/15 overflow-hidden">
          <div className="px-5 py-2.5 border-b border-spring-500/10 bg-black/40 flex items-center gap-2">
            <Terminal size={13} className="text-spring-500" />
            <span className="font-mono text-[10.5px] tracking-[0.18em] uppercase text-spring-400">Commands you'll type forever</span>
          </div>
          <CodeBlock
            title="terminal"
            code={`# create        https://start.spring.io          (Maven · Java · Spring Web)
# dev run       ./mvnw spring-boot:run
# tests         ./mvnw test
# ship          ./mvnw clean package -DskipTests
#               java -jar target/app.jar --spring.profiles.active=prod
# layers        Controller → Service → Repository → Database`}
          />
        </div>
      </section>

      {/* bottom bar */}
      <div className="border-t border-spring-500/10 bg-black/40">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-spring-500 to-spring-700 grid place-items-center">
                <Leaf size={18} className="text-forest-950" strokeWidth={2.5} />
              </span>
              <span className="font-display font-bold text-[18px] text-[#eef7e8]">
                Spring<span className="text-gradient">Forge</span>
              </span>
            </div>
            <p className="text-[12px] text-[#7d957f] font-mono max-w-sm leading-relaxed">
              THE COMPLETE SPRING BOOT BIBLE — INTERACTIVE EDITION · 30 CHAPTERS · 50 CARDS · 40 QUESTIONS · 5 PROJECTS
            </p>
            <p className="text-[11px] text-[#5c6f59] font-mono mt-1">
              Created by Tanishq
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            {[
              { label: "Chapters", icon: Leaf, p: "home" as Page },
              { label: "Flashcards", icon: Layers, p: "flashcards" as Page },
              { label: "Quizzes", icon: Zap, p: "quiz" as Page },
              { label: "Projects", icon: FolderKanban, p: "projects" as Page },
            ].map((l) => (
              <button
                key={l.label}
                onClick={() => go(l.p)}
                className="group flex items-center gap-2 rounded-lg border border-white/[0.07] bg-white/[0.02] px-4 py-2.5 text-[12.5px] text-[#9db199] hover:border-spring-500/35 hover:text-spring-300 transition-all"
              >
                <l.icon size={13} />
                {l.label}
                <ArrowUpRight size={12} className="opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            ))}
          </div>
        </div>
        <div className="border-t border-white/[0.05] py-5 text-center space-y-1.5">
          <span className="font-mono text-[10.5px] text-[#4d5f4a] block">
            Built for learners who ship. java -jar your career.jar
          </span>
          <span className="font-mono text-[10.5px] text-spring-400 block">
            Crafted with ♥ by <span className="font-semibold text-spring-300">Tanishq</span>
          </span>
          <span className="text-[11px] italic text-[#5c6f59] block">
            "Every expert was once a beginner — keep learning, one chapter at a time. Best regards!"
          </span>
        </div>
      </div>
    </footer>
  );
}