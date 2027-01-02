// Anfrageformulare der Website. Ein neues Formular = ein neuer Eintrag hier, dann auf der
// Seite einbinden mit:  <Anfrage typ="cd-bestellung" />
// Kein PHP, kein JavaScript, kein mailto-Link von Hand nötig. Was erlaubt ist, steht in
// AGENTS.md unter «Anfrageformulare». Ein Fehler hier lässt den Build mit einer Meldung
// scheitern, die sagt, was nicht stimmt.
//
// Feldtypen: text, email, telefon, datum, zahl, auswahl (Knöpfe), liste (Aufklappliste),
// langtext (Nachricht), einwilligung (Häkchen Datenschutz).

import { defineAnfragen } from '../lib/anfragen';

export const ANLAESSE = ['Hochzeit', 'Geburtstag', 'Firmenfeier', 'Weihnachtsfeier', 'Vereinsfest / Zeltfest', 'Jubiläum', 'Anderer Anlass'];

const kontaktAnfrage = {
  titel: 'Anfrage Auftritt',
  ton: 'du',
  betreff: 'Anfrage',
  betreffFelder: ['anlass', 'datum'],
  knopf: 'Anfrage senden',
  danke: {
    titel: 'Danke – wir melden uns bei dir!',
    text: 'Deine Anfrage ist bei uns angekommen. Du bekommst so bald wie möglich eine Antwort.',
  },
  felder: [
    { name: 'name', typ: 'text', label: 'Dein Name', pflicht: true, max: 100, halb: true, autocomplete: 'name' },
    { name: 'email', typ: 'email', label: 'Deine E-Mail', pflicht: true, halb: true, autocomplete: 'email' },
    { name: 'telefon', typ: 'telefon', label: 'Telefon (optional)', halb: true, autocomplete: 'tel' },
    { name: 'anlass', typ: 'liste', label: 'Anlass', pflicht: true, optionen: ANLAESSE, halb: true },
    { name: 'datum', typ: 'datum', label: 'Datum', halb: true, hinweis: 'Wenn der Termin noch offen ist, lass das Feld leer.' },
    { name: 'gaeste', typ: 'zahl', label: 'Anzahl Gäste (ca.)', halb: true },
    { name: 'ort', typ: 'text', label: 'Ort / Location', max: 150, hinweis: 'Gemeinde oder Region genügt fürs Erste.' },
    {
      name: 'besetzung',
      typ: 'auswahl',
      label: 'Besetzung',
      optionen: ['Duo', 'Trio', 'Solo (auf Anfrage)', 'Schlagerprogramm mit Didi Martin', 'Noch offen – bitte beraten'],
      vorgabe: 'Noch offen – bitte beraten',
    },
    { name: 'nachricht', typ: 'langtext', label: 'Deine Nachricht', hinweis: 'Zeitrahmen, Musikwünsche, Fragen …' },
  ],
} satisfies Parameters<typeof defineAnfragen>[0][string];

