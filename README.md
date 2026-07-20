# ⚡ FITMIND AI // ELITE PERFORMANCE INTELLIGENCE SYSTEM

> **FitMind AI** is an advanced, AI-powered fitness operating system designed for high-performance training, biometric telemetry, automated correlation analysis, and predictive body recomposition.

---

## 📸 SYSTEM ARCHITECTURE & MODULE OVERVIEW

```
                        ┌────────────────────────────────────────────────────────┐
                        │                   FITMIND AI SYSTEM                    │
                        │            Elite Neural Performance OS                 │
                        └───────────────────────────┬────────────────────────────┘
                                                    │
                 ┌──────────────────────────────────┼──────────────────────────────────┐
                 │                                  │                                  │
    ┌────────────▼────────────┐        ┌────────────▼────────────┐        ┌────────────▼────────────┐
    │  DAILY COMMAND CENTER   │        │ PERFORMANCE INTELLIGENCE│        │    FITMIND CORE AI      │
    │   (Mission Control)     │        │     (Analytics Engine)   │        │  (Neural Assistant)     │
    └────────────┬────────────┘        └────────────┬────────────┘        └────────────┬────────────┘
                 │                                  │                                  │
                 └──────────────────────────────────┼──────────────────────────────────┘
                                                    │
                               ┌────────────────────▼────────────────────┐
                               │       SUPABASE + OPENROUTER AI          │
                               │  Biometrics • Nutrition • Telemetry     │
                               └─────────────────────────────────────────┘
```

---

## 🚀 KEY PLATFORM MODULES

### 1. ⬡ Daily Command Center (`/`)
* **Mission Control Card**: AI readiness score (0-100), recovery status, and neural daily directives.
* **Priority Checklist**: Interactive mission tasks with progress rings, priority tagging (`P1 HIGH`, `P2 MED`, `P3 LOW`), and 1-tap completion.
* **Biometric Telemetry**: Real-time KPI metrics for Weight, Recovery Score (HRV), Calories Remaining, Protein Target, Hydration Tracker, and Discipline Streak.
* **Workout & Nutrition Intelligence**: Daily workout protocol preview, exercise checklist, pre-workout meal recommendations, and live macro progress bars.
* **Proactive AI Insights Feed**: Real-time AI directives for sleep windows, protein alerts, and recomposition velocity tracking.

### 2. ◈ Performance Intelligence Center (`/analytics`)
* **Executive Summary**: Radial Performance Index gauge, 8 core telemetry indicators, and AI narrative summary.
* **12 Rich Telemetry KPIs**: Sparklines, weekly/monthly deltas, target healthy ranges, and AI contextual interpretations.
* **Correlation Engine**: Automatically discovers 8 hidden relationships (e.g. *Sleep ↔ Recovery (+0.89)*, *Protein ↔ Muscle (+0.82)*, *Hydration ↔ Workout Quality (+0.71)*).
* **Interactive Dashboard**: Multi-metric bar charts (*Training Load*, *Body Weight*, *Calories*, *Protein*, *Volume*) with time range filtering (*Week*, *Month*, *Quarter*, *Year*, *All Time*).
* **Predictive Analytics**: AI forecasts for PR dates, goal completion targets, muscle gain rates, body fat recomposition, and plateau probabilities.
* **Habit Impact Analysis**: Behavior impact ranking (*Sleep +12%*, *Protein +10%*, *Workout Consistency +9%*, *Recovery Days +7%*).
* **AI Root Cause Analysis**: Automated anomaly detection with cause probability breakdowns and 1-tap corrective actions.
* **Personal Records Intelligence**: Exercise 1RM tracking, trend status tags (`IMPROVING`, `PLATEAUED`, `CONSISTENT`), fatigue levels, and AI exercise tips.
* **Optimization Simulator ("What If..." Lab)**: Interactive scenario sliders (*Sleep*, *Calories*, *Protein*, *Workouts*, *Deload*) with real-time AI outcome predictions.
* **Performance Timeline & Weekly Report**: Event timeline audit trail and executive weekly report with PDF export.

### 3. ⚡ FitMind Core AI (`/coach`)
* Central intelligence assistant powered by OpenRouter LLMs.
* Answers questions on training periodization, macro calculations, recovery protocols, and injury prevention grounded in the user's actual database telemetry.

### 4. ⊕ Workouts & Schedule (`/workouts`, `/schedule`)
* Custom exercise protocol builder, 7-day tactical training calendar, and exercise library.

### 5. ◎ Food Log & Meal Plans (`/food-log`, `/meal-plans`)
* Macro-nutritional entry logger, target calorie strategy, and AI-curated meal recommendations.

### 6. ─ Body Stats & 🏆 Leaderboard (`/body-stats`, `/leaderboard`)
* Longitudinal weight, body fat %, muscle mass, and HRV history with competitive rank leaderboards and 24-hour rep battles.

