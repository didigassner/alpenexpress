// Anfrage-Framework: Formulare werden in src/data/anfragen.ts nur beschrieben.
// Daraus entstehen beim Build das Formular (components/Anfrage.astro), die Danke- und
// Fehlerseiten (pages/anfrage/), der mailto-Entwurf und die Whitelist anfragen.json,
// nach der public/anfrage.php jede Sendung prüft. Neue Formulare brauchen so weder
// neues PHP noch neues JavaScript.
//
// Die Grenzen hier (Feldtypen, Längen, Anzahl) gelten in anfrage.php noch einmal hart,
// eine fehlerhafte Beschreibung kann den Server also nicht aufweichen.

import { z } from 'astro/zod';
import { site } from '../data/site';

export const FELDTYPEN = ['text', 'email', 'telefon', 'datum', 'zahl', 'auswahl', 'liste', 'langtext', 'einwilligung'] as const;
export type Feldtyp = (typeof FELDTYPEN)[number];

// Standard- und Höchstlänge in Zeichen je Feldtyp (anfrage.php hat dieselben Höchstwerte)
export const LAENGE: Record<Feldtyp, { standard: number; max: number }> = {
  text: { standard: 200, max: 300 },
  email: { standard: 254, max: 254 },
  telefon: { standard: 50, max: 50 },
  datum: { standard: 10, max: 10 },
  zahl: { standard: 6, max: 6 },
  auswahl: { standard: 100, max: 100 },
  liste: { standard: 100, max: 100 },
  langtext: { standard: 4000, max: 5000 },
  einwilligung: { standard: 1, max: 1 },
};

const RESERVIERT = ['typ', 'homepage', 'dauer'];

const feldSchema = z
  .object({
    name: z
      .string()
      .regex(/^[a-z][a-z0-9_]{0,30}$/, 'nur Kleinbuchstaben, Ziffern und _, z. B. "lieferland"')
      .refine((n) => !RESERVIERT.includes(n), '"typ", "homepage" und "dauer" sind reserviert'),
    typ: z.enum(FELDTYPEN),
    label: z.string().min(1).max(500),
    pflicht: z.boolean().default(false),
    max: z.number().int().positive().optional(),
    optionen: z.array(z.string().min(1).max(100)).min(2).max(30).optional(),
    vorgabe: z.string().max(5000).optional(),
    hinweis: z.string().max(300).optional(),
    halb: z.boolean().default(false),
    autocomplete: z.string().regex(/^[a-z -]+$/).optional(),
  })
  .superRefine((f, ctx) => {
    const fehler = (message: string) => ctx.addIssue({ code: 'custom', message: `Feld "${f.name}": ${message}` });
    const mitOptionen = f.typ === 'auswahl' || f.typ === 'liste';
    if (mitOptionen && !f.optionen) fehler('braucht "optionen"');
    if (!mitOptionen && f.optionen) fehler('"optionen" gibt es nur bei "auswahl" und "liste"');
    if (mitOptionen && f.optionen && new Set(f.optionen).size !== f.optionen.length) fehler('Optionen doppelt');
    if (mitOptionen && f.vorgabe !== undefined && !f.optionen?.includes(f.vorgabe)) fehler('"vorgabe" muss eine der Optionen sein');
    if (f.max !== undefined && f.max > LAENGE[f.typ].max) fehler(`"max" höchstens ${LAENGE[f.typ].max}`);
    if (f.typ === 'einwilligung' && !f.pflicht) fehler('eine Einwilligung ist immer Pflicht');
  });

