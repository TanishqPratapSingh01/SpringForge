import { motion } from "framer-motion";
import { CheckCircle2, Circle, Clock3, ArrowUpRight, Map } from "lucide-react";
import { PARTS } from "../data";
import type { Chapter, Level } from "../data/types";
import Tilt from "./Tilt";

const LEVEL_STYLE: Record<Level, string> = {
  Beginner: "text-spring-300 bg-spring-500/10 border-spring-500/25",
  Intermediate: "text-sky-300 bg-sky-500/10 border-sky-500/25",
  Advanced: "text-violet-300 bg-violet-500/10 border-violet-500/25",
  Production: "text-amber-300 bg-amber-500/10 border-amber-500/25",
};

function ChapterCard({
  ch,
  done,
  onOpen,
  i,
}: {
  ch: Chapter;
  done: boolean;
  onOpen: (id: number) => void;
  i: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.55, delay: (i % 3) * 0.07 }}
    >
      <Tilt max={7}>
        <button
          onClick={() => onOpen(ch.id)}
          className={`relative w-full text-left rounded-2xl border p-5 h-full transition-all group overflow-hidden ${
            done
              ? "border-spring-500/35 bg-spring-500/[0.07]"
              : "border-white/[0.07] bg-white/[0.02] hover:border-spring-500/30 hover:bg-spring-500/[0.05]"
          }`}
        >
          <div className="absolute -top-8 -right-6 font-display font-bold text-[92px] leading-none text-white/[0.035] select-none group-hover:text-spring-500/[0.07] transition-colors">
            {String(ch.id).padStart(2, "0")}
          </div>

          <div className="relative flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 mb-2.5">
                <span className={`inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-[9.5px] tracking-wider uppercase ${LEVEL_STYLE[ch.level]}`}>
                  {ch.level}
                </span>
                <span className="flex items-center gap-1 font-mono text-[10px] text-[#7d957f]">
                  <Clock3 size={11} /> {ch.minutes} min
                </span>
              </div>
              <h3 className="font-display font-semibold text-[15.5px] leading-snug text-[#edf6e6] group-hover:text-spring-300 transition-colors">
                {ch.title}
              </h3>
              <p className="mt-1.5 text-[12px] leading-relaxed text-[#8ba287] line-clamp-2">{ch.subtitle}</p>
            </div>
            <span className={`shrink-0 mt-0.5 transition-colors ${done ? "text-spring-400" : "text-[#3a4d3c] group-hover:text-spring-500"}`}>
              {done ? <CheckCircle2 size={20} /> : <Circle size={20} />}
            </span>
          </div>

          <div className="relative mt-4 flex items-center justify-between">
            <span className="font-mono text-[10px] tracking-[0.18em] text-[#63785f] uppercase">
              CH {String(ch.id).padStart(2, "0")}
            </span>
            <span className="flex items-center gap-1 text-[11px] font-medium text-spring-400 opacity-0 group-hover:opacity-100 transition-opacity">
              Open chapter <ArrowUpRight size={13} />
            </span>
          </div>
        </button>
      </Tilt>
    </motion.div>
  );
}

export default function Roadmap({ done, onOpen }: { done: Set<number>; onOpen: (id: number) => void }) {
  return (
    <section id="roadmap" className="relative max-w-7xl mx-auto px-4 md:px-6 py-20 scroll-mt-16">
      <div className="orb w-[500px] h-[500px] bg-spring-700/15 top-40 -right-52" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7 }}
        className="mb-16 md:mb-20"
      >
        <div className="flex items-center gap-3 mb-4">
          <span className="w-9 h-9 rounded-xl bg-spring-500/12 border border-spring-500/25 grid place-items-center">
            <Map size={17} className="text-spring-400" />
          </span>
          <span className="font-mono text-[11px] tracking-[0.3em] uppercase text-spring-400">The Roadmap</span>
        </div>
        <h2 className="font-display font-bold text-[#f0f7ea] tracking-tight" style={{ fontSize: "clamp(1.9rem, 4.5vw, 3.2rem)" }}>
          Five parts. Thirty chapters.
          <br />
          <span className="text-gradient">One unstoppable backend dev.</span>
        </h2>
      </motion.div>

      {PARTS.map((part) => {
        const partDone = part.chapters.filter((c) => done.has(c.id)).length;
        return (
          <div key={part.id} className="relative mb-20 last:mb-0">
            {/* part header */}
            <div className="flex items-start gap-4 md:gap-6 mb-7">
              <div className="hidden sm:flex flex-col items-center">
                <div
                  className="w-12 h-12 rounded-2xl grid place-items-center font-display font-bold text-[16px] border"
                  style={{
                    color: part.accent,
                    borderColor: `${part.accent}44`,
                    background: `${part.accent}14`,
                    boxShadow: `0 0 30px ${part.accent}22`,
                  }}
                >
                  {part.id}
                </div>
                <div className="rail-line w-0.5 flex-1 mt-3 opacity-40" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <span className="font-mono text-[10.5px] tracking-[0.3em] uppercase" style={{ color: part.accent }}>
                    {part.tag}
                  </span>
                  <span className="font-mono text-[10.5px] text-[#63785f]">
                    {partDone}/{part.chapters.length} complete
                  </span>
                </div>
                <h3 className="font-display font-bold text-[24px] md:text-[30px] text-[#eff7ea] mt-1.5 tracking-tight">
                  {part.title}
                </h3>
                <p className="text-[13.5px] text-spring-300/90 font-medium mt-0.5">{part.tagline}</p>
                <p className="text-[13px] leading-relaxed text-[#90a58b] mt-2 max-w-3xl">{part.description}</p>

                {/* mini progress bar */}
                <div className="mt-4 h-1 rounded-full bg-white/[0.06] max-w-md overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${(partDone / part.chapters.length) * 100}%`,
                      background: `linear-gradient(90deg, ${part.accent}88, ${part.accent})`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* chapters grid */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:pl-[72px]">
              {part.chapters.map((ch, i) => (
                <ChapterCard key={ch.id} ch={ch} i={i} done={done.has(ch.id)} onOpen={onOpen} />
              ))}
            </div>
          </div>
        );
      })}
    </section>
  );
}
