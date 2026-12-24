export const wunschlisteAnfrageKey = "alpenexpress-wunschliste-anfrage";

const gespeicherteWunschlisteKey = 'alpenexpress-gespeicherte-wunschliste';

export function wunschlisteEinrichten(besetzungErmitteln: () => string | undefined) {
  const panel = document.querySelector<HTMLElement>('[data-wunschliste]');
  const liste = panel?.querySelector<HTMLUListElement>('[data-wunsch-auswahl]');
  const anlass = panel?.querySelector<HTMLSelectElement>('[data-wunschanlass]');
  const eingabe = panel?.querySelector<HTMLInputElement>('[data-wunschtitel]');
  const kopieren = panel?.querySelector<HTMLButtonElement>('[data-wunsch-kopieren]');
  const teilen = panel?.querySelector<HTMLButtonElement>('[data-wunsch-teilen]');
  const anfrage = panel?.querySelector<HTMLAnchorElement>('[data-wunsch-anfrage]');
  const merken = panel?.querySelector<HTMLButtonElement>('[data-wunsch-merken]');
  const vergessen = panel?.querySelector<HTMLButtonElement>('[data-wunsch-vergessen]');
  const status = panel?.querySelector<HTMLElement>('[data-wunsch-status]');
  if (!panel || !liste || !anlass || !eingabe || !kopieren || !teilen || !anfrage || !merken || !vergessen || !status) return;

  const titel = new Set<string>();
  const songs = Array.from(document.querySelectorAll<HTMLInputElement>('[data-wunsch-song]'));
  const gesangNachTitel = new Map(songs.map((song) => [song.value, song.dataset.gesang]));
  const ueberschrift = () => `Meine Songauswahl für ${anlass.value}`;
  let datei: Promise<File> | undefined;
  const bild = (src: string) => {
    const img = new Image();
    img.src = src;
    return img.decode().then(() => img);
  };

  const teilenDatei = async (kopf: string, auswahl: string[]) => {
    const [logo, alpi] = await Promise.all([bild(panel.dataset.logo!), bild(panel.dataset.alpi!)]);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Bild konnte nicht erstellt werden');
    const zeilen = auswahl.flatMap((song) => song.match(/.{1,44}(?:\s|$)|.{1,44}/gu) ?? [song]);
    if (zeilen.length > 200) throw new Error('Liste zu lang für ein Bild');
    canvas.width = 1000;
    canvas.height = 260 + zeilen.length * 38;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const skala = Math.min(350 / logo.naturalWidth, 86 / logo.naturalHeight);
    ctx.drawImage(logo, 48, 28, logo.naturalWidth * skala, logo.naturalHeight * skala);
    ctx.drawImage(alpi, 48, 124, 92, 92);
    ctx.fillStyle = '#152c43';
    ctx.font = 'bold 36px sans-serif';
    ctx.fillText(kopf, 164, 181, 790);
    ctx.font = '28px sans-serif';
    zeilen.forEach((zeile, i) => ctx.fillText(zeile.trim(), 48, 250 + i * 38, 900));
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve));
    if (!blob) throw new Error('Bild konnte nicht erstellt werden');
    return new File([blob], 'Alpenexpress-Songauswahl.png', { type: 'image/png' });
  };

  const aktualisieren = () => {
    status.textContent = '';
    panel.querySelector<HTMLElement>('[data-leer]')!.hidden = titel.size > 0;
    document.querySelectorAll('[data-anzahl]').forEach((el) => { el.textContent = String(titel.size); });
    liste.replaceChildren(...Array.from(titel, (song) => {
      const row = document.createElement('li');
      const entfernen = document.createElement('button');
      entfernen.type = 'button';
      entfernen.textContent = 'Entfernen';
      entfernen.setAttribute('aria-label', `${song} entfernen`);
      entfernen.onclick = () => {
        titel.delete(song);
        aktualisieren();
        eingabe.focus();
      };
      row.append(song, ' ', entfernen);
      return row;
    }));
    songs.forEach((song) => { song.checked = titel.has(song.value); });
    kopieren.disabled = teilen.disabled = merken.disabled = !titel.size;
    anfrage.hidden = !titel.size;
    datei = undefined;
    if (titel.size && navigator.share) {
      const vorbereitet = teilenDatei(ueberschrift(), [...titel]);
      vorbereitet.catch(() => {});
      datei = vorbereitet;
    }
  };

  const hinzufuegen = () => {
    const song = eingabe.value.trim();
    if (!song) {
      status.textContent = 'Gib zuerst einen Titel ein.';
      eingabe.focus();
      return;
    }
    if ([...titel].some((t) => t.toLocaleLowerCase() === song.toLocaleLowerCase())) {
      status.textContent = 'Dieser Titel steht schon auf deiner Liste.';
      return;
    }
    titel.add(song);
    eingabe.value = '';
    aktualisieren();
    status.textContent = 'Wunsch hinzugefügt.';
  };

  songs.forEach((song) => song.addEventListener('change', () => {
    if (song.checked) titel.add(song.value);
    else titel.delete(song.value);
    aktualisieren();
  }));
  panel.querySelector('[data-wunsch-hinzufuegen]')?.addEventListener('click', hinzufuegen);
  eingabe.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') hinzufuegen();
  });
  anlass.addEventListener('change', aktualisieren);
  try {
    const gespeichert = JSON.parse(localStorage.getItem(gespeicherteWunschlisteKey) ?? 'null');
    if (gespeichert && Array.isArray(gespeichert.titel)) {
      for (const song of gespeichert.titel) {
        if (typeof song === 'string') titel.add(song);
      }
      if ([...anlass.options].some((option) => option.value === gespeichert.anlass)) {
        anlass.value = gespeichert.anlass;
      }
      vergessen.hidden = false;
      aktualisieren();
    }
  } catch {
    // Teilen und Anfragen bleiben verfügbar, wenn der Browser das Merken blockiert.
  }

  merken.addEventListener('click', () => {
    try {
      localStorage.setItem(gespeicherteWunschlisteKey, JSON.stringify({ titel: [...titel], anlass: anlass.value }));
      vergessen.hidden = false;
      status.textContent = 'Wunschliste in diesem Browser gespeichert.';
    } catch {
      status.textContent = 'Die Wunschliste konnte in diesem Browser nicht gespeichert werden.';
    }
  });
  vergessen.addEventListener('click', () => {
    try {
      localStorage.removeItem(gespeicherteWunschlisteKey);
      vergessen.hidden = true;
      (merken.disabled ? eingabe : merken).focus();
      status.textContent = 'Gespeicherte Wunschliste gelöscht.';
    } catch {
      status.textContent = 'Die gespeicherte Wunschliste konnte nicht gelöscht werden.';
    }
  });

  anfrage.addEventListener('click', (event) => {
    const ziel = new URL(anfrage.href);
    const art = anlass.selectedOptions[0].textContent!.trim();
    if (art !== 'Feier') ziel.searchParams.set('anlass', art === 'Vereinsfest' ? 'Vereinsfest / Zeltfest' : art);
    else ziel.searchParams.delete('anlass');
    const formation = panel.querySelector<HTMLSelectElement>('[data-formation]')?.value;
    if (formation) ziel.searchParams.set('besetzung', formation === 'solo' ? 'Solo (auf Anfrage)' : formation === 'trio' ? 'Trio' : 'Duo');
    else ziel.searchParams.delete('besetzung');
    anfrage.href = ziel.href;
    const besetzung = besetzungErmitteln() ?? 'Besetzung: noch offen';
    const anzahlNachGesang = new Map<string, number>();
    const wunschtitel = [...titel].map((song) => {
      const gesang = gesangNachTitel.get(song) || 'offen';
      anzahlNachGesang.set(gesang, (anzahlNachGesang.get(gesang) ?? 0) + 1);
      return `– ${song} (Gesang: ${gesang})`;
    });
    const gesangsuebersicht = [...anzahlNachGesang].map(([gesang, anzahl]) => `${gesang}: ${anzahl}`).join(', ');
    const nachricht = [besetzung, `Gesang (${titel.size} Titel): ${gesangsuebersicht}`, '', ueberschrift(), '', ...wunschtitel].join('\n');
    if (nachricht.length > 4000) {
      event.preventDefault();
      status.textContent = 'Die Wunschliste ist für das Formular zu lang. Bitte teile sie als Bild.';
      return;
    }
    try {
      sessionStorage.setItem(wunschlisteAnfrageKey, nachricht);
    } catch {
      event.preventDefault();
      status.textContent = 'Die Wunschliste konnte nicht übernommen werden. Bitte kopiere oder teile sie.';
      return;
    }
  });
  kopieren.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText([ueberschrift(), '', ...titel].join('\n'));
      status.textContent = 'Wunschliste kopiert.';
    } catch {
      status.textContent = 'Markiere den Text und kopiere ihn von Hand.';
      const text = document.createElement('textarea');
      text.readOnly = true;
      text.setAttribute('aria-label', 'Wunschliste zum Kopieren');
      text.value = [ueberschrift(), '', ...titel].join('\n');
      status.append(text);
      text.focus();
      text.select();
    }
  });
  teilen.addEventListener('click', async () => {
    try {
      const file = await (datei ?? teilenDatei(ueberschrift(), [...titel]));
      if (!file) return;
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] });
        return;
      }
      const url = URL.createObjectURL(file);
      const link = document.createElement('a');
      link.href = url;
      link.download = file.name;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      status.textContent = 'Wunschliste als Bild heruntergeladen.';
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) {
        status.textContent = 'Das Bild konnte nicht erstellt werden. Bitte kopiere die Wunschliste als Text.';
      }
    }
  });
}
