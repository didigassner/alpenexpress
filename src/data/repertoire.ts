const songs = [
  {
    "title": "079",
    "artist": "Lo & Leduc",
    "singer": "Didi"
  },
  {
    "title": "1, 2 oder 3000 Jahre",
    "artist": "Die Paldauer",
    "singer": "Didi"
  },
  {
    "title": "1000 und 1 Nacht",
    "artist": "Klaus Lage",
    "singer": "Didi"
  },
  {
    "title": "99 Luftballons",
    "artist": "Nena",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "A Sky Full of Stars",
    "artist": "Coldplay",
    "singer": "Alex"
  },
  {
    "title": "Aber bitte mit Sahne",
    "artist": "Udo Jürgens",
    "singer": "Silvio"
  },
  {
    "title": "Aber dich gibt's nur einmal für mich",
    "artist": "Die Flippers",
    "singer": "Silvio"
  },
  {
    "title": "Aber jetzt Polka",
    "artist": "Die jungen Zellberger",
    "singer": "Didi"
  },
  {
    "title": "Aber scheiß drauf",
    "artist": "Peter Wackel",
    "singer": "Didi"
  },
  {
    "title": "Achensee",
    "artist": "Diverse Interpreten",
    "singer": "Silvio"
  },
  {
    "title": "Achy Breaky Heart",
    "artist": "Billy Ray Cyrus",
    "singer": "Didi oder Alex"
  },
  {
    "title": "Adios Amor",
    "artist": "Andy Borg",
    "singer": "Didi"
  },
  {
    "title": "Ai Se Eu Te Pego",
    "artist": "Michel Teló",
    "singer": "Alex"
  },
  {
    "title": "Albany",
    "artist": "Roger Whittaker",
    "singer": "Didi"
  },
  {
    "title": "Alice",
    "artist": "Howard Carpendale / Smokie",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "All My Loving",
    "artist": "The Beatles",
    "singer": "Didi"
  },
  {
    "title": "All Shook Up",
    "artist": "Elvis Presley",
    "singer": "Didi"
  },
  {
    "title": "Alles, was ich brauche, bist du",
    "artist": "Hoffmann & Hoffmann",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Alls was bruchsch",
    "artist": "ChueLee",
    "singer": "Didi"
  },
  {
    "title": "Alperose",
    "artist": "Polo Hofer",
    "singer": "Didi"
  },
  {
    "title": "Always on My Mind",
    "artist": "Elvis Presley",
    "singer": "Didi"
  },
  {
    "title": "Amigos-Party-Hitmix",
    "artist": "Die Amigos",
    "singer": "Silvio"
  },
  {
    "title": "Amoi seg’ ma uns wieder",
    "artist": "Andreas Gabalier",
    "singer": "Alex"
  },
  {
    "title": "Amore Vero",
    "artist": "Nockalm Quintett",
    "singer": "Didi"
  },
  {
    "title": "An Angel",
    "artist": "The Kelly Family",
    "singer": "Didi"
  },
  {
    "title": "An Tagen wie diesen",
    "artist": "Die Toten Hosen",
    "singer": "Didi"
  },
  {
    "title": "Ana hod imma des Bummerl",
    "artist": "Horst Chmela",
    "singer": "Didi"
  },
  {
    "title": "Angels",
    "artist": "Robbie Williams",
    "singer": "Didi"
  },
  {
    "title": "Anita",
    "artist": "Costa Cordalis",
    "singer": "Didi oder Silvio oder Alex"
  },
  {
    "title": "Atemlos",
    "artist": "Helene Fischer",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Auf das, was da noch kommt",
    "artist": "Lotte & Max Giesinger",
    "singer": "Didi"
  },
  {
    "title": "Auf der Brück trara",
    "artist": "Die jungen Zillertaler",
    "singer": "Didi"
  },
  {
    "title": "Auf uns",
    "artist": "Andreas Bourani",
    "singer": "Didi"
  },
  {
    "title": "Aufe aufn Berg",
    "artist": "Matty Valentino",
    "singer": "Didi"
  },
  {
    "title": "Aus Böhmen kommt die Musik",
    "artist": "Gitti & Erika (MIDI-Referenz)",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Ausgeliefert",
    "artist": "Hansi Dujmic",
    "singer": "Didi oder Alex"
  },
  {
    "title": "Bad Moon Rising",
    "artist": "Creedence Clearwater Revival",
    "singer": "Didi"
  },
  {
    "title": "Bajazzo",
    "artist": "Diverse Interpreten",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Banks of the Ohio",
    "artist": "Olivia Newton-John",
    "singer": "Didi"
  },
  {
    "title": "Barbara",
    "artist": "Chris Roberts",
    "singer": "Didi"
  },
  {
    "title": "Beautiful Rose",
    "artist": "George Baker Selection",
    "singer": "Didi"
  },
  {
    "title": "Beautiful Sunday",
    "artist": "Daniel Boone",
    "singer": "Didi"
  },
  {
    "title": "Bella Ciao",
    "artist": "DJ Ötzi",
    "singer": "Didi"
  },
  {
    "title": "Bergvagabunden",
    "artist": "Franzl Lang (MIDI-Referenz)",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Biene Maja",
    "artist": "Karel Gott",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Blue (Da Ba Dee)",
    "artist": "Eiffel 65",
    "singer": "Didi"
  },
  {
    "title": "Blue Bayou",
    "artist": "Paola (deutsche Fassung)",
    "singer": "Didi"
  },
  {
    "title": "Blue Hawaii",
    "artist": "Die Vikinger / Vikinger",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Blue Spanish Eyes",
    "artist": "Al Martino",
    "singer": "Didi"
  },
  {
    "title": "Boarisch is a Wahnsinn",
    "artist": "Die Grubertaler",
    "singer": "Silvio"
  },
  {
    "title": "Boarisch-Medley",
    "artist": "Diverse Interpreten",
    "singer": "Didi"
  },
  {
    "title": "Born to Be Wild",
    "artist": "Steppenwolf",
    "singer": "Alex"
  },
  {
    "title": "Braungebrannte Haut",
    "artist": "Nik P.",
    "singer": "Didi"
  },
  {
    "title": "Breakfast at Tiffany's",
    "artist": "Deep Blue Something",
    "singer": "Alex"
  },
  {
    "title": "Brenna tuat's guat",
    "artist": "Hubert von Goisern",
    "singer": "Didi oder Alex"
  },
  {
    "title": "Bubi, Bubi, noch einmal",
    "artist": "Klaus & Ferdl",
    "singer": "Silvio"
  },
  {
    "title": "Budapest",
    "artist": "George Ezra",
    "singer": "Alex"
  },
  {
    "title": "Buffalo Soldier",
    "artist": "Bob Marley & The Wailers",
    "singer": "Alex"
  },
  {
    "title": "Bummerl (Ana hat immer das Bummerl",
    "artist": "Horst Chmela)",
    "singer": "Silvio"
  },
  {
    "title": "Bungalow in Santa Nirgendwo",
    "artist": "Ibo",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Burgenländerin",
    "artist": "Diverse Interpreten",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Butterfly",
    "artist": "Danyel Gérard",
    "singer": "Didi"
  },
  {
    "title": "By the Rivers of Babylon",
    "artist": "Boney M.",
    "singer": "Didi"
  },
  {
    "title": "C'mon Let's Go",
    "artist": "Los Lobos",
    "singer": "Didi"
  },
  {
    "title": "Call Me the Breeze",
    "artist": "Eric Clapton",
    "singer": "Didi"
  },
  {
    "title": "Can’t Help Falling in Love",
    "artist": "Elvis Presley",
    "singer": "Didi"
  },
  {
    "title": "Candida",
    "artist": "Bata Illic (deutsche Version; Original: Dawn)",
    "singer": "Didi"
  },
  {
    "title": "Cervelat",
    "artist": "Stefan Roos",
    "singer": "Didi"
  },
  {
    "title": "Chameleon",
    "artist": "Culture Club",
    "singer": "Didi"
  },
  {
    "title": "Ciao d'amore",
    "artist": "Klostertaler",
    "singer": "Didi"
  },
  {
    "title": "Coco",
    "artist": "Wolfgang Petry",
    "singer": "Didi"
  },
  {
    "title": "Coco Jamboo",
    "artist": "Mr. President",
    "singer": "Didi oder Alex"
  },
  {
    "title": "Codo",
    "artist": "DÖF",
    "singer": "Silvio"
  },
  {
    "title": "Columbo",
    "artist": "Wanda",
    "singer": "Didi"
  },
  {
    "title": "Come On Let's Dance",
    "artist": "Nik P.",
    "singer": "Didi"
  },
  {
    "title": "Comment ça va",
    "artist": "The Shorts",
    "singer": "Didi"
  },
  {
    "title": "Connie-Francis-Medley",
    "artist": "Connie Francis",
    "singer": "Silvio"
  },
  {
    "title": "Coole Drinks und heiße Mädchen",
    "artist": "De Boore",
    "singer": "Silvio"
  },
  {
    "title": "Cordula Grün",
    "artist": "Josh.",
    "singer": "Didi"
  },
  {
    "title": "Cotton Eye Joe",
    "artist": "Rednex",
    "singer": "Didi oder Alex"
  },
  {
    "title": "Cotton Fields",
    "artist": "Creedence Clearwater Revival",
    "singer": "Didi"
  },
  {
    "title": "Cowboy und Indianer",
    "artist": "Olaf Henning",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Crazy Little Thing Called Love",
    "artist": "Queen",
    "singer": "Didi"
  },
  {
    "title": "Dafür mach ma Musik",
    "artist": "Schürzenjäger",
    "singer": "Didi"
  },
  {
    "title": "Dahoam is dahoam",
    "artist": "Schürzenjäger",
    "singer": "Didi"
  },
  {
    "title": "Danza Kuduro",
    "artist": "Don Omar feat. Lucenzo",
    "singer": "Alex"
  },
  {
    "title": "Darling",
    "artist": "Fantasy",
    "singer": "Didi"
  },
  {
    "title": "Das alte Haus von Rocky Docky",
    "artist": "Bruce Low (deutsche Fassung)",
    "singer": "Silvio"
  },
  {
    "title": "Das Beste",
    "artist": "Silbermond",
    "singer": "Didi"
  },
  {
    "title": "Das Leben tanzt Sirtaki",
    "artist": "KLUBBB3 (Referenzfassung)",
    "singer": "Didi"
  },
  {
    "title": "Das rote Pferd",
    "artist": "Markus Becker",
    "singer": "Silvio"
  },
  {
    "title": "De alt Ma",
    "artist": "ChueLee",
    "singer": "Didi"
  },
  {
    "title": "Deine blauen Augen",
    "artist": "Christoff",
    "singer": "Didi"
  },
  {
    "title": "Deine Spuren im Sand",
    "artist": "Howard Carpendale",
    "singer": "Didi"
  },
  {
    "title": "Dem Land Tirol die Treue",
    "artist": "Diverse Interpreten",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Depperter Bua",
    "artist": "Horst Chmela",
    "singer": "Didi"
  },
  {
    "title": "Der alte Jäger",
    "artist": "Kastelruther Spatzen",
    "singer": "Didi"
  },
  {
    "title": "Der letzte Sirtaki",
    "artist": "Rex Gildo",
    "singer": "Didi"
  },
  {
    "title": "Der liebe Gott muss ein Tiroler sein",
    "artist": "Alpentrio Tirol",
    "singer": "Didi"
  },
  {
    "title": "Der Paul und sein Gaul",
    "artist": "Goldried Quintett",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Der Teufel und der junge Mann",
    "artist": "Chaos Team (Referenzaufnahme)",
    "singer": "Silvio"
  },
  {
    "title": "Der wilde, wilde Westen",
    "artist": "Truck Stop",
    "singer": "Didi"
  },
  {
    "title": "Dich zu lieben",
    "artist": "Roland Kaiser",
    "singer": "Didi"
  },
  {
    "title": "Die Blume aus dem Gemeindebau",
    "artist": "Wolfgang Ambros",
    "singer": "Alex"
  },
  {
    "title": "Die Fischer von San Juan",
    "artist": "Tommy Steiner",
    "singer": "Didi"
  },
  {
    "title": "Die Fischerin vom Bodensee",
    "artist": "Friesenmusikanten (Referenzfassung)",
    "singer": "Silvio"
  },
  {
    "title": "Die immer lacht",
    "artist": "Kerstin Ott / Stereoact feat. Kerstin Ott",
    "singer": "Didi"
  },
  {
    "title": "Die kleine Kneipe",
    "artist": "Peter Alexander",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Die Lady und der Tramp",
    "artist": "Truck Stop",
    "singer": "Didi"
  },
  {
    "title": "Die rote Sonne von Barbados",
    "artist": "Die Flippers",
    "singer": "Didi"
  },
  {
    "title": "Dini Seel la bambala la",
    "artist": "Partyhelden",
    "singer": "Didi"
  },
  {
    "title": "Do You Speak English?",
    "artist": "Liane & Reiner Kirsten (Referenzfassung)",
    "singer": "Didi"
  },
  {
    "title": "Does Your Mother Know",
    "artist": "ABBA",
    "singer": "Didi"
  },
  {
    "title": "Dolce Vita",
    "artist": "Ryan Paris",
    "singer": "Didi"
  },
  {
    "title": "Don’t Be Cruel",
    "artist": "Elvis Presley",
    "singer": "Didi"
  },
  {
    "title": "Don’t Say No",
    "artist": "Dew Mitch (Hansi Dujmic)",
    "singer": "Didi"
  },
  {
    "title": "Dorfkind",
    "artist": "Dorfrocker (Midiland-Referenz)",
    "singer": "Silvio"
  },
  {
    "title": "Drob'n auf'm Berg",
    "artist": "Die jungen Zillertaler",
    "singer": "Didi"
  },
  {
    "title": "Du bist der helle Wahnsinn",
    "artist": "Amigos",
    "singer": "Didi"
  },
  {
    "title": "Du bist keine Mona Lisa",
    "artist": "Dirk Busch (Referenzfassung)",
    "singer": "Didi"
  },
  {
    "title": "Du bist mein Glück",
    "artist": "Matthias Reim",
    "singer": "Didi"
  },
  {
    "title": "Du bist wie die Sterne so schön",
    "artist": "Calimeros",
    "singer": "Didi"
  },
  {
    "title": "Du entschuldige, i kenn di",
    "artist": "Peter Cornelius",
    "singer": "Didi oder Silvio oder Alex"
  },
  {
    "title": "Du hast mich tausendmal belogen",
    "artist": "Andrea Berg",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Du kannst nicht immer 17 sein",
    "artist": "Chris Roberts",
    "singer": "Didi"
  },
  {
    "title": "Du trägst keine Liebe in dir",
    "artist": "Echt",
    "singer": "Didi"
  },
  {
    "title": "Ein anderer Duft",
    "artist": "Fantasy",
    "singer": "Didi"
  },
  {
    "title": "Ein Bett im Kornfeld",
    "artist": "Jürgen Drews",
    "singer": "Didi"
  },
  {
    "title": "Ein Stern",
    "artist": "DJ Ötzi & Nik P. (MIDI-Referenz)",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Ein weißes Boot",
    "artist": "Fantasy",
    "singer": "Didi"
  },
  {
    "title": "Eine Herde weißer Schafe",
    "artist": "Die fidelen Mölltaler",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Eine neue Liebe ist wie ein neues Leben",
    "artist": "Jürgen Marcus",
    "singer": "Didi"
  },
  {
    "title": "Eine weiße Rose",
    "artist": "Kastelruther Spatzen",
    "singer": "Didi"
  },
  {
    "title": "Einsamer Hirte",
    "artist": "Instrumental (ohne Gesang)",
    "singer": "Didi"
  },
  {
    "title": "Endstation Sehnsucht",
    "artist": "Fantasy",
    "singer": "Didi"
  },
  {
    "title": "Engel",
    "artist": "Rammstein",
    "singer": "Alex"
  },
  {
    "title": "Ententanz",
    "artist": "Frank Zander",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Entre dos Tierras",
    "artist": "Héroes del Silencio",
    "singer": "Alex"
  },
  {
    "title": "Es geht mir gut",
    "artist": "Marius Müller-Westernhagen",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Es hängt ein Pferdehalfter an der Wand",
    "artist": "Ronny",
    "singer": "Didi"
  },
  {
    "title": "Es war keine so wie du",
    "artist": "Cliff Richard",
    "singer": "Didi"
  },
  {
    "title": "Es war nix",
    "artist": "John Fox Band",
    "singer": "Didi"
  },
  {
    "title": "Everything I Own",
    "artist": "Boy George",
    "singer": "Didi"
  },
  {
    "title": "Ewigi Liebi",
    "artist": "Mash",
    "singer": "Didi"
  },
  {
    "title": "Expresso & Tschianti",
    "artist": "Josh.",
    "singer": "Didi oder Alex"
  },
  {
    "title": "Fiesta Mexicana",
    "artist": "Rex Gildo",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Flames of Love",
    "artist": "Fancy",
    "singer": "Didi"
  },
  {
    "title": "Fliege mit mir in die Heimat",
    "artist": "Kastelruther Spatzen",
    "singer": "Didi"
  },
  {
    "title": "Fliegerlied",
    "artist": "Tim Toupet",
    "singer": "Didi oder Silvio oder Alex"
  },
  {
    "title": "Folsom Prison Blues",
    "artist": "Johnny Cash",
    "singer": "Didi"
  },
  {
    "title": "For Whom the Bell Tolls",
    "artist": "Metallica",
    "singer": "Alex"
  },
  {
    "title": "Franz der Maurerg’sell",
    "artist": "Original Oberkrainer",
    "singer": "Silvio"
  },
  {
    "title": "Frau Meier hat gelbe Unterhosen an",
    "artist": "Original Alpenland Quintett",
    "singer": "Silvio"
  },
  {
    "title": "Fürstenfeld",
    "artist": "STS",
    "singer": "Didi oder Silvio oder Alex"
  },
  {
    "title": "Geboren um dich zu lieben",
    "artist": "Nik P.",
    "singer": "Didi"
  },
  {
    "title": "Geh Alte, schau mi net so deppert an",
    "artist": "Die jungen Zillertaler",
    "singer": "Didi"
  },
  {
    "title": "Geh doch",
    "artist": "Howard Carpendale",
    "singer": "Didi"
  },
  {
    "title": "Geiles Leben",
    "artist": "Glasperlenspiel",
    "singer": "Didi"
  },
  {
    "title": "Gloria",
    "artist": "Nik P.",
    "singer": "Didi"
  },
  {
    "title": "Gö, du bleibst heut Nacht bei mir",
    "artist": "STS",
    "singer": "Didi oder Silvio oder Alex"
  },
  {
    "title": "Goggaler",
    "artist": "Horst Mehler",
    "singer": "Didi"
  },
  {
    "title": "Good Luck Charm",
    "artist": "Elvis Presley",
    "singer": "Didi"
  },
  {
    "title": "Griechischer Wein",
    "artist": "Udo Jürgens",
    "singer": "Didi oder Silvio oder Alex"
  },
  {
    "title": "Großvater",
    "artist": "STS",
    "singer": "Didi oder Alex"
  },
  {
    "title": "Grüezi wohl, Frau Stirnimaa",
    "artist": "Diverse Interpreten",
    "singer": "Didi"
  },
  {
    "title": "Grüne Tannen",
    "artist": "Schürzenjäger",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Habanero",
    "artist": "Musikapostel (Referenzaufnahme)",
    "singer": "Didi"
  },
  {
    "title": "Hallelujah",
    "artist": "Klostertaler / Leonard Cohen",
    "singer": "Didi"
  },
  {
    "title": "Halt mich",
    "artist": "Herbert Grönemeyer",
    "singer": "Didi"
  },
  {
    "title": "Ham kummst",
    "artist": "Seiler und Speer",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Hände zum Himmel",
    "artist": "Kolibris",
    "singer": "Didi"
  },
  {
    "title": "Have You Ever Seen the Rain",
    "artist": "Creedence Clearwater Revival",
    "singer": "Didi"
  },
  {
    "title": "Heast as net",
    "artist": "Hubert von Goisern",
    "singer": "Alex"
  },
  {
    "title": "Heidi",
    "artist": "ChueLee (Rockversion)",
    "singer": "Didi"
  },
  {
    "title": "Hello Again",
    "artist": "Howard Carpendale",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Hello Josephine",
    "artist": "Truck Stop (gespielte Fassung)",
    "singer": "Didi"
  },
  {
    "title": "Hello Mary Lou",
    "artist": "Ricky Nelson",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Her mit meinen Hennen",
    "artist": "Diverse Interpreten (Referenz: Der Gockel – Horst Chmela)",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Hey Diandl",
    "artist": "Marc Pircher",
    "singer": "Didi"
  },
  {
    "title": "Hey Jude",
    "artist": "The Beatles",
    "singer": "Didi"
  },
  {
    "title": "Hey Nachbarin",
    "artist": "Alpenland Quintett (Referenzaufnahme)",
    "singer": "Didi"
  },
  {
    "title": "Highway to Hell",
    "artist": "AC/DC",
    "singer": "Didi oder Alex"
  },
  {
    "title": "Hillbilly Country Lilly",
    "artist": "Truck Stop",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Himbeereis zum Frühstück",
    "artist": "Hoffmann & Hoffmann",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Holzmichel",
    "artist": "Diverse Interpreten",
    "singer": "Silvio"
  },
  {
    "title": "Hot Stuff",
    "artist": "Donna Summer",
    "singer": "Didi"
  },
  {
    "title": "Howard-Carpendale-Medley",
    "artist": "Howard Carpendale (Originaltitel des Medleys)",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Hulapalu",
    "artist": "Andreas Gabalier",
    "singer": "Didi oder Alex"
  },
  {
    "title": "Hundert Leben",
    "artist": "Johannes Oerding",
    "singer": "Didi"
  },
  {
    "title": "Hüttenliesel",
    "artist": "Diverse Interpreten",
    "singer": "Silvio"
  },
  {
    "title": "Hymn",
    "artist": "Barclay James Harvest",
    "singer": "Didi"
  },
  {
    "title": "I Am from Austria",
    "artist": "Rainhard Fendrich",
    "singer": "Didi oder Silvio oder Alex"
  },
  {
    "title": "I Don't Want to Talk About It",
    "artist": "Rod Stewart",
    "singer": "Didi"
  },
  {
    "title": "I Gotta Feeling",
    "artist": "The Black Eyed Peas",
    "singer": "Alex"
  },
  {
    "title": "I komm heut Nacht auf a Busserl zu dir",
    "artist": "Schürzenjäger",
    "singer": "Didi"
  },
  {
    "title": "I Love Rock 'n' Roll",
    "artist": "Joan Jett",
    "singer": "Didi"
  },
  {
    "title": "I Need Your Love Tonight",
    "artist": "Elvis Presley",
    "singer": "Didi"
  },
  {
    "title": "I Shot the Sheriff",
    "artist": "Bob Marley & The Wailers",
    "singer": "Alex"
  },
  {
    "title": "I sing a Liad für di",
    "artist": "Andreas Gabalier",
    "singer": "Didi oder Alex"
  },
  {
    "title": "I Walk the Line",
    "artist": "Johnny Cash",
    "singer": "Didi"
  },
  {
    "title": "I Want You to Want Me",
    "artist": "Cheap Trick",
    "singer": "Didi"
  },
  {
    "title": "I wü nur zruck zu dir (Hallo Klaus)",
    "artist": "Nickerbocker & Biene",
    "singer": "Didi"
  },
  {
    "title": "I'd Love You to Want Me",
    "artist": "Lobo",
    "singer": "Didi"
  },
  {
    "title": "I'm on Fire",
    "artist": "Bruce Springsteen",
    "singer": "Didi"
  },
  {
    "title": "Ich bau dir ein Schloss",
    "artist": "Jürgen Drews",
    "singer": "Didi"
  },
  {
    "title": "Ich denk’ an Rhodos",
    "artist": "Oliver Haidt",
    "singer": "Didi"
  },
  {
    "title": "Ich fühl wie du",
    "artist": "Peter Maffay",
    "singer": "Silvio"
  },
  {
    "title": "Ich möcht’ der Knopf an deiner Bluse sein",
    "artist": "Bata Illic",
    "singer": "Didi"
  },
  {
    "title": "Ich möcht' so gern Dave Dudley hör'n",
    "artist": "Truck Stop",
    "singer": "Didi"
  },
  {
    "title": "Ich sterbe nicht nochmal",
    "artist": "Nino de Angelo",
    "singer": "Didi"
  },
  {
    "title": "Ich war nie ein Casanova",
    "artist": "White Stars",
    "singer": "Didi"
  },
  {
    "title": "Ich war noch niemals in New York",
    "artist": "Udo Jürgens",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Ich will sie immer noch (sie trinkt und raucht zuviel)",
    "artist": "Atlantis",
    "singer": "Didi"
  },
  {
    "title": "Im Wagen vor mir",
    "artist": "Henry Valentino und Uschi",
    "singer": "Didi und Silvio"
  },
  {
    "title": "Irgendwann bleib i dann dort",
    "artist": "STS",
    "singer": "Didi oder Alex"
  },
  {
    "title": "Is This the Way to Amarillo",
    "artist": "Tony Christie",
    "singer": "Didi"
  },
  {
    "title": "Islands in the Stream",
    "artist": "Kenny Rogers & Dolly Parton",
    "singer": "Didi"
  },
  {
    "title": "It's a Heartache",
    "artist": "Bonnie Tyler",
    "singer": "Didi"
  },
  {
    "title": "It's a Real Good Feeling",
    "artist": "Peter Kent",
    "singer": "Didi"
  },
  {
    "title": "It’s My Life",
    "artist": "Bon Jovi",
    "singer": "Alex"
  },
  {
    "title": "It's Raining Again",
    "artist": "Supertramp",
    "singer": "Didi"
  },
  {
    "title": "Jägerball",
    "artist": "Diverse Interpreten",
    "singer": "Silvio"
  },
  {
    "title": "Jailhouse Rock",
    "artist": "Elvis Presley",
    "singer": "Didi"
  },
  {
    "title": "Jeans On",
    "artist": "David Dundas",
    "singer": "Didi"
  },
  {
    "title": "Jerusalema",
    "artist": "Master KG",
    "singer": "Didi"
  },
  {
    "title": "Jessica",
    "artist": "Wolfgang Petry (Referenzfassung)",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Joana",
    "artist": "Roland Kaiser",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Jolene",
    "artist": "The BossHoss",
    "singer": "Didi"
  },
  {
    "title": "Jugadjohr",
    "artist": "Krauthobel",
    "singer": "Didi"
  },
  {
    "title": "Junge, komm bald wieder",
    "artist": "Freddy Quinn",
    "singer": "Didi"
  },
  {
    "title": "Kalt und kälter",
    "artist": "STS",
    "singer": "Alex"
  },
  {
    "title": "Kastelruther Spatzen Potpourri",
    "artist": "Kastelruther Spatzen",
    "singer": "Silvio"
  },
  {
    "title": "Katharina",
    "artist": "Mountain Crew",
    "singer": "Silvio"
  },
  {
    "title": "Keep On Smiling",
    "artist": "Andy Borg (deutsche Version; Original James Lloyd)",
    "singer": "Didi"
  },
  {
    "title": "Kiss Me Quick",
    "artist": "Elvis Presley",
    "singer": "Didi"
  },
  {
    "title": "Kleine Eva",
    "artist": "Die Flippers",
    "singer": "Didi"
  },
  {
    "title": "Kleine Sonja",
    "artist": "Die Flippers",
    "singer": "Didi"
  },
  {
    "title": "Knockin' on Heaven's Door",
    "artist": "Bob Dylan",
    "singer": "Didi"
  },
  {
    "title": "Koa Hiatamadl",
    "artist": "Hubert von Goisern",
    "singer": "Alex"
  },
  {
    "title": "Komet",
    "artist": "Udo Lindenberg & Apache 207",
    "singer": "Didi"
  },
  {
    "title": "Kufsteiner Lied",
    "artist": "Diverse Interpreten",
    "singer": "Didi"
  },
  {
    "title": "L'unica donna per me",
    "artist": "Alan Sorrenti",
    "singer": "Didi"
  },
  {
    "title": "La Bamba",
    "artist": "Los Lobos",
    "singer": "Didi"
  },
  {
    "title": "Lay Down Sally",
    "artist": "Eric Clapton",
    "singer": "Didi"
  },
  {
    "title": "Lay Lo Lay",
    "artist": "Rosanna Rocci",
    "singer": "Didi"
  },
  {
    "title": "Layla",
    "artist": "DJ Robin & Schürze",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Let Your Love Flow",
    "artist": "Bellamy Brothers",
    "singer": "Didi"
  },
  {
    "title": "Let's Twist Again",
    "artist": "Chubby Checker",
    "singer": "Didi"
  },
  {
    "title": "Leuchtturm",
    "artist": "Nena / The BossHoss",
    "singer": "Didi"
  },
  {
    "title": "Lieb mich ein letztes Mal",
    "artist": "Roland Kaiser",
    "singer": "Didi"
  },
  {
    "title": "Liebeskummer lohnt sich nicht",
    "artist": "Siw Malmkvist",
    "singer": "Silvio"
  },
  {
    "title": "Life Is for Living",
    "artist": "Barclay James Harvest",
    "singer": "Didi"
  },
  {
    "title": "Lodi",
    "artist": "Creedence Clearwater Revival",
    "singer": "Didi"
  },
  {
    "title": "Logo Logo",
    "artist": "Zillertaler Schürzenjäger",
    "singer": "Silvio"
  },
  {
    "title": "Lotusblume",
    "artist": "Die Flippers",
    "singer": "Didi"
  },
  {
    "title": "Love Is in the Air",
    "artist": "John Paul Young",
    "singer": "Didi oder Alex"
  },
  {
    "title": "Lovers Live Longer",
    "artist": "Bellamy Brothers",
    "singer": "Didi"
  },
  {
    "title": "Lucille",
    "artist": "Michael Holm",
    "singer": "Didi"
  },
  {
    "title": "Lustiger Holzhackerbuam",
    "artist": "Diverse Interpreten",
    "singer": "Silvio"
  },
  {
    "title": "Macarena",
    "artist": "Los del Río",
    "singer": "Didi"
  },
  {
    "title": "Macho Macho",
    "artist": "Rainhard Fendrich",
    "singer": "Didi oder Silvio oder Alex"
  },
  {
    "title": "Major Tom",
    "artist": "Peter Schilling",
    "singer": "Silvio"
  },
  {
    "title": "Mama Laudaaa",
    "artist": "Almklausi",
    "singer": "Didi"
  },
  {
    "title": "Mamatschi",
    "artist": "Heintje",
    "singer": "Didi"
  },
  {
    "title": "Mamma Maria",
    "artist": "Ricchi e Poveri",
    "singer": "Alex"
  },
  {
    "title": "Mamma Maria (deutsch)",
    "artist": "Diana Sorbello",
    "singer": "Silvio"
  },
  {
    "title": "Mamy Blue",
    "artist": "Pop-Tops",
    "singer": "Didi"
  },
  {
    "title": "Märchenprinz",
    "artist": "EAV",
    "singer": "Alex"
  },
  {
    "title": "Marie",
    "artist": "Alle Achtung",
    "singer": "Didi"
  },
  {
    "title": "Marie, der letzte Tanz",
    "artist": "Rex Gildo",
    "singer": "Didi"
  },
  {
    "title": "Marie, Marie",
    "artist": "Shakin’ Stevens",
    "singer": "Didi"
  },
  {
    "title": "Marina",
    "artist": "Rocco Granata",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Marmor, Stein und Eisen bricht",
    "artist": "Drafi Deutscher",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Mein Tuut Tuut",
    "artist": "Leinemann (MIDI-Referenz)",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Melancholie",
    "artist": "Bambis",
    "singer": "Didi"
  },
  {
    "title": "Mellauerlied",
    "artist": "Diverse Interpreten",
    "singer": "Silvio"
  },
  {
    "title": "Memphis, Tennessee",
    "artist": "Elvis Presley",
    "singer": "Didi"
  },
  {
    "title": "Mendocino",
    "artist": "Michael Holm",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Michaela",
    "artist": "Bata Illic",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Midlife Crisis",
    "artist": "Rainhard Fendrich",
    "singer": "Didi"
  },
  {
    "title": "Mir san a bayrische Band",
    "artist": "Spider Murphy Gang",
    "singer": "Didi"
  },
  {
    "title": "Mississippi",
    "artist": "Pussycat",
    "singer": "Didi"
  },
  {
    "title": "Mit 66 Jahren",
    "artist": "Udo Jürgens",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Mon Amour",
    "artist": "Hecht",
    "singer": "Didi"
  },
  {
    "title": "More of You",
    "artist": "Bellamy Brothers",
    "singer": "Didi"
  },
  {
    "title": "Movie Star",
    "artist": "Harpo",
    "singer": "Didi"
  },
  {
    "title": "My Hometown",
    "artist": "Bruce Springsteen",
    "singer": "Didi"
  },
  {
    "title": "My Way",
    "artist": "Frank Sinatra",
    "singer": "Didi"
  },
  {
    "title": "Na endlich du",
    "artist": "Die Paldauer",
    "singer": "Didi"
  },
  {
    "title": "Nachts, wenn alles schläft",
    "artist": "Howard Carpendale",
    "singer": "Didi"
  },
  {
    "title": "Narcotic",
    "artist": "Liquido",
    "singer": "Alex"
  },
  {
    "title": "Nichts von alledem",
    "artist": "Wolfgang Petry",
    "singer": "Didi"
  },
  {
    "title": "Nockalm-Medley",
    "artist": "Nockalm Quintett",
    "singer": "Didi"
  },
  {
    "title": "Nothing Else Matters",
    "artist": "Metallica",
    "singer": "Alex"
  },
  {
    "title": "Nur ein Bild von dir",
    "artist": "Die Bambis",
    "singer": "Didi"
  },
  {
    "title": "Octopus (100.000 Hände)",
    "artist": "Mountain Crew",
    "singer": "Didi"
  },
  {
    "title": "Oh Boy",
    "artist": "Los Lobos",
    "singer": "Didi"
  },
  {
    "title": "Oh Katharina",
    "artist": "Cöllner (Midiland-Referenz)",
    "singer": "Silvio"
  },
  {
    "title": "Oh My Darling",
    "artist": "Ronny",
    "singer": "Didi"
  },
  {
    "title": "Oh No No",
    "artist": "Bernie Paul",
    "singer": "Didi"
  },
  {
    "title": "Ohne dich (schlaf ich heut Nacht nicht ein)",
    "artist": "Münchener Freiheit",
    "singer": "Didi"
  },
  {
    "title": "Oma so lieb",
    "artist": "Heintje",
    "singer": "Didi"
  },
  {
    "title": "On the Road Again",
    "artist": "Willie Nelson",
    "singer": "Didi"
  },
  {
    "title": "One Way Ticket",
    "artist": "Eruption",
    "singer": "Didi"
  },
  {
    "title": "Ouzo",
    "artist": "Vincent Gross",
    "singer": "Didi"
  },
  {
    "title": "Panorama",
    "artist": "ChueLee",
    "singer": "Didi"
  },
  {
    "title": "Patrona Bavariae",
    "artist": "Original Naabtal Duo",
    "singer": "Didi"
  },
  {
    "title": "Perfect",
    "artist": "Ed Sheeran",
    "singer": "Didi oder Alex"
  },
  {
    "title": "Petra Sturzenegger",
    "artist": "Stubete Gäng (Referenzaufnahme)",
    "singer": "Didi"
  },
  {
    "title": "Pfiati Gott Elisabeth",
    "artist": "Spider Murphy Gang",
    "singer": "Silvio"
  },
  {
    "title": "Pinocchio",
    "artist": "Diverse Interpreten",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Polonäse",
    "artist": "Diverse Interpreten",
    "singer": "Silvio"
  },
  {
    "title": "Principessa",
    "artist": "Seiler und Speer",
    "singer": "Didi"
  },
  {
    "title": "Proud Mary",
    "artist": "Creedence Clearwater Revival",
    "singer": "Didi"
  },
  {
    "title": "Pure Lust am Leben",
    "artist": "Geier Sturzflug",
    "singer": "Didi"
  },
  {
    "title": "Que Sera, Sera",
    "artist": "Doris Day (Referenz)",
    "singer": "Didi"
  },
  {
    "title": "Ramona",
    "artist": "Blue Diamonds",
    "singer": "Didi"
  },
  {
    "title": "Regenbogenfarben",
    "artist": "Kerstin Ott",
    "singer": "Didi"
  },
  {
    "title": "Resi, i hol di mit mei’m Traktor ab",
    "artist": "Troglauer Buam",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Return to Sender",
    "artist": "Elvis Presley",
    "singer": "Didi"
  },
  {
    "title": "Ring of Fire",
    "artist": "Johnny Cash",
    "singer": "Didi oder Alex"
  },
  {
    "title": "Rock mi",
    "artist": "voXXclub",
    "singer": "Didi"
  },
  {
    "title": "Rockin’ All Over the World",
    "artist": "Status Quo",
    "singer": "Didi"
  },
  {
    "title": "Rot sind die Rosen",
    "artist": "Semino Rossi",
    "singer": "Didi"
  },
  {
    "title": "Rote Lippen soll man küssen",
    "artist": "Cliff Richard",
    "singer": "Silvio"
  },
  {
    "title": "Ruaf mi net an",
    "artist": "Georg Danzer",
    "singer": "Alex"
  },
  {
    "title": "Sag dankeschön mit roten Rosen",
    "artist": "Friesenmusikanten (Referenzfassung)",
    "singer": "Didi"
  },
  {
    "title": "Sag mir quando, sag mir wann",
    "artist": "Dieter Thomas Kuhn (Midiland-Referenz)",
    "singer": "Silvio"
  },
  {
    "title": "Samstag Nacht",
    "artist": "Howard Carpendale",
    "singer": "Didi"
  },
  {
    "title": "Sandlerkönig Eberhard",
    "artist": "EAV",
    "singer": "Alex"
  },
  {
    "title": "Santa Lucia by Night",
    "artist": "George Baker Selection",
    "singer": "Didi"
  },
  {
    "title": "Santa Maria",
    "artist": "Roland Kaiser",
    "singer": "Didi"
  },
  {
    "title": "Sauseschritt",
    "artist": "Diverse Interpreten",
    "singer": "Silvio"
  },
  {
    "title": "Schatzi, schenk mir ein Foto",
    "artist": "Mickie Krause",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Schau mal herein",
    "artist": "Bernd Clüver und Marion Maerz",
    "singer": "Silvio"
  },
  {
    "title": "Schenk mir diese eine Nacht",
    "artist": "Brunner & Brunner",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Schickeria",
    "artist": "Spider Murphy Gang",
    "singer": "Didi oder Silvio oder Alex"
  },
  {
    "title": "Schifoan",
    "artist": "Wolfgang Ambros",
    "singer": "Didi oder Alex"
  },
  {
    "title": "Schlümpfe",
    "artist": "Vater Abraham",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Schneewalzer",
    "artist": "Diverse Interpreten",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Schönes Mädchen aus Arcadia",
    "artist": "Demis Roussos",
    "singer": "Didi"
  },
  {
    "title": "Schornsteinfeger",
    "artist": "Die Ladiner",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Schrei nach Liebe",
    "artist": "Die Ärzte",
    "singer": "Didi"
  },
  {
    "title": "Schutzengel",
    "artist": "Florian Silbereisen & Marco Schuitmaker",
    "singer": "Didi"
  },
  {
    "title": "Schwan",
    "artist": "Gölä",
    "singer": "Didi"
  },
  {
    "title": "Schwarze Natascha",
    "artist": "Peter Wackel",
    "singer": "Didi"
  },
  {
    "title": "Schwarze Rose, Rosemarie",
    "artist": "Die Flippers",
    "singer": "Silvio"
  },
  {
    "title": "Schwarzes Gold",
    "artist": "Peter Alexander",
    "singer": "Didi"
  },
  {
    "title": "Seemann, lass das Träumen",
    "artist": "Lolita (Midiland-Referenz)",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Segel im Wind",
    "artist": "Peter Cornelius",
    "singer": "Didi oder Alex"
  },
  {
    "title": "Seite an Seite",
    "artist": "Christina Stürmer",
    "singer": "Didi"
  },
  {
    "title": "Sempre, sempre",
    "artist": "Al Bano & Romina Power",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Sha La La, I Love You",
    "artist": "Die Flippers",
    "singer": "Didi"
  },
  {
    "title": "Shoppin’ Around",
    "artist": "Elvis Presley",
    "singer": "Didi"
  },
  {
    "title": "Sierra Madre",
    "artist": "Zillertaler Schürzenjäger",
    "singer": "Didi"
  },
  {
    "title": "Simply the Best",
    "artist": "Tina Turner",
    "singer": "Didi"
  },
  {
    "title": "Singing the Blues",
    "artist": "Guy Mitchell",
    "singer": "Didi"
  },
  {
    "title": "Skandal im Sperrbezirk",
    "artist": "Spider Murphy Gang",
    "singer": "Didi oder Silvio oder Alex"
  },
  {
    "title": "Smoke on the Water",
    "artist": "Deep Purple",
    "singer": "Didi oder Alex"
  },
  {
    "title": "So bist du",
    "artist": "Peter Maffay",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "So liab hob i di",
    "artist": "Andreas Gabalier",
    "singer": "Didi"
  },
  {
    "title": "So soll es bleiben",
    "artist": "Ich + Ich",
    "singer": "Didi"
  },
  {
    "title": "Solo por ti",
    "artist": "Peter Kent und Luisa Fernández",
    "singer": "Didi"
  },
  {
    "title": "Some Broken Hearts Never Mend",
    "artist": "Telly Savalas",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Some Girls",
    "artist": "Racey",
    "singer": "Didi"
  },
  {
    "title": "Somethin’ Stupid",
    "artist": "Frank und Nancy Sinatra",
    "singer": "Didi"
  },
  {
    "title": "Spieglein, Spieglein",
    "artist": "Ibo",
    "singer": "Didi"
  },
  {
    "title": "Stand by Me",
    "artist": "Ben E. King",
    "singer": "Didi"
  },
  {
    "title": "Stand by Your Man",
    "artist": "Tammy Wynette (Referenzfassung)",
    "singer": "Didi"
  },
  {
    "title": "Steiners Chilbi",
    "artist": "Diverse Interpreten (Schweizer Volksmusik)",
    "singer": "Didi"
  },
  {
    "title": "Steirermen san very good",
    "artist": "Die Stoakogler",
    "singer": "Didi oder Silvio oder Alex"
  },
  {
    "title": "Sternenhimmel",
    "artist": "Hubert Kah",
    "singer": "Silvio oder Alex"
  },
  {
    "title": "Storm in My Heart",
    "artist": "Rockin’ Jukebox (Referenzaufnahme)",
    "singer": "Didi"
  },
  {
    "title": "Strada del Sole",
    "artist": "Rainhard Fendrich",
    "singer": "Alex"
  },
  {
    "title": "Strangers in the Night",
    "artist": "Frank Sinatra",
    "singer": "Didi"
  },
  {
    "title": "Stuck on You",
    "artist": "Elvis Presley",
    "singer": "Didi"
  },
  {
    "title": "Stumblin’ In",
    "artist": "Chris Norman & Suzi Quatro",
    "singer": "Didi"
  },
  {
    "title": "Summer of ’69",
    "artist": "Bryan Adams",
    "singer": "Didi oder Alex"
  },
  {
    "title": "Sunshine Reggae",
    "artist": "Laid Back",
    "singer": "Silvio"
  },
  {
    "title": "Surfin' USA",
    "artist": "The Beach Boys",
    "singer": "Didi"
  },
  {
    "title": "Suspicious Minds",
    "artist": "Elvis Presley",
    "singer": "Didi"
  },
  {
    "title": "Sweet Caroline",
    "artist": "DJ Ötzi",
    "singer": "Didi"
  },
  {
    "title": "Sweet Home Alabama",
    "artist": "Lynyrd Skynyrd",
    "singer": "Alex"
  },
  {
    "title": "Sweet Little Rehlein",
    "artist": "Andreas Gabalier",
    "singer": "Didi"
  },
  {
    "title": "Take It Easy, altes Haus",
    "artist": "Truck Stop",
    "singer": "Didi"
  },
  {
    "title": "Take Me Home, Country Roads",
    "artist": "John Denver",
    "singer": "Didi oder Alex"
  },
  {
    "title": "Tanz mit mir, Corinna",
    "artist": "Die Paldauer",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Tanze mit mir in den Morgen",
    "artist": "Christian König (Disco-Party-Mix) (Midiland-Referenz)",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Teddy Bear",
    "artist": "Elvis Presley",
    "singer": "Didi"
  },
  {
    "title": "The Dancin’ Cowboys",
    "artist": "Bellamy Brothers",
    "singer": "Didi"
  },
  {
    "title": "The Look",
    "artist": "Roxette",
    "singer": "Didi"
  },
  {
    "title": "The Rose",
    "artist": "Westlife (Version aus Homepage)",
    "singer": "Didi"
  },
  {
    "title": "The Scientist",
    "artist": "Coldplay",
    "singer": "Alex"
  },
  {
    "title": "The Spanish Night Is Over",
    "artist": "Engelbert",
    "singer": "Didi"
  },
  {
    "title": "The Wanderer",
    "artist": "Status Quo",
    "singer": "Didi oder Alex"
  },
  {
    "title": "There Goes My Everything",
    "artist": "Engelbert",
    "singer": "Didi"
  },
  {
    "title": "Ti amo",
    "artist": "Howard Carpendale (deutsche Version)",
    "singer": "Didi"
  },
  {
    "title": "Treat Me Nice",
    "artist": "Elvis Presley",
    "singer": "Didi"
  },
  {
    "title": "Tu",
    "artist": "Umberto Tozzi (Referenzfassung)",
    "singer": "Didi"
  },
  {
    "title": "Tulpen aus Amsterdam",
    "artist": "Version Heintje Simons",
    "singer": "Didi"
  },
  {
    "title": "Über den Wolken",
    "artist": "Reinhard Mey",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Über sieben Brücken musst du gehn",
    "artist": "Peter Maffay",
    "singer": "Didi"
  },
  {
    "title": "Udo-Jürgens-Medley",
    "artist": "Udo Jürgens",
    "singer": "Didi"
  },
  {
    "title": "Uf de Alpe obe",
    "artist": "ChueLee",
    "singer": "Didi"
  },
  {
    "title": "Und manchmal weinst du sicher ein paar Tränen",
    "artist": "Peter Alexander",
    "singer": "Didi"
  },
  {
    "title": "Vater unser",
    "artist": "Hanne Haller",
    "singer": "Didi"
  },
  {
    "title": "Verdammt lang her",
    "artist": "Andreas Gabalier",
    "singer": "Didi"
  },
  {
    "title": "Verdammt, ich lieb’ dich",
    "artist": "Matthias Reim",
    "singer": "Didi"
  },
  {
    "title": "Viva Colonia",
    "artist": "Höhner",
    "singer": "Didi"
  },
  {
    "title": "Viva la Vida",
    "artist": "Coldplay",
    "singer": "Alex"
  },
  {
    "title": "Vo Mello bis ge Schoppernau",
    "artist": "HMBC",
    "singer": "Didi"
  },
  {
    "title": "Vogel der Nacht",
    "artist": "DJ Ötzi (Midiland-Referenz)",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Vogulisi",
    "artist": "Matty Valentino",
    "singer": "Didi"
  },
  {
    "title": "Wackelkontakt",
    "artist": "Oimara",
    "singer": "Didi oder Alex"
  },
  {
    "title": "Wahnsinn",
    "artist": "Wolfgang Petry",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Wake Me Up",
    "artist": "Avicii",
    "singer": "Didi"
  },
  {
    "title": "Walking on Sunshine",
    "artist": "Katrina and the Waves",
    "singer": "Didi"
  },
  {
    "title": "Walzer Nummer 1",
    "artist": "Diverse Interpreten",
    "singer": "Silvio"
  },
  {
    "title": "Warum hast du nicht nein gesagt",
    "artist": "Roland Kaiser & Maite Kelly",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Warum nur",
    "artist": "Die fidelen Mölltaler",
    "singer": "Didi"
  },
  {
    "title": "Waterloo",
    "artist": "ABBA",
    "singer": "Didi"
  },
  {
    "title": "We Will Rock You",
    "artist": "Queen",
    "singer": "Didi oder Alex"
  },
  {
    "title": "Weil ich dich liebe",
    "artist": "Marius Müller-Westernhagen",
    "singer": "Silvio"
  },
  {
    "title": "Weiß der Geier",
    "artist": "Wolfgang Petry (Midiland-Referenz)",
    "singer": "Silvio"
  },
  {
    "title": "Weißt du, was du für mich bist?",
    "artist": "Amigos",
    "singer": "Didi"
  },
  {
    "title": "Weit, weit weg",
    "artist": "Hubert von Goisern",
    "singer": "Didi oder Alex"
  },
  {
    "title": "Wellerman",
    "artist": "Nathan Evans (Referenzfassung)",
    "singer": "Didi"
  },
  {
    "title": "Wer bringt dich nach Hause",
    "artist": "Nino de Angelo",
    "singer": "Didi"
  },
  {
    "title": "Westerland",
    "artist": "Die Ärzte",
    "singer": "Didi"
  },
  {
    "title": "Weu'st a Herz hast wia a Bergwerk",
    "artist": "Rainhard Fendrich",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Weus’d a Herz hast wia a Bergwerk",
    "artist": "Rainhard Fendrich",
    "singer": "Alex"
  },
  {
    "title": "What's Up",
    "artist": "4 Non Blondes",
    "singer": "Didi"
  },
  {
    "title": "Whatever You Want",
    "artist": "Status Quo",
    "singer": "Didi"
  },
  {
    "title": "Wickie",
    "artist": "Dieter Thomas Kuhn",
    "singer": "Silvio"
  },
  {
    "title": "Wieder alles im Griff",
    "artist": "Jürgen Drews",
    "singer": "Didi"
  },
  {
    "title": "Wilds Wossa",
    "artist": "Seer",
    "singer": "Didi"
  },
  {
    "title": "Willenlos",
    "artist": "Marius Müller-Westernhagen",
    "singer": "Didi oder Silvio"
  },
  {
    "title": "Wolfgang-Petry-Medley",
    "artist": "Wolfgang Petry",
    "singer": "Didi"
  },
  {
    "title": "Wunderschön",
    "artist": "Klubbb3",
    "singer": "Didi"
  },
  {
    "title": "YMCA",
    "artist": "Village People",
    "singer": "Didi oder Alex"
  },
  {
    "title": "You Got It",
    "artist": "Roy Orbison",
    "singer": "Didi"
  },
  {
    "title": "You Raise Me Up",
    "artist": "Secret Garden / Josh Groban",
    "singer": "Didi"
  },
  {
    "title": "You Shook Me All Night Long",
    "artist": "AC/DC",
    "singer": "Alex"
  },
  {
    "title": "Your Man",
    "artist": "Josh Turner",
    "singer": "Didi oder Alex"
  },
  {
    "title": "Zefix",
    "artist": "Chris Steger (Referenzfassung)",
    "singer": "Didi oder Alex"
  },
  {
    "title": "Zillertaler Hochzeitsmarsch",
    "artist": "Wildecker Herzbuben (Midiland-Referenz)",
    "singer": "Silvio"
  },
  {
    "title": "Zorba’s Dance",
    "artist": "Mikis Theodorakis (Komponist)",
    "singer": "Didi"
  },
  {
    "title": "Zuckerpuppe",
    "artist": "Andreas Gabalier",
    "singer": "Didi"
  },
  {
    "title": "Zwei kleine Italiener",
    "artist": "Connie Froboess (Midiland-Referenz)",
    "singer": "Silvio"
  },
  {
    "title": "Zwei rehbraune Augen",
    "artist": "Traditionell",
    "singer": "Didi"
  },
  {
    "title": "Verliebt in die Heimat",
    "artist": "Schürzenjäger",
    "singer": "Didi"
  },
  {
    "title": "Bubi, Bubi, noch einmal (Partyversion)",
    "artist": "Die jungen Zillertaler",
    "singer": "Didi"
  },
  {
    "title": "Josie",
    "artist": "Peter Maffay",
    "singer": "Didi"
  },
  {
    "title": "Caroline",
    "artist": "Status Quo",
    "singer": "Didi"
  },
  {
    "title": "Merry Christmas allerseits",
    "artist": "Udo Jürgens",
    "singer": "Didi"
  },
  {
    "title": "I Have a Dream",
    "artist": "ABBA",
    "singer": "Didi"
  },
  {
    "title": "Imagine",
    "artist": "Beatles (John Lennon)",
    "singer": "Didi"
  },
  {
    "title": "Let It Be",
    "artist": "The Beatles",
    "singer": "Didi"
  },
  {
    "title": "Country Roads (Après-Ski-Fassung)",
    "artist": "Hermes House Band",
    "singer": "Didi oder Alex"
  },
  {
    "title": "Que Sera, Sera (Partyversion)",
    "artist": "Hermes House Band",
    "singer": "Didi"
  }
];

// Astro erstellt die öffentliche Liste beim Build. Die geplante Veröffentlichung
// am 1. Jänner baut die Website nach dem Freischalttermin erneut.
const alexFreigabe = Date.parse('2027-01-01T00:00:00+01:00');
const alexSichtbar = Date.now() >= alexFreigabe;

export const repertoire = songs
  .map((song) => ({
    ...song,
    singer: alexSichtbar
      ? song.singer
      : song.singer.split(' oder ').filter((name) => name !== 'Alex').join(' oder '),
  }))
  .sort((a, b) => a.title.localeCompare(b.title, 'de'));
