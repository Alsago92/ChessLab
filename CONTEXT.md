# Project Context & Architecture Guide - ChessLab

> **Target Audience:** AI Coding Assistants, Developers, and System Architects.  
> **Application Name:** ChessLab (Material Chess)  
> **Current Version:** 1.4.0  
> **Runtime Environment:** Single-Container Full-Stack (Node.js + Express + WebSocket + React 19 + Vite)  
> **Primary Access Port:** 3000 (Exclusively routed via Nginx reverse proxy)

---

## 1. Executive Summary

**ChessLab** is a responsive, feature-rich chess platform and Grandmaster training application built with **React 19**, **TypeScript**, **Tailwind CSS v4**, **chess.js**, **Express**, and **WebSocket (`ws`)**.

The application combines:
- **Play Side-by-Side Coach Training:** Real-time engine analysis, tactical move suggestions, pedagogical "Why It's Best" explanations powered by server-side Gemini AI (`@google/genai`), and board hints.
- **Online Arena & Multiplayer:** Real-time PvP over WebSockets with custom match durations (1 to 60 minutes), matchmaking queue, and private lobby codes (`#ID`).
- **Deep Analysis Sandbox:** FEN and PGN importer, Master Opening Explorer with win/draw ratios and ECO codes, engine evaluation bar, and interactive continuation trees.
- **Tactical Puzzle Academy:** Puzzles curated with ELO ratings, progress tracking, hints, and immediate feedback.
- **Local PvP (Pass & Play) & Bot Matches:** Configurable AI bots ranging from Beginner (800 ELO) to Master (2600 ELO).
- **Comprehensive Profile & Career Stats:** Tracking ratings, achievements, win/loss percentages, and preference persistence via cookies.

---

## 2. System Architecture & Execution Flow

```
+-------------------------------------------------------------------------+
|                               BROWSER CLIENT                            |
|                                                                         |
|  +-------------------------------------------------------------------+  |
|  |                            React 19 SPA                           |  |
|  |                                                                   |  |
|  |  [TopNavBar]        [VersionControlModal]     [SettingsScreen]    |  |
|  |  [GameModesScreen]  [PlayerProfileScreen]     [PuzzleModule]      |  |
|  |                                                                   |  |
|  |  +-------------------------------------------------------------+  |  |
|  |  |                     Active Game Screen                      |  |  |
|  |  |  [LeftPanel]  -  Player Cards, Clocks, Game Info            |  |  |
|  |  |  [CoachMentorCard] - Side-by-Side Coach Advice & Explanations|  |  |
|  |  |  [AnalysisToolbar] - Engine toggle, Flip, Clear, Reset       |  |  |
|  |  |  [ChessBoard] - Interactive board, move hints, animations   |  |  |
|  |  |  [BottomToolbar] - Undo, Redo, Draw, Resign, Flip           |  |  |
|  |  |  [RightPanel] - Notation, Captured, Analysis, Coach Chat   |  |  |
|  |  +-------------------------------------------------------------+  |  |
|  +-------------------------------------------------------------------+  |
|            |                                             ^              |
|            | REST (/api/*) & Static Assets               | WebSockets   |
|            v                                             v (ws / wss)   |
+------------|---------------------------------------------|--------------+
             |                                             |
+------------|---------------------------------------------|--------------+
|            v                   SERVER                    v              |
|  +-------------------------------------------------------------------+  |
|  |                      server.ts (Node.js + ESM/CJS)                |  |
|  |                                                                   |  |
|  |  - Express HTTP Server (Port 3000)                                |  |
|  |    * Dev Mode: Vite Middleware (HMR disabled by platform)         |  |
|  |    * Production: Serves static files from dist/                   |  |
|  |    * API Routes:                                                  |  |
|  |      - GET  /api/health                                           |  |
|  |      - POST /api/coach/explain (Gemini AI explanation engine)     |  |
|  |                                                                   |  |
|  |  - WebSocket Server (ws library)                                  |  |
|  |    * Room Registry (activeGames Map, matchmakingQueue Array)      |  |
|  |    * Heartbeat Ping/Pong & 45s Disconnect Grace Period            |  |
|  |    * Custom Match Duration Sync (1-60 mins)                       |  |
|  |    * Move Relay, Clock Synchronization & Chat Relay               |  |
|  +-------------------------------------------------------------------+  |
+-------------------------------------------------------------------------+
```

---

## 3. Directory Structure & Key Files

