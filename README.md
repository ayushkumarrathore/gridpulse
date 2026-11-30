# GridPulse

Ultra-lightweight cross-device Habit & Study Matrix Tracker built with pure Vanilla HTML5, CSS3, and Vanilla JavaScript (zero build steps, zero `node_modules`), backed by Firebase Authentication (Google Sign-In) and Cloud Firestore.

## Files

- `index.html` — Semantic spreadsheet dashboard layout
- `style.css` — Flat Google Sheets pastel aesthetic with zero animations and mobile sticky columns
- `app.js` — 0ms optimistic state, inline SVG bar/donut charts, JSON backup, and debounced Firestore sync
- `firestore.rules` — Strict per-user security rules (`users/{userId}/**`)
- `firebase.json` / `.firebaserc` — Firebase project configuration (`gridpulse-study`)

## Deploy on Vercel

1. Import this GitHub repository in Vercel (Framework Preset: **Other** / static site, no build command needed).
2. After Vercel assigns your domain (e.g., `gridpulse.vercel.app`), add that domain to **Firebase Console → Authentication → Settings → Authorized domains** for project `gridpulse-study`.
