# OPERATION ZERO

A browser-based, first-person modern military team-deathmatch prototype for up to 10 players.

## Repository layout

The original starter source is preserved in `operation-zero-starter.zip`. The root build script extracts it into `client/` and `server/` before a Vercel build. This keeps the original starter archive intact while making the repository deployable.

## Deploy the website on Vercel

1. Import this repository into Vercel.
2. Set the project **Root Directory** to the repository root (not `client`).
3. Keep the build command as `npm run build` and output directory as `client/dist` (also configured in `vercel.json`).
4. Add a custom domain in Vercel when ready. The build creates `robots.txt` and `sitemap.xml` using `SITE_URL` or Vercel's deployment URL.

## Run locally

Requirements: Node.js 20+ and npm.

```bash
npm run prepare
npm --prefix client install
npm --prefix client run dev
```

Run the multiplayer server in another terminal:

```bash
npm --prefix server install
cp server/.env.example server/.env
npm --prefix server run dev
```

Set the client environment variables from `client/.env.example`. For online multiplayer, deploy the Colyseus server as a persistent Node.js service and configure `VITE_GAME_SERVER_URL` and `VITE_API_URL`. Configure LiveKit credentials on the server to enable voice chat.

## Important before public launch

- This is a prototype foundation, not a finished competitive FPS. Hit detection is currently placeholder logic and needs server-authoritative raycasting, anti-cheat protections, testing, and moderation.
- Set strong, unique `ADMIN_USERNAME` and `ADMIN_PASSWORD` server environment variables. Never publish secrets or commit `.env` files.
- Vercel hosts the frontend; the Colyseus WebSocket server must run on a persistent Node host.
- Test gameplay, voice, mobile behaviour, and security before inviting public players.

## Search engine indexing

The build emits a crawlable title, description, Open Graph metadata, `robots.txt`, and a sitemap. After connecting a permanent domain, submit `https://YOUR-DOMAIN/sitemap.xml` in Google Search Console and request indexing for the homepage. Search engines decide when and whether to index a site; this setup cannot guarantee ranking or instant indexing.
