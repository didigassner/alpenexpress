// Schalter und Texte für Alpis Fragenhilfe. true: Alpi ist auf der Website sichtbar.
// Die Antworten stehen fest auf der Seite. Es gibt keine KI und keinen externen Dienst.

export const ALPI_ENABLED = true;

export const ALPI_GRUSS =
  'Servus! Was möchtest du wissen?';

export type AlpiAktion =
  | { typ: 'link'; label: string; href: string }
  | { typ: 'songliste'; label: string }
  | { typ: 'termin' | 'auswahl' | 'notfall'; label: string };

export type AlpiFrage = {
  frage: string;
  thema: string;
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
        thema: 'fanclub',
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
        thema: 'hochzeit',
        frage: 'Spielt ihr auf Hochzeiten?',
        antwort: 'Ja, wir spielen live auf Hochzeiten. Wir stimmen die Musik mit euch ab und richten sie nach euren Gästen aus.',
        suchvarianten: ['Spielt ihr bei Hochzeiten?', 'Spielt ihr auf unserer Hochzeit?', 'Spielen Sie auf Hochzeiten?', 'Kann man euch für eine Hochzeit buchen?'],
        aktionen: [{ typ: 'link', label: 'Zur Hochzeitsseite', href: '/hochzeit/' }],
      },
      {
        thema: 'trauung',
        frage: "Spielt ihr auch bei der kirchlichen Trauung?",
        antwort: "Kirchliche Trauung und Sektempfang begleiten wir jeweils nur auf Anfrage.",
      },
      {
        thema: 'empfang',
        frage: "Könnt ihr schon beim Sektempfang spielen?",
        antwort: "Kirchliche Trauung und Sektempfang begleiten wir jeweils nur auf Anfrage.",
      },
      {
        thema: 'tanz',
        frage: "Können wir uns ein Lied für den Brauttanz wünschen?",
        antwort: "Sehr gerne! Gebt euer Wunschlied für den Brauttanz einfach bei der Buchung an. Ihr könnt es auch nachreichen, spätestens vier Wochen vor eurer Hochzeit. Habt ihr euren Brauttanz oder einen Showtanz zu einer bestimmten Aufnahme einstudiert? Dann spielen wir gerne genau die Version ab, mit der ihr geprobt habt, auch wenn es euer eigener Song ist. Schickt uns dafür eure MP3-Datei. Bei einer Live-Version können Tempo, Einsätze und Übergänge von der Aufnahme abweichen. Mit eurer Aufnahme könnt ihr euch auf genau den Ablauf verlassen, den ihr geprobt habt.",
      },
      {
        thema: 'verzug',
        frage: "Spielt ihr beim Brautverzug?",
        antwort: "Ja, gerne! Für euren Brautverzug bringen wir eine zweite Anlage mit und spielen Partymusik. Erfahrungsgemäss reicht für den Brautverzug etwa eine Stunde. So seid ihr bald wieder bei euren Gästen und könnt gemeinsam weiterfeiern. Wenn ihr mehr oder weniger Zeit wünscht, stimmen wir das vorher mit euch ab.",
      },
      {
        thema: 'hochzeitKontakt',
        frage: "Wie erreiche ich Didi für eine Hochzeitsanfrage?",
        antwort: 'Ihr erreicht Didi Martin direkt per Telefon oder über das unverbindliche Anfrageformular.',
      },
      {
        thema: 'orte',
        frage: "Könnt ihr bei derselben Hochzeit an mehreren Orten spielen?",
        antwort: "Ja, nach Absprache spielen wir zum Beispiel beim Apéro draussen und später im Saal. Bitte stimmen Sie die Spielorte und Zeiten vorab mit Didi ab. Wir planen die passende Technik und halten die Vereinbarung im Vertrag fest.",
      },
    ],
  },
  {
    id: 'firmenfeier',
    titel: 'Firmen- und Familienfeiern',
    fragen: [
      {
        thema: 'geburtstag',
        frage: 'Spielt ihr auch bei Geburtstagen?',
        antwort: 'Ja, wir spielen bei Geburtstagen und Familienfeiern. Musikwünsche und den Ablauf stimmen wir mit dir ab.',
        aktionen: [{ typ: 'link', label: 'Musik zum Geburtstag', href: '/geburtstag/' }],
      },
      {
        thema: 'firma',
        frage: "Spielt ihr bei Weihnachtsfeiern und Firmenjubiläen?",
        antwort: "Ja. Vom Empfang über dezente Musik beim Essen bis zur Tanzmusik stimmen wir den Ablauf auf Ihren Anlass ab.",
      },
      {
        thema: 'leise',
        frage: "Könnt ihr zum Essen leise spielen?",
        antwort: "Wir richten uns ganz nach Ihrem Ablauf. Zum Empfang oder Essen spielen wir dezent, später gerne Tanz oder Party, je nachdem, was Sie möchten.",
      },
      {
        thema: 'mikro',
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
        thema: 'verein',
        frage: 'Spielt ihr bei Vereinsfesten?',
        antwort: 'Ja, wir spielen bei Vereinsfeiern, Turnieren und Zeltfesten. Die passende Besetzung und Technik besprichst du mit Didi Martin.',
        aktionen: [{ typ: 'link', label: 'Vereins- und Zeltfeste', href: '/vereinsfeste/' }],
      },
      {
        thema: 'frueh',
        frage: "Spielt ihr beim Frühschoppen und beim Dämmerschoppen?",
        antwort: "Sehr gerne. Wir spielen beim Früh- und Dämmerschoppen im Duo mit Didi und Silvio oder im Trio. Welche Lieder wir spielen, entscheiden wir vor Ort, je nachdem, was zum Publikum passt. Auf Musikwünsche gehen wir gerne ein.",
      },
      {
        thema: 'oktober',
        frage: "Spielt ihr auch auf Oktoberfesten?",
        antwort: "Ja, wir begleiten Oktoberfeste mit Tanzmusik, volkstümlicher Musik und Partyhits. Didi bespricht mit Ihnen die passende Besetzung.",
      },
      {
        thema: 'zelt',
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
        thema: 'gala',
        frage: "Spielt ihr beim Galadinner und danach zum Tanz?",
        antwort: "Ja, sehr gerne. Beim Galadinner begleiten wir Sie mit dezenter Live-Musik. Danach spielen wir auf Wunsch Tanzmusik und Partysongs. Für den ganzen Abend richten wir uns auf der Bühne oder an einem festen Platz im Saal ein.",
      },
      {
        thema: 'silvester',
        frage: "Wie frage ich für Silvester an?",
        antwort: "Melden Sie sich möglichst früh bei Didi. Er braucht nur das Jahr, den Ort und die gewünschte Spielzeit, um den Abend mit Ihnen zu planen.",
      },
      {
        thema: 'mehrtage',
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
        thema: 'besetzung',
        frage: "Wer spielt bei Alpenexpress?",
        antwort: 'Didi Martin spielt Keyboard und singt. Silvio singt und spielt Bass oder Schlagzeug. Im Trio kommt ein dritter Musiker mit Gitarre und Gesang dazu.',
      },
      {
        thema: 'duo',
        frage: "Welches Duo passt zu unserem Fest?",
        antwort: "Im Duo spielen Didi Martin am Keyboard und Silvio am Bass oder Schlagzeug. Beide singen. Didi Martin berät dich, welche Besetzung zu deinem Fest passt.",
      },
      {
        thema: 'trio',
        frage: "Wann empfiehlt sich das Trio?",
        antwort: 'Im Trio spielen wir von Volksmusik bis Hardrock. Diese Besetzung eignet sich besonders für Feste, bei denen du dir viel musikalische Abwechslung wünschst.',
      },
      {
        thema: 'solo',
        frage: "Kann man Didi auch als Solisten buchen?",
        antwort: "Ja, sehr gerne. Didi spielt solo auf Anfrage, sofern am selben Termin kein Auftritt im Duo oder Trio geplant ist.",
      },
      {
        thema: 'akustisch',
        frage: "Spielt ihr auch akustisch?",
        antwort: "Ja, gerne. Akustische Hintergrundmusik bieten wir ausschliesslich im Trio und nur auf Anfrage an, sofern es keine Terminkollision mit einem anderen Auftritt gibt. Wir begleiten deinen Apéro oder dein Dinner mit Gitarre, Gesang und Schlagzeug, bis zu 60 Minuten.",
      },
      {
        thema: 'ersatz',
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
        thema: 'live',
        frage: "Ist eure Musik live?",
        antwort: "Wir verbinden Livegesang und live gespielte Instrumente mit moderner Begleittechnik. Unser Akustik-Trio spielt mit drei Stimmen, Gitarre und Cajón ohne vorbereitete Begleitungen.",
      },
      {
        thema: 'region',
        frage: 'Wo spielt ihr?',
        antwort: 'Wir kommen aus Ludesch in Vorarlberg. Wir spielen in Österreich, der Schweiz, Liechtenstein und Süddeutschland. Andere Regionen sind auf Anfrage möglich.',
        aktionen: [{ typ: 'link', label: 'Kontakt aufnehmen', href: '/kontakt/' }],
      },
      {
        thema: 'musik',
        frage: "Welche Musik spielt ihr?",
        antwort: "Wir spielen Schlager, Oldies, Austropop, Volksmusik, Rock und Partyhits. Du kannst direkt in der Songliste stöbern und deine Favoriten auswählen.",
      },
      {
        thema: 'hoeren',
        frage: "Wo können wir euch hören?",
        antwort: 'Hier kannst du direkt eine Hörprobe starten. In der Mediathek findest du weitere Aufnahmen und unsere Live-Videos.',
        aktionen: [{ typ: 'link', label: 'Hörproben anhören', href: '/mediathek/' }],
      },
      {
        thema: 'liste',
        frage: "Wo finden wir eure Songliste?",
        antwort: "Öffne die Songliste und suche nach Titel, Interpret oder Musikrichtung. Markiere deine Favoriten für die Wunschliste.",
        aktionen: [{ typ: 'songliste', label: 'Songliste öffnen' }],
      },
      {
        thema: 'wunsch',
        frage: 'Können wir uns ein Lied wünschen?',
        antwort:
          'Ja, gerne! Wähle deine Favoriten aus der Songliste oder ergänze eigene Titel. Didi Martin klärt mit dir, was möglich ist.',
        aktionen: [{ typ: 'songliste', label: 'Songliste öffnen' }],
      },
      {
        thema: 'anleitung',
        frage: "Wie funktionieren die Songliste und die Wunschliste?",
        antwort: 'Suche in der Songliste nach einem Titel und setze ein Häkchen. Unter „Wünsche“ kannst du eigene Titel ergänzen, die Liste teilen oder sie ins Anfrageformular übernehmen. Erst wenn du die Anfrage selbst abschickst, erreicht sie uns.',
        aktionen: [{ typ: 'songliste', label: 'Songliste öffnen' }],
      },
    ],
  },
  {
    id: 'spielzeit',
    titel: 'Spielzeit und Technik',
    fragen: [
      {
        thema: 'draussen',
        frage: "Spielt ihr auch im Freien?",
        antwort: "Ja, wenn der Spielbereich überdacht, trocken und seitlich wettergeschützt ist. Didi klärt die Details gerne persönlich mit dir.",
      },
      {
        thema: 'dauer',
        frage: "Wie lange spielt ihr?",
        antwort: "Wir spielen regulär bis zu sechs Stunden mit kurzen Pausen. Beginn, Ende und eine mögliche Verlängerung besprichst du mit Didi Martin.",
      },
      {
        thema: 'gaeste',
        frage: "Wie viele Gäste könnt ihr beschallen?",
        antwort: 'Mit unserer Anlage begleiten wir je nach Veranstaltungsort Feste mit bis zu 500 Gästen. Grössere Veranstaltungen besprichst du am besten direkt mit Didi Martin.',
      },
      {
        thema: 'strom',
        frage: "Welchen Strom braucht ihr?",
        antwort: "Wir benötigen einen Stromanschluss mit 230 Volt und 16 Ampere.",
        suchvarianten: ['Strom', 'Stromanschluss', 'Steckdose', 'Welchen Stromanschluss braucht ihr?'],
      },
      {
        thema: 'platz',
        frage: "Wie viel Platz braucht ihr?",
        antwort: "Plane für das Duo etwa 3 × 2 Meter und für das Trio etwa 4 × 3 Meter ein. Die Details klärst du mit Didi Martin.",
        suchvarianten: ['Platzbedarf', 'Platz fürs Duo', 'Platz fürs Trio', 'Bühnengrösse'],
      },
      {
        thema: 'aufbau',
        frage: "Wann baut ihr auf?",
        suchvarianten: ["Aufbauzeit", "Wie lange dauert der Aufbau?"],
        antwort: "Wir sind je nach Besetzung zwei bis drei Stunden vor Spielbeginn vor Ort, um aufzubauen, uns einzurichten und den Soundcheck zu machen.",
      },
      {
        thema: 'schutz',
        frage: "Was braucht ihr bei einem Auftritt im Freien?",
        antwort: "Bei jedem Auftritt im Freien stellt der Veranstalter einen überdachten Spielbereich bereit, der uns und unsere Technik vor Wind, Regen und direkter Sonne schützt. Das kann zum Beispiel ein geeignetes Zelt sein.",
      },
      {
        thema: 'parken',
        frage: "Braucht ihr einen Parkplatz?",
        antwort: 'Bitte reserviere einen festen Parkplatz in Bühnennähe für unseren kleinen Transporter.',
      },
      {
        thema: 'nacht',
        frage: "Wann braucht ihr eine Übernachtung?",
        antwort: "Wenn die einfache Fahrzeit ab Ludesch mehr als zwei Stunden beträgt, besprechen wir vorab mit dir, ob eine Übernachtung nötig ist.",
      },
      {
        thema: 'wuensche',
        frage: "Können wir besondere Wünsche besprechen?",
        antwort: 'Besprich deine Wünsche zu Musik, Ablauf und Technik vor der Buchung mit Didi Martin. Er klärt mit dir, was sich umsetzen lässt.',
      },
      {
        thema: 'plan',
        frage: "Hilft Didi bei der Planung des Ablaufs?",
        antwort: "Auf Wunsch bespricht Didi die wichtigsten Programmpunkte und Übergänge vorab mit dir.",
      },
      {
        thema: 'laut',
        frage: "Wie stimmt ihr die Lautstärke mit Rücksicht auf Anwohner ab?",
        antwort: "Bitte kläre als Veranstalter vorab, welche Lautstärke und Spielzeiten am Veranstaltungsort möglich sind, und teile Didi Martin die Vorgaben vor dem Auftritt mit. Wir richten die Lautstärke danach aus.",
      },
      {
        thema: 'inklusive',
        frage: "Was ist in der Gage enthalten?",
        antwort: "In der Gage sind die Fahrtkosten, die vereinbarte Spielzeit, die vereinbarte Ton- und Lichttechnik sowie Auf- und Abbau enthalten. Eine notwendige Übernachtung vereinbaren wir separat.",
      },
      {
        thema: 'pausen',
        frage: "Läuft in den Spielpausen Musik weiter?",
        antwort: "Ja, wenn nichts anderes vereinbart ist, sorgt die Band in den Spielpausen für Hintergrundmusik.",
      },
      {
        thema: 'dj',
        frage: "Können wir die Band mit einem DJ kombinieren?",
        antwort: "Ja, während unserer vereinbarten Spielzeit kann ein DJ nach Absprache unsere Tonanlage nutzen. Nach unserem Auftritt bauen wir unsere Anlage ab. Wenn der DJ danach weiterspielt, sorgt er für seine eigene Ton- und Lichttechnik. Auf Wunsch kannst du Ton- oder Lichttechnik mit Techniker separat bei Didi buchen.",
      },
      {
        thema: 'essen',
        frage: "Welche Verpflegung braucht die Band?",
        antwort: "Bitte stelle für jedes Mitglied unserer Crew ein Essen und alkoholfreie Getränke bereit. Dazu gehören alle Musiker und alle Techniker, die je nach Grösse der Veranstaltung mitkommen.",
      },
      {
        thema: 'laden',
        frage: "Was braucht die Band für die Anlieferung?",
        antwort: "Bitte halte eine Zufahrt zum Ausladen frei und informiere uns vorab über Stufen oder längere Tragewege. Bei längeren Tragewegen stelle bitte Helfer für den Transport zur Bühne und zurück bereit. Den Auf- und Abbau übernehmen wir selbst.",
      },
      {
        thema: 'garderobe',
        frage: "Braucht ihr eine Garderobe?",
        antwort: "Eine Garderobe für die Künstler stellt der Veranstalter nach Absprache mit Didi zur Verfügung. Die Vereinbarung halten wir im Vertrag fest.",
      },
      {
        thema: 'sicherheit',
        frage: "Wer kümmert sich um die Sicherheit am Veranstaltungsort?",
        antwort: "Bitte kläre als Veranstalter die Sicherheitsvorkehrungen vor Ort und teile Didi Martin vorab mit, was die Band beachten muss.",
      },
    ],
  },
  {
    id: 'kontakt',
    titel: 'Preise und Buchung',
    hinweis:
      'Du kannst Didi Martin direkt erreichen oder unverbindlich anfragen.',
    fragen: [
      {
        thema: 'notfall',
        frage: 'Unsere Band hat abgesagt. Könnt ihr einspringen?',
        antwort: 'Ruf Didi Martin am besten gleich an. Er klärt mit dir, ob kurzfristig ein Auftritt möglich ist.',
        aktionen: [{ typ: 'notfall', label: 'Ersatz anfragen' }],
      },
      {
        thema: 'kosten',
        frage: "Was kostet ein Auftritt?",
        antwort: "Der Preis hängt von der Spielzeit, dem Ort und der Besetzung ab. Nenne Didi Martin deinen Termin, den Ort und den Anlass. Du bekommst ein kostenloses, unverbindliches Angebot.",
      },
      {
        thema: 'frei',
        frage: "Ist mein Termin noch frei?",
        antwort: "Didi Martin prüft deinen Wunschtermin persönlich. Eine Anfrage ist noch keine Buchung.",
        aktionen: [
          { typ: 'termin', label: 'Terminanfrage vorbereiten' },
        ],
      },
      {
        thema: 'angebot',
        frage: "Welche Angaben braucht Didi für ein Angebot?",
        antwort: 'Nenne uns am besten Datum, Anlass, Veranstaltungsort und gewünschte Spielzeit. Falls du schon eine Besetzung im Kopf hast, gib sie gerne mit an.',
      },
      {
        thema: 'bindung',
        frage: "Ist meine Terminanfrage schon eine Buchung?",
        antwort: 'Die Terminanfrage ist unverbindlich. Didi Martin bestätigt dir den Termin persönlich. Verbindlich gebucht ist er erst mit dem Vertrag.',
      },
      {
        thema: 'vertrag',
        frage: "Bekommen wir einen Vertrag und eine Rechnung?",
        antwort: "Ja, du bekommst einen Vertrag und eine Rechnung. Die vereinbarte Zahlungsart steht im Vertrag.",
      },
      {
        thema: 'zahlen',
        frage: "Wann ist die Gage zu bezahlen?",
        antwort: "Die Zahlungsbedingungen vereinbarst du direkt mit Didi Martin. Die Details stehen im Angebot und im Vertrag.",
      },
      {
        thema: 'absage',
        frage: "Was passiert, wenn wir den Termin verschieben oder absagen müssen?",
        antwort: "Melde dich bitte so früh wie möglich direkt bei Didi. Bei einer Verschiebung prüft er, ob dein neuer Termin frei ist. Muss der Auftritt wegen höherer Gewalt oder eines Todesfalls im engsten Familienkreis ausfallen, verrechnen wir keine Stornogebühr und zahlen eine bereits geleistete Anzahlung vollständig zurück. In allen anderen Fällen gelten die Vertragsbedingungen.",
      },
    ],
  },
];