---

## 🛠 TECH STACK & ARCHITECTURE

| Layer | Technologies Used |
| :--- | :--- |
| **Framework** | Next.js 16.2 (Turbopack, App Router, React 19) |
| **Language** | TypeScript 5 (Strict Mode) |
| **Styling** | Custom Cyberpunk Vanilla CSS System (`Space Grotesk`, `Manrope`, `Rajdhani`, `Share Tech Mono`) |
| **Database & Auth** | Supabase (PostgreSQL, Row Level Security, Auth Sessions) |
| **AI Integration** | Vercel AI SDK (`ai`, `@ai-sdk/openai`), OpenRouter API |
| **State Management** | React Context (`UserContext`), SessionStorage Caching |

---

## 📊 SYSTEM FLOW DIAGRAMS

### 1. Data Flow Architecture

```mermaid
graph TD
    User([User Operator]) -->|Interacts| Client[Next.js 16 Client App]
    Client -->|Reads / Updates| Context[UserContext State]
    Context -->|Syncs| Supabase[(Supabase PostgreSQL DB)]
    Client -->|Fetches Telemetry Insights| APIRoutes[Next.js API Routes]
    APIRoutes -->|Constructs Prompt + Context| OpenRouter[OpenRouter AI / LLM Engine]
    OpenRouter -->|Returns Performance Directives| APIRoutes
    APIRoutes -->|Caches in SessionStorage| Client
```

### 2. User Telemetry & Predictive Pipeline

```mermaid
flowchart LR
    A[Biometric Inputs] --> D(Correlation Engine)
    B[Nutrition Logs] --> D
    C[Workout Logs] --> D
    D --> E{AI Neural Engine}
    E -->|Predicts| F[PR Forecasts & ETA]
    E -->|Identifies| G[Root Cause Anomalies]
    E -->|Simulates| H[Optimization Lab Results]
    E -->|Generates| I[ROI-Ranked Recommendations]
```

---

## 📁 PROJECT DIRECTORY STRUCTURE

```
fitmind-ai/
├── app/
│   ├── analytics/              # Performance Intelligence Center page
│   ├── api/                    # AI calculation, insights, & chat API routes
│   │   ├── ai/
│   │   │   ├── calculate/
│   │   │   ├── insights/
│   │   │   ├── meals/
│   │   │   └── workouts/
│   │   ├── chat/               # OpenRouter Chat Endpoint
│   │   └── debug-db/
│   ├── auth/                   # Authentication & Password Reset routes
│   ├── body-stats/             # Body composition telemetry page
│   ├── celebration/            # Milestone achievement page
│   ├── coach/                  # FitMind Core AI Assistant page
│   ├── components/             # Reusable UI components
│   │   ├── CustomCursor.tsx
│   │   ├── ErrorBoundary.tsx
│   │   ├── LoadingScreen.tsx
│   │   ├── MobileNav.tsx
│   │   ├── OnboardingModal.tsx
│   │   ├── ScrollProgress.tsx
│   │   ├── ScrollReveal.tsx
│   │   └── Sidebar.tsx
│   ├── context/
│   │   └── UserContext.tsx     # Global User & Telemetry Context
│   ├── food-log/               # Food & macro logging page
│   ├── hooks/                  # Custom React hooks (AI insights, meals, workouts)
│   ├── leaderboard/            # Competitive ranking & rep battles page
│   ├── login/                  # Authentication entry page
│   ├── meal-plans/             # AI-curated nutrition plans page
│   ├── progress/               # Progress visualization page
│   ├── schedule/               # Tactical 7-day schedule calendar
│   ├── scroll-showcase/        # Motion & scroll lab page
│   ├── workouts/               # Workouts & exercise library page
│   ├── globals.css             # Core Cyberpunk CSS Design System
│   ├── layout.tsx              # App Shell Layout (Sidebar, MobileNav, Main)
│   └── page.tsx                # Daily Command Center Dashboard
├── utils/
│   └── supabase/               # Supabase Client & SSR Utilities
├── package.json
├── tsconfig.json
└── README.md
```

---

## ⚡ GETTING STARTED

### Prerequisites
* **Node.js**: v18.0.0 or higher
* **npm** or **pnpm**

### Installation

1. **Clone the repository**:
   ```bash
   git clone <YOUR_GITHUB_REPO_URL>
   cd fitmind-ai
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env.local` file in the root directory:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-supabase-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   OPENROUTER_API_KEY=your-openrouter-api-key
   ```

4. **Run the Development Server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

5. **Build for Production**:
   ```bash
   npm run build
   npm run start
   ```

---

## 📄 LICENSE

FitMind AI © 2026. Built with Next.js, Supabase & OpenRouter.
