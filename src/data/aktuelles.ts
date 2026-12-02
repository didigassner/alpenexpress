// Meldungen für /aktuelles/ und die Startseite. Neueste zuerst.
// Neue Meldung: einen Eintrag ergänzen. date ist ein ISO-Datum (YYYY-MM-DD).

export type Meldung = {
  date: string;
  title: string;
  text: string;
  href: string;
  leseHref?: string;
  link: string;
};

export const aktuelles: Meldung[] = [
  {
    date: '2026-12-02',
    title: 'Alpi stellt die neue Song-Wunschliste vor',
    text: 'Servus, ich bin Alpi! Neu bei der Alpenexpress Partyband ist die Song-Wunschliste für euer Fest. Gebt einen Liedtitel ein. So seht ihr, ob wir das Lied im Repertoire haben. Hakt eure Lieblingslieder an oder schreibt fehlende Titel als Wunsch dazu. Klickt danach auf «Unverbindliche Anfrage». Eure Wunschliste und die passende Besetzung stehen dann schon in eurer Nachricht an uns. Ihr könnt eure Liste auch als Bild mit mir und dem Alpenexpress-Logo teilen. Wenn ihr erst eine Musikrichtung im Kopf habt, wählt zum Beispiel Schlager, Austropop oder Rock. Ich zeige euch, welches Duo dazu passt.',
    href: '/#alpi-songliste',
    link: 'Song-Wunschliste öffnen',
  },
  {
    date: '2026-12-01',
    title: 'Alpenexpress-Monatspost – November-Ausgabe',
    text: 'In unserer ersten Ausgabe erzählen wir von den letzten Auftritten und verraten, was es bei der Alpenexpress Partyband Neues gibt.',
    href: '/monatspost/dezember-2026/',
    leseHref: '/monatspost/dezember-2026/',
    link: 'Alpenexpress-Monatspost lesen',
  },
  {
    date: '2026-11-30',
    title: 'Auftritt bewerten',
    text: 'Warst du bei einem unserer Auftritte? Mit dem neuen Knopf «Auftritt bewerten» kannst du uns eine Rückmeldung schicken. Veröffentlicht wird sie nur, wenn du das möchtest und Didi Martin sie freigibt.',
    href: '/auftritt-bewerten/',
    link: 'Zum Formular',
  },
];

export const aktuellesNeueste = (anzahl = aktuelles.length) =>
  [...aktuelles].sort((a, b) => b.date.localeCompare(a.date)).slice(0, anzahl);
