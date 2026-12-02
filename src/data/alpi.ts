// Schalter und Texte für Alpis Fragenhilfe. true: Alpi ist auf der Website sichtbar.
// Die Antworten stehen fest auf der Seite. Es gibt keine KI und keinen externen Dienst.

export const ALPI_ENABLED = true;

export const ALPI_GRUSS =
  'Servus, ich bin der Alpi von der Alpenexpress Partyband! Wie kann ich Ihnen helfen?';

export type AlpiAktion =
  | { typ: 'link'; label: string; href: string }
  | { typ: 'songliste'; label: string }
  | { typ: 'termin'; label: string };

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
        frage: "Könnt ihr schon beim Sektempfang spielen?",
        antwort: "Ja, gerne. Auf Wunsch spielen wir auch bei eurer Trauung. Den Beginn und eure Wunschlieder besprechen wir am besten frühzeitig.",
      },
      {
        frage: "Können wir uns ein Lied für den Brauttanz wünschen?",
        antwort: "Sehr gerne! Gebt euer Wunschlied für den Brauttanz einfach bei der Buchung an. Ihr könnt es auch nachreichen, spätestens vier Wochen vor eurer Hochzeit. Habt ihr euren Brauttanz oder einen Showtanz zu einer bestimmten Aufnahme einstudiert? Dann spielen wir gerne genau die Version ab, mit der ihr geprobt habt, auch wenn es euer eigener Song ist. Schickt uns dafür eure MP3-Datei. Bei einer Live-Version können Tempo, Einsätze und Übergänge von der Aufnahme abweichen. Mit eurer Aufnahme könnt ihr euch auf genau den Ablauf verlassen, den ihr geprobt habt.",
      },
      {
        frage: "Spielt ihr beim Brautverzug?",
        antwort: "Ja, gerne! Für euren Brautverzug bringen wir eine zweite Anlage mit und spielen Partymusik. Erfahrungsgemäss reicht für den Brautverzug etwa eine Stunde. So seid ihr bald wieder bei euren Gästen und könnt gemeinsam weiterfeiern. Wenn ihr mehr oder weniger Zeit wünscht, stimmen wir das vorher mit euch ab.",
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
        frage: "Könnt ihr zum Essen leise spielen?",
        antwort: "Wir richten uns ganz nach Ihrem Ablauf. Zum Empfang oder Essen spielen wir dezent, später gerne Tanz oder Party, je nachdem, was Sie möchten.",
      },
      {
        frage: "Können wir eure Technik für Ansprachen und Präsentationen nutzen?",
        antwort: "Ja. Wir haben Mikrofone für Ansprachen und einen Beamer für Präsentationen auf einer Leinwand. Kabel und Laptop-Halter sind ebenfalls vorhanden. Sagen Sie Didi einfach vorher, was Sie brauchen.",
      },
    ],
  },
  {
    id: 'vereinsfest',
    titel: 'Vereinsfest',
    fragen: [
      {
        frage: "Spielt ihr beim Frühschoppen und beim Dämmerschoppen?",
        antwort: "Sehr gerne. Wir spielen beim Früh- und Dämmerschoppen im Duo mit Didi und Silvio oder im Trio. Welche Lieder wir spielen, entscheiden wir vor Ort, je nachdem, was zum Publikum passt. Auf Musikwünsche gehen wir gerne ein.",
      },
      {
        frage: "Spielt ihr auch auf Oktoberfesten?",
        antwort: "Ja, wir begleiten Oktoberfeste mit Tanzmusik, volkstümlicher Musik und Partyhits. Didi bespricht mit Ihnen die passende Besetzung.",
      },
      {
        frage: "Welche Besetzung passt zum Zeltfest?",
        antwort: "Bei grösseren Veranstaltungen spielen wir ausschliesslich im Trio. Oft ist schon eine Tonanlage vor Ort. Falls Sie zusätzliche Ton- oder Lichttechnik brauchen, organisieren wir diese gerne mit einem unserer Veranstaltungstechnik-Partner. Was Sie brauchen, besprechen wir vorab mit Ihnen.",
      },
    ],
  },
  {
    id: 'hotel',
    titel: 'Hotel und Silvester',
    fragen: [
      {
        frage: "Spielt ihr beim Galadinner und danach zum Tanz?",
        antwort: "Ja, sehr gerne. Beim Galadinner begleiten wir Sie mit dezenter Live-Musik. Danach spielen wir auf Wunsch Tanzmusik und Partysongs. Für den ganzen Abend richten wir uns auf der Bühne oder an einem festen Platz im Saal ein.",
      },
      {
        frage: "Wie frage ich für Silvester an?",
        antwort: "Melden Sie sich möglichst früh bei Didi. Er braucht nur das Jahr, den Ort und die gewünschte Spielzeit, um den Abend mit Ihnen zu planen.",
      },
      {
        frage: "Können Sie auch mehrtägig spielen, zum Beispiel über Silvester?",
        antwort: "Ja, auf jeden Fall, sehr gerne. Wir spielen auch an mehreren Tagen für Sie, gerne auch über Silvester. Meistens bieten wir uns aus Kostengründen als Duo an, auf Wunsch auch im Trio. Welche Tage und Spielzeiten Sie sich wünschen, besprechen Sie direkt mit Didi.",
      },
    ],
  },
  {
    id: 'besetzung',
    titel: 'Besetzung',
    fragen: [
      {
        frage: "Wer spielt bei Alpenexpress?",
        antwort: "Didi spielt Keyboard und singt. Silvio singt und spielt Bass oder Schlagzeug. Im Trio kommt ein dritter Musiker dazu. Er spielt Gitarre und singt. Wer das ist, verrate ich Ihnen am 1. Jänner 2027!",
      },
      {
        frage: "Welches Duo passt zu unserem Fest?",
        antwort: "Wir beraten Sie gern zur passenden Besetzung.",
      },
      {
        frage: "Wann empfiehlt sich das Trio?",
        antwort: "Wenn Sie sich besonders viel musikalische Abwechslung wünschen. Im Trio spielen wir von Volksmusik bis Hard Rock.",
      },
      {
        frage: "Kann man Didi auch als Solisten buchen?",
        antwort: "Ja, sehr gerne. Didi spielt solo auf Anfrage, sofern am selben Termin kein Auftritt im Duo oder Trio geplant ist.",
      },
      {
        frage: "Spielt ihr auch akustisch?",
        antwort: "Ja, gerne. Akustische Hintergrundmusik bieten wir ausschliesslich im Trio und nur auf Anfrage an, sofern es keine Terminkollision mit einem anderen Auftritt gibt. Wir begleiten Ihren Apéro oder Ihr Dinner mit Gitarre, Gesang und Schlagzeug, bis zu 60 Minuten.",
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
        frage: "Welche Musik spielt ihr?",
        antwort: "Wir spielen, was zu Ihrem Fest und zu Ihren Gästen passt. Das reicht von Schlagern, Evergreens und Tanzmusik bis zu Rock, Pop und Partymusik. Wenn Sie Didi eine Wunschliste geschickt haben, berücksichtigen wir Ihre Wünsche bei der Musikauswahl.",
      },
      {
        frage: "Wo können wir euch hören?",
        antwort: "Unter „Hörproben & Videos“ finden Sie Hörproben und im Bereich „Videos“ auch unsere YouTube-Videos. Wenn wir in Ihrer Nähe öffentlich auftreten, schauen Sie gerne vorbei. Live erleben Sie den vollen Klang.",
        aktionen: [{ typ: 'link', label: 'Hörproben anhören', href: '/mediathek/' }],
      },
      {
        frage: "Wo finden wir eure Songliste?",
        antwort: "Tippen Sie auf der Startseite auf „Songliste öffnen“. Dann öffnet Alpi die Liste. Suchen Sie nach einem Lied und setzen Sie ein Häkchen daneben. Damit landet das Lied auf Ihrer persönlichen Wunschliste.",
        aktionen: [{ typ: 'songliste', label: 'Songliste öffnen' }],
      },
      {
        frage: 'Können wir uns ein Lied wünschen?',
        antwort:
          'Ja, gerne. Geben Sie Ihren Wunschtitel in Alpis Fragebalken ein. Wenn der Titel in der Songliste steht, zeigt Alpi ihn Ihnen an. Falls er dort nicht aufscheint, können wir ihn möglicherweise trotzdem spielen. Fragen Sie dafür am besten direkt bei Didi nach. Weitere Fragen können Sie Alpi direkt im Fragebalken stellen.',
        aktionen: [{ typ: 'songliste', label: 'Songliste öffnen' }],
      },
      {
        frage: "Wie funktionieren die Songliste und die Wunschliste?",
        antwort: "Suchen Sie Ihr Lieblingslied und setzen Sie ein Häkchen. Schon ist es auf Ihrer Wunschliste. Sie finden Ihr Wunschlied nicht in der Songliste? Tragen Sie den Titel einfach als Wunsch ein. Er kann trotzdem schon in unserem Programm sein. Wir aktualisieren unsere Songlisten jede Woche. Sie können die Wunschliste als Bild teilen. Bei einer unverbindlichen Anfrage steht sie schon in Ihrer Nachricht. Vor dem Absenden können Sie alles noch einmal anschauen.",
        aktionen: [{ typ: 'songliste', label: 'Songliste öffnen' }],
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
        frage: "Wie lange spielt ihr?",
        antwort: "Wir spielen bis zu sechs Stunden. Nach Absprache spielen wir gerne auch länger.",
      },
      {
        frage: "Wie viele Gäste könnt ihr beschallen?",
        antwort: "Mit unserer Anlage begleiten wir Veranstaltungen mit bis zu 500 Gästen, abhängig von den örtlichen Gegebenheiten. Grössere Veranstaltungen stimmen Sie bitte mit Didi ab.",
      },
      {
        frage: "Wie viel Platz und Strom braucht ihr?",
        antwort: "Für das Duo etwa 3 mal 2 Meter, für das Trio 4 mal 3 Meter. Dazu brauchen wir einen Anschluss mit 230 Volt und 16 Ampere.",
      },
      {
        frage: "Wann baut ihr auf?",
        antwort: "Wir sind je nach Besetzung zwei bis drei Stunden vor Spielbeginn vor Ort, um aufzubauen, uns einzurichten und den Soundcheck zu machen.",
      },
      {
        frage: "Was braucht ihr bei einem Auftritt im Freien?",
        antwort: "Bei jedem Auftritt im Freien stellt der Veranstalter einen überdachten Spielbereich bereit, der uns und unsere Technik vor Wind, Regen und direkter Sonne schützt. Das kann zum Beispiel ein geeignetes Zelt sein.",
      },
      {
        frage: "Braucht ihr einen Parkplatz?",
        antwort: "Ja, bitte reservieren Sie als Veranstalter bei jeder Veranstaltung einen festen Parkplatz für unseren kleinen Transporter in Bühnennähe.",
      },
      {
        frage: "Wann braucht ihr eine Übernachtung?",
        antwort: "Ob wir übernachten, besprechen wir vorab mit Ihnen. Entscheidend sind die einfache Fahrzeit ab Ludesch und unsere gesamte Anwesenheit vor Ort, vom Aufbau bis zum Abbau. Bei einer Anfahrt von mehr als zweieinhalb Stunden kommt es auch darauf an, wann wir die Heimfahrt antreten können. Geht der Auftritt bis drei Uhr früh, übernachten wir auf jeden Fall. Wenn wir übernachten, bitten wir um ein Einzelzimmer pro Musiker.",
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
        frage: "Ist mein Termin noch frei?",
        antwort: "Ihr Wunschtermin könnte schon während unseres Gesprächs vergeben werden. Bei wichtigen Terminanfragen schreiben Sie Didi bitte immer per WhatsApp. Dort antwortet er Ihnen sofort persönlich. Auf eine E-Mail bekommen Sie innerhalb von 24 Stunden eine Antwort.",
        aktionen: [
          { typ: 'termin', label: 'Terminanfrage vorbereiten' },
        ],
      },
    ],
  },
];
