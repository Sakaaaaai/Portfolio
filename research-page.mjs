// Runs after the build. /research gets its own file, so it opens directly and has its own title when it is shared.
import { readFileSync, writeFileSync } from 'node:fs';

const about = '動物から畑を守る電気柵を、人の代わりに見回るロボットの研究。学部で撮影枚数を93.6%減らし、修士では掘り起こしや電線の間隔の検出、除草剤の散布に取り組んでいます';
let html = readFileSync('build/index.html', 'utf8');
for (const [from, to] of [
  [/酒井 真彦 \| Masahiko Sakai — Portfolio/g, '害獣用電気柵の見回りロボットの開発 | 酒井 真彦'],
  [/https:\/\/portfolio\.sakaaaaai\.dev\/"/g, 'https://portfolio.sakaaaaai.dev/research"'],
  [/(<meta (?:name|property)="(?:og:)?description" content=")[^"]*/g, `$1${about}`],
]) {
  if (html.match(from)?.length !== 2) throw new Error(`research page: ${from} should be in index.html twice`);
  html = html.replace(from, to);
}
writeFileSync('build/research.html', html);
