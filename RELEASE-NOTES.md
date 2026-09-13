# Release Notes - ChessLab

## 🎓 Release Notes - Version 1.4.0 (2026-09-13)

Welcome to **ChessLab v1.4.0**! This milestone release introduces the interactive **Coach Training Mode** for side-by-side Grandmaster mentorship and **Custom Match Durations** for online private lobbies.

---

### ♟️ Coach Training Module (Side-by-Side Mentorship)
Learn to play chess with real-time feedback from Grandmaster Coach Anya:
- **Side-by-Side Interactive Mentorship**: Play as White against Coach Anya (Black) on a relaxed 20-minute mentor clock.
- **Real-Time Move Recommendations**: On every turn, the engine evaluates the position to identify the optimal move based on center domination, tactical strikes, king safety, and piece mobility.
- **Pedagogical "Why It's the Best Move" Explanations**: 
  - Every suggested move breaks down clear tactical reasons for why it is superior to alternatives.
  - Connected via server-side Google GenAI (Gemini) integration for natural language Grandmaster pedagogical tips.
- **Visual Board Hints**: Origin and destination squares highlight with emerald rings and star markers when hint mode is enabled.
- **1-Click Move Execution**: Hit "Play Recommended Move" to execute the coach's suggestion immediately.
- **In-Game Commentary**: The coach explains their moves and provides tailored feedback on player decisions.

---

### ⏱️ Custom Match Duration for Online Play
- **Lobby Duration Selector**: When creating a private game in the Online Arena, hosts can now customize the match clock to 1, 3, 5, 10, 15, 20, 30, or 60 minutes.
- **Synchronized WebSocket Clocks**: Time controls synchronize across host and challenger devices, ensuring both players share identical match clocks and time limits.
- **Beginner-Friendly**: Solves the previous 10-minute constraint by allowing longer sessions for new players and shorter blitz/bullet controls for experienced players.

---

## 🎨 Previous Releases

### Release Notes - Version 1.3.0
- **Dedicated Analysis Toolbar**: Added control panel for engine evaluation toggle, position reset, board clear, board flip, and 1-click FEN/PGN clipboard export.
- **FEN / PGN Position Loader**: Import custom FEN strings or complete PGN games with presets for classical openings and historic endgames.
- **Master Opening Explorer**: Real-time opening detection with ECO codes and interactive candidate moves.

### Release Notes - Material Chess v10.0
- **Full Light Mode Compatibility**: Adaptive header transitions and enhanced contrast under daylight.
- **Smart Navigation**: Retains previous screen state and provides streamlined single-action back buttons.
- **Persistence**: Cookie-backed preferences for theme, difficulty, and language.