```
├── .env.example              # Documents GEMINI_API_KEY (Server-only secret)
├── index.html                # HTML entry point, meta tags, Google Fonts
├── metadata.json             # App capabilities manifest (MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API)
├── package.json              # Scripts: dev (tsx), build (vite + esbuild), start, lint
├── server.ts                 # Full-stack entry point: Express + WebSocket + Gemini API
├── tsconfig.json             # TypeScript compiler configuration
├── vite.config.ts            # Vite 6 config with Tailwind CSS v4 plugin
├── RELEASE-NOTES.md          # Comprehensive human-readable version changelog
├── SDD.md                    # Software Design Document
├── CONTEXT.md                # This file (AI and architectural guide)
└── src/
    ├── main.tsx              # React DOM root render
    ├── App.tsx               # Master state orchestrator, game loop, navigation controller
    ├── index.css             # Tailwind v4 import (@import "tailwindcss";), custom scrollbars
    ├── types.ts              # Core TypeScript interfaces, game modes, player models
    ├── components/
    │   ├── AnalysisLoadModal.tsx    # FEN/PGN input modal with preset positions
    │   ├── AnalysisToolbar.tsx      # Engine toggle, FEN/PGN clipboard export, board flip
    │   ├── BoneyardSkeleton.tsx     # Loading placeholders
    │   ├── BottomToolbar.tsx        # Game control buttons (Undo, Redo, Draw, Resign, Flip)
    │   ├── ChessBoard.tsx           # Interactive 8x8 board, SVG pieces, coach hint highlights
    │   ├── CoachMentorCard.tsx      # Side-by-side coach mentor card with recommendations & why
    │   ├── GameModesScreen.tsx      # Modes selection grid, difficulty slider, live lobby
    │   ├── LeftPanel.tsx            # Player info cards, active countdown clocks, match status
    │   ├── OpeningExplorer.tsx      # ECO opening code lookup, master statistics, candidate moves
    │   ├── PieceGuideModal.tsx      # Rules and movement guides for all chess pieces
    │   ├── PieceSvg.tsx             # Vector chess piece rendering with customizable themes
    │   ├── PlayerProfileScreen.tsx  # Career statistics, rating chart, achievements
    │   ├── PuzzleModule.tsx         # Tactical puzzle practice engine with ELO ratings
    │   ├── RightPanel.tsx           # Tabs: Move notation, captured boneyard, engine, coach chat
    │   ├── SettingsScreen.tsx       # Board/piece theme selector, language, sound toggles
    │   ├── TopNavBar.tsx            # Header bar with theme toggle, navigation tabs, version button
    │   └── VersionControlModal.tsx  # Interactive changelog modal for deployed versions
    ├── data/
    │   ├── openingsDatabase.ts      # Comprehensive ECO master opening book
    │   ├── puzzlesData.ts           # Tactical puzzles with FEN, solution lines, and ratings
    │   └── versionHistory.ts        # Structured version history (v1.4.0, v1.3.0, etc.)
    ├── services/
    │   └── coachEngine.ts           # Heuristic chess position evaluator for optimal coach moves
    └── utils/
        ├── cookies.ts               # Client-side cookie persistence for settings and stats
        ├── pgnParser.ts             # PGN and FEN parsing routines using chess.js
        ├── translations.ts          # English / Spanish localization dictionaries
        └── wsTypes.ts               # WebSocket client/server message interface schemas
```

---

## 4. Key Subsystems & Implementations

### 4.1. Coach Training Module (Side-by-Side Mentorship)
- **Concept:** Designed for beginners and intermediate players who want to learn while playing.
- **Sparring Partner:** The user plays White while Grandmaster Coach Anya plays Black.
- **Engine Evaluator (`src/services/coachEngine.ts`):**
  - Analyzes the current position on the player's turn.
  - Scores legal candidate moves based on:
    - *Center Domination* (e4, d4, e5, d5 control).
    - *Piece Development* (Knights and Bishops mobilized).
    - *King Safety* (Castling, avoiding early king exposure).
    - *Tactical Attacks & Material Advantage* (Favorable piece captures).
  - Categorizes the move (e.g., `'center'`, `'tactics'`, `'safety'`, `'development'`, `'endgame'`).
  - Generates bullet-point explanations for *why* the move is optimal in both English and Spanish.
- **Gemini AI Natural Language Enrichment (`server.ts` - `/api/coach/explain`):**
  - Calls `gemini-2.5-flash` using `@google/genai` on the server side.
  - Generates a concise, pedagogical 1-2 sentence Grandmaster tip.
  - Fallback logic ensures instant display even if API keys are not yet configured or offline.
- **Board Visualization (`src/components/ChessBoard.tsx`):**
  - Origin square pulses with an emerald ping ring.
  - Target square highlights with an emerald star badge (`star`).
- **Interactive Mentorship Card (`src/components/CoachMentorCard.tsx`):**
  - Displays suggested move in SAN format.
  - Provides a 1-click **"Play Recommended Move"** button.
  - Toggles the on-board hint highlight on or off.
  - Features real-time coach commentary after both the player's and the coach's moves.

### 4.2. Online Multiplayer & WebSocket Engine
- **Server File:** `server.ts`
- **Port:** Bound to `3000` on `0.0.0.0`.
- **Matchmaking & Lobbies:**
  - **Quick Match:** Queues players into `matchmakingQueue` and pairs them into games.
  - **Private Room:** Host generates a 6-character room code (e.g., `#A8F19B`).
  - **Custom Match Durations:** Host selects 1, 3, 5, 10, 15, 20, 30, or 60 minutes.
