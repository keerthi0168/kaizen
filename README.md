# 改善 KAIZEN

A mobile-friendly gym tracker built around **progressive overload**. Log sets between reps, and KAIZEN tells you what to lift next session.

🔗 **Live Demo:** https://kaizen-1.ai.studio/
📦 **Source Code:** https://github.com/keerthi0168/kaizen

---

## Features

- **Workout templates:** Push/Pull/Legs, Upper/Lower, Full Body, and custom
- **Live set logger:** weight, reps, and RPE, with an auto-starting rest timer and audio chime
- **Progressive overload engine:** adds weight when all target reps are hit, and suggests a deload after two failed sessions
- **History and analytics:** weekly streak, estimated 1RM trends, weekly volume per muscle group, PRs, and 3-week plateau alerts
- **Plate calculator:** shows which plates to load on the barbell
- **Themes and settings:** accent colors, background styles, KG/LB toggle
- **Offline-friendly:** data is stored in your browser (localStorage)
- **CSV export:** back up your training data anytime

## Screenshots

<!-- Add screenshots to a /screenshots folder, then link them: -->
<!-- ![Train screen](screenshots/train.png) -->

## Run locally

```bash
git clone https://github.com/keerthi0168/kaizen.git
cd kaizen
npm install
npm run dev
```

Then open the local URL shown in the terminal.

## Build

```bash
npm run build
```

## Install on your phone

Open the live demo in Chrome or Safari, then choose **Add to Home Screen** to use it like a native app.

## Tech stack

React, Tailwind CSS, Lucide icons, browser localStorage. Built with Google AI Studio.

## Data and privacy

All workout data stays on your device. Use **Export CSV** to back it up before clearing browser data.

## License

MIT
