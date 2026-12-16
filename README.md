# OPERATION ZERO

A fresh browser-game rebuild using React, Three.js and Vite. The current foundation contains a procedural 3D city/wilderness sandbox, first-person movement, AI targets, shooting, basic vehicle driving, graphics presets, desktop controls and touch controls.

## Frontend deployment (Vercel)
- Root directory: repository root (`./`)
- Install command: `npm install`
- Build command: `npm run build`
- Output directory: `client/dist`

## Local development
- Node.js 20+
- Run `npm run build` from the repository root, or `npm install && npm run dev --prefix client`.

## Controls
- Desktop: WASD / arrows to move, mouse to look, click to fire, E to enter/exit a nearby vehicle, R to reload, Shift to sprint, Space to jump.
- Touch devices: left virtual stick to move, drag the right side to look, and on-screen action buttons.

## Roadmap and honest status
This is the first playable foundation, not a finished open-world online game. The world is procedurally generated in the browser and is a single local training session. Online multiplayer, persistent accounts, server-authoritative combat, missions, traffic, advanced vehicle physics, moderation and voice chat still need backend implementation and testing. The world is intentionally generated from regions rather than loading an entire planet at once.

Do not put private API keys in browser code or `VITE_` variables. Configure secrets only on the server, and only for services actually integrated. Ask a parent/guardian to supervise hosting accounts and deployment secrets.
