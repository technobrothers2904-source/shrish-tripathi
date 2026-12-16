import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const root = process.cwd();
const archive = resolve(root, 'operation-zero-starter.zip');
if (!existsSync(archive)) throw new Error('operation-zero-starter.zip is missing from the repository root.');

const extracted = mkdtempSync(join(tmpdir(), 'operation-zero-'));
try {
  const unzip = spawnSync('unzip', ['-q', archive, '-d', extracted], { stdio: 'inherit' });
  if (unzip.status !== 0) throw new Error('Could not extract the OPERATION ZERO starter archive.');
  for (const folder of ['client', 'server']) {
    const source = resolve(extracted, folder);
    if (!existsSync(source)) throw new Error(`Starter archive is missing ${folder}/.`);
    cpSync(source, resolve(root, folder), { recursive: true, force: true });
  }
} finally {
  rmSync(extracted, { recursive: true, force: true });
}

const clientDir = resolve(root, 'client');

// Colyseus 0.16 uses the "colyseus.js" browser SDK package.
const clientPackagePath = resolve(clientDir, 'package.json');
const appPath = resolve(clientDir, 'src/ui/App.jsx');
if (!existsSync(clientPackagePath) || !existsSync(appPath)) {
  throw new Error('Starter archive is missing the expected client package or app source.');
}
const clientPackage = JSON.parse(readFileSync(clientPackagePath, 'utf8'));
delete clientPackage.dependencies['@colyseus/sdk'];
clientPackage.dependencies['colyseus.js'] = '^0.16.22';
writeFileSync(clientPackagePath, JSON.stringify(clientPackage, null, 2) + '\n');
const appSource = readFileSync(appPath, 'utf8').replace(
  /from ['"]@colyseus\/sdk['"]/,
  "from 'colyseus.js'"
);
writeFileSync(appPath, appSource);

let runtimeApp = readFileSync(appPath, 'utf8');
runtimeApp = runtimeApp
  .replace("import { Client } from 'colyseus.js';", "import { Client } from 'colyseus.js';")
  .replace("const player = useRef({ x: 0, z: 4, yaw: 0, pitch: 0, vy: 0 });", "const player = useRef({ x: 0, y: 0, z: 4, yaw: 0, pitch: 0, vy: 0 });")
  .replace("const GAME_URL = import.meta.env.VITE_GAME_SERVER_URL || 'ws://localhost:2567';", "const GAME_URL = import.meta.env.VITE_GAME_SERVER_URL || '';")
  .replace("const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:2567';", "const API_URL = import.meta.env.VITE_API_URL || '';")
  .replace("const c=new Client(GAME_URL);const r=await c.joinOrCreate('battle',{name:'Operator'});", "if(!GAME_URL){setStatus('SERVER URL NOT CONFIGURED');return;}const c=new Client(GAME_URL);const r=await c.joinOrCreate('battle',{name:'Operator'});")
  .replace("const login=async e=>{e.preventDefault();setStatus('Checking…');try{", "const login=async e=>{e.preventDefault();if(!API_URL){setStatus('Admin server URL is not configured. Set VITE_API_URL in Vercel.');return;}setStatus('Checking…');try{")
  .replace("useEffect(()=>{if(session)fetch(`${API_URL}/api/admin/stats`", "useEffect(()=>{if(session&&API_URL)fetch(`${API_URL}/api/admin/stats`")
  .replace("try{\n      const r=await fetch(`${API_URL}/api/voice-token`", "try{\n      if(!API_URL) throw new Error('Voice server URL is not configured');\n      const r=await fetch(`${API_URL}/api/voice-token`");
writeFileSync(appPath, runtimeApp);

const serverPath = resolve(root, 'server/src/index.js');
if (!existsSync(serverPath)) throw new Error('Starter archive is missing server/src/index.js.');
let serverSource = readFileSync(serverPath, 'utf8');
serverSource = serverSource
  .replace("process.env.ADMIN_USERNAME||'Shrish'", "process.env.ADMIN_USERNAME||(process.env.NODE_ENV==='production'?'':'Shrish')")
  .replace("process.env.ADMIN_PASSWORD||'Shrish'", "process.env.ADMIN_PASSWORD||(process.env.NODE_ENV==='production'?'':'Shrish')")
  .replace("rooms:gameServer.matchMaker?.rooms?.length||0", "rooms:Object.keys(gameServer.matchMaker?.rooms||{}).length");
serverSource = serverSource.replace(
  "const app=express();",
  "if(process.env.NODE_ENV==='production'&&(!process.env.ADMIN_USERNAME||!process.env.ADMIN_PASSWORD)) throw new Error('Set ADMIN_USERNAME and ADMIN_PASSWORD before production startup.');\nconst app=express();"
);
writeFileSync(serverPath, serverSource);

const indexPath = resolve(clientDir, 'index.html');
if (!existsSync(indexPath)) throw new Error('Starter archive did not contain client/index.html.');
const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#101820" />
    <meta name="description" content="Enter OPERATION ZERO, a modern military first-person team deathmatch prototype. Join the arena, squad up, and compete." />
    <meta name="robots" content="index,follow,max-image-preview:large" />
    <meta property="og:type" content="website" />
    <meta property="og:title" content="OPERATION ZERO — Multiplayer FPS" />
    <meta property="og:description" content="A modern military first-person team deathmatch prototype. Enter the arena." />
    <meta property="og:site_name" content="OPERATION ZERO" />
    <meta name="twitter:card" content="summary" />
    <title>OPERATION ZERO — Multiplayer FPS</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
`;
writeFileSync(indexPath, html);

const publicDir = resolve(clientDir, 'public');
mkdirSync(publicDir, { recursive: true });
const rawSite = process.env.SITE_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '');
const site = rawSite.replace(/\/$/, '');
writeFileSync(resolve(publicDir, 'robots.txt'), 'User-agent: *\nAllow: /\n' + (site ? `Sitemap: ${site}/sitemap.xml\n` : ''));
if (site) {
  const safeSite = site.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  writeFileSync(resolve(publicDir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${safeSite}/</loc><changefreq>weekly</changefreq><priority>1.0</priority></url></urlset>\n`);
} else {
  console.warn('SITE_URL/VERCEL_URL not set: sitemap.xml will be added after a deployment URL is configured.');
}
console.log('OPERATION ZERO frontend prepared with SEO metadata.');
