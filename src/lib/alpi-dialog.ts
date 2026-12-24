import { wunschlisteEinrichten } from './alpi-wunschliste';
import { norm, themaAus, datumAus, anlassAus, songBegriffe, aehnlich } from './alpi-suche';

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
  const anlass = el<HTMLSelectElement>('[data-ansicht="termin"] [name="anlass"]');
  const heute = () => new Intl.DateTimeFormat('en-CA', {timeZone:'Europe/Vienna', year:'numeric', month:'2-digit', day:'2-digit'}).format(new Date());
  for (const select of dialog.querySelectorAll<HTMLSelectElement>('select[name="anlass"]')) {
    if (!select.value || select.selectedIndex === 0) select.add(new Option('Bitte auswählen', '', true, true), 0);
  }
  datum.min = heute();
  const besetzung = () => {
    const wert = formation.value;
    const infos: Record<string, string> = {
      solo: 'Didi Martin spielt und singt solo auf Anfrage.',
      tanz: 'Didi Martin und Silvio spielen Tanzmusik, Klassiker und Line Dance.',
      rock: 'Tanzbare Klassiker, kräftiger Rock und Hardrock.',
      trio: 'Das Trio spielt von Volksmusik bis Hardrock.',
    };
    el('[data-besetzung-text]').textContent = infos[wert] ?? '';
    el('[data-portraet="didi"]').hidden = !wert;
    el('[data-portraet="silvio"]').hidden = wert !== 'tanz' && wert !== 'trio';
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
    wunschlisteEinrichten(besetzung);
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
  function neueFrage() {
    stapel.length = 0;
    antwort.hidden = true;
    wechseln('start');
    vorschlaege.hidden = true;
    suche.value = '';
    suche.focus();
  }
  el('[data-erneut]').onclick = el('[data-start]').onclick = neueFrage;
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
    antwort.hidden = false;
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
    row.querySelector('audio')!.preload = 'metadata';
  }
  function musikZeigen(auswahl: Song[], begriffe: string[], unsicher = false) {
    antworten(unsicher ? 'Meinst du diesen Titel?' : 'Aus unserer Songliste',
      `${auswahl.length === 1 ? 'Ein Treffer' : auswahl.length + ' Treffer'}. Hake deine Favoriten an und öffne dann deine Wünsche.`);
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
  const terminKnopf = () => aktion('Wunschtermin anfragen', 'termin');
  function suchen() {
    const q = norm(suche.value).replace(/^(hallo|hey|servus|gruss gott) alpi /, '');
    filter.value = '';
    const tag = datumAus(suche.value);
    const art = anlassAus(q);
    const exakt = genaueFragen.get(q);
    let thema = exakt ?? themaAus(q);
    if (!q) {
      antworten('Was möchtest du wissen?', 'Gib eine Frage ein oder wähle eines der Beispiele.');
      suche.focus();
      return;
    }
    if (/\b(privatadresse|privatnummer|privatleben|familienstand|partnerin|ehefrau|ehemann|verheiratet|beziehung|hausadresse|wohnadresse|wohnst|wohnt|geburtsdatum)\b/.test(q)) {
      antworten('Über die Band', 'Ich beantworte Fragen zum Musikangebot und zu öffentlichen Auftritten.');
      return;
    }
    if (Date.now() < Date.parse('2027-01-01T00:00:00+01:00') && /(?:dritt|neu)\w* (mann|musiker|gitarrist|mitglied)|wer.*trio|gitarrist/.test(q)) {
      antworten('Unser Trio', 'Wer der dritte Musiker ist, verraten wir am 1. Jänner 2027.');
      return;
    }
    if (thema === 'kontakt' || /\b(rueckruf|ruckruf|zuruckrufen|zurueckrufen|ansprechpartner|personlich sprechen|jemanden sprechen|an wen|echter mensch|mensch sprechen|mit (?:didi(?: martin)?|euch|der band|jemandem) (?:reden|sprechen)|didi (?:fragen|schreiben|erreichen)|keine antwort|hilft mir nicht|verstehst mich nicht)\b/.test(q)) {
      antworten('Didi Martin erreichen', 'Wähle das Kontaktformular, ruf Didi an oder schreib ihm direkt. Deine Frage hier wird nicht automatisch verschickt.');
      link('kontakt'); link('telefon'); link('whatsapp'); link('mail');
      return;
    }
    if (/frauen wie (ihr|wir|du|sie)|frauen wie (m|d)ir/.test(q)) {
      antworten('Unser eigener Titel', 'Hier kannst du dir den Refrain anhören.');
      probe('frauen wie ihr');
      link('mediathek');
      return;
    }
    const medley = ['schlager', 'austropop', 'pop party', 'volksmusik', 'weihnachts', 'balladen', 'duett']
      .find(stil => q.includes(stil.replace('pop party', 'party').replace('weihnachts', 'weihnacht')));
    if (medley && /medley|anhoren|horprobe|abspielen|horen|reinh[oö]ren/.test(q)) {
      antworten('Zum Anhören', 'Hier ist eine Hörprobe aus unserem Programm.');
      probe(medley);
      link('mediathek');
      return;
    }
    if (/^(meine )?(song )?wunsch ?liste( offnen)?$/.test(q)) {
      wechseln('auswahl', suche);
      return;
    }
    if (!exakt && /hochzeit|brauttanz|eroffnungstanz/.test(q) && /welche lieder|vorschlag|empfehl|welche songs|lied(er)? fur|hochzeitslieder|song(s)? fur|ideen/.test(q)) {
      return musikZeigen(songs.filter(song => song.text.includes('hochzeitslieder')), ['hochzeitslieder']);
    }
    if (thema === 'termine' && tag === undefined) {
      antworten('Öffentliche Auftritte', dialog.dataset.termine!);
      link('termine');
      terminKnopf();
      return;
    }
    if (thema === 'technik') {
      antworten('Ton und Licht', 'Wir bringen unsere eigene Ton- und Lichtanlage mit. Für grössere Veranstaltungen stimmen wir die Technik mit dir ab.');
      aktion('Spielzeit und Technik', 'thema-spielzeit');
      return;
    }
    if (tag !== undefined && !['absage','notfall','kosten'].includes(thema ?? '')) thema = 'frei';
    if (!exakt && thema === 'frei' && tag === undefined && /\bbuchen\b/.test(q)) {
      const anlassFrage = themaAus(q.replace(/\bbuchen\b/g, ''));
      if (['geburtstag','firma','hochzeit','verein','solo','duo','trio'].includes(anlassFrage ?? '')) thema = anlassFrage;
    }
    if (art && !exakt && thema && ['hochzeit','geburtstag','firma','verein'].includes(thema)) {
      anlass.value = art;
    }
    if (thema === 'frei' || thema === 'kosten' || thema === 'angebot') {
      datum.min = heute();
      if (tag !== undefined) datum.value = '';
      if (art) anlass.value = art;
      if (tag === null || (tag && tag < datum.min)) {
        antworten('Datum prüfen', tag === null ? 'Dieses Datum gibt es nicht. Bitte prüfe Tag, Monat und Jahr.' : 'Dieses Datum ist schon vorbei. Bitte nenne ein zukünftiges Datum.');
        terminKnopf();
        return;
      }
      if (tag) datum.value = tag;
      const besetzung = /\btrio\b/.test(q) ? 'Trio' : /\bduo\b/.test(q) ? 'Duo' : /\bsolo\b/.test(q) ? 'Solo (auf Anfrage)' : '';
      for (const radio of dialog.querySelectorAll<HTMLInputElement>('[data-ansicht="termin"] [name="besetzung"]')) {
        if (besetzung && radio.value === besetzung) radio.checked = true;
      }
    }
    const worte = songBegriffe(q);
    const genau = songs.filter(song => song.key === q || (worte.length && song.key === worte.join(' ')));
    if (!exakt && genau.length && tag === undefined) return musikZeigen(genau, worte);
    if (q.length >= 3 && !exakt && (!thema || ['liste','wunsch','hoeren','besetzung'].includes(thema))) {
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
      const datumText = tag && datum.value === tag && ['frei','kosten','angebot'].includes(thema!)
        ? 'Ich habe den ' + tag.split('-').reverse().join('.') + (art ? ' (' + art + ')' : '') + ' ins Formular eingetragen. ' : '';
      const fragetext = faq.querySelector('summary')!.textContent!;
      antworten(exakt || datumText ? fragetext : 'Ähnliche Frage · ' + fragetext, datumText + faq.querySelector('p')!.textContent!);
      for (const a of faq.querySelectorAll('.aktionen > *')) aktionen.append(a.cloneNode(true));
      if (thema === 'hoeren') {
        probe('frauen wie ihr');
        aktion('Mehr Hörproben', 'proben');
      }
      if (thema === 'notfall' || thema === 'hochzeitKontakt') link('telefon');
      if (thema === 'besetzung') link('musiker');
      if (['musik','liste','wunsch','anleitung','tanz'].includes(thema!)) aktion('Songliste öffnen', 'songliste');
      if (['duo','trio','solo','besetzung'].includes(thema!)) link('band');
      if (['kosten','angebot','frei','inklusive','hochzeit','geburtstag','firma','verein','solo','duo','trio'].includes(thema!)) terminKnopf();
      if (!aktionen.children.length) link('kontakt');
      return;
    }
    if (/^(hallo|servus|hallo alpi|gruss gott|gruss dich|hi|hey|guten tag|hilfe)$/.test(q)) {
      antworten('Servus!', 'Frag mich zum Beispiel nach der Spielzeit, einem Lied, den Kosten oder einem Wunschtermin.');
      aktion('Hörproben', 'proben'); terminKnopf();
      return;
    }
    antworten('Frag Didi persönlich', 'Dazu finde ich keine passende Antwort. Schreib Didi über das Kontaktformular oder ruf ihn an. Deine Frage hier wird nicht automatisch verschickt.');
    link('kontakt');
    link('telefon');
    link('whatsapp');
    if (/\b(lied|song|titel|musikwunsch|interpret|wunschlied)\b/.test(q)) aktion('Lied wünschen', 'auswahl');
  }

  const frageStellen = () => {
    vorschlaege.hidden = true;
    suchen();
    if (ansicht === 'start' && !antwort.hidden && suche.value.trim()) {
      // Erst nach dem Einfügen von Links und Hörproben die fertige Antwort sichtbar machen.
      antwort.scrollIntoView({block: 'start'});
    }
  };
  el('[data-suchen]').onclick = frageStellen;
  suche.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.isComposing) { event.preventDefault(); frageStellen(); }
  });
  suche.oninput = () => {
    pausieren();
    antwort.hidden = true;
    const q = norm(suche.value);
    vorschlaege.hidden = true;
    if (q.length < 3 || datumAus(q) !== undefined) return;
    const thema = themaAus(q);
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
    if (button.closest('.beispiele, .vorschlaege')) {
      suche.value = button.textContent!;
      frageStellen();
      return;
    }
    const ziel = button.dataset.ziel;
    if (!ziel) return;
    if (ziel === 'proben') {
      vorschlaege.hidden = true;
      antworten('Reinhören', 'Wähle eine Hörprobe zum Abspielen.');
      el('.proben').hidden = false;
      for (const row of proben) row.hidden = false;
      link('mediathek');
      antwort.scrollIntoView({block:'start'});
      return;
    }
    if (ziel === 'songliste' && !aktionen.contains(button)) filter.value = '';
    if (ziel === 'termin') {
      datum.min = heute();
      if (!anlass.value) anlass.value = anlassAus(suche.value) ?? '';
    }
    wechseln(ziel, button);
  });
  const oeffnen = (liste: boolean) => {
    if (!dialog.open) dialog.showModal();
    document.documentElement.classList.add('alpi-offen');
    einrichten();
    stapel.length = 0;
    antwort.hidden = true;
    vorschlaege.hidden = true;
    suche.value = '';
    filter.value = '';
    wechseln(liste ? 'songliste' : 'start');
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
  dialog.parentElement!.querySelector<HTMLButtonElement>('.alpi__oeffnen')!.onclick = () => oeffnen(false);
  const anker = () => {
    if (location.hash === '#frag-alpi' || location.hash === '#alpi-songliste') oeffnen(location.hash === '#alpi-songliste');
  };
  document.querySelectorAll<HTMLAnchorElement>('a[href$="#alpi-songliste"], a[href$="#frag-alpi"]').forEach(a => {
    a.addEventListener('click', event => {
      if (event.defaultPrevented || event.button || event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return;
      event.preventDefault();
      if (a.closest('nav') && document.documentElement.classList.contains('nav-open')) document.querySelector<HTMLButtonElement>('.header__toggle')?.focus();
      oeffnen(a.hash === '#alpi-songliste');
    });
  });
  window.addEventListener('hashchange', anker);
  anker();
}
