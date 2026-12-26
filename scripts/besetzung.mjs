// Prüft die fertigen Seiten einschliesslich Bildtexten, Metadaten und Alpis Daten.
import { readdir, readFile } from 'node:fs/promises';

if (Date.now() >= Date.parse('2027-01-01T00:00:00+01:00')) process.exit(0);
const files = (await readdir('dist', { recursive: true })).filter(file =>
  !/^(?:intern|audio)\//.test(file) && /\.(?:html|json|xml|js|txt|svg)$/i.test(file)
);
let pages = 0;
for (const file of files) {
  const content = await readFile('dist/' + file, 'utf8');
  if (file.endsWith('.html')) pages++;
  if (/\balex\b/i.test(content)) throw Error('Name vor Freigabe in ' + file);
}
if (!files.includes('hochzeit/index.html')) throw Error('Hochzeitsseite fehlt');
console.log(pages + ' HTML-Seiten und weitere öffentliche Dateien vor Freigabe geprüft.');
