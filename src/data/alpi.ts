// Schalter und Texte für Alpis Fragenhilfe. true: Alpi ist auf der Website sichtbar.
// Die Antworten stehen fest auf der Seite. Es gibt keine KI und keinen externen Dienst.

export const ALPI_ENABLED = true;

export const ALPI_GRUSS =
  'Servus, ich bin der Alpi von der Alpenexpress Partyband! Wie kann ich Ihnen helfen?';

export type AlpiAktion =
  | { typ: 'link'; label: string; href: string }
  | { typ: 'songliste'; label: string };

export type AlpiFrage = {
  frage: string;
  antwort: string;
  aktionen?: AlpiAktion[];
};

export type AlpiThema = {
  id: string;
  titel: string;
  hinweis?: string;
  fragen: AlpiFrage[];
};

export const alpiThemen: AlpiThema[] = [
  {
    id: 'hochzeit',
    titel: 'Hochzeit',
    fragen: [
      {
        frage: "Spielt ihr auch bei der kirchlichen Trauung?",
        antwort: "Ja, Trauung und Empfang können Sie mit Didi gesondert vereinbaren.",
      },
      {
        frage: 'Könnt ihr schon beim Sektempfang spielen?',
        antwort:
          'Ja, auf Wunsch begleiten wir auch die Trauung oder den Sektempfang. Wir stimmen mit Ihnen ab, wann die Musik beginnen soll.',
      },
      {
        frage: 'Können wir uns ein Lied für den Brauttanz wünschen?',
        antwort:
          'Ja. Teilen Sie Didi Ihren Wunschtitel vorab mit. Er klärt mit Ihnen, wie wir ihn einplanen können.',
      },
      {
        frage: 'Spielt ihr beim Brautverzug?',
        antwort:
          'Ja, auf Wunsch. Dafür planen wir eine zweite Anlage ein und besprechen den Ablauf separat.',
      },
    ],
  },
  {
    id: 'firmenfeier',
    titel: 'Firmenfeier',
    fragen: [
      {
        frage: "Spielt ihr bei Weihnachtsfeiern und Firmenjubiläen?",
        antwort: "Ja. Vom Empfang über dezente Musik beim Essen bis zur Tanzmusik stimmen wir den Ablauf auf Ihren Anlass ab.",
      },
      {
        frage: 'Könnt ihr zum Essen leise spielen?',
        antwort:
          'Ja. Beim Empfang und beim Essen spielen wir auf Wunsch dezent. Danach können wir zum Tanz oder zur Party überleiten.',
      },
      {
        frage: 'Können wir ein Mikrofon für Ansprachen nutzen?',
        antwort:
          'Teilen Sie Didi vorab mit, wann und wie viele Mikrofone Sie brauchen. Er stimmt die Technik mit Ihnen ab.',
      },
    ],
  },
  {
    id: 'vereinsfest',
    titel: 'Vereinsfest',
    fragen: [
      {
        frage: 'Spielt ihr auch beim Frühschoppen?',
        antwort:
          'Ja, wir spielen bei Frühschoppen. Zu unserem Repertoire gehören volkstümliche Musik, Schlager und Country.',
      },
      {
        frage: "Spielt ihr auch auf Oktoberfesten?",
        antwort: "Ja, wir begleiten Oktoberfeste mit Tanzmusik, volkstümlicher Musik und Partyhits. Didi bespricht mit Ihnen die passende Besetzung.",
      },
      {
        frage: 'Welche Besetzung passt zum Zeltfest?',
        antwort:
          'Wir spielen im Duo und im Trio. Welche Besetzung und Beschallung für Ihr Zeltfest möglich sind, klärt Didi persönlich mit Ihnen.',
      },
    ],
  },
  {
    id: 'hotel',
    titel: 'Hotel und Silvester',
    fragen: [
      {
        frage: 'Spielt ihr beim Galadinner und danach zum Tanz?',
        antwort:
          'Ja. Wir können das Dinner dezent begleiten und später mit Tanzmusik und Partysongs weitermachen.',
      },
      {
        frage: 'Wie frage ich für Silvester an?',
        antwort:
          'Nennen Sie Didi den Termin, den Ort und die gewünschte Spielzeit. Er prüft die Verfügbarkeit und bespricht mit Ihnen die passende Besetzung.',
      },
    ],
  },
  {
    id: 'besetzung',
    titel: 'Besetzung',
    fragen: [
      {
        frage: 'Wer spielt bei Alpenexpress?',
        antwort:
          'Didi spielt Keyboard und Silvio Bass oder Schlagzeug. Beide singen.',
      },
      {
        frage: 'Welches Duo passt zu unserem Fest?',
        antwort:
          'Unser Duo besteht aus Didi und Silvio. Welche Besetzung für Ihr Fest infrage kommt, klärt Didi persönlich mit Ihnen.',
      },
      {
        frage: 'Was bietet das Trio?',
        antwort:
          'Das Trio ist auf Anfrage buchbar. Informationen zur Besetzung finden Sie auf der Website.',
      },
    ],
  },
  {
    id: 'musik',
    titel: 'Musik und Hörproben',
    fragen: [
      {
        frage: "Ist eure Musik live?",
        antwort: "Wir verbinden Livegesang und live gespielte Instrumente mit moderner Begleittechnik. Unser Akustik-Trio spielt mit drei Stimmen, Gitarre und Cajón ohne vorbereitete Begleitungen.",
      },
      {
        frage: 'Welche Musik spielt ihr?',
        antwort:
          'Unser Programm reicht von Oldies, Schlagern und Country über Austropop und Rock bis zu zeitgemässen Partysongs. Je nach Anlass spielen wir auch volkstümliche Musik und Schweizer Mundartlieder.',
      },
      {
        frage: 'Wo können wir euch hören?',
        antwort: 'Über „Hörproben anhören“ gelangen Sie zu den Hörproben auf unserer Homepage.',
        aktionen: [{ typ: 'link', label: 'Hörproben anhören', href: '/mediathek/' }],
      },
      {
        frage: 'Wo finden wir eure Songliste?',
        antwort:
          'Über „Songliste anzeigen“ öffnet sich die alphabetische Repertoireliste direkt bei Alpi. Zu den Titeln stehen Interpret oder Fassung und wer das Lied bei Alpenexpress singt. Über „Zurück“ gelangen Sie wieder zu Alpis Fragen.',
        aktionen: [{ typ: 'songliste', label: 'Songliste anzeigen' }],
      },
      {
        frage: 'Können wir uns ein Lied wünschen?',
        antwort:
          'Schauen Sie gerne in unsere Songliste. Wenn Ihr Wunschlied fehlt, fragen Sie Didi vorab. Er klärt mit Ihnen, ob wir es für Ihren Anlass einplanen können.',
        aktionen: [{ typ: 'songliste', label: 'Songliste anzeigen' }],
      },
    ],
  },
  {
    id: 'spielzeit',
    titel: 'Spielzeit und Technik',
    fragen: [
      {
        frage: "Spielt ihr auch im Freien?",
        antwort: "Ja, wenn der Spielbereich überdacht, trocken und seitlich wettergeschützt ist. Didi klärt die Details gerne persönlich mit Ihnen.",
      },
      {
        frage: 'Wie lange spielt ihr?',
        antwort: 'Bis zu sechs Stunden. Den Ablauf und die Pausen stimmen wir mit Ihnen ab.',
      },
      {
        frage: "Wie viele Gäste könnt ihr beschallen?",
        antwort: "Mit unserer Anlage begleiten wir Veranstaltungen mit bis zu 500 Gästen, abhängig von den örtlichen Gegebenheiten. Grössere Veranstaltungen stimmen Sie bitte mit Didi ab.",
      },
      {
        frage: 'Wie viel Platz und Strom braucht ihr?',
        antwort:
          'Für das Duo brauchen wir etwa 3 mal 2 Meter, für das Trio 4 mal 3 Meter. Dazu kommt ein Stromanschluss mit 230 Volt und 16 Ampere.',
      },
      {
        frage: 'Wie früh baut ihr auf?',
        antwort:
          'Planen Sie beim Duo etwa zwei Stunden und beim Trio etwa drei Stunden vor Spielbeginn ein.',
      },
    ],
  },
  {
    id: 'kontakt',
    titel: 'Didi kontaktieren',
    hinweis:
      'Sie möchten wissen, ob Ihr Termin frei ist, oder haben noch eine Frage? Über ‚Didi kontaktieren‘ gelangen Sie direkt zum Anfrageformular.',
    fragen: [
      {
        frage: "Was kostet ein Auftritt?",
        antwort: "Didi erstellt Ihnen ein individuelles, unverbindliches Angebot. Dauer, Ort und Besetzung spielen dabei eine Rolle.",
      },
      {
        frage: 'Ist mein Termin noch frei?',
        antwort:
          'Schön, dass Sie uns für Ihr Fest im Blick haben! Bei uns kommen laufend neue Buchungen rein. Didi prüft deshalb persönlich, ob Ihr Wunschtermin noch frei ist. Schicken Sie ihm bitte Datum und Ort Ihrer Feier. Er antwortet Ihnen in der Regel innerhalb einer Stunde.',
        aktionen: [
          { typ: 'link', label: 'Wunschtermin bei Didi anfragen', href: '/wunschtermin/' },
        ],
      },
    ],
  },
];
