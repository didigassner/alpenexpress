import { u } from '../lib/url';

export const site = {
  name: 'Alpenexpress Partyband',
  claim: 'Didi Martin & Alpenexpress Partyband – Solo, Duo und Trio',
  url: 'https://www.alpenexpress.at',
  person: 'Didi Martin',
  phone: '+43 664 197 55 15',
  phoneHref: 'tel:+436641975515',
  whatsappHref: 'https://wa.me/436641975515?text=' + encodeURIComponent('Hallo Didi Martin, ich interessiere mich für einen Auftritt.'),
  email: 'office@alpenexpress.at',
  street: 'Bieleweg 13',
  zip: '6713',
  city: 'Ludesch',
  region: 'Vorarlberg',
  country: 'Österreich',
  instagram: 'https://www.instagram.com/alpenexpress_didie/',
  facebook: 'https://www.facebook.com/Stimmungsmusik/',
  youtube: 'https://www.youtube.com/@alpenexpress-didie2015',
  // Google-Unternehmensprofil «Alpen Express Partyband», Bieleweg 13, 6713 Ludesch, Kategorie Entertainer.
  googleBewertung: 'https://search.google.com/local/writereview?placeid=ChIJscHVC1xPm0cRL9ngliCUjsw',
};

export const nav = [
  { href: u('/'), label: 'Start' },
  { href: u('/didie/'), label: 'Didi & Band' },
  { href: u('/duo/'), label: 'Solo, Duo & Trio' },
  { href: u('/hochzeit/'), label: 'Hochzeit' },
  { href: u('/anlaesse/'), label: 'Anlässe' },
  { href: u('/repertoire/'), label: 'Repertoire' },
  { href: u('/mediathek/'), label: 'Hörproben & Videos' },
  { href: u('/rueckblick/'), label: 'Rückblick' },
];
