# GridPulse

Ultra-lightweight cross-device Habit & Study Matrix Tracker built with pure Vanilla HTML5, CSS3, and Vanilla JavaScript (zero build steps, zero `node_modules`), backed by Firebase Authentication (Google Sign-In) and Cloud Firestore (`/users/{uid}/dashboard/state`).

## Features

- **Zero-Autofill Multi-User Ready:** Starts with 8 blank Daily Matrix rows and 4 blank Weekly/Monthly slots, plus an optional **Load Template** selector (*Blank*, *Student Exam Prep*, *Fitness & Routine*, *Productivity*).
- **Modular 12-Column Dashboard:** Drag-and-drop any card via its `⋮⋮` handle (mouse & touch), resize card widths (`S` / `M` / `L` / `Full`), resize card heights vertically, or **Reset Layout**.
- **Custom Card Builder (`+ Add Card`):** Add custom **Pie / Donut Chart**, **Spreadsheet Table**, **Checklist**, or **Quick Notes** cards synced across devices.
- **0ms Optimistic UI + Cloud Sync:** Instant local state in `localStorage` with debounced Firestore sync and JSON Export/Import backup.

## Deploy on Vercel

1. Import this GitHub repository in Vercel (Framework Preset: **Other** / static site, no build command needed).
2. After Vercel assigns your domain (e.g., `gridpulse.vercel.app`), add that domain to **Firebase Console → Authentication → Settings → Authorized domains** for project `gridpulse-study`.
