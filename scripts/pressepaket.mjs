import { createHash, randomBytes } from 'node:crypto';
import { copyFile, mkdir, open, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const [date, zip, output, option, ...extra] = process.argv.slice(2);
if (!date || !zip || !output || (option && option !== '--code') || extra.length
    || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
  throw new Error('Aufruf: node scripts/pressepaket.mjs JJJJ-MM-TT pressefotos.zip AUSGABEORDNER [--code]');
}

process.env.TZ = 'Europe/Vienna';
const [year, month, day] = date.split('-').map(Number);
const expiry = new Date(year, month - 1, day);
if (expiry.getFullYear() !== year || expiry.getMonth() !== month - 1 || expiry.getDate() !== day) {
  throw new Error('Ungültiges Auftrittsdatum.');
}
// Der siebte Kalendertag nach dem Auftritt bleibt vollständig verfügbar.
expiry.setDate(expiry.getDate() + 8);
if (expiry.getTime() <= Date.now()) {
  throw new Error('Der Download wäre bereits abgelaufen.');
}

const archive = await open(zip);
try {
  const magic = Buffer.alloc(4);
  await archive.read(magic);
  if (magic.toString('hex') !== '504b0304') {
    throw new Error('Eine nicht leere ZIP-Datei mit den freigegebenen Pressefotos ist erforderlich.');
  }
} finally {
  await archive.close();
}

const digest = value => createHash('sha256').update(value).digest('hex');
const token = randomBytes(32).toString('hex');
const code = option ? randomBytes(12).toString('hex') : undefined;
const directory = join(output, digest(token));
await mkdir(output, { recursive: true, mode: 0o700 });
await mkdir(directory, { mode: 0o700 });
await copyFile(zip, join(directory, 'pressefotos.zip'));
await writeFile(join(directory, 'buchung.json'), JSON.stringify({
  expiresAt: expiry.getTime() / 1000,
  ...(code ? { codeHash: digest(code) } : {}),
}), { mode: 0o600 });

console.log('Buchungsordner:', directory);
console.log('Downloadlink:', 'https://www.alpenexpress.at/presse-download.php?link=' + token);
if (code) console.log('Zugangscode:', code);
