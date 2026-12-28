<div align="center">

# 🌱 SpringForge

### Master Spring Boot — from your first line of code to a deployed production API.

An interactive, 3D learning platform that teaches **Spring Boot from absolute zero to production level** — with 30 deep chapters, 3D flashcards, exam quizzes, a complete OOP lab, and 5 guided real-world projects.

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)](https://vitejs.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Three.js](https://img.shields.io/badge/Three.js-R3F-000000?logo=threedotjs&logoColor=white)](https://docs.pmnd.rs/react-three-fiber)
[![License: MIT](https://img.shields.io/badge/License-MIT-6DB33F.svg)](LICENSE)

### 🔗 [**Live Demo →**](https://spring-forge.vercel.app)

</div>

---

## 📖 What is SpringForge?

SpringForge is **"The Complete Spring Boot Bible" turned into an interactive website**. Instead of reading a static book or watching 40 hours of video, you learn by reading focused chapters, flipping 3D flashcards, passing quizzes, and building five complete projects — each one telling you exactly which chapters to finish first.

It is designed for **absolute beginners** (no Spring experience needed, OOP is taught from scratch) and scales all the way to **production topics** like JWT security, Docker deployment, caching, testing, and microservices.

---

## ✨ Features

| Feature | Description |
|---|---|
| 📚 **30 Chapters / 5 Parts** | Foundations → Building Blocks → Intermediate → Advanced → Production Capstone. Every chapter includes outcomes, code examples with Java syntax highlighting, ASCII architecture diagrams, warning callouts, and key takeaways. |
| 🃏 **3D Flashcards** | 50 cards across 6 decks (Annotations, Core Concepts, JPA, REST, Security, Config) with a smooth 3D flip animation, shuffle, "mark as known" tracking, and full keyboard support (`←` `→` `space`). |
| 📝 **Exam Quizzes** | 5 quiz sets with 40 questions total. Instant feedback, a full explanation for every answer, animated score screen, and persistent best scores. |
| 🛠️ **5 Guided Projects** | Hello API → Student CRUD → Blog API → JWT-Secured Blog → full E-Commerce production API. Each with architecture diagrams, numbered build steps, real code, and level-up challenges. |
| 🧠 **OOP Lab** | Interactive exploration of the 4 pillars of OOP (Encapsulation, Inheritance, Polymorphism, Abstraction) — each mapped to how Spring actually uses it. |
| 🌐 **3D Immersive UI** | Real-time WebGL hero scene (rotating spring helix, particles, mouse parallax), 3D tilt cards with glare, and buttery page transitions. |
| 📈 **Progress Tracking** | Mark chapters complete — progress bars per part are saved in your browser automatically. |
| 📋 **Quick Reference Card** | A pinned "Always / Never" cheat sheet plus the commands you'll type forever. |
| 🌙 **Dark, focused design** | Spring-green aesthetic with Space Grotesk display type and JetBrains Mono code fonts. |

---

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| Framework | **React 19** + **Vite 7** + **TypeScript** |
| Styling | **Tailwind CSS v4** (custom theme: Spring-green dark palette) |
| 3D Graphics | **Three.js** + **React Three Fiber** + **Drei** |
| Animation | **Framer Motion** |
| Icons | **Lucide React** |
| Content | Pure TypeScript data files — no backend, no database required |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** — install the [current LTS release](https://nodejs.org). [Vite 7](https://vite.dev/blog/announcing-vite7) requires Node.js 20.19+ on the 20.x line or 22.12+ on newer lines.
- **npm** (comes with Node.js)

That's it. No Java, no database, no API keys — everything runs in the browser.

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/TanishqPratapSingh01/SpringForge.git

# 2. Enter the project folder
cd SpringForge

# 3. Check the active Node.js version before installing dependencies
node --version
npm install

# 4. Start the development server
npm run dev
```

Open **http://localhost:5173** in your browser. 🎉

### Build for production

```bash
# Create an optimized production build
npm run build

# Preview the production build locally
npm run preview
```

The build outputs a single self-contained `dist/index.html` — deployable to GitHub Pages, Netlify, Vercel, or any static host.

---

## 📁 Project Structure

```
SpringForge/
├── index.html                    # App shell (title, fonts, favicon)
├── src/
│   ├── main.tsx                  # React entry point
│   ├── App.tsx                   # Page routing, progress state, chapter overlay
│   ├── index.css                 # Tailwind v4 theme + custom styles (3D, code, noise)
│   │
│   ├── data/                     # ALL content lives here — plain TypeScript files
│   │   ├── types.ts              # Content model types (Block, Chapter, Quiz, …)
│   │   ├── chapters-a.ts         # Part 1: Foundations (Ch. 1–5)
│   │   ├── chapters-b.ts         # Part 2: Structure, Config, Entities, Repos (Ch. 6–9)
│   │   ├── chapters-c.ts         # Part 2: Services, Controllers, DTOs, Errors (Ch. 10–13)
│   │   ├── chapters-d.ts         # Part 3: Intermediate (Ch. 14–19)
│   │   ├── chapters-e.ts         # Part 4: Security, Files, Email, Cache, Jobs (Ch. 20–24)
│   │   ├── chapters-f.ts         # Part 4: Actuator, Swagger, Docker, Testing, MS (Ch. 25–29)
│   │   ├── chapters-g.ts         # Part 5: E-Commerce Capstone (Ch. 30)
│   │   ├── index.ts              # Assembles all parts + lookup helpers
│   │   ├── flashcards.ts         # 6 flashcard decks (50 cards)
│   │   ├── quizzes.ts            # 5 quiz sets (40 questions + explanations)
│   │   └── projects.ts           # 5 guided projects with build steps
│   │
│   └── components/
│       ├── Scene.tsx             # WebGL hero — spring helix, particles, parallax
│       ├── Hero.tsx              # Landing hero, stats, annotation marquee
│       ├── Navbar.tsx            # Fixed glass navigation + progress pill
│       ├── Roadmap.tsx           # 5-part curriculum with 3D tilt chapter cards
│       ├── ChapterReader.tsx     # Full-screen chapter reading overlay
│       ├── Flashcards.tsx        # 3D flip card system
│       ├── Quiz.tsx              # Quiz flow, scoring, results
│       ├── Projects.tsx          # Project gallery + step-by-step guide overlay
│       ├── OOP.tsx               # Interactive 4-pillars OOP lab
│       ├── Footer.tsx            # Quick reference card + footer
│       ├── Tilt.tsx              # Reusable 3D tilt-on-hover wrapper
│       └── BlockRenderer.tsx     # Content renderer + Java syntax highlighter
└── package.json
```

---

## 🗺️ The Curriculum

<details>
<summary><b>Part 1 — Foundations</b> (click to expand)</summary>

1. What is Spring Boot & Why It Exists
2. Core Java & OOP You MUST Know First *(complete 4-pillars explanation)*
3. Dependency Injection & IoC Container
4. All About Annotations
5. Dependencies — pom.xml Deep Dive
</details>

<details>
<summary><b>Part 2 — Building Blocks</b></summary>

6. Project Structure Deep Dive
7. Configuration (Properties & YAML)
8. Models & Entities (JPA/Hibernate)
9. Repositories (Data Access Layer)
10. Services (Business Logic Layer)
11. Controllers (REST API Layer)
12. DTOs & Mappers
13. Exception Handling
</details>

<details>
<summary><b>Part 3 — Intermediate Concepts</b></summary>

14. Validation
15. Database Relationships (OneToMany, ManyToMany)
16. Pagination & Sorting
17. Custom Queries (JPQL & Native SQL)
18. Logging
19. Profiles (dev, test, prod)
</details>

<details>
<summary><b>Part 4 — Advanced / Production</b></summary>

20. Spring Security & JWT Authentication
21. File Upload/Download
22. Email Sending
23. Caching
24. Scheduling (Cron Jobs)
25. Actuator (Health Monitoring)
26. Swagger/OpenAPI Documentation
27. Docker & Deployment
28. Testing (Unit + Integration)
29. Microservices Introduction
</details>

<details>
<summary><b>Part 5 — Complete Project</b></summary>

30. Full Production Project — E-Commerce API
</details>

---

## 🧩 Adding Your Own Content

All content is plain TypeScript — no CMS, no database. Contributors welcome!

**Add a flashcard** → open `src/data/flashcards.ts` and add one line to any deck:

```ts
{ front: "@Lazy", back: "Creates the bean on first use instead of at startup." },
```

**Add a quiz question** → open `src/data/quizzes.ts`:

```ts
{
  q: "What does @Transactional do?",
  options: ["Caches results", "Wraps the method in a DB transaction", "Logs SQL", "Creates a bean"],
  answer: 1,
  explanation: "Any runtime exception inside triggers a full rollback.",
},
```

**Add a chapter** → chapters are typed objects made of content blocks (`intro`, `heading`, `text`, `code`, `list`, `callout`, `diagram`, `points` — see `src/data/types.ts`). Add your chapter to the matching `chapters-*.ts` file and it appears on the roadmap automatically.

---

## 🤝 Contributing

Contributions are very welcome — new chapters, cards, questions, projects, or UI improvements.

1. **Fork** the repository
2. Create a branch: `git checkout -b feature/my-improvement`
3. Commit your changes: `git commit -m "Add: chapter on GraphQL"`
4. Push: `git push origin feature/my-improvement`
5. Open a **Pull Request**

Please keep the writing style beginner-friendly: short sentences, real code, honest warnings about common mistakes.

---

## 🐛 Found a Bug?

Open an [issue](https://github.com/TanishqPratapSingh01/SpringForge/issues) with:

- What you did
- What you expected
- What happened instead (a screenshot helps!)

---

## 📜 License

This project is licensed under the **MIT License** — free to use, learn from, and build upon. See [LICENSE](LICENSE) for details.

---

<div align="center">

**Built for learners who ship.** 🚀

```bash
java -jar your-career.jar --spring.profiles.active=prod
```

Created and maintained by **[Tanishq](https://github.com/TanishqPratapSingh01)**

</div>