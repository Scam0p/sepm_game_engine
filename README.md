# PROJECT SHOWDOWN — A Powerhouse Production

**Tagline:** *Think smart. Take risks. Trust nobody.*

Live interactive television-style quiz and game-show application featuring **Round 01 (The Crowd Knows)**, **Round 02 (The Project Board)**, **Round 03 (Trust Issues)**, and a live broadcast **Scorecard & Final Winner Reveal**, engineered for classroom projection, dual-window Host/Audience synchronization, and 100% offline-first operation.

---

## Running Locally

### Prerequisites
- Node.js 20+ and npm 10+

### Development Server
```bash
npm install
npm run dev
```

### Production Build & Offline Preview (Recommended for Live Events)
```bash
npm run build
npm run preview
```
Open `http://localhost:4173` in Chrome/Edge once while connected (or from localhost), and the bundled Service Worker (`public/sw.js`), bundled fonts (`@fontsource`), Powerhouse brand assets, and local `.wav` sound cues operate completely offline without external network access.

---

## Operating Modes

1. **Dual-Display Mode (Recommended for Projector Events)**
   - Open Host Master Control: `http://localhost:4173/?mode=host`
   - Click **Open Audience Window** (or open `http://localhost:4173/?mode=audience` in a second browser window and drag it onto the projector display).
   - Host and Audience windows synchronize instantaneously via `BroadcastChannel` + `localStorage`. The Audience display never shows editing controls, private answers, or internal navigation.

2. **Single-Window Mode**
   - Open `http://localhost:4173/`
   - Operate directly from the stage or toggle **Host Control** / **Projector View** (`Esc` to restore controls).

---

## Verification Commands
```bash
npm run typecheck
npm run lint
npm run build
```

