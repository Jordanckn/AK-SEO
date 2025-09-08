import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { supabase } from '../lib/supabaseClient';

type Lang = 'fr' | 'en';

interface UrlEntry {
  loc: string;
  lastmod?: string;
  changefreq?: 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';
  priority?: number;
}

const BASE_URL = 'https://alyah-knowledge.com';

const todayIso = new Date().toISOString();

const staticRoutesFor = (lang: Lang): string[] => {
  const L = (p: string) => `/${lang}${p.endsWith('/') ? p : p + '/'}`;
  const modules = [
    '/formation/comprendre-la-crypto/fondamentaux-blockchain',
    '/formation/comprendre-la-crypto/principes-decentralisation',
    '/formation/comprendre-la-crypto/cryptographie-securite',
    '/formation/comprendre-la-crypto/types-blockchain',
    '/formation/comprendre-la-crypto/bitcoin-histoire',
    '/formation/comprendre-la-crypto/ethereum-smart-contracts',
    '/formation/comprendre-la-crypto/types-tokens',
    '/formation/comprendre-la-crypto/securite-wallets',
    '/formation/comprendre-la-crypto/indicateurs-techniques',
    '/formation/comprendre-la-crypto/analyse-graphiques',
    '/formation/comprendre-la-crypto/patterns-trading',
    '/formation/comprendre-la-crypto/gestion-risque',
    '/formation/comprendre-la-crypto/protocoles-defi',
    '/formation/comprendre-la-crypto/yield-farming',
    '/formation/comprendre-la-crypto/pools-liquidite',
    '/formation/comprendre-la-crypto/stablecoins',
    '/formation/comprendre-la-crypto/securisation-wallets',
    '/formation/comprendre-la-crypto/arnaques-crypto',
    '/formation/comprendre-la-crypto/gestion-portfolio',
    '/formation/comprendre-la-crypto/strategies-avancees',
    '/formation/certificat-reussite'
  ];

  const base = [
    '/',
    '/marche-cryptomonnaies-temps-reel',
    '/about',
    '/team',
    '/support',
    '/values',
    '/solutions',
    '/solutions/formation-cryptomonnaie/tarification',
    '/signaux-trading',
    '/appointment',
    '/comprendre-les-cryptomonnaies',
    '/formation/comprendre-la-crypto',
    '/articles',
    '/dictionnaire-crypto',
    '/politique-entreprise',
    '/faq',
    '/politique-de-confidentialite',
    '/conditions-utilisation'
  ];

  // Exclusions automatiques (déjà gérées par la sélection, ici par sécurité)
  const excludedPrefixes = ['/search', '/404', '/create-account', '/reset-password', '/auth/callback'];

  const list = new Set<string>();
  [...base, ...modules].forEach((p) => {
    if (!excludedPrefixes.some((ex) => p.startsWith(ex))) {
      list.add(L(p));
    }
  });
  return Array.from(list);
};

async function fetchDictionaryTerms(): Promise<{ slug: string; updated_at?: string }[]> {
  const { data, error } = await supabase.from('dictionary_terms').select('slug, updated_at');
  if (error) {
    console.error('Erreur dictionnaire:', error.message);
    return [];
  }
  return data ?? [];
}

async function fetchArticles(): Promise<{ slug: string; updated_at?: string; created_at?: string }[]> {
  const { data, error } = await supabase.from('articles').select('slug, updated_at, created_at');
  if (error) {
    console.error('Erreur articles:', error.message);
    return [];
  }
  return data ?? [];
}

function buildXml(entries: UrlEntry[]): string {
  return `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    entries.map(e => {
      const lastmod = e.lastmod ?? todayIso;
      const changefreq = e.changefreq ?? 'weekly';
      const priority = (e.priority ?? 0.7).toFixed(1);
      return `  <url>\n    <loc>${e.loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
    }).join('\n') +
    `\n</urlset>`;
}

async function generateLangSitemap(lang: Lang): Promise<{ file: string; total: number }>{
  const staticPaths = staticRoutesFor(lang);

  const dict = await fetchDictionaryTerms();
  const dictEntries: UrlEntry[] = dict.map((d) => ({
    loc: `${BASE_URL}/${lang}/dictionnaire-crypto/${d.slug}/`,
    lastmod: d.updated_at || todayIso,
    changefreq: 'monthly',
    priority: 0.7,
  }));

  const arts = await fetchArticles();
  const artEntries: UrlEntry[] = arts.map((a) => ({
    loc: `${BASE_URL}/${lang}/articles/${a.slug}/`,
    lastmod: a.updated_at || a.created_at || todayIso,
    changefreq: 'weekly',
    priority: 0.8,
  }));

  const staticEntries: UrlEntry[] = staticPaths.map((p) => ({
    loc: `${BASE_URL}${p}`,
    lastmod: todayIso,
    changefreq: 'weekly',
    priority: 0.7,
  }));

  // Exclure les pages de liste si pauvres (conformément aux règles SEO)
  const isDictPoor = dict.length < 5;
  const { count: artCount } = await supabase
    .from('articles')
    .select('*', { count: 'exact', head: true });
  const isArticlesPoor = (artCount ?? 0) < 3;

  const filteredStatic = staticEntries.filter(e => {
    if (e.loc.endsWith(`/${lang}/articles/`) && isArticlesPoor) return false;
    if (e.loc.endsWith(`/${lang}/dictionnaire-crypto/`) && isDictPoor) return false;
    return true;
  });

  const all: UrlEntry[] = [...filteredStatic, ...dictEntries, ...artEntries];
  const xml = buildXml(all);

  const out = path.join(process.cwd(), 'public', `sitemap_${lang}.xml`);
  fs.writeFileSync(out, xml);
  return { file: out, total: all.length };
}

function writeSitemapIndex(files: { lang: Lang; href: string }[]) {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n` +
  `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  files.map(f => `  <sitemap>\n    <loc>${f.href}</loc>\n    <lastmod>${todayIso}</lastmod>\n  </sitemap>`).join('\n') +
  `\n</sitemapindex>`;
  const out = path.join(process.cwd(), 'public', 'sitemap_index.xml');
  fs.writeFileSync(out, xml);
}

async function main() {
  const fr = await generateLangSitemap('fr');
  const en = await generateLangSitemap('en');
  writeSitemapIndex([
    { lang: 'fr', href: `${BASE_URL}/sitemap_fr.xml` },
    { lang: 'en', href: `${BASE_URL}/sitemap_en.xml` },
  ]);

  // Rapport JSON simplifié
  const report = {
    generatedAt: todayIso,
    lang: [
      { lang: 'fr', total: fr.total },
      { lang: 'en', total: en.total }
    ]
  };
  fs.writeFileSync(path.join(process.cwd(), 'public', 'sitemap-report.json'), JSON.stringify(report, null, 2));

  console.log(`Sitemaps générés: FR(${fr.total}) EN(${en.total})`);
}

main().catch((e) => {
  console.error('Erreur génération sitemaps:', e);
  process.exit(1);
});
