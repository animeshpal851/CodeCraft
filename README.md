# CODECRAFT
### *A Gamified Programming Learning and Skill Development Platform*
**MCA Capstone Project**

---

## 📌 Project Overview

**CodeCraft** is a gamified web-based coding and skill development platform designed to transform conventional algorithmic practice into an engaging, story-driven gaming adventure. 

The core philosophy of CodeCraft is:
> **"Users code in order to progress in the game."**

Coding is never relegated to a secondary activity—rather, the gamification layer (XP, Gold Coins, Developer Levels, Streaks, Achievements, Quest Lore, and Mythic Boss Battles) serves as a potent extrinsic motivator to cultivate disciplined, consistent coding practice.

---

## 🛠️ Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | **React.js (18)** + **Vite** | Modern, reactive user interface |
| **Styling** | **Tailwind CSS** | Sleek dark coding & gaming HUD theme |
| **Code Editor** | **Monaco Editor** (`@monaco-editor/react`) | Industry-standard VS Code editor with syntax highlighting |
| **Routing** | **React Router (v6)** | Client-side page and role navigation |
| **Backend** | **Node.js** + **Express.js** | Modular RESTful API and execution routing |
| **Database** | **MongoDB** + **Mongoose** | Document store for users, challenges, submissions & quests |
| **Authentication** | **JWT** + **bcryptjs** | Secure stateless token auth & password hashing |
| **Code Execution** | **Judge0 API** + Sandbox Runner | Automated multi-language compilation and test case execution |

---

## 🎮 Core Gameplay Loop

```
┌────────────────────────────────────────┐
│        Select Preferred Language       │
│  (Python, JavaScript, C++, C, Java)   │
└───────────────────┬────────────────────┘
                    │
                    ▼
┌────────────────────────────────────────┐
│        Choose Coding Challenge         │
│          (Easy, Medium, Hard)          │
└───────────────────┬────────────────────┘
                    │
                    ▼
┌────────────────────────────────────────┐
│              Accept Quest              │
│       (Read Lore Story & Specs)        │
└───────────────────┬────────────────────┘
                    │
                    ▼
┌────────────────────────────────────────┐
│        Write Code in Monaco IDE        │
│          (Starter Boilerplates)        │
└───────────────────┬────────────────────┘
                    │
                    ▼
┌────────────────────────────────────────┐
│         Submit Code to Backend         │
└───────────────────┬────────────────────┘
                    │
                    ▼
┌────────────────────────────────────────┐
│     Judge0 Evaluates Test Cases        │
└───────────────────┬────────────────────┘
                    │
           ┌────────┴────────┐
      [Passed]           [Failed]
           │                 │
           ▼                 ▼
┌──────────────────────┐ ┌──────────────┐
│  Earn XP & Coins     │ │ Review Diff, │
│  Update Streak       │ │ Fix Bugs &   │
│  Level Up            │ │ Try Again    │
│  Unlock Achievements │ └──────────────┘
│  Defeat Mythic Boss  │
└──────────────────────┘
```

---

## 🌟 Key Features

1. **Monaco Code Workspace**:
   - Multi-language support (Python 3, Node.js, C++ GCC, C GCC, Java OpenJDK).
   - Starter template reset, font zoom controls, code clearing, and fullscreen mode.

2. **Automated Judge0 Sandbox Execution**:
   - Compiles and evaluates code against sample and hidden test cases.
   - Real-time execution time, memory usage, stderr output, and diff matching.

3. **Gamification & Player Progression**:
   - **XP System**: Earn experience points for every passed quest.
   - **Coin Rewards**: Accumulate gold coins to showcase milestone conquest.
   - **Level Progression**: Dynamic level calculation:
     - Level 1: 0–99 XP
     - Level 2: 100–249 XP
     - Level 3: 250–449 XP
     - Level 4: 450–699 XP
     - Level 5: 700–999 XP
     - Level 6+: Dynamic scaling formula
   - **Daily Streaks**: Automated calendar tracking with flame indicators (`🔥 7 Days`).
   - **Achievements Trophy Room**: Badges with milestone criteria (`First Quest`, `Boss Slayer`, `Flame of Dedication`, `Algorithm Master`).

4. **Quest Mode & Mythic Boss Battles**:
   - Turn standard algorithmic problems into missions with story lore.
   - Interactive **Boss Arena** featuring an animated **Boss HP Bar** (`Dragon of Dynamic Programming`, `Hydra of Graph Traversal`) that depletes to 0% with celebratory victory banners.

5. **Student Performance Dashboard**:
   - Accuracy success rate, difficulty breakdown, solved challenges history, and daily missions.

6. **Administrative Command Center**:
   - Challenge CRUD with customizable test cases, difficulty, and Boss designation.
   - Registered student user management with role toggles.
   - Real-time global submission audit logs.

---

## 📂 Project Directory Structure

