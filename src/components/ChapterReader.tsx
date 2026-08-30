import { useEffect } from "react";
import { motion } from "framer-motion";
import { X, ArrowLeft, ArrowRight, Clock3, Target, CheckCircle2, ListChecks, Sparkles } from "lucide-react";
import { findChapter, partOfChapter, ALL_CHAPTERS } from "../data";
import { BlockRenderer } from "./BlockRenderer";
import type { Level } from "../data/types";

const LEVEL_STYLE: Record<Level, string> = {
  Beginner: "text-spring-300 bg-spring-500/10 border-spring-500/25",
  Intermediate: "text-sky-300 bg-sky-500/10 border-sky-500/25",
  Advanced: "text-violet-300 bg-violet-500/10 border-violet-500/25",
  Production: "text-amber-300 bg-amber-500/10 border-amber-500/25",
};

export default function ChapterReader({
  id,
  done,
  onClose,
  onNavigate,
  onToggleDone,
}: {
  id: number;
  done: boolean;
  onClose: () => void;
  onNavigate: (id: number) => void;
  onToggleDone: (id: number) => void;
}) {
  const ch = findChapter(id);
  const part = partOfChapter(id);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!ch || !part) return null;
  const prev = ALL_CHAPTERS.find((c) => c.id === id - 1);
  const next = ALL_CHAPTERS.find((c) => c.id === id + 1);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-[#06090597] backdrop-blur-md"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 60, opacity: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="absolute inset-x-0 bottom-0 top-8 md:top-12 max-w-4xl mx-auto rounded-t-3xl border border-b-0 border-spring-500/20 bg-[#070d07] overflow-hidden flex flex-col shadow-[0_-20px_80px_rgba(0,0,0,0.8)]"
      >
        {/* header */}
        <div className="shrink-0 border-b border-spring-500/15 bg-gradient-to-b from-spring-500/[0.08] to-transparent px-5 md:px-8 pt-6 pb-5">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="font-mono text-[10px] tracking-[0.25em] uppercase" style={{ color: part.accent }}>
                  {part.tag} · Chapter {String(ch.id).padStart(2, "0")}
                </span>
                <span className={`inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-[9.5px] tracking-wider uppercase ${LEVEL_STYLE[ch.level]}`}>
                  {ch.level}
                </span>
                <span className="flex items-center gap-1 font-mono text-[10.5px] text-[#7d957f]">
                  <Clock3 size={11} /> {ch.minutes} min read
                </span>
              </div>
              <h2 className="font-display font-bold text-[22px] md:text-[30px] leading-tight text-[#f2f9ec] tracking-tight">
                {ch.title}
              </h2>
              <p className="mt-1.5 text-[13px] text-spring-300/90">{ch.subtitle}</p>
            </div>
            <button
              onClick={onClose}
              className="shrink-0 w-9 h-9 rounded-lg glass-soft grid place-items-center text-[#9db199] hover:text-white hover:border-spring-500/40 transition-all"
              aria-label="close"
            >
              <X size={17} />
            </button>
          </div>
        </div>

        {/* body */}
        <div className="flex-1 overflow-y-auto px-5 md:px-8 py-7 overscroll-contain">
          {/* outcomes */}
          <div className="rounded-xl border border-spring-500/20 bg-spring-500/[0.05] p-4 mb-7">
            <div className="flex items-center gap-2 mb-2.5">
              <Target size={14} className="text-spring-400" />
              <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-spring-300">You will be able to</span>
            </div>
            <ul className="grid sm:grid-cols-2 gap-x-6 gap-y-1.5">
              {ch.outcomes.map((o, i) => (
                <li key={i} className="flex gap-2 text-[12.5px] text-[#bfcebb]">
                  <span className="text-spring-500 mt-0.5">▸</span> {o}
                </li>
              ))}
            </ul>
          </div>

          {ch.blocks.map((b, i) => (
            <BlockRenderer key={i} block={b} />
          ))}

          {/* takeaways */}
          <div className="rounded-xl border border-amber-500/25 bg-amber-500/[0.05] p-4 md:p-5 mt-10">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles size={14} className="text-amber-300" />
              <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-amber-300">Key takeaways</span>
            </div>
            <ul className="space-y-2">
              {ch.takeaways.map((t, i) => (
                <li key={i} className="flex gap-2.5 text-[13px] leading-relaxed text-[#d8d2bd]">
                  <ListChecks size={14} className="text-amber-400/80 shrink-0 mt-0.5" />
                  {t}
                </li>
              ))}
            </ul>
          </div>

          {/* complete + nav */}
          <div className="mt-9 mb-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              onClick={() => onToggleDone(ch.id)}
              className={`flex-1 flex items-center justify-center gap-2 rounded-xl border px-5 py-3.5 font-display font-semibold text-[14px] transition-all ${
                done
                  ? "border-spring-500/50 bg-spring-500/15 text-spring-300"
                  : "border-spring-500/30 bg-spring-500/[0.07] text-[#e6f0e3] hover:bg-spring-500/15"
              }`}
            >
              <CheckCircle2 size={17} />
              {done ? "Completed — tap to undo" : "Mark chapter complete"}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-2">
            {prev ? (
              <button
                onClick={() => onNavigate(prev.id)}
                className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4 text-left hover:border-spring-500/30 hover:bg-spring-500/[0.05] transition-all group"
              >
                <span className="flex items-center gap-1.5 font-mono text-[9.5px] tracking-[0.2em] uppercase text-[#7d957f]">
                  <ArrowLeft size={11} /> Previous
                </span>
                <span className="block mt-1.5 text-[12.5px] font-medium text-[#cddcc6] group-hover:text-spring-300 transition-colors line-clamp-1">
                  {String(prev.id).padStart(2, "0")} · {prev.title}
                </span>
              </button>
            ) : <span />}
            {next ? (
              <button
                onClick={() => onNavigate(next.id)}
                className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4 text-right hover:border-spring-500/30 hover:bg-spring-500/[0.05] transition-all group"
              >
                <span className="flex items-center justify-end gap-1.5 font-mono text-[9.5px] tracking-[0.2em] uppercase text-[#7d957f]">
                  Next <ArrowRight size={11} />
                </span>
                <span className="block mt-1.5 text-[12.5px] font-medium text-[#cddcc6] group-hover:text-spring-300 transition-colors line-clamp-1">
                  {String(next.id).padStart(2, "0")} · {next.title}
                </span>
              </button>
            ) : <span />}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
