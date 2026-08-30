import { Part, Chapter } from "./types";
import { part1 } from "./chapters-a";
import { part2a } from "./chapters-b";
import { part2b } from "./chapters-c";
import { part3 } from "./chapters-d";
import { part4a } from "./chapters-e";
import { part4b } from "./chapters-f";
import { part5 } from "./chapters-g";

const part2: Part = { ...part2a, chapters: [...part2a.chapters, ...(part2b.chapters ?? [])] };

const part4: Part = {
  id: 4,
  tag: "PART 4",
  title: "Advanced → Production",
  tagline: "The skills that get you hired: security, ops and shipping.",
  description:
    "JWT security, file handling, email, caching, scheduled jobs, health monitoring, API docs, Docker deployment, testing and an honest tour of microservices.",
  accent: "#c4b5fd",
  chapters: [...(part4a.chapters ?? []), ...(part4b.chapters ?? [])],
};

export const PARTS: Part[] = [part1, part2, part3, part4, part5];

export const ALL_CHAPTERS: Chapter[] = PARTS.flatMap((p) => p.chapters);

export const findChapter = (id: number) => ALL_CHAPTERS.find((c) => c.id === id);

export const partOfChapter = (id: number) =>
  PARTS.find((p) => p.chapters.some((c) => c.id === id));

export { PARTS as default };
