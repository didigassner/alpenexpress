// Schalter und Texte für Alpis Fragenhilfe. true: Alpi ist auf der Website sichtbar.
// Die Antworten stehen fest auf der Seite. Es gibt keine KI und keinen externen Dienst.

export const ALPI_ENABLED = true;

export const ALPI_GRUSS =
  'Servus, ich bin Alpi!';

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
        antwort: 'Willst du beim Fanclub dabei sein oder gleich mit Didi das erste Fantreffen planen? Beides geht unverbindlich.',
        aktionen: [
          { typ: 'link', label: 'Als Fan melden', href: '/fanbereich/#fanclub' },
          { typ: 'link', label: 'Fanclub mit aufbauen', href: '/fanbereich/#fanclubleitung-titel' },
        ],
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
        antwort: 'Ja, wir spielen live auf Hochzeiten. Gratuliere euch! Habt ihr schon ein Lied, bei dem ihr euch beide sofort anschaut? Das wär mein erster Kandidat für euren Hochzeitstanz. Den Rest stimmen wir mit euch ab.',
        suchvarianten: ['Spielt ihr bei Hochzeiten?', 'Spielt ihr auf unserer Hochzeit?', 'Spielen Sie auf Hochzeiten?', 'Kann man euch für eine Hochzeit buchen?'],
        aktionen: [{ typ: 'link', label: 'Zur Hochzeitsseite', href: '/hochzeit/' }],
      },
      {
        thema: 'trauung',
        frage: "Spielt ihr auch bei der kirchlichen Trauung?",
        antwort: 'Gern auf Anfrage! Für die kirchliche Trauung klärt Didi Martin mit euch, was vor Ort möglich ist.',
      },
      {
        thema: 'empfang',
        frage: "Könnt ihr schon beim Sektempfang spielen?",
        antwort: 'Ein bisschen Musik zum Anstossen? Den Sektempfang begleiten wir gern auf Anfrage.',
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
        antwort: 'Erst Apéro im Freien, dann ab in den Saal? Das geht nach Absprache. Klärt Orte und Zeiten mit Didi Martin, damit wir die Technik planen und alles im Vertrag festhalten können.',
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
        antwort: 'Klar! Welches Lied bringt das Geburtstagskind garantiert auf die Tanzfläche? Pack es gleich auf die Wunschliste. Den Ablauf besprechen wir mit dir.',
        aktionen: [{ typ: 'link', label: 'Musik zum Geburtstag', href: '/geburtstag/' }],
      },
      {
        thema: 'firma',
        frage: "Spielt ihr bei Weihnachtsfeiern und Firmenjubiläen?",
        antwort: 'Klar, vom Empfang bis zur letzten Tanzrunde. Beim Essen bleibt die Musik so dezent, dass ihr euch am Tisch noch gut unterhalten könnt.',
      },
      {
        thema: 'leise',
        frage: "Könnt ihr zum Essen leise spielen?",
        antwort: 'Klar, beim Essen soll man sein Gegenüber verstehen. Wir spielen erst dezent und drehen auf, wenn ihr tanzen wollt.',
      },
      {
        thema: 'mikro',
        frage: "Können wir eure Technik für Ansprachen und Präsentationen nutzen?",
        antwort: 'Klar! Mikrofone für Reden, Beamer, Leinwand, Kabel und Laptop-Halter sind da. Sag Didi Martin vorher kurz, was du brauchst.',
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
        antwort: 'Ob Vereinsabend, Turnier oder Festzelt, wir sind gern dabei! Wie gross ihr feiert, hilft Didi Martin bei der Planung von Band und Technik.',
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
        antwort: 'Oktoberfest? Da packen wir Tanzmusik, volkstümliche Musik und Partyhits ein. Welche Besetzung passt, besprichst du mit Didi Martin.',
      },
      {
        thema: 'zelt',
        frage: "Welche Besetzung passt zum Zeltfest?",
        antwort: 'Bei grossen Festen spielen wir ausschliesslich im Trio. Steht im Zelt schon eine Anlage? Sag uns kurz, was da ist. Zusätzliche Technik organisieren wir bei Bedarf mit unseren Partnern.',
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
        antwort: 'Zum Galadinner spielen wir dezent, danach gern Tanzmusik und Partyhits. Für den Abend brauchen wir einen festen Platz im Saal oder auf der Bühne.',
      },
      {
        thema: 'silvester',
        frage: "Wie frage ich für Silvester an?",
        antwort: 'Für Silvester meldest du dich am besten früh bei Didi Martin. Jahr, Ort und Spielzeit reichen fürs Erste.',
      },
      {
        thema: 'mehrtage',
        frage: "Können Sie auch mehrtägig spielen, zum Beispiel über Silvester?",
        antwort: 'Klar, auch über Silvester! Für mehrere Tage bieten wir meist das Duo an, auf Wunsch auch das Trio. Die genauen Zeiten planst du mit Didi Martin.',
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
        antwort: 'Im Duo hörst du Didi Martin am Keyboard und Silvio am Bass oder Schlagzeug. Gesungen wird zu zweit!',
      },
      {
        thema: 'trio',
        frage: "Wann empfiehlt sich das Trio?",
        antwort: 'Im Trio kommt die Gitarre dazu. Wenn bei euch erst geschunkelt und später gerockt wird, reicht das Programm von Volksmusik bis Hardrock.',
      },
      {
        thema: 'solo',
        frage: "Kann man Didi auch als Solisten buchen?",
        antwort: 'Didi Martin kannst du auch solo anfragen, wenn an dem Tag kein Auftritt im Duo oder Trio geplant ist.',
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
        antwort: 'Daheim sind wir in Ludesch in Vorarlberg. Wir spielen in Österreich, der Schweiz, Liechtenstein und Süddeutschland. Weiter weg? Frag ruhig an!',
        aktionen: [{ typ: 'link', label: 'Kontakt aufnehmen', href: '/kontakt/' }],
      },
      {
        thema: 'musik',
        frage: "Welche Musik spielt ihr?",
        antwort: 'Von Austropop und Schlager über Oldies und Volksmusik bis zu Rock und Partyhits. Sag mir einen Lieblingssong, dann schau ich gleich in unsere Liste.',
      },
      {
        thema: 'hoeren',
        frage: "Wo können wir euch hören?",
        antwort: 'Drück auf Play! Hier kommt der Refrain von «Frauen wie ihr». Lust auf mehr? Die Medleys findest du gleich hier.',
        aktionen: [{ typ: 'link', label: 'Hörproben anhören', href: '/mediathek/' }],
      },
      {
        thema: 'liste',
        frage: "Wo finden wir eure Songliste?",
        antwort: 'Gib einfach einen Titel, eine Band oder eine Musikrichtung ein. Ein Häkchen und dein Favorit ist auf der Wunschliste.',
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
        antwort: 'Bis zu sechs Stunden mit kurzen Pausen. Und wenn dann noch die Tanzfläche voll ist? Eine Verlängerung kannst du mit Didi Martin absprechen.',
      },
      {
        thema: 'gaeste',
        frage: "Wie viele Gäste könnt ihr beschallen?",
        antwort: 'Mit unserer Anlage schaffen wir je nach Location bis zu 500 Gäste. Bei grösseren Festen plant Didi Martin die Technik mit dir.',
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
        antwort: 'Fürs Duo reichen rund 3 × 2 Meter, fürs Trio planst du am besten 4 × 3 Meter ein. Wenn es knapp wird, sprich kurz mit Didi Martin.',
        suchvarianten: ['Platzbedarf', 'Platz fürs Duo', 'Platz fürs Trio', 'Bühnengrösse'],
      },
      {
        thema: 'aufbau',
        frage: "Wann baut ihr auf?",
        suchvarianten: ["Aufbauzeit", "Wie lange dauert der Aufbau?"],
        antwort: 'Wir sind je nach Besetzung zwei bis drei Stunden vor dem ersten Ton da. Dann haben wir Zeit für Aufbau und Soundcheck.',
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
        antwort: 'Auch wenn wir kurz durchschnaufen, läuft Hintergrundmusik weiter, ausser ihr habt etwas anderes mit uns vereinbart.',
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
        antwort: 'Der Preis hängt von Ort, Spielzeit und Besetzung ab. Didi Martin macht dir ein kostenloses Angebot. Du entscheidest dann in Ruhe.',
      },
      {
        thema: 'frei',
        frage: "Ist mein Termin noch frei?",
        antwort: 'Nenn mir ein Datum mit Jahr, dann schau ich im Kalender nach. Die Zusage bekommst du persönlich von Didi Martin.',
        aktionen: [
          { typ: 'termin', label: 'Terminanfrage vorbereiten' },
        ],
      },
      {
        thema: 'angebot',
        frage: "Welche Angaben braucht Didi für ein Angebot?",
        antwort: 'Datum, Ort, Anlass und Spielzeit helfen uns beim Angebot. Duo oder Trio noch offen? Kein Problem, Didi Martin berät dich gern.',
      },
      {
        thema: 'bindung',
        frage: "Ist meine Terminanfrage schon eine Buchung?",
        antwort: 'Du kannst ganz entspannt anfragen. Didi Martin bestätigt den Termin persönlich. Verbindlich wird die Buchung erst mit dem Vertrag.',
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
