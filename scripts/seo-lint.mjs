#!/usr/bin/env node
import fs from 'fs';
import path from 'path';

const root = process.cwd();
const pub = path.join(root, 'public');

function fail(msg) {
  console.error(`SEO LINT ERROR: ${msg}`);
  process.exitCode = 1;
}

function read(file) {
  try { return fs.readFileSync(file, 'utf8'); } catch { return ''; }
}

// Check sitemaps existence
const sidx = path.join(pub, 'sitemap_index.xml');
const sfr = path.join(pub, 'sitemap_fr.xml');
const sen = path.join(pub, 'sitemap_en.xml');

if (!fs.existsSync(sidx)) fail('sitemap_index.xml manquant');
if (!fs.existsSync(sfr)) fail('sitemap_fr.xml manquant');
if (!fs.existsSync(sen)) fail('sitemap_en.xml manquant');

// Check URLs content rules
const xmls = [read(sfr), read(sen)];
for (const xml of xmls) {
  if (!xml) continue;
  const urls = Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g)).map(m => m[1]);
  urls.forEach(u => {
    if (!u.startsWith('https://alyah-knowledge.com/')) fail(`URL hors domaine: ${u}`);
    if (/(\/search|\/404|\/create-account|\/reset-password)(\/|$)/.test(u)) fail(`URL non-indexable dans sitemap: ${u}`);
    if (!/(^https:\/\/alyah-knowledge\.com\/(fr|en)\/$)|\/$/.test(u)) fail(`URL sans trailing slash: ${u}`);
  });
}

// Check robots.txt
const robots = read(path.join(pub, 'robots.txt'));
if (!/Sitemap:\s+https:\/\/alyah-knowledge\.com\/sitemap_index\.xml/.test(robots)) fail('robots.txt: sitemap_index manquant');
['/search','/404','/create-account','/reset-password'].forEach(p => {
  if (!new RegExp(`Disallow:\\s+${p}`).test(robots)) fail(`robots.txt: Disallow ${p} manquant`);
});

if (process.exitCode) {
  console.error('SEO LINT: échec');
  process.exit(process.exitCode);
} else {
  console.log('SEO LINT: OK');
}

