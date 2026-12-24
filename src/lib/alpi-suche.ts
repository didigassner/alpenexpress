// Eingaben werden nur im Browser mit den veröffentlichten Inhalten abgeglichen.
export const norm = (text: string) => text.toLowerCase().replace(/ß/g, 'ss')
  .normalize('NFD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, ' ').trim();

const monate = ['januar', 'februar', 'marz', 'april', 'mai', 'juni', 'juli', 'august', 'september', 'oktober', 'november', 'dezember'];
export function datumAus(text: string) {
  const iso = text.match(/\b(\d{4})-(\d{1,2})-(\d{1,2})\b/);
  const lokal = text.match(/\b(\d{1,2})\s*[./-]\s*(\d{1,2})\s*[./-]\s*(\d{4}|\d{2})\b/);
  const lang = norm(text).replace(/janner|jaenner/g, 'januar').replace(/maerz/g, 'marz')
    .match(/\b(\d{1,2}) (\w+) (\d{4})\b/);
  const monat = lang ? monate.indexOf(lang[2]) + 1 : 0;
  if (!iso && !lokal && !monat) return;
  const [jahr, m, tag] = iso ? iso.slice(1) : lokal ? [lokal[3], lokal[2], lokal[1]] : [lang![3], String(monat), lang![1]];
  const wert = [jahr.length === 2 ? '20' + jahr : jahr, m.padStart(2, '0'), tag.padStart(2, '0')].join('-');
  const date = new Date(wert + 'T12:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().startsWith(wert) ? wert : null;
}

// Fehlende Jahreszahlen nie stillschweigend ergänzen. Besucher wählen selbst.
export function ohneJahr(text: string) {
  const kurz = text.match(/\b(\d{1,2})\s*[./]\s*(\d{1,2})\b(?!\s*[./]\s*\d|\s*Uhr)/i);
  const lang = norm(text).replace(/janner|jaenner/g, 'januar').replace(/maerz/g, 'marz')
    .match(/\b(\d{1,2}) (\w+)\b(?! \d{4})/);
  const monat = kurz ? Number(kurz[2]) : lang ? monate.indexOf(lang[2]) + 1 : 0;
  if (!monat || monat > 12) return;
  return String(kurz?.[1] ?? lang![1]).padStart(2, '0') + '.' + String(monat).padStart(2, '0') + '.';
}

const anlasse: [RegExp, string][] = [
  [/hochzeit|trauung|heirat|braut/, 'Hochzeit'], [/geburtstag|familienfeier|\b(?:mein|dein|sein|ihr|unser)[a-z]* [2-9]0er\b/, 'Geburtstag'],
  [/vereins|zeltfest/, 'Vereinsfest / Zeltfest'], [/weihnachtsfeier/, 'Weihnachtsfeier'],
  [/jubilaum/, 'Jubiläum'], [/firma|firmen|betrieb/, 'Firmenfeier'], [/silvester|hotel|oktoberfest/, 'Anderer Anlass'],
];
export const anlassAus = (text: string) => anlasse.find(([regel]) => regel.test(norm(text)))?.[1];

// Spezifische Fragen vor allgemeinen Stichwörtern, etwa «Aufbau» vor «wie lange».
const regeln: [string, RegExp][] = [
  ['notfall', /band.*(abgesagt|ausgefallen|fallt aus)|ersatzband|einspringen|bandausfall/],
  ['ersatz', /musiker.*(ausfall|fallt|krank)|ersatzmusiker/],
  ['absage', /absag|storno|stornier|verschieb|umbuch/],
  ['bindung', /\bverbindlich|schon.*buchung/],
  ['vertrag', /vertrag|rechnung/],
  ['zahlen', /bezahl|zahlung|anzahlung|fallig/],
  ['inklusive', /inklusi|enthalten|inbegriffen|fahrtkosten|inkludiert|dabei.*preis/],
  ['kosten', /kostet|kosten|kosts|was kost|preis|\bgage|teuer|honorar|budget|verlangt|was nimmt|was nehmt|wie ?viel.*(?:euro|geld)/],
  ['angebot', /angebot|welche angaben/],
  ['termine', /offentlich|nachst.*(mal|termin|auftritt|konzert|gig|live)|auftritte|konzerte|live erleben|wann.*(spielt|tretet|live|sehen)|wo.*live (sehen|erleben)|auftrittstermine|^termine$/],
  ['kontakt', /telefon|anrufen|handy|rufnummer|nummer|whats ?app|e ?mail|erreich|kontakt|anschreiben/],
  ['aufbau', /aufbau|abbau|baut ihr|soundcheck|einrichten/],
  ['pausen', /pause/], ['dauer', /wie lang|wieviel stunden|wie viele stunden|wie spat|spielzeit|spieldauer|verlanger|bis wann|dauer.*auftritt/],
  ['gaeste', /gaste|gaeste|personen|besucher|publikumsgrosse|kapazitat|beschall/],
  ['parken', /parkplatz|parken|stellplatz/], ['platz', /platz|buhne|buehne|quadratmeter|flache/],
  ['strom', /strom|steckdose|volt|ampere/], ['nacht', /ubernacht|nachtigen|schlafen|zimmer|anreise/],
  ['schutz', /\bregen\b|\bwind\b|wetter|uberdach|sonnenschutz/], ['draussen', /freien|draussen|outdoor|open air/],
  ['mikro', /mikro|mikrofon|beamer|ansprach|prasentation|leinwand/], ['laut', /lautstarke|anwohner|laut spiel/],
  ['leise', /beim essen|zum essen|hintergrundmusik|leise|dezent/],
  ['technik', /technik|anlage|licht|tontechnik/], ['essen', /verpfleg|getrank|essen.*musiker/],
  ['laden', /anliefer|ausladen|zufahrt/], ['garderobe', /garderobe|umkleide/], ['sicherheit', /sicherheit/],
  ['plan', /ablauf|planung/], ['dj', /\bdj\b/],
  ['frei', /wunschtermin|termin|buchung|buchen|buchbar|verfugbar|verfuegbar|noch (frei|zeit)|anfrag|habt ihr .*zeit|habt ihr zeit|seid ihr frei|(?:such|brauch)\w* (?:noch )?(?:eine? )?(?:party|live)?band|termincheck|reservier|engagieren/],
  ['tanz', /brauttanz|hochzeitstanz|eroffnungstanz|erster tanz|showtanz/],
  ['verzug', /brautverzug|brautstehlen/], ['trauung', /trauung|kirchlich/], ['empfang', /sektempfang|apero/],
  ['orte', /mehreren orten|ortswechsel/], ['frueh', /fruhschoppen|dammerschoppen/],
  ['oktober', /oktoberfest/], ['zelt', /zeltfest/], ['mehrtage', /mehrtagig|mehrere tage/],
  ['silvester', /silvester/], ['gala', /hotel|galadinner/], ['fanclub', /fanclub|fantreffen/],
  ['akustisch', /akustik|akustisch|unplugged/], ['live', /wirklich live|live musik|musik live|playback|spielt ihr live|singt ihr live/],
  ['hoeren', /horprobe|hoerprobe|anhoren|reinh[oö]ren|video|trailer|euch horen|wie klingt/],
  ['anleitung', /wie funktionier.*liste/], ['liste', /song ?liste|wunsch ?liste|titel ?liste|lieder ?liste|repertoire/],
  ['wunsch', /wunschlied|lieblingslied|wunschtitel|lied wunschen|musikwunsch|lied.*einstudier|song wunschen/],
  ['wuensche', /sonderwunsch|besondere wunsche/], ['musik', /welche lieder spielt ihr$|welche musik|musikrichtung|was spielt ihr|was fur musik|^musik$|^programm$/],
  ['region', /woher|wo (spielt|tretet|kommt|seid)|wie weit|region|vorarlberg|schweiz|liechtenstein|deutschland|osterreich|tirol/],
  ['besetzung', /wer (spielt|singt|ist|gehort)|musiker|besetzung|instrument|bandmitglied|silvio|didi martin/],
  ['duo', /\bduo\b|zu zweit/], ['trio', /\btrio\b|zu dritt/], ['solo', /solist|solo|alleinunterhalter/],
  ['hochzeit', /hochzeit|heirat/], ['geburtstag', /geburtstag|familienfeier|\b(?:mein|dein|sein|ihr|unser)[a-z]* [2-9]0er\b/],
  ['firma', /firma|firmen|betriebsfest|weihnachtsfeier|jubilaum/], ['verein', /verein/],
];
export const themaAus = (text: string) => regeln.find(([, regel]) => regel.test(text))?.[0];

const fuellwoerter = new Set(('hallo servus bitte ja auch ich uns mir wir ihr du sie alpi euch konnen konnt kannst hort kennt macht hast habt hat ' +
  'gibt es noch mal spielt spielen singt sing singen spielst spiel spieln suche such zeig zeige zeigen gerne gern wurde mochte horen anhoren etwas z b daruber ' +
  'ein eine einen die das der den dem von im am auf an zum zur aus fur mit in bei und oder als euer eure eurer eurem ' +
  'lied song titel musik lieder songs alle welche was ist sind etwas was habt beispiele programm wunsche').split(' '));
export function songBegriffe(frage: string) {
  return norm(frage).split(' ').filter((w) => w && !fuellwoerter.has(w))
    .map((wort) => ({ balladen: 'ballade', partyhits: 'party', hochzeitslieder: 'hochzeit', oldie: 'oldies' }[wort] ?? wort));
}

export function aehnlich(a: string, b: string) {
  if (a === b) return true;
  if (Math.min(a.length, b.length) < 5 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (a[i] === b[i]) i++;
  if (a.length !== b.length) return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
  return a.slice(i + 1) === b.slice(i + 1) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}
