// Meldungen für /aktuelles/ und die Startseite. Neueste zuerst.
// Neue Meldung: einen Eintrag ergänzen. date ist ein ISO-Datum (YYYY-MM-DD).

export type Meldung = {
  date: string;
  title: string;
  text: string;
  href: string;
  link: string;
};

export const aktuelles: Meldung[] = [
  {
    date: '2026-11-30',
    title: 'Alpenexpress-Post',
    text: 'Hier findest du unsere nächsten Auftritte, Rückblicke und Neuigkeiten von der Alpenexpress Partyband. Schau gerne wieder vorbei.',
    href: '/aktuelles/',
    link: 'Zur Übersicht',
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
