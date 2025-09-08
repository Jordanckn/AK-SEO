import React from 'react';
import { Link, LinkProps, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

type Props = LinkProps & { to: string };

function ensureLeadingSlash(p: string) {
  if (!p) return '/';
  if (p.startsWith('http://') || p.startsWith('https://')) return p; // external
  return p.startsWith('/') ? p : `/${p}`;
}

function needsTrailingSlash(p: string) {
  if (!p) return false;
  if (p === '/fr' || p === '/en') return false;
  if (p.includes('.')) return false; // likely asset
  return !p.endsWith('/');
}

export default function LangLink({ to, ...rest }: Props) {
  const location = useLocation();
  const { i18n } = useTranslation();

  const currentLang = location.pathname.match(/^\/(fr|en)/)?.[1]
    || (i18n.language?.startsWith('fr') ? 'fr' : 'en');

  const raw = ensureLeadingSlash(to);
  if (raw.startsWith('http://') || raw.startsWith('https://')) {
    // On laisse passer les liens externes via <a> si besoin, mais ici on conserve Link pour SPA
    return <Link to={raw} {...rest} />;
  }

  const alreadyLang = /^\/(fr|en)\b/.test(raw);
  const pathWithLang = alreadyLang ? raw : `/${currentLang}${raw}`;
  const finalPath = needsTrailingSlash(pathWithLang) ? `${pathWithLang}/` : pathWithLang;

  return <Link to={finalPath} {...rest} />;
}

