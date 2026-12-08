import http from 'node:http';
import { readFileSync, watch } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const port = Number(process.env.PORT || 8765);

const buildAll = () => {
  execFileSync(process.execPath, [path.join(here, 'build.mjs')], { cwd: here, stdio: 'inherit' });
  execFileSync(process.execPath, [path.join(here, 'build.mjs'), '--dev'], { cwd: here, stdio: 'inherit' });
};

buildAll();

let timer = null;
const triggerBuild = () => {
  clearTimeout(timer);
  timer = setTimeout(() => {
    try {
      buildAll();
    } catch (err) {
      console.error('Rebuild failed:', err.message);
    }
  }, 120);
};

watch(path.join(here, 'src'), triggerBuild);
watch(path.join(here, 'template.html'), triggerBuild);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
};

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  let rel = urlPath === '/' ? 'index.html' : urlPath === '/dev' ? 'dev.html' : urlPath.slice(1);
  const full = path.resolve(root, rel);
  if (!full.startsWith(root)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  try {
    const data = readFileSync(full);
    const ext = path.extname(full).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end('Not found');
  }
});

server.listen(port, '127.0.0.1', () => {
  console.log(`Dev server listening on http://localhost:${port}/ and http://localhost:${port}/dev.html`);
});
