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

// The starter uses the Colyseus 0.16 server API. Its matching browser SDK
// is published as "colyseus.js" (not "@colyseus/sdk", which is for 0.17+).
const clientPackagePath = resolve(clientDir, 'package.json');
const appPath = resolve(clientDir, 'src/ui/App.jsx');
if (!existsSync(clientPackagePath) || !existsSync(appPath)) {
  throw new Error('Starter archive is missing the expected client package or app source.');
}
const clientPackage = JSON.parse(readFileSync(clientPackagePath, 'utf8'));
delete clientPackage.dependencies['@colyseus/sdk'];
clientPackage.dependencies['colyseus.js'] = '^0.16.22';
writeFileSync(clientPackagePath, JSON.stringify(clientPackage, null, 2) + '\\n');
const appSource = readFileSync(appPath, 'utf8').replace(
  /from ['"]@colyseus\\/sdk['"]/,
  "from 'colyseus.js'"
);
writeFileSync(appPath, appSource);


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
writeFileSync(resolve(publicDir, 'robots.txt'), 'User-agent: *\\nAllow: /\\n' + (site ? `Sitemap: ${site}/sitemap.xml\\n` : ''));
if (site) {
  const safeSite = site.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  writeFileSync(resolve(publicDir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${safeSite}/</loc><changefreq>weekly</changefreq><priority>1.0</priority></url></urlset>\\n`);
} else {
  console.warn('SITE_URL/VERCEL_URL not set: sitemap.xml will be added after a deployment URL is configured.');
}
console.log('OPERATION ZERO frontend prepared with SEO metadata.');