const anfrageSchema = z
  .object({
    titel: z.string().min(1).max(100),
    ton: z.enum(['du', 'sie']),
    betreff: z.string().min(1).max(120),
    // Werte dieser Felder werden an den Betreff gehängt, z. B. "Anfrage: Hochzeit, 12.06.2027".
    // Nur Felder mit festen Werten (auswahl, liste, datum), damit niemand den Betreff frei füllt.
    betreffFelder: z.array(z.string()).max(3).default([]),
    knopf: z.string().min(1).max(100),
    danke: z.object({ titel: z.string().min(1).max(120), text: z.string().min(1).max(500) }),
    // Einleitung für den vorbereiteten E-Mail-Entwurf (mailto). Danach folgen die Felder.
    mailEinleitung: z.string().max(1000).optional(),
    felder: z.array(feldSchema).min(2).max(20),
  })
  .superRefine((a, ctx) => {
    const fehler = (message: string) => ctx.addIssue({ code: 'custom', message });
    const namen = a.felder.map((f) => f.name);
    if (new Set(namen).size !== namen.length) fehler('Feldnamen doppelt');
    const emails = a.felder.filter((f) => f.typ === 'email');
    if (emails.length !== 1 || !emails[0].pflicht) fehler('genau ein E-Mail-Feld mit pflicht: true, damit wir antworten können');
    if (a.felder.filter((f) => f.typ === 'einwilligung').length > 1) fehler('höchstens eine Einwilligung');
    for (const name of a.betreffFelder) {
      const f = a.felder.find((x) => x.name === name);
      if (!f || !['auswahl', 'liste', 'datum'].includes(f.typ)) fehler(`betreffFelder: "${name}" muss ein Feld vom Typ auswahl, liste oder datum sein`);
    }
  });

export type Anfrage = z.output<typeof anfrageSchema> & { id: string };
export type Feld = Anfrage['felder'][number];

const alleSchema = z.record(z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Kennung: Kleinbuchstaben mit Bindestrich, z. B. "cd-bestellung"').max(40), anfrageSchema);

// Prüft die Beschreibungen beim Build. Fehler brechen den Build mit verständlicher Meldung ab.
export function defineAnfragen(input: z.input<typeof alleSchema>): Record<string, Anfrage> {
  const result = alleSchema.safeParse(input);
  if (!result.success) {
    const details = result.error.issues.map((i) => `  - ${i.path.join(' › ')}: ${i.message}`).join('\n');
    throw new Error(`src/data/anfragen.ts ist fehlerhaft:\n${details}`);
  }
  return Object.fromEntries(Object.entries(result.data).map(([id, a]) => [id, { ...a, id }]));
}

export const maxLaenge = (f: Feld) => f.max ?? LAENGE[f.typ].standard;

// Vorbereiteter E-Mail-Entwurf als Alternative zum Formular
export function mailtoFor(a: Anfrage): string {
  const gruss = a.ton === 'sie' ? 'Freundliche Grüsse' : 'Viele Grüsse';
  const anrede = a.ton === 'sie' ? 'Guten Tag,' : 'Hallo,';
  const zeilen = a.felder
    .filter((f) => f.typ !== 'einwilligung' && f.typ !== 'email' && f.typ !== 'langtext')
    .map((f) => `${f.label}:${f.optionen ? ` [${f.optionen.join(' / ')}]` : ''}`);
  const body = [a.mailEinleitung ?? anrede, '', ...zeilen, '', gruss].join('\n');
  return `mailto:${site.email}?subject=${encodeURIComponent(a.betreff)}&body=${encodeURIComponent(body)}`;
}

// Was anfrage.php braucht – nur die Regeln, keine Texte für die Seite
export function serverSchema(anfragen: Record<string, Anfrage>) {
  return {
    version: 1,
    typen: Object.fromEntries(
      Object.values(anfragen).map((a) => [
        a.id,
        {
          titel: a.titel,
          betreff: a.betreff,
          betreffFelder: a.betreffFelder,
          felder: a.felder.map((f) => ({
            name: f.name,
            typ: f.typ,
            label: f.typ === 'einwilligung' ? 'Einwilligung Datenschutz' : f.label,
            pflicht: f.pflicht,
            max: maxLaenge(f),
            ...(f.optionen ? { optionen: f.optionen } : {}),
          })),
        },
      ]),
    ),
  };
}
