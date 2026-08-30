import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FolderGit2, Clock3, ArrowRight, X, Layers, CheckCircle2, ListOrdered,
  GitBranch, Sparkles, CircleDot, Boxes,
} from "lucide-react";
import { PROJECTS } from "../data/projects";
import type { Project, Level } from "../data/types";
import { CodeBlock } from "./BlockRenderer";
import Tilt from "./Tilt";

const LEVEL_STYLE: Record<Level, string> = {
  Beginner: "text-spring-300 bg-spring-500/10 border-spring-500/25",
  Intermediate: "text-sky-300 bg-sky-500/10 border-sky-500/25",
  Advanced: "text-violet-300 bg-violet-500/10 border-violet-500/25",
  Production: "text-amber-300 bg-amber-500/10 border-amber-500/25",
};

function Detail({ project, onClose }: { project: Project; onClose: () => void }) {
  useEffect(() => {
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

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
        className="absolute inset-x-0 bottom-0 top-8 md:top-12 max-w-4xl mx-auto rounded-t-3xl border border-b-0 border-spring-500/20 bg-[#070d07] overflow-hidden flex flex-col"
      >
        <div className="shrink-0 border-b border-spring-500/15 bg-gradient-to-b from-spring-500/[0.08] to-transparent px-5 md:px-8 pt-6 pb-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className={`inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-[9.5px] tracking-wider uppercase ${LEVEL_STYLE[project.level]}`}>
                  {project.level}
                </span>
                <span className="flex items-center gap-1 font-mono text-[10.5px] text-[#7d957f]">
                  <Clock3 size={11} /> {project.hours}
                </span>
                <span className="flex items-center gap-1 font-mono text-[10.5px] text-[#7d957f]">
                  <GitBranch size={11} /> {project.chapters}
                </span>
              </div>
              <h2 className="font-display font-bold text-[22px] md:text-[28px] leading-tight text-[#f2f9ec] tracking-tight">
                {project.title}
              </h2>
              <p className="mt-1.5 text-[13px] text-spring-300/90">{project.tagline}</p>
            </div>
            <button
              onClick={onClose}
              className="shrink-0 w-9 h-9 rounded-lg glass-soft grid place-items-center text-[#9db199] hover:text-white hover:border-spring-500/40 transition-all"
              aria-label="close project"
            >
              <X size={17} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 md:px-8 py-7 overscroll-contain">
          <p className="text-[15px] leading-[1.85] text-[#d7e6d2] border-l-2 border-spring-500/60 pl-5 mb-7">
            {project.overview}
          </p>

          {/* stack */}
          <div className="flex flex-wrap gap-2 mb-7">
            {project.stack.map((s) => (
              <span key={s} className="font-mono text-[10.5px] rounded-md border border-spring-500/25 bg-spring-500/[0.07] text-spring-300 px-2.5 py-1">
                {s}
              </span>
            ))}
          </div>

          {/* features */}
          <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-4 md:p-5 mb-6">
            <div className="flex items-center gap-2 mb-3">
              <Layers size={14} className="text-spring-400" />
              <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-spring-300">What you'll ship</span>
            </div>
            <ul className="grid sm:grid-cols-2 gap-2">
              {project.features.map((f) => (
                <li key={f} className="flex gap-2.5 text-[12.5px] text-[#bfcebb]">
                  <CheckCircle2 size={14} className="text-spring-500 shrink-0 mt-0.5" /> {f}
                </li>
              ))}
            </ul>
          </div>

          {/* architecture */}
          <div className="rounded-xl border border-spring-500/15 bg-black/40 mb-9 overflow-hidden">
            <div className="px-4 py-2 border-b border-spring-500/10 flex items-center gap-2">
              <Boxes size={13} className="text-spring-500" />
              <span className="font-mono text-[10.5px] tracking-[0.18em] text-spring-400 uppercase">Architecture</span>
            </div>
            <div className="diagram p-4 md:p-5">{project.architecture}</div>
          </div>

          {/* steps */}
          <div className="flex items-center gap-2 mb-5">
            <ListOrdered size={15} className="text-spring-400" />
            <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-spring-300">Build guide</span>
          </div>
          <div className="space-y-0 relative">
            {project.steps.map((step, i) => (
              <div key={i} className="relative pl-10 pb-8 last:pb-2">
                {i < project.steps.length - 1 && (
                  <div className="absolute left-[13px] top-8 bottom-0 w-px bg-gradient-to-b from-spring-500/40 to-spring-500/5" />
                )}
                <div className="absolute left-0 top-0.5 w-7 h-7 rounded-lg bg-spring-500/12 border border-spring-500/35 grid place-items-center font-mono text-[11px] font-semibold text-spring-300">
                  {i + 1}
                </div>
                <h4 className="font-display font-semibold text-[16px] text-[#eef7e8]">{step.title}</h4>
                <p className="text-[13.5px] leading-relaxed text-[#a9bba2] mt-1.5 max-w-2xl">{step.text}</p>
                {step.code && <CodeBlock code={step.code} title={step.codeTitle} />}
              </div>
            ))}
          </div>

          {/* extensions */}
          <div className="rounded-xl border border-violet-500/25 bg-violet-500/[0.05] p-4 md:p-5 mt-8 mb-3">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles size={14} className="text-violet-300" />
              <span className="font-mono text-[10px] tracking-[0.22em] uppercase text-violet-300">Level-up challenges</span>
            </div>
            <ul className="space-y-2">
              {project.extensions.map((e) => (
                <li key={e} className="flex gap-2.5 text-[12.5px] leading-relaxed text-[#cfc8e2]">
                  <CircleDot size={13} className="text-violet-400 shrink-0 mt-0.5" /> {e}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Projects() {
  const [openId, setOpenId] = useState<string | null>(null);
  const open = PROJECTS.find((p) => p.id === openId) ?? null;

  return (
    <div className="relative min-h-screen pt-28 pb-20 px-4 md:px-6 max-w-7xl mx-auto">
      <div className="orb w-[500px] h-[500px] bg-spring-600/15 top-0 -left-60" />
      <div className="orb w-[400px] h-[400px] bg-violet-700/10 bottom-20 -right-40" />

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12 max-w-3xl">
        <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-1.5 mb-5">
          <FolderGit2 size={13} className="text-spring-400" />
          <span className="font-mono text-[10.5px] tracking-[0.25em] uppercase text-spring-300">The Forge</span>
        </div>
        <h1 className="font-display font-bold tracking-tight text-[#f0f7ea]" style={{ fontSize: "clamp(2rem, 5.5vw, 3.6rem)" }}>
          Five projects.<br />
          <span className="text-gradient">Zero to deployed.</span>
        </h1>
        <p className="mt-4 text-[14px] leading-relaxed text-[#93a78e]">
          Each project builds on the last and tells you exactly which chapters to finish first.
          Follow the step guides, copy the code, then take on the level-up challenges to make
          them portfolio-worthy.
        </p>
      </motion.div>

      {/* progression line */}
      <div className="space-y-5">
        {PROJECTS.map((p, i) => (
          <motion.div
            key={p.id}
            initial={{ opacity: 0, y: 26 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ duration: 0.55, delay: 0.05 }}
          >
            <Tilt max={4}>
              <button
                onClick={() => setOpenId(p.id)}
                className="group relative w-full text-left rounded-2xl border border-white/[0.07] bg-white/[0.02] hover:border-spring-500/35 hover:bg-spring-500/[0.045] transition-all overflow-hidden"
              >
                <div className="absolute -top-10 right-6 font-display font-bold text-[150px] leading-none text-white/[0.03] group-hover:text-spring-500/[0.06] transition-colors select-none hidden md:block">
                  {String(i + 1).padStart(2, "0")}
                </div>
                <div className="relative p-6 md:p-8 grid md:grid-cols-[1fr_auto] gap-6 items-center">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5 mb-3">
                      <span className="font-mono text-[11px] text-spring-500">P{String(i + 1).padStart(2, "0")}</span>
                      <span className={`inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-[9.5px] tracking-wider uppercase ${LEVEL_STYLE[p.level]}`}>
                        {p.level}
                      </span>
                      <span className="flex items-center gap-1 font-mono text-[10.5px] text-[#7d957f]">
                        <Clock3 size={11} /> {p.hours}
                      </span>
                      <span className="flex items-center gap-1 font-mono text-[10.5px] text-[#7d957f]">
                        <GitBranch size={11} /> {p.chapters}
                      </span>
                    </div>
                    <h3 className="font-display font-bold text-[20px] md:text-[24px] text-[#f0f7ea] group-hover:text-spring-300 transition-colors tracking-tight">
                      {p.title}
                    </h3>
                    <p className="text-[13px] text-[#8ba287] mt-1.5 max-w-2xl leading-relaxed">{p.tagline}</p>
                    <div className="flex flex-wrap gap-1.5 mt-4">
                      {p.stack.slice(0, 4).map((s) => (
                        <span key={s} className="font-mono text-[9.5px] rounded border border-white/[0.08] bg-white/[0.03] text-[#9db199] px-2 py-0.5">
                          {s}
                        </span>
                      ))}
                      {p.stack.length > 4 && (
                        <span className="font-mono text-[9.5px] text-[#63785f] px-1 py-0.5">+{p.stack.length - 4} more</span>
                      )}
                    </div>
                  </div>
                  <div className="flex md:flex-col items-center gap-3 md:gap-2 md:pr-4">
                    <span className="w-12 h-12 rounded-2xl bg-spring-500/12 border border-spring-500/30 grid place-items-center group-hover:bg-spring-500/20 group-hover:scale-105 transition-all">
                      <ArrowRight size={19} className="text-spring-300" />
                    </span>
                    <span className="font-mono text-[9.5px] tracking-[0.2em] uppercase text-[#63785f] group-hover:text-spring-400 transition-colors">
                      open guide
                    </span>
                  </div>
                </div>
              </button>
            </Tilt>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {open && <Detail project={open} onClose={() => setOpenId(null)} />}
      </AnimatePresence>
    </div>
  );
}
