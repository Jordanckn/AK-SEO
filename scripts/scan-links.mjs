#!/usr/bin/env node
import fs from 'fs';
import path from 'path';

const root = process.cwd();
const srcDir = path.join(root, 'src');

const files = [];
function walk(dir) {
  for (const e of fs.readdirSync(dir)) {
    const p = path.join(dir, e);
    const s = fs.statSync(p);
    if (s.isDirectory()) walk(p); else if (p.endsWith('.tsx') || p.endsWith('.ts')) files.push(p);
  }
}
walk(srcDir);

const offenders = [];
for (const f of files) {
  const txt = fs.readFileSync(f, 'utf8');
  // find Link/anchor to="/something" or href="/something" not starting with /:lang or /${currentLang} or using LangLink
  const linkRE = /(to|href)="\/(?!:lang|\$\{currentLang\}|fr|en)[^"]*"/g;
  const langLinkRE = /<LangLink\s/;
  let m;
  while ((m = linkRE.exec(txt))) {
    offenders.push({ file: f, index: m.index, snippet: m[0] });
  }
  // If file imports LangLink, we assume it's fine.
}

if (offenders.length) {
  console.warn('Potential non-lang-scoped links found:');
  offenders.slice(0, 100).forEach(o => console.warn(`- ${o.file}:${o.index} ${o.snippet}`));
  console.warn(`Total: ${offenders.length}`);
}

process.exit(0);

