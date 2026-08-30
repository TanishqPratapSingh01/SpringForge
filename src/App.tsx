import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Roadmap from "./components/Roadmap";
import OOP from "./components/OOP";
import ChapterReader from "./components/ChapterReader";
import Flashcards from "./components/Flashcards";
import Quiz from "./components/Quiz";
import Projects from "./components/Projects";
import Footer from "./components/Footer";
import { ALL_CHAPTERS } from "./data";

export type Page = "home" | "flashcards" | "quiz" | "projects";

const PROGRESS_KEY = "sf-progress";

const loadProgress = (): Set<number> => {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    return raw ? new Set<number>(JSON.parse(raw)) : new Set<number>();
  } catch {
    return new Set<number>();
  }
};

export default function App() {
  const [page, setPage] = useState<Page>("home");
  const [chapterId, setChapterId] = useState<number | null>(null);
  const [done, setDone] = useState<Set<number>>(loadProgress);

  useEffect(() => {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify([...done]));
    } catch { /* storage unavailable */ }
  }, [done]);

  useEffect(() => {
    document.body.style.overflow = chapterId !== null ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [chapterId]);

  const go = useCallback((p: Page) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const toggleDone = useCallback((id: number) => {
    setDone((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }, []);

  return (
    <div className="noise relative min-h-screen bg-[#050805] text-[#e6f0e3] antialiased overflow-x-clip">
      <Navbar page={page} go={go} done={done.size} total={ALL_CHAPTERS.length} />

      <AnimatePresence mode="wait">
        {page === "home" && (
          <motion.main
            key="home"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          >
            <Hero goProjects={() => go("projects")} goFlashcards={() => go("flashcards")} />
            <Roadmap done={done} onOpen={setChapterId} />
            <OOP />
          </motion.main>
        )}
        {page === "flashcards" && (
          <motion.main key="flashcards" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
            <Flashcards />
          </motion.main>
        )}
        {page === "quiz" && (
          <motion.main key="quiz" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
            <Quiz />
          </motion.main>
        )}
        {page === "projects" && (
          <motion.main key="projects" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
            <Projects />
          </motion.main>
        )}
      </AnimatePresence>

      <Footer go={go} />

      <AnimatePresence>
        {chapterId !== null && (
          <ChapterReader
            key={chapterId}
            id={chapterId}
            done={done.has(chapterId)}
            onClose={() => setChapterId(null)}
            onNavigate={setChapterId}
            onToggleDone={toggleDone}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
