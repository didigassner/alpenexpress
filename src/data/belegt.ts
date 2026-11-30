import { termine } from './termine';

// Private Buchungen: nur das Datum, keine Namen, Orte oder Kunden.
// So ergänzt du einen Tag (Didi oder der Bot): eine Zeile 'YYYY-MM-DD' in belegtPrivat.
// Öffentliche Termine aus src/data/termine.ts gelten automatisch als belegt
// und werden hier nicht noch einmal eingetragen.
// Ein Tag, der in keiner der beiden Listen steht, ist voraussichtlich frei.
// Die Zusage gibt es nur auf Anfrage. Beispiel: 2026-12-31 ist frei, solange er nicht eingetragen ist.
export const belegtPrivat: string[] = [];

export type TagStatus = 'frei' | 'belegt' | 'vergangen';

const DATUM = /^\d{4}-\d{2}-\d{2}$/;

export const heuteISO = (jetzt = new Date()): string =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Vienna',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(jetzt);

export const belegteTage = (): string[] => {
  const menge = new Set<string>();
  for (const tag of belegtPrivat) {
    if (DATUM.test(tag)) menge.add(tag);
  }
  for (const termin of termine) {
    const tag = termin.date.slice(0, 10);
    if (DATUM.test(tag)) menge.add(tag);
  }
  return [...menge].sort();
};

export const statusAm = (iso: string, heute = heuteISO(), belegt = new Set(belegteTage())): TagStatus => {
  if (iso < heute) return 'vergangen';
  if (belegt.has(iso)) return 'belegt';
  return 'frei';
};

export const statusText: Record<TagStatus, string> = {
  frei: 'voraussichtlich frei',
  belegt: 'belegt',
  vergangen: 'vergangen',
};
