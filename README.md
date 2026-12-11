# SlideCraft AI — AI-Based Presentation Prompt Optimisation Assistant

SlideCraft AI is a full-stack web application built for **Case Study 23: AI-Based Presentation Prompt Optimisation Assistant**. It guides users from raw presentation requirements through a three-stage prompt engineering pipeline, generates structured slides and speaker notes, programmatically validates content quality, runs five academic evaluation test cases, and automates PowerPoint (`.pptx`) export via **PptxGenJS**.

---

## Key Features

- **Module 1 — Presentation Requirements & Brief Analysis**: Validates Topic, Target Audience, Number of Slides, Presentation Duration, and Objective (plus Tone, Complexity, Language, Style, and Instructions) and produces a structured brief with suggested slide progression.
- **Module 2 — Prompt Engineering Laboratory**: Demonstrates iterative refinement across:
  - **Version 1 — Initial Prompt** (with explanation of why generic prompts produce overlap)
  - **Version 2 — Improved Prompt** (role definition, audience awareness, slide sequencing, anti-repetition rules)
  - **Version 3 — Final Optimised Prompt** (bullet caps, visual specs, speaker notes, accuracy checks)
  - Interactive **Comparison Matrix & Chart** showing *estimated prompt quality scores* with transparent scoring criteria.
- **Module 3 — AI Presentation Generation & 3-Panel Editor**: Generates slide-by-slide content and presenter speaker notes, with live thumbnail reordering, inline editing, slide addition/deletion, and individual or full-deck regeneration.
- **Module 4 — Content Validation Engine**: Programmatically checks Repetition, Structure, Relevance, Slide Count, Audience Suitability, Completeness, and Speaker Notes, with AI-assisted issue resolution (`Fix Issues with AI`).
- **Module 5 — Five Academic Test Cases (`Test & Validate`)**: Runs and compares all five required topics (*Artificial Intelligence in Education*, *Climate Change and Sustainability*, *Cybersecurity Awareness*, *Digital Marketing Strategies*, *Space Exploration and Future Technology*).
- **Module 6 — Workflow Automation & PPTX Export**: Visualises the 10-step automation pipeline, enforces explicit user content approval before export, logs automation history, and exports multi-layout `.pptx` files with speaker notes using **PptxGenJS**.
- **Demo Mode Support**: Works out-of-the-box with clearly labelled sample data when `GEMINI_API_KEY` is not set, and switches seamlessly to Google Gemini (`@google/genai`) when configured on the backend.

---

## Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS v4, Framer Motion, Lucide React, Recharts, React Router
- **Backend**: Node.js, Express.js, Google Gemini API (`@google/genai`), PptxGenJS
- **Storage**: Browser `localStorage` for projects, preferences, test results, and export logs (backend structured for easy database integration)

---

## Project Structure

```text
slidecraft-ai/
├── client/
│   ├── index.html
│   ├── vite.config.js
│   └── src/
│       ├── components/
│       ├── hooks/
│       ├── layouts/
│       ├── pages/
│       ├── services/
│       ├── styles/
│       ├── App.jsx
│       └── main.jsx
├── server/
│   ├── .env.example
│   └── src/
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── routes/
│       ├── services/
│       ├── utils/
│       └── server.js
├── package.json
└── README.md
```

---

## Setup & Execution Instructions

### 1. Prerequisites
- Node.js 18+ (tested on Node v24.13.0)
- npm 9+

### 2. Install Dependencies
From the `slidecraft-ai` root directory:

```bash
cd slidecraft-ai
npm run install:all
```

### 3. Configure Environment Variables
Copy `server/.env.example` to `server/.env`:

```bash
cp server/.env.example server/.env
```

Edit `server/.env`:
- **Demo Mode (no API key required)**: Leave `GEMINI_API_KEY=` empty. The UI will display a clear **Demo Mode (Sample Data)** badge and use topic-specific sample outputs.
- **Live Gemini AI Mode**: Set `GEMINI_API_KEY=your_actual_google_gemini_api_key` and optionally `GEMINI_MODEL=gemini-2.5-flash`. Never place API keys in `client/`.

### 4. Run in Development Mode
Starts both the Express backend (`http://localhost:5001`) and Vite frontend (`http://localhost:5173`):

```bash
npm run dev
```

Open **http://localhost:5173** in your browser.

### 5. Build Frontend for Production
```bash
npm run build
```

---

## Backend API Endpoints

- `GET /api/health` — Backend health, Gemini configuration status, and Demo Mode flag
- `GET /api/test-cases` — Predefined 5 academic test cases & prompt scoring criteria
- `POST /api/analyse-requirements` — Validates requirements & generates structured brief
- `POST /api/generate-prompt` — Generates Version 1 Initial Prompt
- `POST /api/improve-prompt` — Refines prompt to Version 2 or Version 3
- `POST /api/score-prompt` — Evaluates prompt quality estimates on demand
- `POST /api/generate-presentation` — Generates structured slides + runs validation
- `POST /api/regenerate-slide` — Regenerates a single slide with optional instructions
- `POST /api/validate-presentation` — Runs 7 programmatic content validation checks
- `POST /api/fix-validation` — Repairs detected issues and re-validates output
- `POST /api/run-test-cases` — Executes one or all five predefined test cases
- `POST /api/export-presentation` — Generates and downloads `.pptx` file (requires `approved: true`)
