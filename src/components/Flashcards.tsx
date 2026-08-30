import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  Layers, Shuffle, ArrowLeft, ArrowRight, RotateCcw, AtSign, Brain, Database,
  Globe, ShieldCheck, Settings2, MousePointerClick, Keyboard,
} from "lucide-react";
import { FLASH_DECKS } from "../data/flashcards";

const ICONS: Record<string, any> = { AtSign, Brain, Database, Globe, ShieldCheck, Settings2 };

export default function Flashcards() {
  const [deckId, setDeckId] = useState(FLASH_DECKS[0].id);
  const deck = useMemo(() => FLASH_DECKS.find((d) => d.id === deckId)!, [deckId]);

  const [order, setOrder] = useState<number[]>(deck.cards.map((_, i) => i));
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState<Set<number>>(new Set());

  useEffect(() => {
    setOrder(deck.cards.map((_, i) => i));
    setIdx(0);
    setFlipped(false);
    setKnown(new Set());
  }, [deckId]);

  const card = deck.cards[order[idx]];
  const total = deck.cards.length;

  const go = (dir: 1 | -1) => {
    setFlipped(false);
    setTimeout(() => setIdx((i) => (i + dir + total) % total), flipped ? 180 : 0);
  };

  const shuffle = () => {
    const arr = [...order];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    setOrder(arr);
    setIdx(0);
    setFlipped(false);
  };

  const mark = () => {
    setKnown((k) => {
      const n = new Set(k);
      const real = order[idx];
      n.has(real) ? n.delete(real) : n.add(real);
      return n;
    });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        setFlipped((f) => !f);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const DeckIcon = ICONS[deck.icon] ?? Layers;

  return (
    <div className="relative min-h-screen pt-28 pb-20 px-4 md:px-6 max-w-6xl mx-auto">
      <div className="orb w-[500px] h-[500px] bg-spring-600/15 top-10 -left-60" />
      <div className="orb w-[400px] h-[400px] bg-sky-700/10 bottom-0 -right-40" />

      {/* header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-center mb-10">
        <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-1.5 mb-5">
          <Layers size={13} className="text-spring-400" />
          <span className="font-mono text-[10.5px] tracking-[0.25em] uppercase text-spring-300">Memory Lab</span>
        </div>
        <h1 className="font-display font-bold tracking-tight text-[#f0f7ea]" style={{ fontSize: "clamp(2rem, 5.5vw, 3.6rem)" }}>
          Flashcards that <span className="text-gradient">stick.</span>
        </h1>
        <p className="mt-3 text-[13.5px] text-[#93a78e] max-w-xl mx-auto">
          50 cards across 6 decks. Click the card to flip it in 3D — and mark what you
          already own so you can drill the rest.
        </p>
      </motion.div>

      {/* deck pills */}
      <div className="flex flex-wrap justify-center gap-2 mb-10">
        {FLASH_DECKS.map((d) => {
          const Icon = ICONS[d.icon] ?? Layers;
          const active = d.id === deckId;
          return (
            <button
              key={d.id}
              onClick={() => setDeckId(d.id)}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-[12.5px] font-medium transition-all border ${
                active
                  ? "border-spring-500/50 bg-spring-500/15 text-spring-300 shadow-[0_0_25px_rgba(109,179,63,0.2)]"
                  : "border-white/[0.07] bg-white/[0.02] text-[#9db199] hover:border-spring-500/30 hover:text-[#e6f0e3]"
              }`}
            >
              <Icon size={14} />
              {d.title}
              <span className="font-mono text-[10px] text-[#63785f]">{d.cards.length}</span>
            </button>
          );
        })}
      </div>

      {/* card */}
      <div className="max-w-2xl mx-auto">
        <div className="flip-scene">
          <motion.div
            key={deckId + idx}
            initial={{ opacity: 0, rotateY: -8, y: 14 }}
            animate={{ opacity: 1, rotateY: 0, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <div
              onClick={() => setFlipped((f) => !f)}
              className={`flip-card ${flipped ? "flipped" : ""} relative w-full cursor-pointer select-none`}
              style={{ height: "min(340px, 62vw)" }}
            >
              {/* front */}
              <div className="flip-face absolute inset-0 rounded-3xl border border-spring-500/25 glass overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-spring-500/[0.1] via-transparent to-transparent" />
                <div className="absolute -bottom-10 -right-6 font-display font-bold text-[120px] leading-none text-white/[0.03] select-none">
                  {String(idx + 1).padStart(2, "0")}
                </div>
                <div className="relative h-full flex flex-col p-7 md:p-9">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 font-mono text-[10px] tracking-[0.25em] uppercase text-spring-400">
                      <DeckIcon size={13} /> {deck.title}
                    </span>
                    <span className="font-mono text-[10px] text-[#63785f]">
                      {idx + 1} / {total}
                    </span>
                  </div>
                  <div className="flex-1 grid place-items-center">
                    <h2 className="font-mono font-semibold text-center text-spring-300 leading-snug px-2" style={{ fontSize: "clamp(1.15rem, 3.4vw, 1.8rem)" }}>
                      {card.front}
                    </h2>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 font-mono text-[9.5px] tracking-[0.2em] uppercase text-[#63785f]">
                      <MousePointerClick size={12} /> Click to flip
                    </span>
                    {known.has(order[idx]) && (
                      <span className="font-mono text-[9.5px] tracking-[0.2em] uppercase text-spring-400 border border-spring-500/40 bg-spring-500/10 rounded px-2 py-0.5">
                        known ✓
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* back */}
              <div className="flip-face flip-back absolute inset-0 rounded-3xl border border-amber-500/30 overflow-hidden bg-gradient-to-br from-[#171207] to-[#0a0805]">
                <div className="absolute inset-0 bg-gradient-to-tr from-amber-500/[0.08] via-transparent to-transparent" />
                <div className="relative h-full flex flex-col p-7 md:p-9">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] tracking-[0.25em] uppercase text-amber-300/90">Answer</span>
                    <span className="font-mono text-[10px] text-[#63785f]">{idx + 1} / {total}</span>
                  </div>
                  <div className="flex-1 grid place-items-center overflow-y-auto py-3">
                    <p className="text-center text-[14px] md:text-[15.5px] leading-[1.8] text-[#e8dfc8] max-w-lg">
                      {card.back}
                    </p>
                  </div>
                  <span className="font-mono text-[9.5px] tracking-[0.2em] uppercase text-[#63785f] flex items-center gap-1.5">
                    <RotateCcw size={11} /> Click to flip back
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* controls */}
        <div className="mt-7 flex items-center justify-center gap-2.5">
          <button onClick={() => go(-1)} className="w-11 h-11 rounded-xl glass-soft grid place-items-center text-[#9db199] hover:text-spring-300 hover:border-spring-500/40 transition-all" aria-label="previous">
            <ArrowLeft size={17} />
          </button>
          <button
            onClick={mark}
            className={`rounded-xl px-5 h-11 font-display font-semibold text-[13px] border transition-all ${
              known.has(order[idx])
                ? "border-spring-500/50 bg-spring-500/15 text-spring-300"
                : "border-white/[0.09] bg-white/[0.03] text-[#c9d8c4] hover:border-spring-500/40 hover:bg-spring-500/10"
            }`}
          >
            {known.has(order[idx]) ? "Known ✓ (undo)" : "Mark as known"}
          </button>
          <button onClick={shuffle} className="w-11 h-11 rounded-xl glass-soft grid place-items-center text-[#9db199] hover:text-spring-300 hover:border-spring-500/40 transition-all" aria-label="shuffle">
            <Shuffle size={16} />
          </button>
          <button onClick={() => go(1)} className="w-11 h-11 rounded-xl glass-soft grid place-items-center text-[#9db199] hover:text-spring-300 hover:border-spring-500/40 transition-all" aria-label="next">
            <ArrowRight size={17} />
          </button>
        </div>

        {/* progress dots */}
        <div className="mt-6 flex flex-wrap justify-center gap-1.5 max-w-md mx-auto">
          {order.map((real, i) => (
            <button
              key={i}
              onClick={() => { setFlipped(false); setIdx(i); }}
              className={`h-1.5 rounded-full transition-all ${
                i === idx ? "w-6 bg-spring-400" : known.has(real) ? "w-2.5 bg-spring-700" : "w-2.5 bg-white/15 hover:bg-white/30"
              }`}
              aria-label={`card ${i + 1}`}
            />
          ))}
        </div>

        <div className="mt-8 flex items-center justify-center gap-6 text-[#63785f]">
          <span className="flex items-center gap-2 font-mono text-[10px] tracking-wider uppercase">
            <Keyboard size={12} /> ← → navigate · space to flip
          </span>
          <span className="font-mono text-[10px] tracking-wider uppercase">
            {known.size}/{total} known
          </span>
        </div>
      </div>
    </div>
  );
}
