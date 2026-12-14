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
  suchvarianten?: string[];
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
    id: 'fanclub',
    titel: 'Fanclub',
    fragen: [
      {
        frage: 'Wie kann ich den Alpenexpress-Fanclub mit aufbauen und leiten?',
        antwort: 'Lust, den Alpenexpress-Fanclub mit aufzubauen und zu leiten? Du kannst mit Didi gemeinsame Auftrittsbesuche und ein erstes Fantreffen planen. Das Mitmachen ist freiwillig.',
        aktionen: [{ typ: 'link', label: 'Fanclub-Anfrage stellen', href: '/fanbereich/#fanclub' }],
      },
    ],
  },
  {
    id: 'hochzeit',
    titel: 'Hochzeit',
    fragen: [
      {
        frage: 'Spielt ihr auf Hochzeiten?',
        antwort: 'Ja, wir spielen live auf Hochzeiten. Die Musik stimmen wir mit Ihnen und passend zu Ihren Gästen ab.',
        suchvarianten: ['Spielt ihr bei Hochzeiten?', 'Spielt ihr auf unserer Hochzeit?', 'Spielen Sie auf Hochzeiten?', 'Kann man euch für eine Hochzeit buchen?'],
        aktionen: [{ typ: 'link', label: 'Zur Hochzeitsseite', href: '/hochzeit/' }],
      },
      {
        frage: "Spielt ihr auch bei der kirchlichen Trauung?",
        antwort: "Kirchliche Trauung und Sektempfang begleiten wir jeweils nur auf Anfrage.",
      },
      {
        frage: "Könnt ihr schon beim Sektempfang spielen?",
        antwort: "Kirchliche Trauung und Sektempfang begleiten wir jeweils nur auf Anfrage.",
      },
      {
        frage: "Können wir uns ein Lied für den Brauttanz wünschen?",
        antwort: "Sehr gerne! Gebt euer Wunschlied für den Brauttanz einfach bei der Buchung an. Ihr könnt es auch nachreichen, spätestens vier Wochen vor eurer Hochzeit. Habt ihr euren Brauttanz oder einen Showtanz zu einer bestimmten Aufnahme einstudiert? Dann spielen wir gerne genau die Version ab, mit der ihr geprobt habt, auch wenn es euer eigener Song ist. Schickt uns dafür eure MP3-Datei. Bei einer Live-Version können Tempo, Einsätze und Übergänge von der Aufnahme abweichen. Mit eurer Aufnahme könnt ihr euch auf genau den Ablauf verlassen, den ihr geprobt habt.",
      },
      {
        frage: "Spielt ihr beim Brautverzug?",
        antwort: "Ja, gerne! Für euren Brautverzug bringen wir eine zweite Anlage mit und spielen Partymusik. Erfahrungsgemäss reicht für den Brautverzug etwa eine Stunde. So seid ihr bald wieder bei euren Gästen und könnt gemeinsam weiterfeiern. Wenn ihr mehr oder weniger Zeit wünscht, stimmen wir das vorher mit euch ab.",
      },
      {
        frage: "Wie erreiche ich Didi für eine Hochzeitsanfrage?",
        antwort: "Sie erreichen Didi persönlich per Telefon oder über das unverbindliche Anfrageformular.",
      },
      {
        frage: "Könnt ihr bei derselben Hochzeit an mehreren Orten spielen?",
        antwort: "Ja, nach Absprache spielen wir zum Beispiel beim Apéro draussen und später im Saal. Bitte stimmen Sie die Spielorte und Zeiten vorab mit Didi ab. Wir planen die passende Technik und halten die Vereinbarung im Vertrag fest.",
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
      {
        frage: "Was passiert, wenn kurzfristig ein Musiker ausfällt?",
        antwort: "Fällt kurzfristig ein Musiker aus, stellt Didi einen Ersatzmusiker für den Auftritt.",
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
        antwort: "Wir spielen querbeet: Schlager, Oldies, Austropop, Rock und Partyhits. In unserer Songliste können Sie stöbern und Ihre persönliche Wunschliste zusammenstellen. Fehlt Ihr Lieblingslied? Fragen Sie uns einfach danach.",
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
        antwort: "Unser reguläres Musikprogramm umfasst bis zu sechs Stunden. Längere Spielzeiten sind gerne auf Anfrage möglich. Beginn und Ende stimmen Sie individuell mit Didi ab.",
      },
      {
        frage: "Wie viele Gäste könnt ihr beschallen?",
        antwort: "Mit unserer Anlage begleiten wir Veranstaltungen mit bis zu 500 Gästen, abhängig von den örtlichen Gegebenheiten. Grössere Veranstaltungen stimmen Sie bitte mit Didi ab.",
      },
      {
        frage: "Welchen Strom braucht ihr?",
        antwort: "Ein normaler Stromanschluss mit 230 Volt reicht.",
        suchvarianten: ['Strom', 'Stromanschluss', 'Steckdose', 'Welchen Stromanschluss braucht ihr?'],
      },
      {
        frage: "Wie viel Platz braucht ihr?",
        antwort: "Das hängt von der Besetzung und vom Veranstaltungsort ab. Fragen Sie Didi nach dem Platzbedarf für Ihr Fest.",
        suchvarianten: ['Platzbedarf', 'Platz fürs Duo', 'Platz fürs Trio', 'Bühnengrösse'],
      },
      {
        frage: "Wann baut ihr auf?",
        suchvarianten: ["Aufbauzeit", "Wie lange dauert der Aufbau?"],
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
        antwort: "Wenn die einfache Fahrzeit ab Ludesch mehr als zwei Stunden beträgt, besprechen wir vorab mit Ihnen, ob eine Übernachtung nötig ist.",
      },
      {
        frage: "Können wir besondere Wünsche besprechen?",
        antwort: "Sagen Sie Didi bitte vor der Buchung, was Ihnen bei Musik, Ablauf oder Technik wichtig ist. Er klärt mit Ihnen, was sich bei Ihrer Veranstaltung umsetzen lässt.",
      },
      {
        frage: "Hilft Didi bei der Planung des Ablaufs?",
        antwort: "Auf Wunsch bespricht Didi die wichtigsten Programmpunkte und Übergänge vorab mit Ihnen.",
      },
      {
        frage: "Wie stimmt ihr die Lautstärke mit Rücksicht auf Anwohner ab?",
        antwort: "Bitte klären Sie als Veranstalter vorab, welche Lautstärke und Spielzeiten am Veranstaltungsort möglich sind, und teilen Sie Didi die Vorgaben vor dem Auftritt mit. Wir richten die Lautstärke danach aus.",
      },
      {
        frage: "Was ist in der Gage enthalten?",
        antwort: "In der Gage sind die Fahrtkosten, die vereinbarte Spielzeit, die vereinbarte Ton- und Lichttechnik sowie Auf- und Abbau enthalten. Eine notwendige Übernachtung vereinbaren wir separat.",
      },
      {
        frage: "Läuft in den Spielpausen Musik weiter?",
        antwort: "Ja, wenn nichts anderes vereinbart ist, sorgt die Band in den Spielpausen für Hintergrundmusik.",
      },
      {
        frage: "Können wir die Band mit einem DJ kombinieren?",
        antwort: "Ja, während unserer vereinbarten Spielzeit kann ein DJ nach Absprache unsere Tonanlage nutzen. Nach unserem Auftritt bauen wir unsere Anlage ab. Wenn der DJ danach weiterspielt, sorgt er für seine eigene Ton- und Lichttechnik. Auf Wunsch können Sie Ton- oder Lichttechnik mit Techniker separat bei Didi buchen.",
      },
      {
        frage: "Welche Verpflegung braucht die Band?",
        antwort: "Bitte stellen Sie für jedes Mitglied unserer Crew ein Essen und alkoholfreie Getränke bereit. Dazu gehören alle Musiker und alle Techniker, die je nach Grösse der Veranstaltung mitkommen.",
      },
      {
        frage: "Was braucht die Band für die Anlieferung?",
        antwort: "Bitte halten Sie eine Zufahrt zum Ausladen frei und informieren Sie uns vorab über Stufen oder längere Tragewege. Bei längeren Tragewegen stellen Sie bitte Helfer für den Transport zur Bühne und zurück bereit. Den Auf- und Abbau übernehmen wir selbst.",
      },
      {
        frage: "Braucht ihr eine Garderobe?",
        antwort: "Eine Garderobe für die Künstler stellt der Veranstalter nach Absprache mit Didi zur Verfügung. Die Vereinbarung halten wir im Vertrag fest.",
      },
      {
        frage: "Wer kümmert sich um die Sicherheit am Veranstaltungsort?",
        antwort: "Bitte klären Sie als Veranstalter die Sicherheitsvorkehrungen vor Ort und teilen Sie Didi vorab mit, was die Band beachten muss.",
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
        antwort: "Didi macht Ihnen ein persönliches Angebot. Nennen Sie ihm Termin, Ort, Anlass und Ihre gewünschte Besetzung: Solo, Duo oder Trio. Sie erreichen Didi persönlich per Telefon oder über das unverbindliche Anfrageformular.",
      },
      {
        frage: "Ist mein Termin noch frei?",
        antwort: "Ihr Wunschtermin könnte schon während unseres Gesprächs vergeben werden. Sie erreichen Didi persönlich per Telefon oder über das unverbindliche Anfrageformular.",
        aktionen: [
          { typ: 'termin', label: 'Terminanfrage vorbereiten' },
        ],
      },
      {
        frage: "Welche Angaben braucht Didi für ein Angebot?",
        antwort: "Für ein Angebot nennen Sie Didi bitte das Datum, die Veranstaltungsart, den Veranstaltungsort und die gewünschte Spielzeit. Falls Sie schon wissen, ob Sie Solo, Duo oder Trio möchten, sagen Sie ihm das gerne dazu.",
      },
      {
        frage: "Ist meine Terminanfrage schon eine Buchung?",
        antwort: "Terminanfragen sind immer unverbindlich. Mit Didis Zusage ist Ihr Termin bestätigt. Verbindlich gebucht ist er erst mit dem Vertrag.",
      },
      {
        frage: "Bekommen wir einen Vertrag und eine Rechnung?",
        antwort: "Ja, Sie erhalten einen Vertrag und eine Rechnung. Die vereinbarte Zahlungsart steht im Vertrag.",
      },
      {
        frage: "Wann ist die Gage zu bezahlen?",
        antwort: "Die Zahlungsbedingungen vereinbaren Sie direkt mit Didi. Die Details stehen im Angebot und im Vertrag.",
      },
      {
        frage: "Was passiert, wenn wir den Termin verschieben oder absagen müssen?",
        antwort: "Melden Sie sich bitte so früh wie möglich direkt bei Didi. Bei einer Verschiebung prüft er, ob Ihr neuer Termin frei ist. Muss der Auftritt wegen höherer Gewalt oder eines Todesfalls im engsten Familienkreis ausfallen, verrechnen wir keine Stornogebühr und zahlen eine bereits geleistete Anzahlung vollständig zurück. In allen anderen Fällen gelten die Vertragsbedingungen.",
      },
    ],
  },
];
