# Feuille de route SEO Alyah Knowledge

But: rétablir l’indexation et la visibilité Google, réduire les motifs GSC, et verrouiller la qualité via CI.

Mode opératoire: à chaque étape, je te demande validation. Tu coches les cases, ajoutes la date et tes remarques. On n’avance à l’étape suivante qu’après ton “OK”.

---

## Suivi global (DoD)
- [ ] Sitemaps: 0 URL non‑200 / noindex; `sitemap_index.xml` soumis dans GSC
- [ ] Canonicals: présents, auto‑référents, cohérents avec sitemaps et maillage
- [ ] Hreflang: FR↔EN réciproques + x‑default, sans cross‑lang canonical
- [ ] Soft‑404: chute ≥ 80 %
- [ ] Pages avec redirection: 0 dans les sitemaps + menus
- [ ] 5xx/404: 0 cas persistants en GSC
- [ ] Perf: LCP < 2.5s, CLS < 0.1 sur pages types
- [ ] CI: `seo-lint` vert en pré‑prod & prod

---

## Étape 1 — Routage i18n & redirections
Objectif: URLs normalisées (https, apex, trailing slash, langue), 301 uniques, fin des `/en/en/` et `/fr/fr/`.

Livré (code):
- `public/_redirects` (https/apex, index.html, /fr|/en, dédoublonnage i18n, racines langue → slash, cas legacy: formation/market/privacy-policy…)
- `src/components/LanguageRouter.tsx` (ajout trailing slash client)

Validation (à cocher):
- [ ] `curl -I http://www.alyah-knowledge.com/about` → 301 apex+https
- [ ] `curl -I https://alyah-knowledge.com/` → 301 → `/fr/`
- [ ] `curl -I https://alyah-knowledge.com/fr/fr/about` → 301 → `/fr/about/`
- [ ] `curl -I https://alyah-knowledge.com/index.html` → 301 `/`
- [ ] Liens menus → pas de 301

Statut: [ ] À valider par: ______  Date: ______  Remarques: ______________________

---

## Étape 2 — Canonical + Hreflang
Objectif: canonique auto‑référent, hreflang FR/EN + x‑default partout, noindex auto pour pages utilitaires.

Livré (code):
- `src/components/SEOHead.tsx` (canonical absolu, hreflang, x‑default root, noindex auto search/404/auth)
- `src/components/NotFound.tsx` (noIndex correct)

Validation:
- [ ] View‑source d’une page FR/EN: canonical = URL absolue avec trailing slash
- [ ] Hreflang FR/EN présents, x‑default sur `/`

Statut: [ ] À valider par: ______  Date: ______  Remarques: ______________________

---

## Étape 3 — Sitemaps propres par langue
Objectif: `sitemap_fr.xml`, `sitemap_en.xml`, `sitemap_index.xml` avec seulement des 200 indexables canoniques.

Livré (code):
- `src/scripts/generateLangSitemaps.ts` (dynamiques via Supabase + exclusions listes pauvres)
- `public/robots.txt` (Sitemap → `sitemap_index.xml`)
- Script npm: `npm run sitemap`

Validation:
- [ ] Exécuter `npm run sitemap` en local
- [ ] Ouvrir `public/sitemap-report.json` (volumes FR/EN)
- [ ] Soumettre `https://alyah-knowledge.com/sitemap_index.xml` dans GSC

Statut: [ ] À valider par: ______  Date: ______  Remarques: ______________________

---

## Étape 4 — Nettoyage des liens internes
Objectif: 0 liens internes menant à 3xx/404, maillage vers canoniques lang‑scopés.

Livré (code + rapport):
- `src/components/LangLink.tsx` (préfixe langue + trailing slash)
- Remplacements ciblés (About, Knowledge, Articles, CreateAccount, TOS, ChartAnalysis…)
- `reports/links-refactor.csv` (avant/après)
- Scan: `node scripts/scan-links.mjs`

Validation:
- [ ] `node scripts/scan-links.mjs` → nombre résiduel acceptable ou 0
- [ ] Navigation menus/pages clés → aucun 301 interne

Statut: [ ] À valider par: ______  Date: ______  Remarques: ______________________

---

## Étape 5 — Soft‑404 & pages “pauvres”
Objectif: noindex conditionnel listes pauvres, enrichissement UX articles courts, `search` noindex.

Livré (code):
- `src/pages/Articles.tsx` (noIndex si < 3; bloc Voir aussi)
- `src/pages/Dictionary.tsx` (noIndex si < 5; bloc Voir aussi)
- `src/pages/ArticleDetail.tsx` (blocs Voir aussi + mini‑FAQ si < 250 mots)
- `public/robots.txt` (Disallow search, 404, create-account, reset-password)

