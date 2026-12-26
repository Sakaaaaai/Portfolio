import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

function collectChars(root) {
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
  return [...chars];
}

test('self-hosted font subsets cover every character in the site', () => {
  const root = join(__dirname, '..');
  expect(existsSync(join(root, 'public/fonts/archivo.woff2'))).toBe(true);
  expect(existsSync(join(root, 'public/fonts/noto-sans-jp.woff2'))).toBe(true);
  const covered = new Set(readFileSync(join(root, 'public/fonts/chars.txt'), 'utf8'));
  const missing = collectChars(root).filter(ch => !covered.has(ch));
  expect(missing).toEqual([]);
});
