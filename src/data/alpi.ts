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
          'Ja, auf Wunsch begleiten wir Ihren Sektempfang musikalisch. Den Beginn stimmen wir mit Ihnen ab. Gerne spielen wir auch bei Ihrer Trauung. Teilen Sie uns Ihre Wunschlieder dafür bitte frühzeitig mit, damit wir sie gemeinsam abstimmen und vorbereiten können.',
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
        frage: 'Können wir eure Technik für Ansprachen und Präsentationen nutzen?',
        antwort:
          'Ja. Wir haben Mikrofone für Ansprachen und einen Beamer für Präsentationen auf einer Leinwand. Die nötigen Kabel und einen Laptop-Halter haben wir ebenfalls. Sagen Sie Didi vorab, was Sie brauchen, damit er die Technik für Ihre Veranstaltung einplanen kann.',
      },
    ],
  },
  {
    id: 'vereinsfest',
    titel: 'Vereinsfest',
    fragen: [
      {
        frage: 'Spielt ihr beim Frühschoppen und beim Dämmerschoppen?',
        antwort:
          'Ja, bei beiden Anlässen spielen wir gerne im Duo mit Didi und Silvio oder im Trio. Das Programm stimmen wir auf Ihr Fest ab.',
      },
      {
        frage: "Spielt ihr auch auf Oktoberfesten?",
        antwort: "Ja, wir begleiten Oktoberfeste mit Tanzmusik, volkstümlicher Musik und Partyhits. Didi bespricht mit Ihnen die passende Besetzung.",
      },
      {
        frage: 'Welche Besetzung passt zum Zeltfest?',
        antwort:
          'Bei großen Zelt- und Vereinsfesten spielen wir ausschliesslich im Trio. Die Beschallung stimmen wir vorab mit Ihnen ab.',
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
          'Reservieren Sie Ihren Silvestertermin am besten so früh wie möglich direkt bei Didi. Teilen Sie ihm mit, für welches Jahr Sie planen, wo Sie feiern und von wann bis wann Sie Musik möchten. Gemeinsam besprechen Sie dann, wie wir Ihren Silvesterabend musikalisch gestalten können.',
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
        frage: 'Wann empfiehlt sich das Trio?',
        antwort:
          'Im Trio bekommen Sie das gesamte musikalische Paket der Alpenexpress Partyband. Unser großes Programm im Trio reicht von Volksmusik bis Hard Rock.',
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
          'Wir stimmen die Musik auf Ihr Publikum und Ihren Anlass ab, ob Geburtstag, Hochzeit, Tanznachmittag für Pensionistinnen und Pensionisten, gediegener Tanzabend oder ein Fußballturnier wie ein Pfingstturnier oder ein Schweizer Grümpelturnier. Mal stehen Schlager, Evergreens und Tanzrhythmen im Vordergrund, mal Rock, Pop und Partymusik.',
      },
      {
        frage: 'Wo können wir euch hören?',
        antwort:
          'Unter „Hörproben anhören“ bekommen Sie einen ehrlichen Eindruck davon, wie wir spielen. Wie die Aufnahmen klingen, hängt auch von den Lautsprechern Ihres Smartphones oder PCs ab. Vor Ort erleben Sie den vollen Live-Klang. Wenn wir bei einer öffentlichen Veranstaltung in Ihrer Nähe spielen, freuen wir uns, wenn Sie vorbeikommen.',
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
          'Ja, gerne. Geben Sie Ihren Wunschtitel in Alpis Fragebalken ein. Wenn der Titel in der Songliste steht, zeigt Alpi ihn Ihnen an. Falls er dort nicht aufscheint, können wir ihn möglicherweise trotzdem spielen. Fragen Sie dafür am besten direkt bei Didi nach. Weitere Fragen können Sie Alpi direkt im Fragebalken stellen.',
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
        antwort:
          'Wir spielen bis zu sechs Stunden. Wenn Sie eine längere Spielzeit wünschen, vereinbaren wir das separat. Den Ablauf stimmen wir mit Ihnen ab.',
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
          'Ob Ihr Wunschtermin noch frei ist, erfahren Sie direkt bei Didi. Die Verfügbarkeit kann sich jederzeit ändern, auch während wir hier sprechen. Fragen Sie deshalb am besten gleich bei Didi nach.',
        aktionen: [
          { typ: 'link', label: 'Wunschtermin bei Didi anfragen', href: '/wunschtermin/' },
        ],
      },
    ],
  },
];
