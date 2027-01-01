import alexPortraet from '../assets/img/alex-biografie.jpg';

// Meldungen für /aktuelles/ und die Startseite. Neueste zuerst.
// Neue Meldung: einen Eintrag ergänzen. date ist ein ISO-Datum (YYYY-MM-DD).

export type Meldung = {
  date: string;
  title: string;
  text: string;
  kurztext?: string;
  href: string;
  leseHref?: string;
  bild?: ImageMetadata;
  bildAlt?: string;
  link: string;
};

export const aktuelles: Meldung[] = [
  {
    date: '2027-01-01',
    title: 'Alpenexpress-Monatspost – Ausgabe 2/2026 · Dezember',
    text: 'Willkommen Alex! Neues aus der Band, unser Rückblick auf Kriessern und ein Ausblick auf 2027.',
    href: '/monatspost/januar-2027/',
    leseHref: '/monatspost/januar-2027/',
    link: 'Alpenexpress-Monatspost lesen',
  },
  {
    date: '2027-01-01',
    title: 'Neu bei Alpenexpress: Alex – Gitarre und Gesang',
    text: 'Herzlich willkommen in unserer Partyband!',
    href: '/didie/#alex',
    link: 'Alex kennenlernen',
    bild: alexPortraet,
    bildAlt: 'Porträt von Alex vor blauem Hintergrund',
  },
  {
    date: '2026-12-02',
    title: 'Alpi stellt die neue Song-Wunschliste vor',
    kurztext: 'Stell mit Alpi deine Song-Wunschliste fürs Fest zusammen.',
    text: 'Servus, ich bin Alpi! Neu bei der Alpenexpress Partyband gibt’s die Song-Wunschliste für euer Fest. Stöbert nach Lust und Laune oder gebt einen Liedtitel ein. Ist das Lied in unserem Repertoire, könnt ihr es anhaken. Fehlt es, schreibt es einfach als Wunsch dazu. Wenn ihr wissen möchtet, welche Besetzung zu eurem Fest passt, berät euch Didi persönlich. Mit «Wunschliste teilen» könnt ihr eure Liste als Bild mit mir und dem Alpenexpress-Logo weitergeben. Mit «Wunschliste für später merken» findet ihr sie beim nächsten Besuch im selben Browser wieder. Möchtet ihr uns für euer Fest anfragen? Klickt auf «Unverbindliche Anfrage». Eure Liedauswahl und eine gewählte Besetzung stehen dann schon in der Nachricht. Wenn ihr noch etwas wissen möchtet, hakt «Ich habe noch Fragen» an und schreibt sie dazu. Ihr könnt vor dem Absenden alles in Ruhe prüfen.',
    href: '/#alpi-songliste',
    link: 'Song-Wunschliste öffnen',
  },
  {
    date: '2026-12-01',
    title: 'Alpenexpress-Monatspost – Ausgabe 1/2026 · November',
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
