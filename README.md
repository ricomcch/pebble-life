# Pebble Life — Calm 3D Cozy Board-Game Life Organizer

Cross-platform **Expo (React Native for Web, Android, and iOS)** app with **real procedural Three.js 3D scenes** (zero 2D stickers) backed by a **Railway-ready Node.js Express server**.

## Key Capabilities
- **Real 3D Life Board (`My World`)**: Interactive rotatable 3D diorama board where each personal project is a modular 3D tile (6 universal biomes: School & Family, Home & Build, Personal Growth, Travel & Voyage, Study & Goals, Celebration) that physically evolves as you complete steps.
- **3D Stepping-Stone Path**: Tap any 3D tile to climb its numbered 3D terraced hill (`1 → 2 → 3 → N`) with glowing deadlines and celebratory star bursts.
- **Dynamic Step Modules**: Every stage adapts its internal tools to the task (Checklists, Vendor Quotes comparison, Room Dimensions, Weekly Habit tracker, Links, Notes, plus on-demand AI Step Breakdown).
- **Adaptive AI Goal Creator (`New Goal`)**: Type any personal project or habit, watch the live spinning 3D preview auto-match, answer 2 tailored questions with Google Calendar busy-day checks, and raise a new 3D tile.
- **Concurrent Timeline & Google Calendar**: Detects crowded weeks (`Full Week`) and offers one-tap `Auto-Balance Busy Week`.
- **3D Momo Daily Check-in**: Interactive 3D companion waving on a sunlit balcony with warm daily summaries, quick actions, and conversational reflow (e.g., *"Delay Move House by 2 weeks"*).
- **60-Second 3D Breathe Reset**: Calm expanding 3D breathing sanctuary that dims noise and shows only today's top focus.

## Running Locally
```bash
npm run install:all
npm run build
npm start
# Open http://localhost:3001
```

## Running Native iOS & Android (Expo Go)
```bash
cd app
EXPO_PUBLIC_API_URL=https://<your-railway-domain> npx expo start
```

## Deploying to Railway
This repo includes both `railway.json` and a production multi-stage `Dockerfile`:
1. Push to GitHub and connect the repo in Railway (or deploy via Railway CLI).
2. Optional Railway environment variables:
   - `DATA_DIR=/data` (attach a Railway Volume mounted at `/data` for persistent JSON storage)
   - `GEMINI_API_KEY` or `OPENAI_API_KEY` (to plug in live LLM responses)
   - `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` (for live 2-way Google Calendar OAuth)
