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
    text: 'Servus, ich bin Alpi! Stell dir aus unserer Songliste deine Wunschmusik fürs Fest zusammen. Du kannst eigene Wunschtitel ergänzen und deine Songauswahl mit mir und dem Alpenexpress-Logo als Bild teilen.',
    href: '#frag-alpi',
    link: 'Frag Alpi und öffne die Songliste',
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
