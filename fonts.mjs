// Builds self-hosted variable font subsets (Archivo and Noto Sans JP) from the characters used in the site.
// Re-run `node fonts.mjs` whenever copy changes; src/fonts.test.js checks that no character is missing.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
// Matches Google Fonts Archivo latin unicode-range so arrows like → and ↗ still come from Noto Sans JP.
const ARCHIVO_EXTRA = new Set([0x00a9, 0x00d7, 0x2014, 0x2019, 0x2191, 0x2193]);

export function collectChars(root = '.') {
  const chars = new Set();
  const addFile = file => {
    for (const ch of readFileSync(file, 'utf8')) {
      const cp = ch.codePointAt(0);
      if (cp >= 0x20 && cp !== 0x2060) chars.add(ch);
    }
  };
  const walk = dir => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith('.js') && !entry.name.endsWith('.test.js')) addFile(full);
    }
  };
  walk(join(root, 'src'));
  addFile(join(root, 'public', 'index.html'));
  addFile(join(root, 'research-page.mjs'));
  return [...chars].sort().join('');
}

async function fetchSubset(family, text, outPath) {
  const url = `https://fonts.googleapis.com/css2?family=${family}&display=swap&text=${encodeURIComponent(text)}`;
  const res = await fetch(url, { headers: { 'user-agent': UA } });
  if (!res.ok) throw new Error(`Google Fonts ${res.status} for ${family}`);
  const css = await res.text();
  const match = css.match(/url\(([^)]+)\)/);
  if (!match) throw new Error(`No font URL in response for ${family}`);
  const fontRes = await fetch(match[1]);
  if (!fontRes.ok) throw new Error(`Font download ${fontRes.status} for ${family}`);
  const buf = Buffer.from(await fontRes.arrayBuffer());
  writeFileSync(outPath, buf);
  return buf.length;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const all = collectChars('.');
  const archivoChars = [...all].filter(ch => {
    const cp = ch.codePointAt(0);
    return cp <= 0x7e || ARCHIVO_EXTRA.has(cp);
  }).join('');
  const notoChars = [...all].filter(ch => ch.codePointAt(0) > 0x7e).join('');

  mkdirSync('public/fonts', { recursive: true });
  const [aSize, nSize] = await Promise.all([
    fetchSubset('Archivo:wdth,wght@62..125,400..800', archivoChars, 'public/fonts/archivo.woff2'),
    fetchSubset('Noto+Sans+JP:wght@400..700', notoChars, 'public/fonts/noto-sans-jp.woff2'),
  ]);
  writeFileSync('public/fonts/chars.txt', all, 'utf8');
  console.log(`archivo.woff2: ${(aSize / 1024).toFixed(1)} KB (${archivoChars.length} chars)`);
  console.log(`noto-sans-jp.woff2: ${(nSize / 1024).toFixed(1)} KB (${notoChars.length} chars)`);
}
