import fs from 'fs';
import path from 'path';

type MapFile = {
  permanent?: { from: string; to: string }[];
  gone?: { from: string }[];
};

function main() {
  const cfgPath = path.join(process.cwd(), 'config', 'redirects.json');
  if (!fs.existsSync(cfgPath)) {
    console.error('No config/redirects.json found');
    process.exit(1);
  }
  const raw = fs.readFileSync(cfgPath, 'utf8');
  const map = JSON.parse(raw) as MapFile;
  const lines: string[] = [];
  lines.push('# Generated redirects (do not edit by hand)');
  (map.permanent || []).forEach(r => lines.push(`${r.from} ${r.to} 301`));
  (map.gone || []).forEach(r => lines.push(`${r.from} - 410`));
  const out = path.join(process.cwd(), 'public', '_redirects_generated');
  fs.writeFileSync(out, lines.join('\n') + '\n');
  console.log(`Wrote ${out}`);
}

main();

