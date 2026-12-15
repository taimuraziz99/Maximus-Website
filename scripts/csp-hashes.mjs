// Post-build step: replace 'unsafe-inline' in the CSP script-src with SHA-256
// hashes of every inline <script> Astro emitted, so the policy allows exactly
// the site's own inline code and nothing injected.
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const DIST = 'dist';
const hashes = new Set();

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (p.endsWith('.html')) collect(readFileSync(p, 'utf8'));
  }
}

function collect(html) {
  const re = /<script(\s[^>]*)?>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(html))) {
    const attrs = m[1] || '';
    if (/\ssrc\s*=/i.test(attrs)) continue; // external file, covered by 'self'
    if (/type\s*=\s*["']?application\/(ld\+)?json/i.test(attrs)) continue; // data, never executed
    if (!m[2]) continue;
    hashes.add(`'sha256-${createHash('sha256').update(m[2], 'utf8').digest('base64')}'`);
  }
}

walk(DIST);

const file = join(DIST, '_headers');
const headers = readFileSync(file, 'utf8');
const updated = headers.replace(/(script-src[^;]*?)\s'unsafe-inline'/, (_, before) => `${before} ${[...hashes].sort().join(' ')}`);
if (updated === headers) throw new Error("csp-hashes: no 'unsafe-inline' found in script-src of dist/_headers");
writeFileSync(file, updated);
console.log(`csp-hashes: ${hashes.size} inline script hashes written to dist/_headers`);