export const anfragen = defineAnfragen({
  kontakt: kontaktAnfrage,

  'didi-martin': {
    titel: 'Anfrage für Didi Martin',
    ton: 'du',
    betreff: 'Anfrage für Didi Martin',
    betreffFelder: [],
    knopf: 'Anfrage senden',
    danke: {
      titel: 'Danke für deine Anfrage!',
      text: 'Das Management von Didi Martin meldet sich so bald wie möglich bei dir.',
    },
    felder: [
      { name: 'name', typ: 'text', label: 'Dein Name', pflicht: true, max: 100, halb: true, autocomplete: 'name' },
      { name: 'email', typ: 'email', label: 'Deine E-Mail-Adresse', pflicht: true, halb: true, autocomplete: 'email' },
      { name: 'datum', typ: 'datum', label: 'Veranstaltungstermin', pflicht: true },
      {
        name: 'programm',
        typ: 'auswahl',
        label: 'Welches Programm interessiert euch?',
        optionen: ['Roy-Black-Hommage', 'Schlager und Evergreens', 'Beides', 'Noch offen'],
      },
      { name: 'nachricht', typ: 'langtext', label: 'Kurze Beschreibung der Veranstaltung', pflicht: true, hinweis: 'Was feiert ihr, wo und mit ungefähr wie vielen Gästen?' },
    ],
  },

  'didi-hilft': {
    ...kontaktAnfrage,
    titel: 'Didi hilft',
    betreff: 'Didi hilft – Anfrage über alpenexpress.at',
    betreffFelder: [],
    felder: kontaktAnfrage.felder.flatMap((feld) => {
      if (feld.name === 'ort') {
        return [{ ...feld, pflicht: true, hinweis: 'Gemeinde oder Region genügt fürs Erste.' }];
      }
      if (feld.name === 'datum') {
        return [
          { ...feld, pflicht: true, hinweis: undefined },
          { name: 'uhrzeit', typ: 'text', label: 'Geplanter Musikbeginn', halb: true, max: 40, hinweis: 'Zum Beispiel 19:00 Uhr' },
          { name: 'spieldauer', typ: 'liste', label: 'Gewünschte Spieldauer', optionen: [...Array.from({ length: 10 }, (_, index) => `${index + 3} Stunden`), 'Noch offen'] },
        ];
      }
      return [feld];
    }),
  },

  wunschtermin: {
    ...kontaktAnfrage,
    titel: 'Wunschtermin bei Didi anfragen',
    betreff: 'Wunschtermin',
  },

  'hotel-special': {
    titel: 'Hotel-Special 2027',
    ton: 'sie',
    betreff: 'Anfrage – Alpenexpress Hotel-Special 2027',
    knopf: 'Fordern Sie jetzt Ihren exklusiven Hotelvorteil an!',
    danke: {
      titel: 'Danke – wir melden uns bei Ihnen!',
      text: 'Ihre Anfrage zum Hotel-Special 2027 ist angekommen. Das Informationsblatt senden wir Ihnen persönlich per E-Mail zu.',
    },
    // Text so von Didi vorgegeben
    mailEinleitung: 'Guten Tag,\n\nhiermit fordere ich ausdrücklich das Informationsblatt zum Alpenexpress Hotel-Special 2027 per E-Mail an.',
    felder: [
      { name: 'name', typ: 'text', label: 'Ihr Name', pflicht: true, max: 100, halb: true, autocomplete: 'name' },
      { name: 'hotel', typ: 'text', label: 'Hotel / Betrieb', halb: true, autocomplete: 'organization' },
      { name: 'email', typ: 'email', label: 'Ihre E-Mail', pflicht: true, halb: true, autocomplete: 'email' },
      { name: 'telefon', typ: 'telefon', label: 'Telefon (optional)', halb: true, autocomplete: 'tel' },
      {
        name: 'nachricht',
        typ: 'langtext',
        label: 'Ihre Nachricht',
        vorgabe: 'Guten Tag,\n\nhiermit fordere ich ausdrücklich das Informationsblatt zum Alpenexpress Hotel-Special 2027 per E-Mail an.\n\nFreundliche Grüsse',
      },
    ],
  },

  'cd-bestellung': {
    titel: 'CD-Bestellung',
    ton: 'du',
    betreff: 'CD-Anfrage – Didi Martin / Dietmar Gassner',
    betreffFelder: ['cd'],
    knopf: 'CD bestellen',
    danke: {
      titel: 'Danke für deine Bestellung!',
      text: 'Deine CD-Anfrage ist bei uns angekommen. Didi Martin meldet sich mit den Bestell- und Versandmöglichkeiten bei dir.',
    },
    // Text so von Didi vorgegeben
    mailEinleitung: 'Hallo Didi,\n\nich interessiere mich für folgende CD. Bitte teile mir die Bestell- und Versandmöglichkeiten mit.',
    felder: [
      {
        name: 'cd',
        typ: 'auswahl',
        label: 'Gewünschte CD',
        pflicht: true,
        optionen: ['«Ich denk an dich» – Didi Martin', '«Irgendwann» – Dietmar Gassner', 'Beide CDs'],
      },
      { name: 'stueckzahl', typ: 'zahl', label: 'Stückzahl', vorgabe: '1', halb: true },
      { name: 'lieferland', typ: 'text', label: 'Lieferland', max: 60, halb: true, autocomplete: 'country-name' },
      { name: 'name', typ: 'text', label: 'Dein Name', pflicht: true, max: 100, halb: true, autocomplete: 'name' },
      { name: 'email', typ: 'email', label: 'Deine E-Mail', pflicht: true, halb: true, autocomplete: 'email' },
      { name: 'nachricht', typ: 'langtext', label: 'Nachricht (optional)', hinweis: 'Zum Beispiel, ob die CD signiert sein soll und für wen.' },
    ],
  },

  'soloprogramm': {
    titel: 'Soloprogramm',
    ton: 'du',
    betreff: 'Buchungsanfrage – Soloprogramm Didi Martin',
    betreffFelder: ['datum'],
    knopf: 'Soloprogramm anfragen',
    danke: {
      titel: 'Danke für deine Anfrage!',
      text: 'Deine Anfrage zum Soloprogramm ist angekommen. Didi Martin meldet sich so bald wie möglich bei dir.',
    },
    mailEinleitung: 'Hallo Didi,\n\nich interessiere mich für dein abendfüllendes Soloprogramm. Zu deinem Programm gehören auch Lieder von Elvis Presley. Das ist eine unverbindliche Anfrage, separat von der Partyband.',
    felder: [
      { name: 'datum', typ: 'datum', label: 'Veranstaltungsdatum', halb: true },
      { name: 'ort', typ: 'text', label: 'Veranstaltungsort', max: 150, halb: true },
      { name: 'art', typ: 'text', label: 'Veranstaltungsart', max: 150, hinweis: 'Zum Beispiel Geburtstag, Firmenfeier, Konzertabend' },
      { name: 'name', typ: 'text', label: 'Dein Name', pflicht: true, max: 100, halb: true, autocomplete: 'name' },
      { name: 'email', typ: 'email', label: 'Deine E-Mail', pflicht: true, halb: true, autocomplete: 'email' },
      { name: 'telefon', typ: 'telefon', label: 'Telefon (optional)', halb: true, autocomplete: 'tel' },
      { name: 'nachricht', typ: 'langtext', label: 'Nachricht (optional)', hinweis: 'Zum Beispiel, ob Elvis-Titel eingebaut werden sollen.' },
    ],
  },

  'roy-black': {
    titel: 'Roy-Black-Hommage',
    ton: 'du',
    betreff: 'Buchungsanfrage – Roy-Black-Hommage',
    betreffFelder: ['datum'],
    knopf: 'Roy-Black-Hommage anfragen',
    danke: {
      titel: 'Danke für deine Anfrage!',
      text: 'Deine Anfrage zur Roy-Black-Hommage ist angekommen. Didi Martin meldet sich so bald wie möglich bei dir.',
    },
    // Text so von Didi vorgegeben
    mailEinleitung: 'Hallo Didi,\n\nich interessiere mich für deine Roy-Black-Hommage. Das ist eine unverbindliche Anfrage für die Roy-Black-Hommage, separat von der Partyband.',
    felder: [
      { name: 'datum', typ: 'datum', label: 'Veranstaltungsdatum', halb: true },
      { name: 'ort', typ: 'text', label: 'Veranstaltungsort', max: 150, halb: true },
      { name: 'art', typ: 'text', label: 'Veranstaltungsart', max: 150, hinweis: 'Zum Beispiel Geburtstag, Firmenfeier, Konzertabend' },
      { name: 'name', typ: 'text', label: 'Dein Name', pflicht: true, max: 100, halb: true, autocomplete: 'name' },
      { name: 'email', typ: 'email', label: 'Deine E-Mail', pflicht: true, halb: true, autocomplete: 'email' },
      { name: 'telefon', typ: 'telefon', label: 'Telefon (optional)', halb: true, autocomplete: 'tel' },
      { name: 'nachricht', typ: 'langtext', label: 'Nachricht (optional)' },
    ],
  },

  'fanclub-interesse': {
    titel: 'Interesse am Alpenexpress-Fanclub',
    ton: 'du',
    betreff: 'Fanclub-Anfrage',
    knopf: 'Anfrage senden',
    danke: {
      titel: 'Danke für dein Interesse!',
      text: 'Deine Nachricht ist bei uns angekommen. Didi meldet sich bei dir.',
    },
    mailEinleitung: 'Hallo Didi,\n\nich würde gerne beim Alpenexpress-Fanclub mitmachen. Kannst du mir Bescheid geben, wie es weitergeht?',
    felder: [
      { name: 'name', typ: 'text', label: 'Dein Name', pflicht: true, max: 100, autocomplete: 'name' },
      { name: 'email', typ: 'email', label: 'Deine E-Mail-Adresse', pflicht: true, autocomplete: 'email' },
      {
        name: 'fanclub_neuigkeiten',
        typ: 'einwilligung',
        pflicht: false,
        label: 'Ja, ich möchte per E-Mail Neuigkeiten und Einladungen vom Alpenexpress-Fanclub erhalten. Ich kann mich jederzeit abmelden.',
      },
    ],
  },

  'fanclub-leitung': {
    titel: 'Interesse an der Fanclubleitung',
    ton: 'du',
    betreff: 'Alpenexpress – Interesse an der Fanclubleitung',
    knopf: 'Anfrage an Didi senden',
    danke: {
      titel: 'Danke fürs Mitmachen!',
      text: 'Deine Anfrage zur Fanclubleitung ist angekommen. Didi meldet sich bei dir.',
    },
    mailEinleitung: 'Hallo Didi,\n\nich interessiere mich für die Leitung des Alpenexpress-Fanclubs.',
    felder: [
      { name: 'name', typ: 'text', label: 'Dein Name', pflicht: true, max: 100, autocomplete: 'name' },
      { name: 'email', typ: 'email', label: 'Deine E-Mail-Adresse', pflicht: true, autocomplete: 'email' },
      { name: 'nachricht', typ: 'langtext', label: 'Deine Ideen oder Fragen an Didi (optional)' },
    ],
  },

  'auftritt-bewerten': {
    titel: 'Rückmeldung zum Auftritt',
    ton: 'du',
    betreff: 'Rückmeldung zum Auftritt',
    betreffFelder: ['datum'],
    knopf: 'Rückmeldung senden',
    danke: {
      titel: 'Danke für deine Rückmeldung!',
      text: 'Sie ist bei uns angekommen. Veröffentlicht wird sie nicht automatisch, sondern nur wenn du zugestimmt hast und Didi Martin sie freigibt.',
    },
    felder: [
      { name: 'anlass', typ: 'text', label: 'Anlass', max: 150 },
      { name: 'datum', typ: 'datum', label: 'Ungefähres Auftrittsdatum' },
      { name: 'email', typ: 'email', label: 'Deine E-Mail', pflicht: true, autocomplete: 'email' },
      { name: 'rueckmeldung', typ: 'langtext', label: 'Rückmeldung', pflicht: true },
      {
        name: 'veroeffentlichen',
        typ: 'einwilligung',
        pflicht: false,
        label: 'Meine Rückmeldung darf ohne Namen und Kontaktdaten auf alpenexpress.at veröffentlicht werden.',
      },
    ],
  },
});
