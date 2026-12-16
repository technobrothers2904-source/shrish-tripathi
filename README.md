# OPERATION ZERO

A browser-based first-person modern military team-deathmatch prototype for up to 10 players.

## Deploy the frontend (Vercel)

1. Import this repository into Vercel.
2. Root Directory: `./` (repository root).
3. Build Command: `npm run build`.
4. Output Directory: `client/dist`.
5. After deploying the backend (next section), add these Vercel Environment Variables for **Production**, **Preview**, and **Development**:
   - `VITE_GAME_SERVER_URL` = backend WebSocket URL, beginning with `wss://`.
   - `VITE_API_URL` = same backend HTTPS URL, beginning with `https://`.
6. Redeploy the frontend after adding/changing environment variables.

## Deploy the multiplayer + admin backend (Render)

This repository includes `render.yaml` for a persistent Node service.

1. Open Render and choose **New → Blueprint**.
2. Connect this GitHub repository and deploy the `operation-zero-server` service from `render.yaml`.
3. In the Render service environment settings, set:
   - `ADMIN_USERNAME` = your chosen admin username.
   - `ADMIN_PASSWORD` = a strong, unique password (do not reuse your GitHub/Vercel password).
   - `CLIENT_ORIGIN` = your exact Vercel website origin, e.g. `https://your-project.vercel.app`.
   - LiveKit variables only if voice chat is required: `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`.
4. Wait for the Render service to become healthy. Test `https://YOUR-RENDER-SERVICE.onrender.com/health`; it should return JSON with `ok: true`.
5. Copy the Render URL into Vercel:
   - `VITE_API_URL=https://YOUR-RENDER-SERVICE.onrender.com`
   - `VITE_GAME_SERVER_URL=wss://YOUR-RENDER-SERVICE.onrender.com`
6. Redeploy Vercel. Admin login and multiplayer will not work until these two URLs point to a live backend.

## Local development

Requirements: Node.js 20+.

Terminal 1:
```bash
cd server
cp .env.example .env
npm install
npm start
```

Terminal 2:
```bash
cd client
npm install
npm run dev
```

The local client defaults to `ws://localhost:2567` and `http://localhost:2567` only when running directly from the original starter. The deployment build intentionally requires real backend URLs rather than silently connecting visitors to their own localhost.

## Admin access and safety

- Production requires `ADMIN_USERNAME` and `ADMIN_PASSWORD` on the backend.
- Never put admin credentials in Vercel frontend variables or commit a `.env` file.
- The starter admin dashboard currently displays basic server statistics; it is not a complete moderation console.
- Ask a parent/guardian to help manage hosting accounts and deployment secrets.

## Current game limitations

This is a playable prototype foundation, not a finished commercial FPS. The arena uses placeholder geometry; hit detection is basic placeholder logic and must be replaced with server-authoritative aiming/raycasting and anti-cheat checks before public competitive play. Voice chat requires LiveKit credentials. Test browser permissions, mobile controls, server load, and moderation before inviting players.

## Google indexing

The build adds crawlable page metadata, `robots.txt`, and a sitemap based on the Vercel deployment URL. Once a permanent domain is connected, submit its `/sitemap.xml` in Google Search Console. Indexing is controlled by Google and is not guaranteed to be instant.