```
codecraft/
├── client/                     # Frontend React (Vite) Application
│   ├── src/
│   │   ├── components/         # Reusable HUD, Editor & Chart components
│   │   │   ├── Navbar.jsx
│   │   │   ├── CodeEditor.jsx
│   │   │   ├── TestResult.jsx
│   │   │   ├── BossHealthBar.jsx
│   │   │   ├── XPBar.jsx
│   │   │   ├── LevelDisplay.jsx
│   │   │   ├── StreakDisplay.jsx
│   │   │   ├── CoinDisplay.jsx
│   │   │   ├── DifficultyBadge.jsx
│   │   │   ├── ChallengeCard.jsx
│   │   │   ├── AchievementBadge.jsx
│   │   │   ├── DailyMissionCard.jsx
│   │   │   └── StatCharts.jsx
│   │   ├── context/            # AuthContext & live HUD synchronization
│   │   ├── pages/              # 10 UI Pages
│   │   │   ├── Landing.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Challenges.jsx
│   │   │   ├── ChallengeDetails.jsx
│   │   │   ├── BossChallenge.jsx
│   │   │   ├── Achievements.jsx
│   │   │   ├── Profile.jsx
│   │   │   └── Admin.jsx
│   │   ├── services/api.js     # Axios client with JWT interceptor
│   │   └── App.jsx             # Router and Protected Routes
│   └── package.json
│
├── server/                     # Backend Node.js / Express Application
│   ├── config/db.js            # Mongoose MongoDB connection
│   ├── controllers/            # Auth, Challenge, Submission, Mission, User, Admin
│   ├── middleware/             # JWT auth & error handling
│   ├── models/                 # User, Challenge, Submission, Achievement, DailyMission
│   ├── routes/                 # Express API routes
│   ├── services/
│   │   ├── judge0Service.js    # Judge0 API integration + resilient sandbox runner
│   │   └── gamificationService.js # Level, streak, and achievement math
│   ├── utils/seedData.js       # Pre-seeded 17 challenges, achievements & accounts
│   ├── tests/api.test.js       # Automated API test suite
│   ├── server.js               # Entry point
│   └── package.json
│
├── package.json                # Root concurrent scripts
└── README.md
```

---

## 🚀 Installation & Setup Guide

### 1. Prerequisites
- **Node.js**: v18+ (tested on Node v24+)
- **MongoDB**: Local instance running at `mongodb://127.0.0.1:27017` or MongoDB Atlas URI.

---

### 2. Quick Setup & Installation

From the root project directory:

```bash
# Install root, backend, and frontend dependencies
npm run install-all
```

Or install separately:
```bash
cd server && npm install
cd ../client && npm install
```

---

### 3. Environment Variables Configuration

Create `.env` inside `server/`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/codecraft
JWT_SECRET=codecraft_super_secret_jwt_key_capstone_2026_mca
JWT_EXPIRES_IN=7d
JUDGE0_API_URL=https://judge0-ce.p.rapidapi.com
JUDGE0_API_KEY=
JUDGE0_API_HOST=judge0-ce.p.rapidapi.com
CLIENT_URL=http://localhost:5173
```

> **Note on Judge0:** If you have a RapidAPI Judge0 Key, add it to `JUDGE0_API_KEY`. If left blank, the built-in resilient sandbox runner automatically executes and tests submissions locally, ensuring the demo works 100% offline!

---

### 4. Seed Database with Sample Quests

Populate the database with 17 challenges (5 Easy, 5 Medium, 5 Hard, 2 Boss Battles), 6 Achievements, 4 Daily Missions, and pre-configured Demo Accounts:

```bash
cd server
npm run seed
```

---

### 5. Running the Application

Run both frontend and backend concurrently:
```bash
# From root directory
npm run dev
```

Or run in separate terminals:
```bash
# Terminal 1: Backend Server (Port 5000)
cd server
npm run dev

# Terminal 2: Frontend Client (Port 5173)
cd client
npm run dev
```

Access the application in your browser at:
👉 **`http://localhost:5173`**

---

## 🔑 Pre-Configured Demo Credentials

For instant evaluation during project viva / demonstration:

| Role | Email | Password | Pre-loaded Stats |
| :--- | :--- | :--- | :--- |
| **Student** | `student@codecraft.dev` | `Student@123` | Level 3, 420 XP, 380 Coins, 7-Day Streak |
| **Admin** | `admin@codecraft.dev` | `Admin@123` | Level 6, 1250 XP, Full Admin Controls |

*(1-Click Demo Login buttons are also directly embedded on the Login page for swift access).*

---

## 🧪 Running Automated Tests

Run the comprehensive backend test suite covering Authentication, Challenge Filtering, Code Execution, Gamification Rewards, and Role Authorization:

```bash
cd server
npm test
```

---

## 🎓 Demonstration Flow (Viva Presentation)

1. **Sign in as Student**: Use the 1-click `Student Demo` login.
2. **Explore the Dashboard**: Inspect Player HUD (Level, XP Bar `420/500`, 7-day streak flame, Gold Coins).
3. **Accept a Quest**: Click on "Defeat the Array Guardian" or open Challenges catalog.
4. **Code in Monaco Editor**: Inspect Python starter template, run code, and submit.
5. **Observe Judge0 Test Results**: Verify instant pass status, test case input/output matching, and celebration banner (+10 XP, +20 Coins).
6. **Experience Mythic Boss Arena**: Navigate to Boss Battles ("Dragon of Dynamic Programming"), write the 0/1 Knapsack solution, submit, and watch the Boss HP bar deplete from 100% to 0% with "BOSS DEFEATED!" celebration.
7. **Inspect Trophy Room**: View unlocked badges and milestone progress on the Achievements page.
8. **Admin Panel Walkthrough**: Log in with `admin@codecraft.dev`, manage challenges, inspect user statistics, and audit global submissions.

---

## 📄 License
This project was developed for the Master of Computer Applications (MCA) Capstone Project. Released under the **MIT License**.
