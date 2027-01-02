import { feierPlanen } from './alpi-plan';
import { wunschlisteEinrichten } from './alpi-wunschliste';
import { norm, themaAus, datumAus, ohneJahr, songBegriffe, aehnlich } from './alpi-suche';

export function alpiEinrichten(dialog: HTMLDialogElement, songlisteGeoeffnet: () => void) {
  const el = <T extends HTMLElement = HTMLElement>(selector: string) => dialog.querySelector<T>(selector)!;
  const inhalt = el('.inhalt');
  const suche = el<HTMLInputElement>('#alpi-suchfrage');
  const antwort = el('.ergebnis');
  const vorschlaege = el('.vorschlaege');
  const titel = el('[data-antwort-titel]');
  const status = el('[data-alpi-status]');
  const aktionen = el('[data-antwortlinks]');
  const links = el<HTMLTemplateElement>('[data-links]').content;
  const fragen = [...dialog.querySelectorAll<HTMLDetailsElement>('[data-frage]')];
  const proben = [...dialog.querySelectorAll<HTMLElement>('[data-audio-title]')];
  const treffer = el('[data-treffer]');
  const katalog = el('[data-katalog]');
  const filter = el<HTMLInputElement>('#alpi-song');
  const sortierung = el<HTMLSelectElement>('#alpi-song-sortierung');
  const formation = el<HTMLSelectElement>('[data-formation]');
  const datum = el<HTMLInputElement>('[data-ansicht="termin"] [name="datum"]');
  const plan = feierPlanen(dialog);
  const verlauf = el<HTMLDetailsElement>('.verlauf');
  const archiv = el('[data-verlauf]');
  const eigeneFrage = el('[data-meine-frage]');
  const fuss = el('.persoenlich');
  const weiterfragen = el('[data-weiterfragen]');
  weiterfragen.onclick = () => {
    suche.focus({preventScroll:true});
    suche.scrollIntoView({block:'center'});
  };
  const mitListe = el<HTMLButtonElement>('[data-liste-einfuegen]');
  const info = el('[data-liste-info]');
  let insFormular: ReturnType<typeof wunschlisteEinrichten>;
  const heute = () => new Intl.DateTimeFormat('en-CA', {timeZone:'Europe/Vienna', year:'numeric', month:'2-digit', day:'2-digit'}).format(new Date());
  for (const select of dialog.querySelectorAll<HTMLSelectElement>('select[name="anlass"]')) {
    if (!select.value || select.selectedIndex === 0) select.add(new Option('Bitte auswählen', '', true, true), 0);
  }
  datum.min = heute();
  const besetzung = () => {
    const wert = formation.value;
    const infos: Record<string, string> = {
      solo: 'Didi Martin spielt und singt solo auf Anfrage.',
      tanz: 'Didi Martin spielt im Duo mit Alex oder Silvio, je nach Wunsch. Das Programm reicht von Tanzmusik bis Rock und Partyhits.',
      rock: 'Tanzbare Klassiker, kräftiger Rock und Hardrock.',
      trio: 'Das Trio spielt von Volksmusik bis Hardrock.',
    };
    el('[data-besetzung-text]').textContent = infos[wert] ?? '';
    el('[data-portraet="didi"]').hidden = !wert;
    el('[data-portraet="silvio"]').hidden = wert !== 'trio';
    return wert ? 'Gewünschte Besetzung: ' + formation.selectedOptions[0].textContent : undefined;
  };
  formation.addEventListener('change', besetzung);

  // Erst beim Öffnen werden die freigegebenen Titel in auswählbare Zeilen verwandelt.
  const songs = (JSON.parse(katalog.dataset.katalog!) as string[][]).map(([name, artist, singer, genre]) => ({
    name, artist, singer, genre, text: norm([name, artist, singer, genre].join(' ')), key: norm(name),
  }));
  type Song = typeof songs[number];
  const zeilen = new Map<Song, HTMLLIElement>();
  const kopien = new Map<HTMLInputElement, HTMLInputElement>();
  const checkbox = (row: HTMLElement) => row.querySelector('input')!;
  function songZeile(song: Song) {
    const li = document.createElement('li');
    const label = document.createElement('label');
    const check = document.createElement('input');
    check.type = 'checkbox';
    check.value = song.name;
    check.dataset.wunschSong = '';
    check.dataset.gesang = song.singer;
    const text = document.createElement('span');
    text.textContent = song.name;
    const sub = document.createElement('small');
    sub.textContent = [song.artist, song.singer && 'Gesang: ' + song.singer].filter(Boolean).join(' · ');
    text.append(sub);
    label.append(check, text);
    li.append(label);
    return li;
  }
  function einrichten() {
    if (zeilen.size) return;
    for (const song of songs) zeilen.set(song, songZeile(song));
    katalog.append(...zeilen.values());
    insFormular = wunschlisteEinrichten(besetzung, (text, art, band) => {
      if (!plan.wuensche(text, art, band)) return false;
      if (ansicht !== 'termin') wechseln('termin', el('[data-wunsch-anfrage]'));
      info.textContent = 'Deine Musikwünsche stehen jetzt im Nachrichtenfeld.';
      return true;
    });
    mitListe.onclick = () => {
      plan.anlassAbgleichen();
      if (!insFormular?.()) info.textContent = 'Bitte kürze die Liste oder die Nachricht, damit beides ins Formular passt.';
    };
  }
  const zeigeTreffer = (auswahl: Song[]) => {
    const sichtbar = new Set(auswahl);
    for (const [song, li] of zeilen) li.hidden = !sichtbar.has(song);
    el('[data-titelzahl]').textContent = auswahl.length
      ? `${auswahl.length} von ${songs.length} Titeln`
      : 'Kein Treffer. Ergänze das Lied als eigenen Wunsch.';
  };
  function filtern() {
    const worte = norm(filter.value).split(' ');
    zeigeTreffer(songs.filter(song => worte.every(w => song.text.includes(w))));
  }
  const deutsch = new Intl.Collator('de', { sensitivity: 'base', numeric: true });
  sortierung.addEventListener('change', () => {
    const sortiert = [...songs].sort((a, b) => {
      if (sortierung.value === 'interpret') {
        const diff = Number(!a.artist) - Number(!b.artist) || deutsch.compare(a.artist, b.artist);
        if (diff) return diff;
      }
      return deutsch.compare(a.name, b.name);
    });
    katalog.append(...sortiert.map(song => zeilen.get(song)!));
  });
  filter.addEventListener('input', filtern);
  el('[data-reset]').onclick = () => { filter.value = ''; filtern(); filter.focus(); };

  let ansicht = 'start';
  const stapel: {name: string; fokus: HTMLElement; top: number}[] = [];
  function pausieren() {
    dialog.querySelectorAll('audio').forEach(audio => { if (!audio.paused) audio.pause(); });
  }
  function wechseln(name: string, ausloeser?: HTMLElement) {
    if (ausloeser) stapel.push({name: ansicht, fokus: ausloeser, top: inhalt.scrollTop});
    pausieren();
    ansicht = name;
    weiterfragen.hidden = name !== 'start' || antwort.hidden;
    fuss.hidden = name === 'termin' || name === 'notfall' || plan.fertig;
    if (name === 'termin') {
      datum.min = heute();
      plan.zeigen();
      info.textContent = '';
      mitListe.hidden = !Number(el('[data-anzahl]').textContent) || plan.fertig;
    }
    if (name === 'auswahl') plan.anlassAbgleichen();
    const ziel = el(`[data-ansicht="${name}"]`);
    for (const block of dialog.querySelectorAll<HTMLElement>('[data-ansicht]')) block.hidden = block !== ziel;
    el('.leiste').hidden = name === 'start';
    if (name === 'start') {
      kopien.forEach((original, kopie) => { kopie.checked = original.checked; });
    }
    el('.leiste [data-ziel="auswahl"]').hidden = name === 'auswahl';
    if (name === 'songliste') { filtern(); songlisteGeoeffnet(); }
    inhalt.scrollTop = 0;
    (ziel.querySelector<HTMLElement>('h3[tabindex]') ?? el('#alpi-titel')).focus({preventScroll:true});
  }
  el('[data-zurueck]').onclick = () => {
    const vorher = stapel.pop();
    wechseln(vorher?.name ?? 'start');
    if (vorher) {
      inhalt.scrollTop = vorher.top;
      if (vorher.fokus.isConnected && vorher.fokus.offsetHeight) vorher.fokus.focus({preventScroll:true});
    }
  };
  function zumChat() {
    stapel.length = 0;
    wechseln('start');
    vorschlaege.hidden = true;
    suche.value = '';
    suche.focus();
  }
  el('[data-start]').onclick = zumChat;
  function aktion(label: string, ziel: string, knopf = true) {
    if (aktionen.querySelector(`[data-ziel="${ziel}"],[data-link="${ziel}"]`)) return;
    let element: HTMLElement;
    if (knopf) {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.ziel = ziel;
      button.textContent = label;
      element = button;
    } else {
      element = links.querySelector(`[data-link="${ziel}"]`)!.cloneNode(true) as HTMLElement;
    }
    element.className = aktionen.childElementCount ? 'weiter' : 'btn';
    aktionen.append(element);
  }
  const link = (ziel: string) => aktion('', ziel, false);
  function antworten(kopf: string, text: string) {
    pausieren();
    if (!antwort.hidden) {
      const zeile = document.createElement('p');
      const frage = document.createElement('strong');
      frage.textContent = eigeneFrage.textContent;
      zeile.append(frage, document.createElement('br'), status.textContent ?? '');
      archiv.append(zeile);
      if (archiv.childElementCount > 8) archiv.firstElementChild?.remove();
      verlauf.hidden = false;
      verlauf.open = false;
    }
    plan.pause();
    eigeneFrage.textContent = 'Du · ' + (suche.value.trim() || 'Hörproben');
    antwort.hidden = false;
    weiterfragen.hidden = false;
    titel.textContent = kopf;
    status.textContent = text;
    aktionen.replaceChildren();
    kopien.clear();
    treffer.replaceChildren();
    el('.proben').hidden = true;
    titel.focus({preventScroll:true});
  }
  function probe(muster: string) {
    const row = proben.find(p => norm(p.dataset.audioTitle!).includes(muster));
    if (!row) return;
    proben.forEach(p => { p.hidden = p !== row; });
    el('.proben').hidden = false;
  }
  function musikZeigen(auswahl: Song[], begriffe: string[], unsicher = false) {
    antworten(unsicher ? 'Meinst du diesen Titel?' : auswahl.length === 1 ? 'Den haben wir drauf!' : 'Das könnte euch gefallen',
      'Setz ein Häkchen bei deinen Favoriten. Die kannst du gleich mit anfragen.');
    const medley = ['schlager', 'austropop', 'pop party', 'volksmusik', 'weihnacht', 'balladen', 'duett'].find(stil =>
      begriffe.includes(stil) || (stil === 'balladen' && begriffe.includes('ballade')) || (stil === 'pop party' && begriffe.includes('party')));
    if (medley) probe(medley);
    for (const song of auswahl.slice(0, 5)) {
      const original = checkbox(zeilen.get(song)!);
      const kopie = songZeile(song);
      const check = checkbox(kopie);
      check.removeAttribute('data-wunsch-song');
      kopien.set(check, original);
      check.checked = original.checked;
      check.onchange = () => {
        if (original.checked !== check.checked) original.click();
        status.textContent = check.checked ? song.name + ' ist auf deiner Wunschliste.' : song.name + ' wurde entfernt.';
      };
      treffer.append(kopie);
    }
    if (auswahl.length > 5) {
      filter.value = unsicher ? auswahl[0].artist : begriffe.join(' ');
      aktion('Alle Treffer ansehen', 'songliste');
    }
    aktion('Wünsche öffnen', 'auswahl');
  }
  const genaueFragen = new Map<string,string>();
  for (const f of fragen) {
    for (const variante of [f.querySelector('summary')!.textContent!, ...(f.dataset.varianten?.split('|') ?? [])]) {
      genaueFragen.set(norm(variante), f.dataset.frage!);
    }
  }
  let datumOhneJahr = '';
  function suchen() {
    const q = norm(suche.value).replace(/^(?:(?:hallo|hey|hi|servus|gruss gott|gruezi|grueass di|gruss dich|grias di|sali|hoi|seas|moin) )?alpi /, '');
    filter.value = '';
    const eingabe = datumOhneJahr && /^\d{4}$/.test(q) ? datumOhneJahr + q : suche.value;
    const tag = datumAus(eingabe);
    datumOhneJahr = '';
    const exakt = genaueFragen.get(q);
    let thema = exakt ?? themaAus(q);
    if (!q) {
      antworten('Ich bin ganz Ohr!', 'Schreib mir zum Beispiel «Hochzeit in Feldkirch» oder frag nach einem Lied.');
      suche.focus();
      return;
    }
    if (/^(?:(?:servus|hallo|hey|hi|hoi|sali|grias di) )?(?:wie geht(?:s| s| es)(?: dir)?|was geht(?: ab)?|alles (?:klar|gut)|wie laufts)(?: alpi)?$/.test(q)) {
      antworten('Bestens, die Boxen sind warm!', 'Und bei dir? Schon in Feierlaune oder noch auf der Suche nach der passenden Musik?');
      aktion('Hörproben', 'proben');
      plan.vorschlaege('Ich suche eine Band', 'Erzähl einen Witz');
      return;
    }
    if (/^(hallo|servus|hi|hey|hallochen|seas|gruss gott|gruss dich|grias di|gruss di|gruezi|gruzi|hoi|sali|moin|guten tag|guten morgen|guten abend|hallo zusammen|hilfe)( alpi)?$/.test(q) ||
        /^(wer bist du|wer ist alpi|was kannst du|wie geht s|wie gehts|wie geht es dir|bist du (ein bot|eine ki|echt)|alpi)$/.test(q)) {
      antworten('Servus aus dem Ländle!', 'Ich bin Alpi, der digitale Bandkumpel. Ich kenne die Songs und den Kalender. Was hast du vor?');
      plan.vorschlaege('Wir heiraten!', 'Geburtstag', 'Was kostet ihr?');
      aktion('Erst mal reinhören', 'proben');
      return;
    }
    if (/^(?:(?:vielen|herzlichen) )?(?:danke|dankeschon|dank|merci|super|cool|geil|klasse|perfekt|passt|mega|top|genial|klingt gut|ihr seid super|tschuss|pfiat di|bis bald)(?: (?:dir|euch|alpi|vielmals|super|cool|danke|sehr|schon|passt))*$/.test(q)) {
      antworten('Sehr gern!', plan.zusammenfassung() ? 'Dein Entwurf ist noch da. Schau ihn dir in Ruhe an, bevor du ihn abschickst.' : 'Wenn dir auf dem Heimweg noch ein Lied einfällt, weisst du ja, wo du mich findest.');
      return;
    }
    if (/\b(witz|zum lachen|lustiges)\b/.test(q)) {
      antworten('Einer geht immer!', 'Warum nimmt der Bassist eine Leiter mit zum Auftritt? Weil er heute die hohen Töne übernehmen soll.');
      aktion('Lieber Musik hören', 'proben');
      return;
    }
    if (/\b(privatadresse|privatnummer|privatleben|familienstand|partnerin|ehefrau|ehemann|verheiratet|beziehung|hausadresse|wohnadresse|wohnst|wohnt|geburtsdatum)\b/.test(q)) {
      antworten('Über die Band', 'Privates bleibt bei der Band. Über die Musik verrate ich dir dafür gern mehr!');
      return;
    }
    if (Date.now() < Date.parse('2027-01-01T00:00:00+01:00') && /(?:dritt|neu)\w* (mann|musiker|gitarrist|mitglied)|wer.*trio|gitarrist/.test(q)) {
      antworten('Unser Trio', 'Wer der dritte Musiker ist, verraten wir am 1. Jänner 2027.');
      return;
    }
    if (thema === 'kontakt' || /\b(rueckruf|ruckruf|zuruckrufen|zurueckrufen|ansprechpartner|personlich sprechen|jemanden sprechen|an wen|echter mensch|mensch sprechen|mit (?:didi(?: martin)?|euch|der band|jemandem) (?:reden|sprechen)|didi (?:fragen|schreiben|erreichen)|keine antwort|hilft mir nicht|verstehst mich nicht)\b/.test(q)) {
      antworten('Didi Martin erreichen', 'Per WhatsApp erreichst du Didi Martin am schnellsten. Lieber reden? Ruf ihn einfach an.');
      link('telefon'); link('whatsapp'); link('mail'); link('kontakt');
      return;
    }
    if (/frauen wie (ihr|wir|du|sie)|frauen wie (m|d)ir/.test(q)) {
      antworten('Frauen wie ihr', 'Das ist unser eigener Song! Drück auf Play und hör in den Refrain rein.');
      probe('frauen wie ihr');
      aktion('Mehr hören', 'proben');
      return;
    }
    const medley = ['schlager', 'austropop', 'pop party', 'volksmusik', 'weihnachten', 'balladen', 'duett']
      .find(stil => q.includes(stil.replace('pop party', 'party').replace('weihnachten', 'weihnacht')));
    if (medley && /medley|anhoeren|anhoren|hoerprobe|horprobe|abspielen|hoeren|horen|reinh[oö]ren/.test(q)) {
      antworten('Dreh ruhig auf!', 'Drück auf Play für einen Vorgeschmack auf die Tanzfläche.');
      probe(medley);
      aktion('Alle Hörproben', 'proben');
      return;
    }
    if (/^(meine )?(song )?wunsch ?liste( offnen)?$/.test(q)) {
      wechseln('auswahl', suche);
      return;
    }
    if (!exakt && /hochzeit|brauttanz|eroffnungstanz/.test(q) && /welche lieder|vorschlag|empfehl|welche songs|lied(er)? fur|hochzeitslieder|song(s)? fur|ideen/.test(q)) {
      return musikZeigen(songs.filter(song => song.text.includes('hochzeitslieder')), ['hochzeitslieder']);
    }
    if (thema === 'termine') {
      antworten('Öffentliche Auftritte', dialog.dataset.termine!);
      link('termine');
      return;
    }
    if (thema === 'technik') {
      antworten('Ton und Licht', 'Wir bringen unsere eigene Ton- und Lichtanlage mit. Für grössere Veranstaltungen stimmen wir die Technik mit dir ab.');
      aktion('Spielzeit und Technik', 'thema-spielzeit');
      return;
    }
    if (/\b(?:(?:wie (?:lauft|geht|funktioniert)|ablauf).*(?:buchung|buchen)|wie buche ich euch)\b/.test(q)) {
      antworten('So kommt die Band zu euch', 'Du fragst unverbindlich an. Didi Martin prüft den Termin und schickt dir ein kostenloses Angebot. Sag am besten innerhalb von fünf Tagen Bescheid. Die Bestätigung kommt per E-Mail, verbindlich wird es mit dem Vertrag.');
      plan.weiter();
      return;
    }
    datum.min = heute();
    const kurz = tag === undefined && !['absage','notfall','vertrag','dauer'].includes(thema ?? '') && ohneJahr(eingabe);
    if (kurz) {
      plan.eintragen(suche.value, undefined, thema);
      datumOhneJahr = kurz;
      const jahr = Number(datum.min.slice(0,4));
      const optionen = [jahr, jahr+1, jahr+2, jahr+3, jahr+4]
        .map(j => kurz + j).filter(wert => (datumAus(wert) ?? '') >= datum.min).slice(0,2);
      antworten('Welches Jahr meinst du?', optionen.length ? 'Für den ' + kurz + ' fehlt mir noch das Jahr. Dann schau ich gleich im Kalender nach.' : 'Bitte prüfe das Datum und schreib mir Tag, Monat und Jahr.');
      plan.vorschlaege(...optionen);
      return;
    }
    const worte = songBegriffe(q);
    const lied = worte.join(' ');
    const mundart = /\b(schweizer(deutsch|isch)? (lieder|musik|songs|hits|mundart|horproben)|schweizerdeutsch|schwi{1,2}t?zerdu{1,2}tsch|mundart|lieder fur (die )?schweiz)\b/.test(q);
    const vogulisi = /\bvog[eu]ll?isi\b/.test(q);
    const dini = /\b(dini seel|(?:chli |la )?bamb[ae]l(?:[ae]l)?[aeo])\b/.test(q);
    if (tag === undefined && (mundart || vogulisi || dini) && !['frei', 'kosten', 'angebot'].includes(thema ?? '')) {
      const favoriten = ['vogulisi', 'dini seel la bambala la', 'ewigi liebi', 'alperose', '079'];
      const rang = (song: Song) => favoriten.includes(song.key) ? favoriten.indexOf(song.key) : favoriten.length;
      const auswahl = songs.filter(song => vogulisi || dini
        ? (vogulisi && song.key === favoriten[0]) || (dini && song.key === favoriten[1])
        : song.genre === 'Schweizer Mundart')
        .sort((a, b) => rang(a) - rang(b));
      if (auswahl.length) {
        musikZeigen(auswahl, ['schweizer mundart']);
        if (vogulisi || !dini) link('schweiz');
        return;
      }
    }
    const genau = songs.filter(song => song.key === q || (lied && song.key === lied));
    if (!exakt && genau.length && tag === undefined && (!thema || genau.some(song => song.key === q))) return musikZeigen(genau, worte);
    const duoUnterschied = /\b(?:unterschied|unterscheidet|rockiger|rockigere|vergleich)\b/.test(q) && /\b(?:duo|alex|silvio|besetzungen)\b/.test(q) && !/\btrio\b/.test(q);
    if (duoUnterschied) {
      antworten('Unsere Duo-Besetzungen', 'Mit Didi und Alex ist das Musikprogramm wesentlich rockiger.');
      link('band');
      return;
    }
    const vergleich = /\bduo\b.*\btrio\b|\btrio\b.*\bduo\b|welche besetzung|was (?:passt|empfiehlt|empfehlt|ratet) ihr/.test(q);
    const buchung = ['frei','kosten','angebot','hochzeit','geburtstag','firma','verein','oktober','zelt','silvester','gala','solo','duo','trio'];
    const direkt = /^(ja bitte|ja|gerne|anfragen|jetzt anfragen|buchen|jetzt buchen|anfrage offnen|angebot anfragen|ich (?:mochte|will) euch buchen)$/.test(q);
    if (direkt && (plan.aktiv || !/^ja|^gerne/.test(q))) {
      wechseln('termin', suche);
      return;
    }
    const detail = !['absage','notfall','bindung','vertrag','zahlen','ersatz','termine'].includes(thema ?? '');
    const mitPlan = detail && (plan.aktiv || tag !== undefined || buchung.includes(thema ?? '') || vergleich ||
      /(?:\d+ (?:gaeste|gaste|personen|leute|pax)|wir feiern|wir planen|unser fest|anderer anlass|^in \w+)/.test(q));
    if (mitPlan && (tag === null || (tag && tag < datum.min))) {
      antworten('Schau kurz aufs Datum', tag === null ? 'Den Tag gibt es so nicht. Welches Datum meintest du?' : 'Der Tag ist schon vorbei. Wann wollt ihr feiern?');
      return;
    }
    if (thema === 'gaeste' && /hochzeit|heirat/.test(q) && !/wie viele|maximal|kapazitat/.test(q)) thema = 'hochzeit';
    const erfasst = mitPlan && plan.eintragen(suche.value, tag, thema);
    const kosten = thema === 'kosten';
    if (vergleich && !kosten) {
      antworten('Zwei oder drei?', 'Im Duo spielt Didi Martin gemeinsam mit Alex oder Silvio, je nach Wunsch. Im Trio stehen alle drei Musiker gemeinsam auf der Bühne. Didi Martin berät dich gern, was zu eurer Feier passt.');
      plan.vorschlaege('Duo', 'Trio', 'Was kostet ihr?');
      link('band');
      return;
    }
    if (mitPlan && (buchung.includes(thema ?? '') || (erfasst && (!thema || ['gaeste','region'].includes(thema))) ||
        (tag && !thema) || /wir feiern|wir planen|unser fest/.test(q))) {
      const auskunft = fragen.find(f => f.dataset.frage === thema)?.querySelector('p')?.textContent;
      const erklaerung = thema === 'frei' ? (tag ? '' : 'Ich schau gern für euch nach. Die Anfrage ist unverbindlich.')
        : thema === 'gaeste' && Number(el<HTMLInputElement>('[data-ansicht="termin"] [name="gaeste"]').value) <= 500
          ? 'Prima, damit kann Didi Martin schon planen.' : auskunft;
      const daten = plan.zusammenfassung();
      const kopf = daten || (kosten ? 'Was kostet der Abend?' : 'Auf geht’s!');
      const termin = tag || thema === 'frei' || plan.voll ? plan.kalender() : '';
      antworten(kopf, [erklaerung, termin]
        .filter(Boolean).join(' ') || 'Alles klar, so steht’s jetzt in deinem Entwurf.');
      if (plan.fertig) return;
      if (plan.voll) {
        link('telefon');
        return;
      }
      plan.weiter();
      if (thema === 'hochzeit') plan.vorschlaege('Ideen für den Brauttanz');
      if (thema === 'geburtstag') aktion('Lied aussuchen', 'songliste');
      return;
    }
    if (q.length >= 3 && !exakt && (!thema || ['liste','wunsch','hoeren'].includes(thema))) {
      const begriffe = worte.filter(w => !/^(songliste|repertoire|spiel|horproben?|anhoren|medley|schon|wunschlied)$/.test(w));
      if (begriffe.length) {
        const passt = songs.filter(song => begriffe.every(w => song.text.includes(w)));
        if (passt.length) return musikZeigen(passt, begriffe);
        const nahe = songs.filter(song => aehnlich(song.key, begriffe.join(' ')) || (song.artist && aehnlich(norm(song.artist), begriffe.join(' '))));
        if (nahe.length) return musikZeigen(nahe, begriffe, true);
      }
    }
    if (!thema) {
      const aehnlicheFrage = [...genaueFragen.keys()].find(f => aehnlich(q, f));
      if (aehnlicheFrage) thema = genaueFragen.get(aehnlicheFrage);
    }
    const faq = fragen.find(f => f.dataset.frage === thema);
    if (faq) {
      antworten('Alpi', faq.querySelector('p')!.textContent!);
      for (const a of faq.querySelectorAll('.aktionen > *')) aktionen.append(a.cloneNode(true));
      if (thema === 'hoeren') {
        probe('frauen wie ihr');
        aktion('Mehr Hörproben', 'proben');
      }
      if (thema === 'notfall' || thema === 'hochzeitKontakt') link('telefon');
      if (thema === 'besetzung') link('musiker');
      if (['musik','liste','wunsch','anleitung','tanz'].includes(thema!)) aktion('Songliste öffnen', 'songliste');
      if (['duo','trio','solo','besetzung'].includes(thema!)) link('band');
      if (thema === 'absage') { link('telefon'); link('mail'); }
      if (thema === 'musik') aktion('Reinhören', 'proben');
      if (thema === 'tanz') plan.vorschlaege('Ideen für den Brauttanz');
      return;
    }
    antworten('Da frag ich lieber nach', 'Meinst du die Musik, einen Termin oder die Kosten? Wenn es um etwas Spezielles geht, hilft dir Didi Martin persönlich.');
    plan.vorschlaege('Welche Musik spielt ihr?', 'Termin prüfen', 'Was kostet ihr?');
    link('telefon');
    link('whatsapp');
    if (/\b(lied|song|titel|musikwunsch|interpret|wunschlied)\b/.test(q)) aktion('Lied wünschen', 'auswahl');
  }

  const frageStellen = () => {
    vorschlaege.hidden = true;
    suchen();
    const eingabe = suche.value.trim();
    suche.value = '';
    suche.placeholder = 'Schreib mir …';
    if (ansicht === 'start' && !antwort.hidden && eingabe) {
      // Erst nach dem Einfügen von Links und Hörproben die fertige Antwort sichtbar machen.
      antwort.scrollIntoView({block: 'start'});
    }
  };
  el('[data-suchen]').onclick = frageStellen;
  suche.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.isComposing) { event.preventDefault(); frageStellen(); }
  });
  suche.oninput = () => {
    const q = norm(suche.value);
    vorschlaege.hidden = true;
    if (plan.aktiv || q.length < 3 || datumAus(suche.value) !== undefined) return;
    const thema = themaAus(q);
    if (q.split(' ').length > 2 && !fragen.some(f => norm(f.querySelector('summary')!.textContent!).startsWith(q))) return;
    const passend = fragen.filter(f => f.dataset.frage === thema || norm(f.querySelector('summary')!.textContent!).includes(q));
    const optionen = passend.map(f => f.querySelector('summary')!.textContent!);
    if ('frauen wie ihr'.includes(q)) optionen.unshift('Frauen wie ihr');
    for (const song of songs) {
      if (optionen.length >= 3) break;
      if (song.key.includes(q) || norm(song.artist).includes(q)) optionen.push(song.name);
    }
    vorschlaege.replaceChildren(...optionen.slice(0, 3).map(text => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = text;
      return button;
    }));
    vorschlaege.hidden = !optionen.length;
  };
  dialog.addEventListener('click', event => {
    const button = (event.target as Element).closest('button');
    if (!button) return;
    if (button.dataset.frageText || button.closest('.beispiele, .vorschlaege')) {
      suche.value = button.dataset.frageText ?? button.textContent!;
      frageStellen();
      return;
    }
    const ziel = button.dataset.ziel;
    if (!ziel) return;
    if (ziel === 'proben') {
      vorschlaege.hidden = true;
      suche.value = '';
      antworten('Was darf’s sein?', 'Von der Ballade bis zur Party. Drück bei deinem Favoriten auf Play.');
      el('.proben').hidden = false;
      for (const row of proben) row.hidden = false;
      link('mediathek');
      antwort.scrollIntoView({block:'start'});
      return;
    }
    if (ziel === 'termin' && ansicht === 'start' && suche.value.trim()) {
      // Auch beim direkten Wechsel ins Formular nur erkennbare Festdaten übernehmen.
      const tag = datumAus(suche.value);
      if (tag === undefined || (tag && tag >= heute())) plan.eintragen(suche.value, tag, themaAus(norm(suche.value)));
    }
    if (ziel === 'songliste' && !aktionen.contains(button)) filter.value = '';
    wechseln(ziel, button);
  });
  const oeffnen = (liste: boolean) => {
    if (!dialog.open) dialog.showModal();
    document.documentElement.classList.add('alpi-offen');
    einrichten();
    if (liste) {
      stapel.length = 0;
      filter.value = '';
      wechseln('songliste');
    } else if (ansicht === 'start' && !antwort.hidden) {
      titel.focus({preventScroll:true});
    }
  };
  dialog.addEventListener('close', () => {
    pausieren();
    document.documentElement.classList.remove('alpi-offen');
  });
  el('.schliessen').onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
  const anker = () => {
    if (location.hash === '#frag-alpi' || location.hash === '#alpi-songliste') oeffnen(location.hash === '#alpi-songliste');
  };
  document.querySelectorAll<HTMLAnchorElement>('a[href$="#alpi-songliste"], a[href$="#frag-alpi"]').forEach(a => {
    a.addEventListener('click', event => {
      if (event.defaultPrevented || event.button || event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return;
      event.preventDefault();
      oeffnen(a.hash === '#alpi-songliste');
    });
  });
  window.addEventListener('hashchange', anker);
  anker();
}
