import { anlassAus, norm } from './alpi-suche';

type Schritt = 'datum' | 'anlass' | 'ort' | 'gaeste' | 'fertig';
const datumText = (tag: string) => tag.split('-').reverse().join('.');
const fragen: Record<Schritt, string> = {
  datum: 'Wann steigt eure Feier? Schreib mir das Datum mit Jahr oder lass es noch offen.',
  anlass: 'Was feiert ihr?',
  ort: 'Wo steigt das Fest? Der Ort reicht schon.',
  gaeste: 'Mit wie vielen Gästen rechnet ihr ungefähr?',
  fertig: 'Passt das so? Dann prüf kurz die Angaben und ergänze im Formular deinen Namen und deine E-Mail.',
};

export function feierPlanen(dialog: HTMLDialogElement) {
  const form = dialog.querySelector<HTMLFormElement>('form[data-anfrage="wunschtermin"]')!;
  const feld = (name: string) => form.elements.namedItem(name) as HTMLInputElement;
  const datum = feld('datum'), ort = feld('ort'), gaeste = feld('gaeste');
  const anlass = form.querySelector<HTMLSelectElement>('[name="anlass"]')!;
  const besetzung = form.elements.namedItem('besetzung') as RadioNodeList;
  const nachricht = form.querySelector('textarea')!;
  const belegt = new Set<string>(JSON.parse(dialog.dataset.belegt!));
  const auswahl = dialog.querySelector<HTMLElement>('[data-vorschlag]')!;
  const folge = dialog.querySelector<HTMLElement>('[data-folgefrage]')!;
  const plan = dialog.querySelector<HTMLElement>('[data-plan]')!;
  const wunsch = dialog.querySelector<HTMLSelectElement>('[data-wunschanlass]')!;
  const offen = new Set<Schritt>();
  let schritt: Schritt | undefined;
  let liste = '';
  const zusammenfassung = () => [
    anlass.value, datum.value && datumText(datum.value), ort.value, gaeste.value && gaeste.value + ' Gäste',
    besetzung.value.startsWith('Noch offen') ? '' : besetzung.value,
  ].filter(Boolean).join(' · ');
  function kalender() {
    if (!datum.value) return '';
    const tag = datumText(datum.value);
    if (datum.value < datum.min) return 'Der ' + tag + ' ist schon vorbei.';
    return belegt.has(datum.value)
      ? 'Der ' + tag + ' steht als belegt im Kalender. Habt ihr einen Ausweichtermin?'
      : 'Der ' + tag + ' ist laut Kalender voraussichtlich frei. Didi Martin prüft das persönlich.';
  }
  function vorschlaege(...texte: string[]) {
    for (const text of texte) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'weiter';
      button.dataset.frageText = text;
      button.textContent = text;
      auswahl.append(button);
    }
  }
  function weiter() {
    schritt = !datum.value && !offen.has('datum') ? 'datum' : !anlass.value ? 'anlass'
      : !ort.value && !offen.has('ort') ? 'ort' : !gaeste.value && !offen.has('gaeste') ? 'gaeste' : 'fertig';
    folge.hidden = false;
    folge.textContent = fragen[schritt];
    if (schritt === 'anlass') vorschlaege('Hochzeit', 'Geburtstag', 'Firmenfeier', 'Vereinsfest', 'Anderer Anlass');
    else if (schritt !== 'fertig') vorschlaege('Noch offen');
  }
  function pause() {
    schritt = undefined;
    auswahl.replaceChildren();
    folge.hidden = true;
  }
  function eintragen(text: string, tag: string | null | undefined, thema?: string) {
    const q = norm(text);
    const art = q === 'anderer anlass' ? 'Anderer Anlass' : anlassAus(q);
    const zahl = q.match(/\b([1-9]\d{0,4}) (?:gae?sten?|personen|leute|besucher|pax)\b/) ??
      (schritt === 'gaeste' && q.match(/^(?:ca |etwa |rund |ungefahr )?([1-9]\d{0,4})$/));
    const varianten = q.match(/\b(?:duo|trio|solo)\b/g) ?? [];
    const konkret = varianten.length === 1 && !/\b(kein|nicht|oder|statt)\b/.test(q) &&
      (/^(duo|trio|solo)( bitte)?$/.test(q) || /buchen|anfrag|wollen|mochten|gerne|als |fur das |im (duo|trio)/.test(q) || !!tag);
    const skip = schritt && /^(?:noch offen|offen|weiss ich noch nicht|noch unklar|spater|steht noch nicht fest)$/.test(q);
    if (skip && schritt && schritt !== 'anlass') offen.add(schritt);
    // Nur kurze Ortsangaben, keine ganzen Fragen oder Kontaktdaten in die Felder kopieren.
    const ortMuster = /^([\p{L}][\p{L}.'’-]*(?:\s+[\p{L}][\p{L}.'’-]*){0,3})$/u;
    const tail = text.trim().split(/\b(?:in|ort:|location:)\s+/i);
    const ortText = tail.length > 1 ? tail.at(-1)!.split(/[,?!;]|\s+(?:am|mit|ab|um|für|als|zum|und|noch|\d)\b/i)[0].trim()
      : schritt === 'ort' && !thema && !skip && !art && !text.includes('?') ? text.trim() : '';
    const ortOK = ortMuster.test(ortText) && !/^(?:der|die|den|einem|einer|euer|unser|eurem|meinem|euch|mir|ja|nein|danke|bitte|ich|wir|wie|was|kann|hallo|hey|servus|cool|super|passt|noch|duo|trio|solo|schlager|austropop|musik|rock|lied|spiel|spielt|zeigt|zeig|wann|wo|wer|hast|habt|mach|keine|geht)\b/.test(norm(ortText));
    if (form.hidden) return false;
    if (tag) {
      datum.value = tag;
      offen.delete('datum');
    }
    if (art) anlass.value = art;
    if (zahl) gaeste.value = zahl[1];
    if (ortOK) ort.value = ortText;
    if (konkret) besetzung.value = ({duo:'Duo', trio:'Trio', solo:'Solo (auf Anfrage)'})[varianten[0]]!;
    return !!(skip || tag || art || zahl || ortOK || konkret);
  }
  function zeigen() {
    plan.textContent = [zusammenfassung(), kalender()].filter(Boolean).join(' – ');
    plan.hidden = !plan.textContent || form.hidden;
  }
  form.addEventListener('change', zeigen);
  new MutationObserver(zeigen).observe(form, { attributes: true, attributeFilter: ['hidden'] });
  function wuensche(text: string, art: string, band: string) {
    if (form.hidden) return false;
    const bisher = liste && nachricht.value.endsWith(liste) ? nachricht.value.slice(0, -liste.length) : nachricht.value;
    const neu = [bisher.trimEnd(), text].filter(Boolean).join('\n\n');
    if (neu.length > nachricht.maxLength) return false;
    nachricht.value = neu;
    liste = text;
    if (art && !anlass.value) anlass.value = art;
    if (band) besetzung.value = band;
    zeigen();
    return true;
  }
  function anlassAbgleichen() {
    const option = [...wunsch.options].find(o => anlass.value.startsWith(o.text));
    if (anlass.value && !option && wunsch.selectedIndex !== 0) {
      wunsch.selectedIndex = 0;
      wunsch.dispatchEvent(new Event('change'));
    }
    if (option && wunsch.value !== option.value) {
      wunsch.value = option.value;
      wunsch.dispatchEvent(new Event('change'));
    }
  }
  wunsch.addEventListener('change', () => {
    const art = wunsch.selectedOptions[0].text;
    if (art !== 'Feier') anlass.value = art === 'Vereinsfest' ? 'Vereinsfest / Zeltfest' : art;
  });
  return { kalender, eintragen, weiter, pause, vorschlaege, zusammenfassung, zeigen, wuensche, anlassAbgleichen,
    get aktiv() { return !!schritt; },
    get fertig() { return form.hidden; },
    get voll() { return belegt.has(datum.value); },
  };
}
