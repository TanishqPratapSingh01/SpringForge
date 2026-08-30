import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Zap, ArrowRight, ArrowLeft, CheckCircle2, XCircle, Trophy, RotateCcw,
  Target, BrainCircuit, BadgeCheck,
} from "lucide-react";
import { QUIZ_SETS } from "../data/quizzes";
import { CodeBlock } from "./BlockRenderer";

type Phase = { kind: "menu" } | { kind: "play"; setId: string; q: number } | { kind: "done"; setId: string };

const BEST_KEY = "sf-quiz-best";
const loadBest = (): Record<string, number> => {
  try { return JSON.parse(localStorage.getItem(BEST_KEY) ?? "{}"); } catch { return {}; }
};

export default function Quiz() {
  const [phase, setPhase] = useState<Phase>({ kind: "menu" });
  const [answers, setAnswers] = useState<number[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [best, setBest] = useState<Record<string, number>>(loadBest);

  const set = phase.kind !== "menu" ? QUIZ_SETS.find((s) => s.id === phase.setId)! : null;

  const score = useMemo(() => {
    if (!set) return 0;
    return answers.reduce((acc, a, i) => acc + (a === set.questions[i].answer ? 1 : 0), 0);
  }, [answers, set]);

  const start = (setId: string) => {
    setAnswers([]);
    setPicked(null);
    setPhase({ kind: "play", setId, q: 0 });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const answer = (i: number) => {
    if (picked !== null || !set || phase.kind !== "play") return;
    setPicked(i);
    setAnswers((a) => [...a, i]);
  };

  const next = () => {
    if (!set || phase.kind !== "play") return;
    setPicked(null);
    if (phase.q + 1 >= set.questions.length) {
      const final = score;
      const prevBest = best[set.id] ?? 0;
      if (final > prevBest) {
        const nb = { ...best, [set.id]: final };
        setBest(nb);
        try { localStorage.setItem(BEST_KEY, JSON.stringify(nb)); } catch {}
      }
      setPhase({ kind: "done", setId: set.id });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setPhase({ kind: "play", setId: set.id, q: phase.q + 1 });
    }
  };

  useEffect(() => {
    setBest(loadBest());
  }, []);

  /* ---------------- MENU ---------------- */
  if (phase.kind === "menu") {
    return (
      <div className="relative min-h-screen pt-28 pb-20 px-4 md:px-6 max-w-6xl mx-auto">
        <div className="orb w-[500px] h-[500px] bg-spring-600/15 top-0 -right-60" />
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
          <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-1.5 mb-5">
            <Zap size={13} className="text-spring-400" />
            <span className="font-mono text-[10.5px] tracking-[0.25em] uppercase text-spring-300">Exam Hall</span>
          </div>
          <h1 className="font-display font-bold tracking-tight text-[#f0f7ea]" style={{ fontSize: "clamp(2rem, 5.5vw, 3.6rem)" }}>
            Prove your <span className="text-gradient">Spring Boot</span> knowledge.
          </h1>
          <p className="mt-3 text-[13.5px] text-[#93a78e] max-w-xl mx-auto">
            Five exam sets, 40 questions total — each with a full explanation.
            Finish the curriculum parts, then graduate with the Capstone Review.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {QUIZ_SETS.map((s, i) => {
            const b = best[s.id];
            const pct = b !== undefined ? Math.round((b / s.questions.length) * 100) : null;
            return (
              <motion.button
                key={s.id}
                onClick={() => start(s.id)}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07, duration: 0.5 }}
                className="group relative text-left rounded-2xl border border-white/[0.07] bg-white/[0.02] p-6 hover:border-spring-500/35 hover:bg-spring-500/[0.05] transition-all overflow-hidden"
              >
                <div className="absolute -top-6 -right-4 font-display font-bold text-[80px] leading-none text-white/[0.035] group-hover:text-spring-500/[0.07] transition-colors">
                  {String(i + 1).padStart(2, "0")}
                </div>
                <span className="font-mono text-[9.5px] tracking-[0.25em] uppercase text-spring-400">{s.partTag}</span>
                <h3 className="font-display font-semibold text-[18px] text-[#edf6e6] mt-2 group-hover:text-spring-300 transition-colors">
                  {s.title}
                </h3>
                <p className="text-[12.5px] text-[#8ba287] mt-1.5 leading-relaxed">{s.description}</p>
                <div className="flex items-center justify-between mt-5">
                  <span className="font-mono text-[10.5px] text-[#63785f]">{s.questions.length} questions</span>
                  {pct !== null ? (
                    <span className={`flex items-center gap-1.5 font-mono text-[10.5px] ${pct >= 70 ? "text-spring-300" : "text-amber-300"}`}>
                      <BadgeCheck size={13} /> best {pct}%
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-[11px] font-medium text-spring-400 opacity-0 group-hover:opacity-100 transition-opacity">
                      Start exam <ArrowRight size={12} />
                    </span>
                  )}
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    );
  }

  /* ---------------- DONE ---------------- */
  if (phase.kind === "done" && set) {
    const total = set.questions.length;
    const pct = Math.round((score / total) * 100);
    const verdict =
      pct >= 90 ? "Production-ready. Genuinely impressive." :
      pct >= 70 ? "Solid. You could build this from memory." :
      pct >= 50 ? "Getting there — revisit the weak chapters." :
      "Back to the chapters — the cards will help it stick.";
    return (
      <div className="relative min-h-screen pt-28 pb-20 px-4 flex items-center justify-center">
        <div className="orb w-[500px] h-[500px] bg-spring-600/15 top-20 -left-52" />
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="glass rounded-3xl p-10 md:p-14 max-w-lg w-full text-center relative overflow-hidden"
        >
          <motion.div
            initial={{ scale: 0, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: 0.25, type: "spring", stiffness: 200, damping: 14 }}
            className={`mx-auto w-20 h-20 rounded-2xl grid place-items-center mb-6 border ${
              pct >= 70
                ? "bg-spring-500/15 border-spring-500/40 shadow-[0_0_50px_rgba(109,179,63,0.3)]"
                : "bg-amber-500/10 border-amber-500/35"
            }`}
          >
            <Trophy size={34} className={pct >= 70 ? "text-spring-300" : "text-amber-300"} />
          </motion.div>
          <div className="font-mono text-[10px] tracking-[0.3em] uppercase text-spring-400 mb-2">{set.title}</div>
          <div className="font-display font-bold text-[64px] leading-none text-[#f2f9ec]">
            {pct}<span className="text-[28px] text-[#8ba287]">%</span>
          </div>
          <p className="text-[13px] text-[#9db199] mt-2">{score} of {total} correct — {verdict}</p>
          <div className="mt-6 h-2 rounded-full bg-white/[0.07] overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ delay: 0.4, duration: 1, ease: [0.22, 1, 0.36, 1] }}
              className="h-full rounded-full bg-gradient-to-r from-spring-600 to-spring-300"
            />
          </div>
          <div className="flex gap-3 mt-8">
            <button
              onClick={() => start(set.id)}
              className="flex-1 rounded-xl border border-spring-500/30 bg-spring-500/[0.08] px-5 py-3 font-display font-semibold text-[13px] text-spring-300 hover:bg-spring-500/15 transition-all flex items-center justify-center gap-2"
            >
              <RotateCcw size={14} /> Retry
            </button>
            <button
              onClick={() => setPhase({ kind: "menu" })}
              className="flex-1 rounded-xl bg-gradient-to-br from-spring-400 to-spring-600 px-5 py-3 font-display font-semibold text-[13px] text-forest-950 hover:-translate-y-0.5 transition-transform"
            >
              All exams
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  /* ---------------- PLAY ---------------- */
  if (!set || phase.kind !== "play") return null;
  const q = set.questions[phase.q];
  const qNum = phase.q + 1;
  const totalQ = set.questions.length;

  return (
    <div className="relative min-h-screen pt-28 pb-20 px-4 md:px-6 max-w-3xl mx-auto">
      <div className="orb w-[400px] h-[400px] bg-spring-600/12 top-24 -right-52" />

      {/* top bar */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => setPhase({ kind: "menu" })}
          className="flex items-center gap-2 text-[12px] text-[#9db199] hover:text-spring-300 transition-colors font-mono"
        >
          <ArrowLeft size={14} /> exit
        </button>
        <div className="text-center">
          <div className="font-mono text-[10px] tracking-[0.25em] uppercase text-spring-400">{set.title}</div>
          <div className="font-display font-semibold text-[14px] text-[#e6f0e3] mt-0.5">
            Question {qNum} <span className="text-[#63785f]">/ {totalQ}</span>
          </div>
        </div>
        <div className="flex items-center gap-1.5 font-mono text-[11px] text-spring-300">
          <Target size={13} /> {score}
        </div>
      </div>

      <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden mb-10">
        <div
          className="h-full rounded-full bg-gradient-to-r from-spring-600 to-spring-300 transition-all duration-500"
          style={{ width: `${(qNum / totalQ) * 100}%` }}
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={phase.q}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -40 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="glass rounded-3xl p-7 md:p-9">
            <div className="flex items-center gap-2 mb-4">
              <BrainCircuit size={14} className="text-spring-400" />
              <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-[#7d957f]">
                {set.partTag} · Q{qNum}
              </span>
            </div>
            <h2 className="font-display font-semibold text-[19px] md:text-[22px] leading-snug text-[#eef7e8]">
              {q.q}
            </h2>
            {q.code && <CodeBlock code={q.code} title="question.java" />}

            <div className="mt-6 space-y-2.5">
              {q.options.map((opt, i) => {
                const isPicked = picked === i;
                const isCorrect = q.answer === i;
                const revealed = picked !== null;
                let cls = "border-white/[0.08] bg-white/[0.02] hover:border-spring-500/35 hover:bg-spring-500/[0.06]";
                let icon = <span className="font-mono text-[11px] text-[#63785f]">{String.fromCharCode(65 + i)}</span>;
                if (revealed && isCorrect) {
                  cls = "border-spring-500/60 bg-spring-500/12 shadow-[0_0_30px_rgba(109,179,63,0.15)]";
                  icon = <CheckCircle2 size={16} className="text-spring-400" />;
                } else if (revealed && isPicked && !isCorrect) {
                  cls = "border-rose-500/50 bg-rose-500/10";
                  icon = <XCircle size={16} className="text-rose-400" />;
                } else if (revealed) {
                  cls = "border-white/[0.05] bg-white/[0.01] opacity-50";
                }
                return (
                  <button
                    key={i}
                    onClick={() => answer(i)}
                    disabled={picked !== null}
                    className={`w-full flex items-center gap-3.5 rounded-xl border px-4.5 md:px-5 py-3.5 text-left transition-all ${cls}`}
                  >
                    <span className="shrink-0 w-6 grid place-items-center">{icon}</span>
                    <span className="text-[13.5px] font-mono text-[#d5e2cf] leading-relaxed">{opt}</span>
                  </button>
                );
              })}
            </div>

            <AnimatePresence>
              {picked !== null && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.35 }}
                  className="overflow-hidden"
                >
                  <div className={`mt-5 rounded-xl border p-4 ${
                    picked === q.answer
                      ? "border-spring-500/30 bg-spring-500/[0.06]"
                      : "border-amber-500/30 bg-amber-500/[0.06]"
                  }`}>
                    <div className={`font-mono text-[10px] tracking-[0.22em] uppercase mb-1.5 ${
                      picked === q.answer ? "text-spring-300" : "text-amber-300"
                    }`}>
                      {picked === q.answer ? "Correct — here is why" : "Not quite — the explanation"}
                    </div>
                    <p className="text-[13px] leading-relaxed text-[#c9d8c4]">{q.explanation}</p>
                  </div>
                  <button
                    onClick={next}
                    className="mt-4 w-full rounded-xl bg-gradient-to-br from-spring-400 to-spring-600 px-5 py-3.5 font-display font-semibold text-[14px] text-forest-950 hover:-translate-y-0.5 transition-transform flex items-center justify-center gap-2"
                  >
                    {qNum === totalQ ? "See results" : "Next question"} <ArrowRight size={15} />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