- **Resilience:**
  - Heartbeat ping/pong every 30 seconds.
  - 45-second reconnect grace period if a player drops connection or switches tabs.
  - Reconnection banner with automatic and manual retry in `App.tsx`.

### 4.3. Analysis Board & Master Opening Explorer
- **Toolbar (`AnalysisToolbar.tsx`):**
  - Toggle Stockfish/local heuristic evaluation.
  - Reset to starting position or clear the board for custom setups.
  - Flip board orientation.
  - 1-click export of current FEN and PGN to clipboard.
- **Loader Modal (`AnalysisLoadModal.tsx`):**
  - Paste custom FEN or PGN.
  - One-click presets: Ruy Lopez, Sicilian Defense, Queen's Gambit, Lucena Position, Philidor Defense, Greek Gift Sacrifice, Smothered Mate.
- **Opening Explorer (`OpeningExplorer.tsx`):**
  - Queries `openingsDatabase.ts` matching active move history.
  - Displays ECO code, opening name, win/draw/loss percentages, and clickable candidate moves.

### 4.4. Tactical Puzzle Module (`PuzzleModule.tsx`)
- Curated tactical chess positions across difficulty tiers (Beginner to Master).
- Step-by-step move verification enforcing exact tactical solutions.
- Rating adjustments and streaks saved to player profile.

---

## 5. API & WebSocket Protocol Reference

### 5.1. HTTP Endpoints

#### `GET /api/health`
- **Description:** Basic service healthcheck.
- **Response:** `{ "status": "ok" }`

#### `POST /api/coach/explain`
- **Description:** Generates natural language Grandmaster explanation for a chess move.
- **Request Body:**
  ```json
  {
    "fen": "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1",
    "moveSan": "e4",
    "moveFrom": "e2",
    "moveTo": "e4",
    "turn": "w",
    "language": "en",
    "category": "center",
    "fallbackExplanation": "Controls central squares (d5 and f5)."
  }
  ```
- **Response:**
  ```json
  {
    "explanation": "Controlling e4 stakes an immediate claim on the board center while liberating your light-squared bishop and queen."
  }
  ```

### 5.2. WebSocket Protocol (`ws://` or `wss://`)

| Direction | Type | Key Fields | Description |
|-----------|------|------------|-------------|
| Client -> Server | `create-game` | `nickname`, `avatar`, `minutes` | Create private room with specified duration |
| Client -> Server | `join-game` | `gameId`, `nickname`, `avatar` | Join private room |
| Client -> Server | `join-queue` | `nickname`, `avatar` | Enter random matchmaking |
| Client -> Server | `make-move` | `gameId`, `move`, `fen`, `whiteTime`, `blackTime` | Transmit chess move |
| Client -> Server | `chat` | `gameId`, `sender`, `text` | In-game chat message |
| Client -> Server | `resign` | `gameId` | Resign active match |
| Server -> Client | `game-created` | `gameId`, `minutes` | Room created confirmation |
| Server -> Client | `game-start` | `gameId`, `white`, `black`, `playerColor`, `timeControl` | Both players connected |
| Server -> Client | `opponent-move` | `move`, `fen`, `whiteTime`, `blackTime` | Forward move to opponent |
| Server -> Client | `game-over` | `winner`, `reason` | End game broadcast |
| Server -> Client | `opponent-disconnected`| `gracePeriodMs` | Notify temporary drop |
| Server -> Client | `opponent-reconnected` | - | Notify opponent back |

---

## 6. Development & Coding Rules

When modifying this repository, strictly adhere to the following rules:

1. **Port Constraint:** Port `3000` is the **only** externally accessible port. The server must bind to `0.0.0.0:3000`. Do NOT change the port or attempt to bind to 5173 or other ports.
2. **API Key Security:** The Gemini API (`@google/genai`) and any secrets must **always** remain on the server side (`server.ts`). Do NOT prefix secret keys with `VITE_` or call AI SDKs directly in the browser client.
3. **Tailwind CSS v4:** Styling uses Tailwind CSS v4 via `@tailwindcss/vite`. Import tailwind via `@import "tailwindcss";` in `src/index.css`. Do not add custom CSS files or inline style tags.
4. **Icons:** Use `lucide-react` or Google Material Symbols Outlined (`<span className="material-symbols-outlined">icon_name</span>`).
5. **Metadata & HTML Synchronization:**
   - Keep `metadata.json` updated with accurate `name`, `description`, and `majorCapabilities`.
   - Keep `<title>`, `<meta name="description">`, and OpenGraph tags in `index.html` synchronized with `metadata.json`.
6. **Release Notes & Versioning:**
   - When introducing significant features or changes, update `RELEASE-NOTES.md` and `src/data/versionHistory.ts`.
   - Update `CURRENT_VERSION` in `src/data/versionHistory.ts` accordingly.
7. **Verification Tools:**
   - Run `npm run lint` (`tsc --noEmit`) to ensure clean types with zero errors.
   - Run `npm run build` to verify production compilation for both Vite client and esbuild server.
