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
    title: 'Auftritt bewerten',
    text: 'Warst du bei einem unserer Auftritte? Mit dem neuen Knopf «Auftritt bewerten» kannst du uns eine Rückmeldung schicken. Veröffentlicht wird sie nur, wenn du das möchtest und Didi Martin sie freigibt.',
    href: '/auftritt-bewerten/',
    link: 'Zum Formular',
  },
  {
    date: '2026-11-29',
    title: 'Die Alpenexpress-Post kommt',
    text: 'Die Alpenexpress-Post ist der Newsletter der Band. Die Anmeldung folgt demnächst. Ein Anmeldeformular gibt es noch nicht.',
    href: '/aktuelles/',
    link: 'Zur Übersicht',
  },
];

export const aktuellesNeueste = (anzahl = aktuelles.length) =>
  [...aktuelles].sort((a, b) => b.date.localeCompare(a.date)).slice(0, anzahl);
