import type { ImageMetadata } from 'astro';
import flyerSternen2026 from '../assets/img/flyer-sternen-kriessern-2026.webp';

export type Termin = {
  title: string;
  date: string; // ISO, Ortszeit
  time: string;
  besetzung?: string;
  location: string;
  place?: string;
  text?: string;
  flyer?: ImageMetadata;
  flyerAlt?: string;
};

// Öffentliche Auftritte für den Abreisskalender auf der Startseite (#termine).
// Neuer Termin: Eintrag unten ergänzen (Reihenfolge egal, wird nach Datum sortiert).
// Vergangene Termine werden beim Build automatisch ausgeblendet.
export const termine: Termin[] = [
  {
    title: 'Tanzabend im Hölzernen Himmel',
    date: '2026-12-05T20:00',
    time: 'ab 20 Uhr',
    location: 'Gasthof Sternen',
    place: 'Kriessern, Schweiz',
    text: 'Reservierungen erbeten.',
    flyer: flyerSternen2026,
    flyerAlt: 'Flyer: Tanzabend im Hölzernen Himmel mit der Alpenexpress Partyband im Duo, Samstag, 5. Dezember 2026, ab 20 Uhr, Gasthof Sternen, Kriessern (CH). Reservierungen erbeten.',
  },
  {
    title: 'Helden der Berge',
    date: '2027-01-30T20:00',
    time: 'ab 20 Uhr',
    location: 'Schindlersaal',
    place: 'Kennelbach',
    text: 'Alpenexpress Partyband live im Trio',
  },
];

export const kommendeTermine = () => {
  const heute = new Date();
  heute.setHours(0, 0, 0, 0);
  return termine
    .filter((t) => new Date(t.date) >= heute)
    .sort((a, b) => a.date.localeCompare(b.date));
};

export const formatDatum = (iso: string) =>
  new Intl.DateTimeFormat('de-CH', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(iso));

// Einzelteile fürs Kalenderblatt: Wochentag, Tag, Monat, Jahr (Monat österreichisch, z.B. «Jänner»).
export const datumsTeile = (iso: string) => {
  const d = new Date(iso);
  const teil = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('de-CH', o).format(d);
  return {
    wochentag: teil({ weekday: 'long' }),
    tag: d.getDate(),
    monat: new Intl.DateTimeFormat('de-AT', { month: 'long' }).format(d),
    jahr: d.getFullYear(),
  };
};
