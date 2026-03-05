# 🪖 TANKS — 2 Player Local Battle Game

A 2-player local multiplayer tank combat game built with **React**, **Redux Toolkit**, and a canvas-based game engine.

---

## 🎮 How to Play

Two players share one keyboard and fight to destroy each other's tank.

| | Player 1 | Player 2 |
|---|---|---|
| **Move** | `W A S D` | `↑ ↓ ← →` |
| **Fire** | `SPACE` | `ENTER` |

- Each tank has **3 HP**
- **Brick walls** (brown) can be blasted through
- **Concrete walls** (grey) are indestructible
- First to destroy the enemy tank wins the round
- Scores persist across rematches

---

## 🚀 Running the App

```bash
npm install
npm start
```

Opens at **http://localhost:5173**

---

## 📋 Project Requirements Met

### ✅ React SPA
Single-page application — all screens (setup, game, game over) are rendered by React without any page reloads.

### ✅ Controlled Components
Player name inputs on the setup screen are fully controlled components. Each keystroke dispatches a `setPlayerName` Redux action, keeping form state in the Redux store.

### ✅ Modular Components
```
src/
├── components/
│   ├── SetupScreen.jsx    ← name form + quote display
│   ├── GameCanvas.jsx     ← canvas game loop
│   ├── HUD.jsx            ← HP bars + scores
│   └── GameOverScreen.jsx ← round result + rematch
├── features/
│   ├── gameLogic.js       ← physics, collision, bullets
│   └── renderer.js        ← canvas drawing functions
├── store/
│   ├── store.js           ← Redux store setup
│   └── gameSlice.js       ← all game state + async thunk
└── constants.js           ← map generation, player configs
```

### ✅ Redux + Redux Toolkit
All app-level state is managed in `gameSlice.js`:
- `screen` — which view is active (`setup` / `playing` / `gameover`)
- `playerNames` — controlled from form inputs
- `scores` — persists across rematches
- `round` — increments on each rematch
- `winner` — set when a round ends
- `quote` / `quoteStatus` / `quoteError` — API fetch state

### ✅ External API + createAsyncThunk
On the setup screen, a motivational quote is fetched from the [Quotable API](https://api.quotable.io) using a `createAsyncThunk` action (`fetchBattleQuote`). The UI shows three states:
- **Loading**: spinner + message
- **Error**: warning message with the error
- **Success**: quote displayed in a styled box

### ✅ Error Handling + UI States
- API loading, success, and error states all render distinct UI
- Canvas game loop uses `Math.min(dt, 0.05)` to prevent physics issues on tab switch
- Spawn zones protected from random wall generation so tanks never spawn inside walls

---

## 🤖 AI Usage

I used Claude (Anthropic) to help build this project. Specifically:

- **Game engine architecture** — I asked for help structuring the separation between the Redux store (app state) and the mutable canvas game state (which updates 60x per second and can't go in Redux).
- **Physics and collision** — AI helped write the AABB wall collision resolution and bullet-wall hit detection logic.
- **Redux slice design** — I used AI to help structure the `gameSlice` reducers and understand how `createAsyncThunk` works with `extraReducers`.
- **Debugging** — When the game loop was double-firing on rematch, I described the bug and AI identified the `useEffect` dependency array issue.

I read through and understand every part of the code. I can explain how the controlled components connect to Redux, why canvas state lives outside Redux, and how the `createAsyncThunk` lifecycle actions work.

---

## 🛠 Tech Stack

- [React 18](https://react.dev)
- [Redux Toolkit](https://redux-toolkit.js.org)
- [React Redux](https://react-redux.js.org)
- [Vite](https://vitejs.dev)
- [Quotable API](https://api.quotable.io) — external motivational quotes
- HTML5 Canvas — game rendering
