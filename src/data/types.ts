export type Block =
  | { type: "intro"; text: string }
  | { type: "heading"; text: string }
  | { type: "text"; text: string }
  | { type: "code"; title?: string; code: string }
  | { type: "list"; title?: string; items: string[] }
  | { type: "callout"; variant: "tip" | "warn" | "info" | "mistake"; title?: string; text: string }
  | { type: "diagram"; title?: string; code: string }
  | { type: "points"; title?: string; points: { label: string; text: string }[] };

export type Level = "Beginner" | "Intermediate" | "Advanced" | "Production";

export interface Chapter {
  id: number;
  title: string;
  subtitle: string;
  minutes: number;
  level: Level;
  outcomes: string[];
  blocks: Block[];
  takeaways: string[];
}

export interface Part {
  id: number;
  tag: string;
  title: string;
  tagline: string;
  description: string;
  accent: string; // tailwind-friendly hex
  chapters: Chapter[];
}

export interface Flashcard {
  front: string;
  back: string;
}

export interface FlashDeck {
  id: string;
  title: string;
  icon: string;
  cards: Flashcard[];
}

export interface QuizQuestion {
  q: string;
  code?: string;
  options: string[];
  answer: number;
  explanation: string;
}

export interface QuizSet {
  id: string;
  title: string;
  partTag: string;
  description: string;
  questions: QuizQuestion[];
}

export interface ProjectStep {
  title: string;
  text: string;
  code?: string;
  codeTitle?: string;
}

export interface Project {
  id: string;
  level: Level;
  title: string;
  tagline: string;
  hours: string;
  chapters: string;
  overview: string;
  stack: string[];
  features: string[];
  architecture: string;
  steps: ProjectStep[];
  extensions: string[];
}