Validation:
- [ ] View‑source Articles/Dictionnaire pauvres → meta robots noindex
- [ ] Articles courts → blocs d’enrichissement affichés

Statut: [ ] À valider par: ______  Date: ______  Remarques: ______________________

---

## Étape 6 — 5xx / 404 / 410
Objectif: 404 réelles, 5xx atténués, matrice 301/410 opérationnelle.

Livré (code):
- `public/404.html` + règles 404 dédiées dans `_redirects`
- `src/lib/retry.ts` + intégration (Articles, Dictionary, ArticleDetail)
- Matrice redirs: `config/redirects.json` + `src/scripts/buildRedirects.ts`

Validation:
- [ ] `curl -I https://alyah-knowledge.com/404` → 404
- [ ] `npx tsx src/scripts/buildRedirects.ts` puis merge `public/_redirects_generated` si besoin

Statut: [ ] À valider par: ______  Date: ______  Remarques: ______________________

---

## Étape 7 — Données structurées
Objectif: Organization, Website, Breadcrumb, Article/DefinedTerm valides.

Livré (code):
- `src/components/OrganizationSchema.tsx`, `src/components/WebsiteSchema.tsx`
- `src/components/ArticleSchema.tsx` (inLanguage dynamique + breadcrumb localisé)
- `src/pages/DictionaryTerm.tsx` (DefinedTerm + Breadcrumb)

Validation:
- [ ] Rich Results Test (quelques URLs) → vert

Statut: [ ] À valider par: ______  Date: ______  Remarques: ______________________

---

## Étape 8 — Maillage & hubs
Objectif: hubs (Formation, Dictionnaire, Articles, Marché) mieux connectés.

Livré (code):
- Blocs Voir aussi ajoutés (Articles/Dictionnaire/ArticleDetail)
- `LangLink` utilisé dans les CTA clés

Validation:
- [ ] Profondeur de clics ≤ 3 vers pages clés

Statut: [ ] À valider par: ______  Date: ______  Remarques: ______________________

---

## Étape 9 — Performance Web
Objectif: LCP/CLS mobiles conformes.

Livré (principes):
- Réduction des hops (301), normalisation d’URL → meilleure cohérence cache/CDN
- Images/JS déjà optimisés (suivi PSI ensuite)

Validation:
- [ ] PSI mobile sur pages types (Home, Article, Dictionnaire, Formation)

Statut: [ ] À valider par: ______  Date: ______  Remarques: ______________________

---

## Étape 10 — CI + Validation GSC
Objectif: garde‑fous automatiques pour éviter les régressions.

Livré (code CI):
- `.github/workflows/seo.yml` (sitemap + `seo-lint` + artefact rapport)
- `scripts/seo-lint.mjs` (vérifie sitemaps/robots)
- `scripts/scan-links.mjs` (audit liens internes)

Validation:
- [ ] Secrets GitHub Actions renseignés (Supabase)
- [ ] CI verte sur main PR / hebdo
- [ ] GSC: “Valider la correction” lancé par motif et tendance à la baisse

Statut: [ ] À valider par: ______  Date: ______  Remarques: ______________________

---

## Journal des validations (à remplir)
- Étape 1: Validé par ______ le ____  Notes: ______________________
- Étape 2: Validé par ______ le ____  Notes: ______________________
- Étape 3: Validé par ______ le ____  Notes: ______________________
- Étape 4: Validé par ______ le ____  Notes: ______________________
- Étape 5: Validé par ______ le ____  Notes: ______________________
- Étape 6: Validé par ______ le ____  Notes: ______________________
- Étape 7: Validé par ______ le ____  Notes: ______________________
- Étape 8: Validé par ______ le ____  Notes: ______________________
- Étape 9: Validé par ______ le ____  Notes: ______________________
- Étape 10: Validé par ______ le ____ Notes: ______________________

---

## Commandes utiles
- Générer sitemaps: `npm run sitemap`
- Lint SEO: `npm run seo-lint`
- Scan liens: `node scripts/scan-links.mjs`
- Générer redirections 301/410: `npx tsx src/scripts/buildRedirects.ts`

## Rapports
- Sitemaps: `public/sitemap_fr.xml`, `public/sitemap_en.xml`, `public/sitemap_index.xml`
- Rapport sitemaps: `public/sitemap-report.json`
- Rapport liens: `reports/links-refactor.csv`

---

## Notes / À suivre
- Passe “excellence” i18n (conversion `<a href>` → `Trans` + `LangLink`) planifiable sur 1–2 jours. Déclenchera CI stricte (scan = 0).

