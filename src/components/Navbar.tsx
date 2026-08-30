import { useEffect, useState } from "react";
import { Leaf, Layers, Zap, FolderKanban, BookOpenCheck, Menu, X, Flame } from "lucide-react";
import type { Page } from "../App";

const LINKS: { key: Page; label: string; icon: any }[] = [
  { key: "home", label: "Curriculum", icon: BookOpenCheck },
  { key: "flashcards", label: "Flashcards", icon: Layers },
  { key: "quiz", label: "Quizzes", icon: Zap },
  { key: "projects", label: "Projects", icon: FolderKanban },
];

export default function Navbar({
  page,
  go,
  done,
  total,
}: {
  page: Page;
  go: (p: Page) => void;
  done: number;
  total: number;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);

  const pct = Math.round((done / total) * 100);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-all duration-500 ${
        scrolled ? "glass-soft shadow-[0_10px_40px_-15px_rgba(0,0,0,0.8)]" : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4">
        <button onClick={() => go("home")} className="flex items-center gap-2.5 group shrink-0">
          <span className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-spring-500 to-spring-700 grid place-items-center shadow-[0_0_25px_rgba(109,179,63,0.4)] group-hover:shadow-[0_0_35px_rgba(109,179,63,0.6)] transition-shadow">
            <Leaf size={18} className="text-forest-950" strokeWidth={2.5} />
          </span>
          <span className="font-display font-bold text-[17px] tracking-tight text-[#eef7e8]">
            Spring<span className="text-gradient">Forge</span>
          </span>
        </button>

        <nav className="hidden md:flex items-center gap-1">
          {LINKS.map((l) => (
            <button
              key={l.key}
              onClick={() => go(l.key)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-[13px] font-medium transition-all ${
                page === l.key
                  ? "bg-spring-500/15 text-spring-300 border border-spring-500/25"
                  : "text-[#9db199] hover:text-[#e6f0e3] hover:bg-white/5 border border-transparent"
              }`}
            >
              <l.icon size={14} />
              {l.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2.5 glass-soft rounded-full pl-3 pr-4 py-1.5">
            <Flame size={13} className="text-spring-400" />
            <div className="w-20 h-1.5 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-spring-600 to-spring-300 transition-all duration-700"
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="font-mono text-[10.5px] text-spring-300">{pct}%</span>
          </div>
          <button
            className="md:hidden text-[#9db199] hover:text-white p-2"
            onClick={() => setOpen(!open)}
            aria-label="menu"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="md:hidden glass-soft border-t border-spring-500/10 px-4 py-3 space-y-1">
          {LINKS.map((l) => (
            <button
              key={l.key}
              onClick={() => {
                go(l.key);
                setOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm ${
                page === l.key ? "bg-spring-500/15 text-spring-300" : "text-[#9db199]"
              }`}
            >
              <l.icon size={16} />
              {l.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
